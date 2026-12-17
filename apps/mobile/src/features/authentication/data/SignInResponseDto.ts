/** Roles that the Backend can return in `roleType`; an account without a role arrives as `''`. */
export type RoleTypeDto = 'PATIENT' | 'PARAMEDIC' | 'DRIVER' | 'ADMIN' | '';

/** Response of `POST /sign-in` (Backend `SignInResponseDto`). It never leaves `data`. */
export type SignInResponseDto = {
  user: {
    id: string;
    email: string;
    firstName: string;
    lastName: string;
    phone: string;
    roleType: RoleTypeDto;
  };
  token: {
    accessToken: string;
    expiresIn: string;
    idToken: string;
    refreshToken: string;
  };
};
