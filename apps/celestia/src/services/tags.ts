import { GetTagsAutocompleteResult, PostTagsRequest, PutTagsIdRequest, PutTagsIdSynonymRequest } from '@went.tf/mlp-vectorclub-api-types';

import http from 'src/services/http';

export type TagBody = Pick<PostTagsRequest, 'name' | 'type' | 'title'>;

/** Staff-only tag management. Flags are sent as 1 because Winterchilla used to read JSON `false` as truthy */
export class TagService {
  static create = (body: TagBody) => http.post<unknown>('/tags', body);

  static update = (id: number, body: Omit<PutTagsIdRequest, 'id'>) => http.put<unknown>(`/tags/${id}`, body);

  /** An in-use tag is only deleted when `sanityCheck` confirms it */
  static remove = (id: number, confirmed: boolean) =>
    http.delete<void>(`/tags/${id}`, { params: confirmed ? { sanityCheck: 1 } : undefined });

  static makeSynonym = (id: number, targetId: PutTagsIdSynonymRequest['targetId']) =>
    http.put<unknown>(`/tags/${id}/synonym`, { targetId });

  static removeSynonym = (id: number, keepTagged: boolean) =>
    http.delete<unknown>(`/tags/${id}/synonym`, { params: keepTagged ? { keepTagged: 1 } : undefined });

  /** Tags with the text in their name, most used first (at most 5) */
  static autocomplete = (s: string, not?: number) =>
    http.get<GetTagsAutocompleteResult>('/tags/autocomplete', { params: { s, ...(not ? { not } : {}) } });

  static recountUses = (tagIds: number[]) => http.post<unknown>('/tags/recount-uses', { tagIds });
}
