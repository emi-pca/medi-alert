/** Roles that the Backend can return in `roleType`; an account without a role arrives as `''`. */
export type RoleTypeDto = 'PATIENT' | 'PARAMEDIC' | 'DRIVER' | 'ADMIN' | '';

/** Backend `UserResponseDto`, returned by `POST /sign-in` and `GET /users/me`. */
export type UserResponseDto = {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  phone: string;
  roleType: RoleTypeDto;
};

/** Backend `AuthenticationTokenResponseDto`, returned by `POST /sign-in` and `POST /refresh-token`. */
export type AuthenticationTokenResponseDto = {
  accessToken: string;
  /** ISO 8601 date and time at which the access token expires. */
  expiresIn: string;
  idToken: string;
  refreshToken: string;
};

/** Body of `POST /refresh-token` (Backend `RefreshTokenParametersDto`). */
export type RefreshTokenRequestDto = {
  idToken: string;
  refreshToken: string;
};

/** Response of `POST /sign-in` (Backend `SignInResponseDto`). These types never leave `data`. */
export type SignInResponseDto = {
  user: UserResponseDto;
  token: AuthenticationTokenResponseDto;
};
