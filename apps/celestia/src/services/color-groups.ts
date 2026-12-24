import {
  GetAppearancesIdColorGroupsOrderResult,
  GetColorGroupsIdResult,
  PostAppearancesIdTemplateResult,
  PostColorGroupsRequest,
  PutColorGroupsIdRequest,
} from '@went.tf/mlp-vectorclub-api-types';

import http from 'src/services/http';

/** Responses of the write endpoints carry rendered HTML next to the ID, only the ID is used, the lists are refetched */
export type ColorGroupBody = Pick<PostColorGroupsRequest, 'label' | 'colors' | 'major' | 'reason'>;

export class ColorGroupService {
  static get = (id: number) => http.get<GetColorGroupsIdResult>(`/color-groups/${id}`);

  static create = (appearanceId: number, data: ColorGroupBody) =>
    http.post<{ id?: number | string }>('/color-groups', { appearanceId, ...data });

  static update = (id: number, data: Pick<PutColorGroupsIdRequest, 'label' | 'colors' | 'major' | 'reason'>) =>
    http.put<{ id?: number | string }>(`/color-groups/${id}`, data);

  static remove = (id: number) => http.delete<void>(`/color-groups/${id}`);

  static getOrder = (appearanceId: number) =>
    http.get<GetAppearancesIdColorGroupsOrderResult>(`/appearances/${appearanceId}/color-groups/order`);

  static setOrder = (appearanceId: number, cgs: number[]) => http.put<unknown>(`/appearances/${appearanceId}/color-groups/order`, { cgs });

  static applyTemplate = (appearanceId: number) => http.post<PostAppearancesIdTemplateResult>(`/appearances/${appearanceId}/template`);
}
