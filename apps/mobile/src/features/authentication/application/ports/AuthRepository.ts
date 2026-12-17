import type { SignInCredentials, SignedInAccount } from '../models/AuthModels';

/**
 * Access to the authentication service. Implementations reject with a
 * `SignInError`; the role check against the selected role is done by
 * `useSignIn`, not by the repository.
 */
export interface AuthRepository {
  signIn(credentials: SignInCredentials): Promise<SignedInAccount>;
}
