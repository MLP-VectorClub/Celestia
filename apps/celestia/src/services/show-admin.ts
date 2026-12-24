import { GetShowPrefillResult, PostShowRequest, PostShowResult, PutShowIdRequest } from '@went.tf/mlp-vectorclub-api-types';

import http from 'src/services/http';

export type ShowBody = PostShowRequest;

/** Staff-only show management. `twoparter` is sent as 1/0 because Winterchilla used to read JSON `false` as truthy */
export class ShowAdminService {
  static prefill = () => http.get<GetShowPrefillResult>('/show/prefill');

  static create = (body: ShowBody) => http.post<PostShowResult>('/show', body);

  static update = (id: number, body: Omit<PutShowIdRequest, 'id'>) => http.put<void>(`/show/${id}`, body);

  static remove = (id: number) => http.delete<unknown>(`/show/${id}`);
}
