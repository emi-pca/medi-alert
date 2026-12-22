// Copyright (c) 2026, MediAlert

import { randomBytes, createHash } from 'node:crypto';
import * as argon2 from 'argon2';
import jwt, { JwtPayload } from 'jsonwebtoken';
import { ConfigService } from '@nestjs/config';
import { Injectable } from '@nestjs/common';
import { Database, SessionProvider, UserStatus } from '@integrations/database';
import {
  Authenticatable,
  AuthToken,
  AuthTokenPayload,
  Credential,
  DocumentAndPasswordCredential,
  RefreshTokenParameters,
} from '../authenticatable';
import {
  ConfirmForgotPasswordError,
  ConfirmSignupError,
  DecodeTokenError,
  ForgotPasswordError,
  InvalidCredentialsError,
  RefreshTokenError,
  ResendConfirmationCodeError,
  SignInError,
  SignUpError,
} from '../error/authenticatable-error';

type LocalJwtClaims = JwtPayload & { typ?: 'access' | 'id'; sid?: string };

@Injectable()
export class LocalAuthenticatable implements Authenticatable {
  private readonly accessSecret: string;
  private readonly idSecret: string;
  private readonly issuer: string;
  private readonly audience: string;
  private readonly accessTtlSeconds: number;
  private readonly refreshTtlSeconds: number;

  constructor(
    private readonly database: Database,
    config: ConfigService,
  ) {
    this.accessSecret = config.getOrThrow<string>('JWT_ACCESS_SECRET');
    this.idSecret = config.getOrThrow<string>('JWT_ID_SECRET');
    this.issuer = config.getOrThrow<string>('JWT_ISSUER');
    this.audience = config.getOrThrow<string>('JWT_AUDIENCE');
    this.accessTtlSeconds = config.getOrThrow<number>('JWT_ACCESS_TTL_SECONDS');
    this.refreshTtlSeconds = config.getOrThrow<number>('JWT_REFRESH_TTL_SECONDS');
  }

  async signIn(credential: Credential): Promise<AuthToken> {
    if (!(credential instanceof DocumentAndPasswordCredential)) {
      throw new SignInError('Local authentication requires document credentials.');
    }

    const documentType = credential.documentType.toUpperCase() as 'CC' | 'TI' | 'CE' | 'PPT';
    const user = await this.database.user.findUnique({
      where: {
        documentType_documentNumber: { documentType, documentNumber: credential.documentNumber },
      },
      include: { role: true },
    });

    if (
      !user ||
      user.role.type !== credential.role.toUpperCase() ||
      !user.passwordHash ||
      user.deletedAt !== null
    ) {
      throw new InvalidCredentialsError();
    }
    if (user.status !== UserStatus.ACTIVE) throw new InvalidCredentialsError();

    const validPassword = await argon2.verify(user.passwordHash, credential.password);
    if (!validPassword) throw new InvalidCredentialsError();

    const refreshToken = randomBytes(32).toString('base64url');
    const refreshTokenHash = hashRefreshToken(refreshToken);
    const session = await this.database.session.create({
      data: {
        userId: user.id,
        provider: SessionProvider.LOCAL,
        refreshTokenHash,
        expiresAt: new Date(Date.now() + this.refreshTtlSeconds * 1000),
      },
    });

    return this.issueTokens(user.id, user.email, session.id, refreshToken);
  }

  decode(
    accessToken: string,
    expectedTokenUse: 'access' | 'id' = 'access',
  ): Promise<AuthTokenPayload> {
    try {
      const claims = jwt.verify(accessToken, this.accessSecret, {
        algorithms: ['HS256'],
        issuer: this.issuer,
        audience: this.audience,
      }) as LocalJwtClaims;

      if (
        expectedTokenUse !== 'access' ||
        claims.typ !== expectedTokenUse ||
        typeof claims.sub !== 'string' ||
        !claims.sid ||
        typeof claims.email !== 'string'
      ) {
        throw new DecodeTokenError();
      }

      const email = claims.email;

      return Promise.resolve({
        sub: claims.sub,
        email,
        username: email,
        exp: (claims.exp ?? 0) * 1000,
        provider: 'local',
        tokenUse: 'access',
        sessionId: claims.sid,
      });
    } catch (error) {
      if (error instanceof DecodeTokenError) throw error;
      return Promise.reject(new DecodeTokenError(error));
    }
  }

  async refreshToken({ refreshToken }: RefreshTokenParameters): Promise<AuthToken> {
    const tokenHash = hashRefreshToken(refreshToken);
    const now = new Date();
    const nextRefreshToken = randomBytes(32).toString('base64url');
    const nextHash = hashRefreshToken(nextRefreshToken);

    return this.database.$transaction(async (tx) => {
      const session = await tx.session.findFirst({
        where: {
          provider: SessionProvider.LOCAL,
          OR: [{ refreshTokenHash: tokenHash }, { previousRefreshTokenHash: tokenHash }],
        },
        include: { user: { include: { role: true } } },
      });

      if (!session || session.revokedAt || session.expiresAt <= now) {
        throw new RefreshTokenError();
      }

      if (session.previousRefreshTokenHash === tokenHash) {
        await tx.session.update({ where: { id: session.id }, data: { revokedAt: now } });
        await tx.session.updateMany({
          where: { userId: session.userId, provider: SessionProvider.LOCAL, revokedAt: null },
          data: { revokedAt: now },
        });
        throw new RefreshTokenError();
      }

      const updated = await tx.session.updateMany({
        where: {
          id: session.id,
          refreshTokenHash: tokenHash,
          revokedAt: null,
          expiresAt: { gt: now },
        },
        data: {
          refreshTokenHash: nextHash,
          previousRefreshTokenHash: tokenHash,
          lastUsedAt: now,
        },
      });
      if (updated.count !== 1) throw new RefreshTokenError();
      if (session.user.status !== UserStatus.ACTIVE || session.user.deletedAt !== null) {
        throw new RefreshTokenError();
      }

      return this.issueTokens(session.user.id, session.user.email, session.id, nextRefreshToken);
    });
  }

  async revoke(refreshToken: string): Promise<void> {
    await this.revokeRefreshToken(refreshToken);
  }

  async revokeRefreshToken(refreshToken: string): Promise<boolean> {
    const tokenHash = hashRefreshToken(refreshToken);
    const session = await this.database.session.findFirst({
      where: {
        provider: SessionProvider.LOCAL,
        OR: [{ refreshTokenHash: tokenHash }, { previousRefreshTokenHash: tokenHash }],
      },
      select: { id: true },
    });
    if (!session) return false;

    await this.revokeBySessionId(session.id);
    return true;
  }

  async revokeBySessionId(sessionId: string, refreshToken?: string): Promise<boolean> {
    const session = await this.database.session.findFirst({
      where: { id: sessionId, provider: SessionProvider.LOCAL },
      select: { refreshTokenHash: true, previousRefreshTokenHash: true },
    });
    if (!session) return false;

    if (
      refreshToken &&
      ![session.refreshTokenHash, session.previousRefreshTokenHash].includes(
        hashRefreshToken(refreshToken),
      )
    ) {
      return false;
    }

    await this.database.session.updateMany({
      where: { id: sessionId, provider: SessionProvider.LOCAL, revokedAt: null },
      data: { revokedAt: new Date() },
    });
    return true;
  }

  async isSessionActive(sessionId: string, userId: string): Promise<boolean> {
    const session = await this.database.session.findFirst({
      where: {
        id: sessionId,
        userId,
        provider: SessionProvider.LOCAL,
        revokedAt: null,
        expiresAt: { gt: new Date() },
      },
      select: { id: true },
    });
    return Boolean(session);
  }

  private issueTokens(
    userId: string,
    email: string,
    sessionId: string,
    refreshToken: string,
  ): AuthToken {
    const now = Math.floor(Date.now() / 1000);
    const expiresAt = new Date((now + this.accessTtlSeconds) * 1000).toISOString();
    const claims = { sub: userId, email, sid: sessionId };

    return {
      accessToken: jwt.sign({ ...claims, typ: 'access' }, this.accessSecret, {
        algorithm: 'HS256',
        expiresIn: this.accessTtlSeconds,
        issuer: this.issuer,
        audience: this.audience,
      }),
      idToken: jwt.sign({ ...claims, typ: 'id' }, this.idSecret, {
        algorithm: 'HS256',
        expiresIn: this.accessTtlSeconds,
        issuer: this.issuer,
        audience: this.audience,
      }),
      refreshToken,
      expiresIn: expiresAt,
    };
  }

  confirmForgotPassword(): Promise<void> {
    return Promise.reject(new ConfirmForgotPasswordError('Unsupported in local mode.'));
  }
  confirmSignUp(): Promise<void> {
    return Promise.reject(new ConfirmSignupError('Unsupported in local mode.'));
  }
  forgotPassword(): Promise<void> {
    return Promise.reject(new ForgotPasswordError('Unsupported in local mode.'));
  }
  resendConfirmationCode(): Promise<void> {
    return Promise.reject(new ResendConfirmationCodeError('Unsupported in local mode.'));
  }
  signUp(): Promise<string | undefined> {
    return Promise.reject(new SignUpError('Unsupported in local mode.'));
  }
}

export function hashRefreshToken(token: string): string {
  return createHash('sha256').update(token, 'utf8').digest('hex');
}

export async function hashLocalPassword(password: string): Promise<string> {
  return argon2.hash(password, { type: argon2.argon2id });
}

export async function verifyLocalPassword(hash: string, password: string): Promise<boolean> {
  return argon2.verify(hash, password);
}
