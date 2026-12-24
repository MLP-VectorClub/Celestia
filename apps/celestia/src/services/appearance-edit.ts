import {
  DeleteAppearancesIdContentsRequest,
  DeleteAppearancesIdPinResult,
  DeleteAppearancesIdSpriteResult,
  GetAppearancesIdCutieMarksResult,
  GetAppearancesIdMetadataResult,
  GetAppearancesIdTagsResult,
  GuideName,
  PostAppearancesIdPinResult,
  PostAppearancesIdSanitizeSvgResult,
  PostAppearancesIdSpriteResult,
  PostAppearancesRequest,
  PostAppearancesResult,
  PutAppearancesIdCutieMarksRequest,
  PutAppearancesIdRequest,
  PutAppearancesIdResult,
} from '@went.tf/mlp-vectorclub-api-types';

import http from 'src/services/http';

export class AppearanceEditService {
  static create = (data: PostAppearancesRequest) => http.post<PostAppearancesResult>('/appearances', data);

  static getMetadata = (id: number) => http.get<GetAppearancesIdMetadataResult>(`/appearances/${id}/metadata`);

  /**
   * The API moves the appearance to a personal guide when `guide` is left out (reported to Winterchilla), so the current guide is always sent
   */
  static update = (id: number, data: Omit<PutAppearancesIdRequest, 'id'>) => http.put<PutAppearancesIdResult>(`/appearances/${id}`, data);

  static remove = (id: number) => http.delete<void>(`/appearances/${id}`);

  /** Selectively clears parts of an appearance, what to clear goes in the body */
  static clear = (id: number, data: Omit<DeleteAppearancesIdContentsRequest, 'id'>) =>
    http.delete<void>(`/appearances/${id}/contents`, { data });

  static pin = (id: number) => http.post<PostAppearancesIdPinResult>(`/appearances/${id}/pin`);

  static unpin = (id: number) => http.delete<DeleteAppearancesIdPinResult>(`/appearances/${id}/pin`);

  static getTags = (id: number) => http.get<GetAppearancesIdTagsResult>(`/appearances/${id}/tags`);

  static setTags = (id: number, tags: string, origTags: string) => http.put<void>(`/appearances/${id}/tags`, { tags, origTags });

  static uploadSprite = (id: number, file: File) => {
    const body = new FormData();
    body.append('sprite', file);
    return http.post<PostAppearancesIdSpriteResult>(`/appearances/${id}/sprite`, body);
  };

  static removeSprite = (id: number) => http.delete<DeleteAppearancesIdSpriteResult>(`/appearances/${id}/sprite`);

  static getCutieMarks = (id: number) => http.get<GetAppearancesIdCutieMarksResult>(`/appearances/${id}/cutie-marks`);

  static setCutieMarks = (id: number, cutieMarks: PutAppearancesIdCutieMarksRequest['cutieMarks']) =>
    http.put<void>(`/appearances/${id}/cutie-marks`, { cutieMarks });

  /** Sanitizes an uploaded SVG, the returned `svgdata` is what `setCutieMarks` expects for a new or replaced file */
  static sanitizeSvg = (id: number, file: File) => {
    const body = new FormData();
    body.append('file', file);
    return http.post<PostAppearancesIdSanitizeSvgResult>(`/appearances/${id}/sanitize-svg`, body);
  };

  /** `list` is every appearance ID of the guide in the new order, the API stores each ID's position */
  static reorderGuide = (guide: GuideName, list: number[]) =>
    http.put<unknown>('/appearances/order', { guide, list, ordering: 'relevance' });
}
