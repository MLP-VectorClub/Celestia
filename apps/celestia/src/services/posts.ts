import {
  DeletePostsIdFinishResult,
  DeletePostsIdReservationResult,
  GetPostsIdReloadResult,
  PostPostsCheckImageResult,
  PostPostsIdApprovalResult,
  PostPostsIdReservationRequest,
  PostPostsIdReservationResult,
  PostPostsRequest,
  PostPostsResult,
  PostShowIdVoteResult,
  PutPostsIdFinishRequest,
} from '@went.tf/mlp-vectorclub-api-types';

import http from 'src/services/http';

export type CreatePostBody = PostPostsRequest;

/** `allowOverwriteReserver` is read by the controller but missing from the documented finish body (reported to Winterchilla) */
export class PostService {
  static create = (data: CreatePostBody) => http.post<PostPostsResult>('/posts', data);

  static checkImage = (imageUrl: string) => http.post<PostPostsCheckImageResult>('/posts/check-image', { imageUrl });

  static reserve = (id: number, data?: Omit<PostPostsIdReservationRequest, 'id'>) =>
    http.post<PostPostsIdReservationResult>(`/posts/${id}/reservation`, data);

  /** Checks the images of a post after one of them failed to load (may mark the post broken or replace a moved Derpibooru image) */
  static reload = (id: number) => http.get<GetPostsIdReloadResult>(`/posts/${id}/reload`);

  static unreserve = (id: number) => http.delete<DeletePostsIdReservationResult>(`/posts/${id}/reservation`);

  static finish = (id: number, data: Omit<PutPostsIdFinishRequest, 'id'> & { allowOverwriteReserver?: boolean }) =>
    http.put<void>(`/posts/${id}/finish`, data);

  static unfinish = (id: number, unbind = false) =>
    http.delete<DeletePostsIdFinishResult>(`/posts/${id}/finish`, { params: unbind ? { unbind: 1 } : undefined });

  static approve = (id: number) => http.post<PostPostsIdApprovalResult>(`/posts/${id}/approval`);

  static unapprove = (id: number) => http.delete<void>(`/posts/${id}/approval`);

  static deleteRequest = (id: number) => http.delete<void>(`/posts/requests/${id}`);

  /** Only fields that are sent and differ from the stored value change */
  static update = (id: number, data: { label?: string | null; type?: 'chr' | 'obj' | 'bg' }) => http.put<void>(`/posts/${id}`, data);

  static changeImage = (id: number, imageUrl: string) => http.put<unknown>(`/posts/${id}/image`, { imageUrl });

  static unbreak = (id: number) => http.post<unknown>(`/posts/${id}/unbreak`);

  /** Staff only: adds an already finished reservation for the deviation's author */
  static addReservation = (showId: number, deviation: string) => http.post<unknown>('/posts/reservations', { showId, deviation });

  static vote = (showId: number, vote: number) => http.post<PostShowIdVoteResult>(`/show/${showId}/vote`, { vote });
}
