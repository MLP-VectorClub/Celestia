import {
  GetAdminLogsIdResult,
  GetAdminLogsRequest,
  GetAdminLogsResult,
  GetAdminPcgAppearancesResult,
  GetNoticesRequest,
  GetNoticesResult,
  GetUsefulLinksResult,
  PostNoticesRequest,
} from '@went.tf/mlp-vectorclub-api-types';

import http from 'src/services/http';

export type SiteSettingKey = 'reservation_rules' | 'about_reservations' | 'dev_role_label';
export type PcgAppearancesResult = GetAdminPcgAppearancesResult;
export type UsefulLinkBody = { label: string; url: string; title?: string; minRole: string };

/** Staff-only site administration */
export class AdminService {
  static logs = (params: GetAdminLogsRequest) => http.get<GetAdminLogsResult>('/admin/logs', { params });

  /** Not in the contract of the old site, Luna's own endpoint */
  static pcgAppearances = (params: { page: number }) => http.get<PcgAppearancesResult>('/admin/pcg-appearances', { params });

  static logDetails = (id: number) => http.get<GetAdminLogsIdResult>(`/admin/logs/${id}`);

  static notices = (params: GetNoticesRequest) => http.get<GetNoticesResult>('/notices', { params });

  static createNotice = (body: PostNoticesRequest) => http.post<unknown>('/notices', body);

  static updateNotice = (id: number, body: PostNoticesRequest) => http.put<unknown>(`/notices/${id}`, body);

  static deleteNotice = (id: number) => http.delete<void>(`/notices/${id}`);

  static usefulLinks = () => http.get<GetUsefulLinksResult>('/useful-links');

  static createUsefulLink = (body: UsefulLinkBody) => http.post<unknown>('/useful-links', body);

  static updateUsefulLink = (id: number, body: UsefulLinkBody) => http.put<void>(`/useful-links/${id}`, body);

  static deleteUsefulLink = (id: number) => http.delete<void>(`/useful-links/${id}`);

  /** The API takes the new order as one comma separated string of IDs */
  static orderUsefulLinks = (ids: number[]) => http.put<void>('/useful-links/order', { list: ids.join(',') });

  static getSetting = (key: SiteSettingKey) => http.get<{ value: string }>(`/settings/${key}`);

  static setSetting = (key: SiteSettingKey, value: string) => http.put<unknown>(`/settings/${key}`, { value });

  /** Developer only: rebuilds the search table of the color guide (Postgres) */
  static reindexColorGuide = () => http.post<{ message: string }>('/color-guide/reindex');

  /** Developer only: the whole color guide as one JSON document */
  static exportColorGuide = () => http.get<Blob>('/color-guide/export', { responseType: 'blob' });
}
