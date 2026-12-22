// Copyright (c) 2026, MediAlert

import { RoleType, UserStatus } from '@integrations/database';
import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { SignInResult } from './types/sign-in-result';
import { AccessTokenPayload } from './types/access-token-payload';
import {
  Authenticatable,
  AuthToken,
  DecodeTokenError,
  SignUpError,
  UserAlreadyConfirmedError,
  UserIsNotConfirmedError,
  RefreshTokenParameters,
  UsernameAndPasswordCredential,
  DocumentAndPasswordCredential,
} from '@integrations/auth';

import {
  ConfirmForgotPasswordParametersDto,
  ConfirmSignUpParametersDto,
  EmailAndPasswordCredentialDto,
  ForgotPasswordParametersDto,
  RefreshTokenParametersDto,
  ResendConfirmationCodeParametersDto,
  SignupParametersDto,
} from '../dtos/parameters';

import {
  InactiveUserError,
  PendingUserConfirmationError,
  PhoneAlreadyRegisteredError,
  UnauthorizedError,
  UserAlreadyRegisteredError,
  UserNotFoundError,
} from './error/authentication-service-error';
import { CreateUserParametersDto, UsersRepository } from '@modules/users';

/**
 * Application service responsible for coordinating authentication operations.
 *
 * This service acts as an orchestration layer between transport-level input
 * (DTOs) and the domain-level authentication contract ({@link Authenticatable}).
 *
 * Responsibilities:
 * - adapt incoming credential DTOs into domain credential objects,
 * - delegate authentication behavior to the injected {@link Authenticatable},
 * - avoid embedding provider-specific or infrastructure logic.
 *
 * This service must remain thin and free of business rules to ensure that
 * authentication behavior can evolve independently of the application layer.
 */
@Injectable()
export class AuthenticationService {
  // MARK: - Constructor

  /**
   * Creates a new {@link AuthenticationService}.
   *
   * @param authenticatable - A provider-agnostic authentication client responsible
   * for executing authentication operations (sign-in, sign-up, token refresh,
   * password recovery). The concrete implementation is injected at runtime to
   * preserve inversion of control and decouple the service from provider details.
   *
   * @param usersRepository - The repository for user data access operations.
   * This dependency is injected to abstract Prisma ORM details away from the service
   * and enable testability through mocking or alternative persistence implementations.
   */
  constructor(
    private readonly authenticatable: Authenticatable,
    private readonly usersRepository: UsersRepository,
    private readonly config: ConfigService,
  ) {}

  // MARK: - Instance methods

  /**
   * Confirms a password reset using a confirmation code.
   *
   * This method completes the password recovery flow by validating the
   * confirmation code and setting the new password for the account.
   *
   * This operation assumes that all input values have been validated and
   * normalized at the API boundary (e.g. lowercased and trimmed email).
   *
   * @param parameters - The parameters required to confirm the new password.
   *
   * @throws An error when the confirmation fails due to an invalid
   * code, expired code, invalid password, or an underlying provider failure.
   */
  async confirmForgotPassword(parameters: ConfirmForgotPasswordParametersDto): Promise<void> {
    return await this.authenticatable.confirmForgotPassword({
      username: parameters.email,
      newPassword: parameters.newPassword,
      confirmationCode: parameters.confirmationCode,
    });
  }

  /**
   * Confirms a newly created account using a confirmation code.
   *
   * completes the account verification process.
   * This method validates the confirmation code issued during sign-up and
   *
   * This operation assumes that all input values have been validated and
   * normalized at the API boundary (e.g. lowercased and trimmed email).
   *
   * @param parameters - The parameters required to confirm sign-up.
   *
   * @throws An error when confirmation fails due to an invalid
   * or expired code, an invalid request state, or an underlying provider failure.
   */
  async confirmSignUp(parameters: ConfirmSignUpParametersDto): Promise<void> {
    const user = await this.usersRepository.findByEmail(parameters.email);

    if (!user) throw new UserNotFoundError();
    if (user.status === UserStatus.ACTIVE) return;
    if (
      user.status !== UserStatus.PENDING_CONFIRMATION ||
      !user.cognitoSubject ||
      !user.providerRegistrationStartedAt ||
      (user as typeof user & { role: { type: RoleType } }).role.type !== RoleType.PATIENT
    ) {
      throw new UnauthorizedError();
    }

    try {
      await this.authenticatable.confirmSignUp({
        username: parameters.email,
        confirmationCode: parameters.confirmationCode,
      });
    } catch (error) {
      if (error instanceof UserAlreadyConfirmedError) throw new UnauthorizedError();
      throw error;
    }

    const transitioned = await this.usersRepository.transitionProvisioningStatus(
      user.id,
      UserStatus.PENDING_CONFIRMATION,
      UserStatus.ACTIVE,
      RoleType.PATIENT,
      user.cognitoSubject,
    );
    if (transitioned) return;

    const currentUser = await this.usersRepository.findByEmail(parameters.email);
    if (
      currentUser?.status === UserStatus.ACTIVE &&
      currentUser.deletedAt === null &&
      currentUser.cognitoSubject === user.cognitoSubject
    )
      return;
    throw new SignUpError('The account could not be activated after confirmation.');
  }

  /**
   * Decodes a JWT token into a normalized access token payload.
   *
   * This method delegates decoding to the authentication provider and
   * maps the normalized payload into the application contract.
   *
   * @param accessToken - The JWT token to decode (access or ID token).
   * @returns A simplified payload containing expiration and username (email).
   */
  async decode(accessToken: string): Promise<AccessTokenPayload> {
    const payload = await this.authenticatable.decode(accessToken, 'access');

    return {
      sub: payload.sub,
      expiresIn: new Date(payload.exp).toISOString(),
      username: payload.email,
      sessionId: payload.sessionId,
    };
  }

  /**
   * Initiates the password recovery flow for a user account.
   *
   * This method triggers the delivery of a password recovery confirmation code
   * to the configured delivery channel (e.g. email or SMS), without revealing
   * whether the account exists.
   *
   * This operation assumes that the email has been validated and normalized
   * at the API boundary.
   *
   * @param parameters - The parameters required to initiate password recovery.
   *
   * @throws An error when the operation fails due to provider
   * errors or invalid request state.
   */
  async forgotPassword(parameters: ForgotPasswordParametersDto): Promise<void> {
    const user = await this.usersRepository.findByEmail(parameters.email);

    if (!user) throw new UnauthorizedError();

    return await this.authenticatable.forgotPassword(parameters.email);
  }

  /**
   * Resends an account confirmation code.
   *
   * This method delegates the resend operation to the underlying
   * authentication provider and maps any provider-specific errors
   * into application-level authentication errors.
   *
   * Security considerations:
   * - This operation must not reveal whether the account exists.
   * - A successful execution does not guarantee that a code was sent.
   * - Errors are intentionally mapped to generic authentication failures
   *   to prevent account enumeration.
   *
   * This operation assumes that all input values have already been
   * validated and normalized at the API boundary.
   *
   * @param parameters - The parameters required to resend the
   * confirmation code.
   *
   * @throws An error when the resend operation fails due
   * to provider errors, rate limiting, or invalid request state.
   */
  async resendConfirmationCode(parameters: ResendConfirmationCodeParametersDto): Promise<void> {
    const user = await this.usersRepository.findByEmail(parameters.email);

    if (!user) throw new UnauthorizedError();

    return await this.authenticatable.resendConfirmationCode(parameters.email);
  }

  /**
   * Refreshes authentication tokens using a previously issued refresh token.
   *
   * Cognito refresh uses the provider-managed opaque refresh token and does not
   * require the previous ID token to remain valid. Newly issued Cognito tokens
   * are validated before the linked local user and account status are checked.
   *
   * @param parameters - The parameters required to refresh the auth session.
   * @returns A new authentication token bundle.
   *
   * @throws UnauthorizedError when the user does not exist.
   * @throws InactiveUserError when the user is inactive.
   * @throws PendingUserConfirmationError when the user is not yet confirmed.
   * @throws An error when the provider rejects the refresh token.
   */
  async refreshToken(parameters: RefreshTokenParametersDto): Promise<AuthToken> {
    const provider = this.config.getOrThrow<'local' | 'cognito'>('AUTH_PROVIDER');
    const refreshTokenParameters: RefreshTokenParameters = {
      username: '',
      refreshToken: parameters.refreshToken,
    };

    const token = await this.authenticatable.refreshToken(refreshTokenParameters);
    if (provider !== 'cognito') return token;

    const accessPayload = await this.authenticatable.decode(token.accessToken, 'access');
    const idPayload = await this.authenticatable.decode(token.idToken, 'id');
    if (accessPayload.sub !== idPayload.sub) throw new UnauthorizedError();

    const user = await this.usersRepository.findByCognitoSubject(accessPayload.sub);
    if (!user || user.status !== UserStatus.ACTIVE || user.deletedAt !== null) {
      throw new UnauthorizedError();
    }

    return token;
  }

  /**
   * Authenticates a user using email and password credentials.
   *
   * This method validates that the user exists in the application database,
   * then delegates credential verification to the authentication provider.
   *
   * On success, it returns the persisted {@link User} entity together with a
   * newly issued {@link AuthToken} bundle.
   *
   * @param credential - The validated sign-in credentials.
   * @returns The authenticated user and token bundle.
   *
   * @throws UnauthorizedException when the user does not exist in the application
   * database or credentials cannot be validated.
   * @throws An error when authentication fails due to provider errors
   * or other mapped authentication failures.
   */
  async signIn(credential: EmailAndPasswordCredentialDto): Promise<SignInResult> {
    const provider = this.config.getOrThrow<'local' | 'cognito'>('AUTH_PROVIDER');
    if (
      provider === 'local' &&
      (!credential.documentType || !credential.documentNumber || !credential.role)
    ) {
      throw new UnauthorizedError();
    }
    if (provider === 'cognito') {
      if (!credential.email) throw new UnauthorizedError();

      const token = await this.authenticatable.signIn(
        new UsernameAndPasswordCredential(credential.email, credential.password),
      );
      const accessPayload = await this.authenticatable.decode(token.accessToken, 'access');
      const idPayload = await this.authenticatable.decode(token.idToken, 'id');
      if (accessPayload.sub !== idPayload.sub) throw new UnauthorizedError();

      const user = await this.usersRepository.findByCognitoSubject(accessPayload.sub);
      if (!user || user.email.toLowerCase() !== accessPayload.email.toLowerCase()) {
        throw new UnauthorizedError();
      }
      if (user.deletedAt !== null) throw new UnauthorizedError();
      if (user.status === UserStatus.INACTIVE) throw new InactiveUserError();
      if (user.status === UserStatus.PENDING_CONFIRMATION) {
        throw new PendingUserConfirmationError();
      }
      if (user.status !== UserStatus.ACTIVE) throw new UnauthorizedError();
      return { user, token };
    }

    const user = credential.email
      ? await this.usersRepository.findByEmail(credential.email)
      : await this.usersRepository.findByDocument(
          credential.documentType,
          credential.documentNumber,
        );

    if (!user) throw new UnauthorizedError();
    if (user.deletedAt !== null) throw new UnauthorizedError();
    if (user.status === UserStatus.INACTIVE) throw new InactiveUserError();
    if (user.status === UserStatus.PENDING_CONFIRMATION) throw new PendingUserConfirmationError();
    if (user.status !== UserStatus.ACTIVE) throw new UnauthorizedError();

    const userWithRole = user as typeof user & { role: { type: RoleType } };
    if (String(userWithRole.role.type).toLowerCase() !== String(credential.role)) {
      throw new UnauthorizedError();
    }

    const token = await this.authenticatable.signIn(
      new DocumentAndPasswordCredential(
        credential.documentType,
        credential.documentNumber,
        credential.role,
        credential.password,
      ),
    );
    return { user, token };
  }

  async signOut(accessToken?: string, refreshToken?: string): Promise<void> {
    const provider = this.config.getOrThrow<'local' | 'cognito'>('AUTH_PROVIDER');
    if (provider === 'cognito') {
      if (!refreshToken) throw new UnauthorizedError();
      await this.authenticatable.revoke(refreshToken);
      return;
    }

    const localProvider = this.authenticatable as Authenticatable & {
      revokeBySessionId?: (id: string, token?: string) => Promise<boolean>;
      revokeRefreshToken?: (token: string) => Promise<boolean>;
    };

    if (!accessToken) {
      if (!refreshToken) throw new UnauthorizedError();
      const revoked = await localProvider.revokeRefreshToken?.(refreshToken);
      if (!revoked) throw new UnauthorizedError();
      return;
    }

    try {
      const sessionId = (await this.authenticatable.decode(accessToken, 'access')).sessionId;
      if (!sessionId) throw new UnauthorizedError();

      const revoked = await localProvider.revokeBySessionId?.(sessionId, refreshToken);
      if (!revoked) throw new UnauthorizedError();
      return;
    } catch (error) {
      if (error instanceof DecodeTokenError) throw new UnauthorizedError();
      throw error;
    }
  }

  /**
   * Creates a new user account and initiates the authentication sign-up flow.
   *
   * This method orchestrates a two-step sign-up process:
   * 1. Creates the application-level user record.
   * 2. Registers the user with the authentication provider.
   *
   * If provider registration fails after the user record is created, the user
   * remains in PENDING_PROVIDER_REGISTRATION for a non-destructive retry.
   *
   * This operation assumes that all input parameters have already been validated
   * and normalized at the API boundary.
   *
   * @param parameters - The parameters required to create and register a new user.
   *
   * @throws An error when provider sign-up or database storage fails.
   */
  async signUp(parameters: SignupParametersDto): Promise<void> {
    const provider = this.config.getOrThrow<'local' | 'cognito'>('AUTH_PROVIDER');
    if (provider === 'local') {
      throw new UnauthorizedError('Public registration is disabled in local mode.');
    }

    if (parameters.roleType !== RoleType.PATIENT) {
      throw new UnauthorizedError('Public registration is limited to PATIENT.');
    }

    const email = parameters.email.trim().toLowerCase();
    const phone = parameters.phone.trim();
    const [existingUser, isPhoneRegistered] = await Promise.all([
      this.usersRepository.findByEmail(email),
      this.usersRepository.isPhoneRegistered(phone),
    ]);

    if (existingUser) {
      const existingUserWithRole = existingUser as typeof existingUser & {
        role?: { type: RoleType } | null;
      };
      if (existingUserWithRole.role?.type !== RoleType.PATIENT) {
        throw new UnauthorizedError('Public registration is limited to PATIENT.');
      }

      if (existingUser.status === UserStatus.ACTIVE)
        throw new UserAlreadyRegisteredError('The user already exists');

      if (existingUser.status === UserStatus.PENDING_CONFIRMATION) {
        if (!existingUser.cognitoSubject || !existingUser.providerRegistrationStartedAt) {
          throw new UnauthorizedError();
        }
        await this.authenticatable.resendConfirmationCode(email);
        return;
      }

      if (existingUser.status === UserStatus.PENDING_PROVIDER_REGISTRATION) {
        if (!existingUser.providerRegistrationStartedAt || !existingUser.cognitoSubject) {
          throw new UnauthorizedError();
        }
        await this.completeProviderRegistration(
          existingUser.id,
          email,
          parameters.password,
          true,
          existingUser.cognitoSubject,
        );
        return;
      }

      throw new UnauthorizedError();
    }

    if (isPhoneRegistered)
      throw new PhoneAlreadyRegisteredError('Phone number is already registered.');

    const createUserParameters: CreateUserParametersDto = {
      email,
      firstName: parameters.firstName,
      lastName: parameters.lastName,
      phone,
      roleType: parameters.roleType,
    };

    const user = await this.usersRepository.create(createUserParameters);

    await this.completeProviderRegistration(user.id, email, parameters.password, false);
  }

  private async completeProviderRegistration(
    userId: string,
    email: string,
    password: string,
    recoverExistingProviderUser: boolean,
    expectedCognitoSubject?: string,
  ): Promise<void> {
    let cognitoSubject: string | undefined;

    try {
      const evidence = await this.authenticatable.signUp({ username: email, password });
      if (evidence?.username !== email)
        throw new SignUpError('Invalid provider registration evidence.');
      cognitoSubject = evidence?.cognitoSubject;
    } catch (error) {
      if (!recoverExistingProviderUser || !(error instanceof UserAlreadyRegisteredError)) {
        throw error;
      }

      try {
        const token = await this.authenticatable.signIn(
          new UsernameAndPasswordCredential(email, password),
        );
        const accessPayload = await this.authenticatable.decode(token.accessToken, 'access');
        const idPayload = await this.authenticatable.decode(token.idToken, 'id');
        if (
          accessPayload.sub !== idPayload.sub ||
          accessPayload.email.toLowerCase() !== email.toLowerCase() ||
          !expectedCognitoSubject ||
          accessPayload.sub !== expectedCognitoSubject
        ) {
          throw new UnauthorizedError();
        }
        cognitoSubject = accessPayload.sub;
      } catch (signInError) {
        if (signInError instanceof UserIsNotConfirmedError) throw new UnauthorizedError();
        throw signInError;
      }
    }

    if (!cognitoSubject) {
      throw new SignUpError('The provider did not return a subject.');
    }

    if (cognitoSubject && !expectedCognitoSubject) {
      await this.usersRepository.linkVerifiedCognitoSubject({
        userId,
        cognitoSubject,
        registrationEmail: email,
      });
    }
    const transitioned = await this.usersRepository.transitionProvisioningStatus(
      userId,
      UserStatus.PENDING_PROVIDER_REGISTRATION,
      UserStatus.PENDING_CONFIRMATION,
      RoleType.PATIENT,
      cognitoSubject,
    );
    if (transitioned) return;

    const currentUser = await this.usersRepository.findById(userId);
    if (currentUser?.status === UserStatus.PENDING_CONFIRMATION) return;
    throw new SignUpError('The account could not be moved to confirmation state.');
  }
}
