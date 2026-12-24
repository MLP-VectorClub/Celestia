import {
  ApiKey,
  BrowserSession,
  GetNotificationsResult,
  PostUsersMeApiKeysRequest,
  PostUsersMeApiKeysResult,
  PostUsersMeSocketTokenResult,
} from '@went.tf/mlp-vectorclub-api-types';

import http from 'src/services/http';
import { UserPrefs } from 'src/types/api-alias';
import {
  AccountPasskey,
  IdentityProof,
  PasskeyCreationOptionsResponse,
  PostUsersMePasskeysRequest,
  TwoFactorSetup,
  TwoFactorStatus,
} from 'src/types/auth';

/**
 * Flags are sent as 1/0: the API reads JSON `false` as the (truthy) string "false" at the moment (reported to Winterchilla)
 */
export class AccountService {
  static setPreference = <K extends keyof UserPrefs>(userId: number, key: K, value: UserPrefs[K]) =>
    http.put<{ value: unknown }>(`/users/${userId}/preferences/${key}`, { value: typeof value === 'boolean' ? Number(value) : value });

  /** Every preference of the user (themselves or, for staff, anyone), defaults where nothing was set */
  static getPreferences = (userId: number) => http.get<Partial<UserPrefs>>(`/users/${userId}/preferences`);

  static getNotifications = () => http.get<GetNotificationsResult>('/notifications');

  /** A one time token for one connection to the websocket server, ask again for every (re)connection */
  static getSocketToken = () => http.post<PostUsersMeSocketTokenResult>('/users/me/socket-token');

  static markNotificationRead = (id: number) => http.post<void>(`/notifications/${id}/read`);

  /** The sessions of somebody else, for staff (the own ones come from `getSessions`) */
  static getSessionsOf = (userId: number) => http.get<{ sessions: BrowserSession[] }>(`/users/${userId}/sessions`);

  static deleteSessionOf = (userId: number, sessionId: string) => http.delete<void>(`/users/${userId}/sessions/${sessionId}`);

  /** Ends every session and access token of a user */
  static deleteSessionsOf = (userId: number) => http.delete<void>(`/users/${userId}/sessions`);

  static signOutEverywhere = () => http.post<void>('/users/signout', new URLSearchParams({ everywhere: '1' }));

  static syncDiscord = (userId: number) => http.post<void>(`/users/${userId}/discord/sync`);

  /** Binds the Discord account behind an OAuth `code` to the signed in user (`GET /users/oauth/signin/discord` is the redirect that leads to it) */
  static linkDiscord = (userId: number, code: string) => http.post<void>(`/users/${userId}/discord`, { code });

  static unlinkDiscord = (userId: number) => http.delete<void>(`/users/${userId}/discord`);

  /**
   * Luna's endpoint (Winterchilla's contract marks it internal, so there is no generated type). `currentPassword` is required when the
   * account already has a password. Every access token of the user is deleted on success, the visitor has to sign in again
   */
  static changePassword = (body: { currentPassword?: string; newPassword: string }) =>
    http.post<{ message: string }>('/users/me/password', body);

  /** Luna's e-mail change request (internal in Winterchilla's contract, so no generated type). `currentPassword` is needed for your own account */
  static requestEmailChange = (userId: number, body: { newEmail?: string; resend?: boolean; currentPassword?: string }) =>
    http.post<{ message: string }>(`/users/${userId}/email-changes`, { ...body, ...(body.resend ? { resend: 1 } : {}) });

  /** The link in the verification mail carries `hash` and `action`; `verify` sets the address, `block` puts it on the do-not-send list */
  static verifyEmail = (hash: string, action: 'verify' | 'block') =>
    http.post<{ message: string }>('/users/email/verify', { hash, action });

  /** The browsers the visitor is signed in on (Luna's own endpoint) */
  static getSessions = () => http.get<{ sessions: BrowserSession[] }>('/users/sessions');

  static deleteSession = (id: string) => http.delete<void>(`/users/sessions/${id}`);

  static getTwoFactor = () => http.get<TwoFactorStatus>('/users/me/two-factor');

  /** Starts setting up an authenticator app: the secret to scan. Nothing is asked at sign-in until `confirmTwoFactor` */
  static startTwoFactor = (proof: IdentityProof) => http.post<TwoFactorSetup>('/users/me/two-factor', proof);

  /** Turns two-factor authentication on with a code of the app, the recovery codes are in the answer and never shown again */
  static confirmTwoFactor = (code: string) => http.post<{ recoveryCodes: string[] }>('/users/me/two-factor/confirm', { code });

  static regenerateRecoveryCodes = (proof: IdentityProof) =>
    http.post<{ recoveryCodes: string[] }>('/users/me/two-factor/recovery-codes', proof);

  /** http sends the body of a DELETE only in `data` */
  static disableTwoFactor = (proof: IdentityProof) => http.delete<void>('/users/me/two-factor', { data: proof });

  static getApiKeys = () => http.get<ApiKey[]>('/users/me/api-keys');

  static createApiKey = (data: PostUsersMeApiKeysRequest) => http.post<PostUsersMeApiKeysResult>('/users/me/api-keys', data);

  static rotateApiKey = (id: number, proof: IdentityProof) => http.post<PostUsersMeApiKeysResult>(`/users/me/api-keys/${id}/rotate`, proof);

  static deleteApiKey = (id: number) => http.delete<void>(`/users/me/api-keys/${id}`);

  static getPasskeys = () => http.get<AccountPasskey[]>('/users/me/passkeys');

  static passkeyRegistrationOptions = (proof: IdentityProof) =>
    http.post<PasskeyCreationOptionsResponse>('/users/me/passkeys/options', proof);

  static registerPasskey = (data: PostUsersMePasskeysRequest) => http.post<AccountPasskey>('/users/me/passkeys', data);

  static renamePasskey = (id: number, name: string) => http.patch<AccountPasskey>(`/users/me/passkeys/${id}`, { name });

  static deletePasskey = (id: number, proof: IdentityProof) => http.delete<void>(`/users/me/passkeys/${id}`, { data: proof });
}
