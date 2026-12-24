import {
  GetUserPrefsMeRequest,
  GetUserPrefsMeResult,
  GetUsersDaUsernameRequest,
  GetUsersDaUsernameResult,
  GetUsersIdRequest,
  GetUsersIdResult,
  GetUsersMeResult,
  GetUsersResult,
  PostUsersSignoutResult,
} from '@went.tf/mlp-vectorclub-api-types';

import http from 'src/services/http';
import { Service } from 'src/services/service-class';
import {
  GetUsersTokensResult,
  PasskeyRequestOptionsResponse,
  PostUsersSigninPasskeyRequest,
  PostUsersSigninResult,
  PostUsersSigninTwoFactorPasskeyRequest,
  PostUsersSigninTwoFactorRequest,
} from 'src/types/auth';
import { PostUsersOauthSigninProviderRequest, PostUsersOauthSigninProviderResult, PostUsersSigninRequest } from 'src/types/auth';
import { ENDPOINTS } from 'src/utils';

export class UserService extends Service {
  static getMe = () => http.get<GetUsersMeResult>(ENDPOINTS.USERS_ME);

  static getById = (data: GetUsersIdRequest) => http.get<GetUsersIdResult>(ENDPOINTS.USERS_BY_ID(data));

  static getByDaName = (data: GetUsersDaUsernameRequest) => http.get<GetUsersDaUsernameResult>(ENDPOINTS.USERS_BY_USERNAME(data));

  static signIn = (data: PostUsersSigninRequest) => http.post<PostUsersSigninResult>(ENDPOINTS.USERS_SIGNIN, data);

  /** Answers the challenge of `signIn` with a code or a recovery code */
  static signInTwoFactor = (data: PostUsersSigninTwoFactorRequest) =>
    http.post<Record<string, unknown>>(ENDPOINTS.USERS_SIGNIN_TWO_FACTOR, data);

  static twoFactorPasskeyOptions = (challenge: string) =>
    http.post<PasskeyRequestOptionsResponse>(ENDPOINTS.USERS_SIGNIN_TWO_FACTOR_PASSKEY_OPTIONS, { challenge });

  static signInTwoFactorPasskey = (data: PostUsersSigninTwoFactorPasskeyRequest) =>
    http.post<Record<string, unknown>>(ENDPOINTS.USERS_SIGNIN_TWO_FACTOR_PASSKEY, data);

  /** Options for signing in with a passkey alone, they hold for ten minutes and need no session */
  static passkeyOptions = () => http.post<PasskeyRequestOptionsResponse>(ENDPOINTS.USERS_SIGNIN_PASSKEY_OPTIONS, null);

  static signInPasskey = (data: PostUsersSigninPasskeyRequest) => http.post<Record<string, unknown>>(ENDPOINTS.USERS_SIGNIN_PASSKEY, data);

  /** Mails a link for choosing a new password; the answer is the same for any address */
  static forgotPassword = (email: string) => http.post<{ message: string }>(ENDPOINTS.USERS_PASSWORD_FORGOT, { email });

  /** Sets the new password with the token of the mailed link, which ends every session of the account */
  static resetPassword = (data: { token: string; newPassword: string }) =>
    http.post<{ message: string }>(ENDPOINTS.USERS_PASSWORD_RESET, data);

  static signInOauth = (data: PostUsersOauthSigninProviderRequest) =>
    http.post<PostUsersOauthSigninProviderResult>(ENDPOINTS.USERS_OAUTH_SIGNIN_PROVIDER(data), data);

  static signOut = () => http.post<PostUsersSignoutResult>(ENDPOINTS.USERS_SIGNOUT, null);

  static getTokens = () => http.post<GetUsersTokensResult>(ENDPOINTS.USERS_TOKENS);

  getPrefs = (data?: GetUserPrefsMeRequest) => http.get<GetUserPrefsMeResult>(ENDPOINTS.USER_PREFS_ME(data), this.getRequestOptions());

  static getList = () => http.get<GetUsersResult>(ENDPOINTS.USERS);
}
