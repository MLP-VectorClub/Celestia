import { GetUsersIdPersonalGuidePointsResult, PutUsersIdRoleRequest, PutUsersIdRoleResult } from '@went.tf/mlp-vectorclub-api-types';

import http from 'src/services/http';

/** Staff tools of the profile page. The API answers 200 `{alreadyIn: true}` for an unchanged role and 204 otherwise */
export class UserAdminService {
  static setRole = (id: number, value: PutUsersIdRoleRequest['value']) =>
    http.put<PutUsersIdRoleResult | undefined>(`/users/${id}/role`, { value });

  /** Whether the user has a free personal guide slot (the API answers with an error that says why not) */
  static checkSlots = (id: number) => http.get<unknown>(`/users/${id}/personal-guide/slots`);

  static getPoints = (id: number) => http.get<GetUsersIdPersonalGuidePointsResult>(`/users/${id}/personal-guide/points`);

  static grantPoints = (id: number, body: { amount: number; comment?: string }) =>
    http.post<void>(`/users/${id}/personal-guide/points`, body);

  static recalculateHistory = (id: number) => http.post<void>(`/users/${id}/personal-guide/point-history/recalculation`);

  /** Staff: forget the cached contribution counts of a profile */
  static purgeContributionsCache = (id: number) => http.delete<void>(`/users/${id}/contributions/cache`);
}
