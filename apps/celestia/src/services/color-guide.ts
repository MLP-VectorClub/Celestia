import {
  GetAppearancesAutocompleteRequest,
  GetAppearancesAutocompleteResult,
  GetAppearancesFullRequest,
  GetAppearancesFullResult,
  GetAppearancesIdLocateRequest,
  GetAppearancesIdLocateResult,
  GetAppearancesIdRequest,
  GetAppearancesIdResult,
  GetAppearancesPinnedRequest,
  GetAppearancesPinnedResult,
  GetAppearancesRequest,
  GetAppearancesResult,
  GetColorGuideMajorChangesRequest,
  GetColorGuideMajorChangesResult,
  GetColorGuideResult,
} from '@went.tf/mlp-vectorclub-api-types';

import http from 'src/services/http';
import { Service } from 'src/services/service-class';
import { SpriteColorCheck } from 'src/types/sprite-colors';
import { ENDPOINTS } from 'src/utils';

export class ColorGuideService extends Service {
  getAppearance = (data: GetAppearancesIdRequest & { token?: string }) =>
    http.get<GetAppearancesIdResult>(ENDPOINTS.APPEARANCE(data), this.getRequestOptions());

  getSpriteColors = (data: { id: number; token?: string }) =>
    http.get<SpriteColorCheck>(ENDPOINTS.APPEARANCE_SPRITE_COLORS(data), this.getRequestOptions());

  /** The sprite as merged outlines, for drawing it inline */
  getSpriteSvg = (data: { id: number; token?: string }) =>
    http.get<string>(ENDPOINTS.APPEARANCE_IMAGE({ id: data.id, type: 'sprite', format: 'svg', token: data.token }), {
      ...this.getRequestOptions(),
      responseType: 'text',
    });

  getAppearances = (data: GetAppearancesRequest) => http.get<GetAppearancesResult>(ENDPOINTS.APPEARANCES(data), this.getRequestOptions());

  getIndexData = () => http.get<GetColorGuideResult>(ENDPOINTS.GUIDE_INDEX, this.getRequestOptions());

  getFullList = (data: GetAppearancesFullRequest) =>
    http.get<GetAppearancesFullResult>(ENDPOINTS.APPEARANCES_FULL(data), this.getRequestOptions());

  getPinnedAppearances = (data: GetAppearancesPinnedRequest) =>
    http.get<GetAppearancesPinnedResult>(ENDPOINTS.APPEARANCES_PINNED(data), this.getRequestOptions());

  getAutocompleteAppearances = (data: GetAppearancesAutocompleteRequest) =>
    http.get<GetAppearancesAutocompleteResult>(ENDPOINTS.APPEARANCES_AUTOCOMPLETE(data), this.getRequestOptions());

  getMajorChanges = (data: GetColorGuideMajorChangesRequest) =>
    http.get<GetColorGuideMajorChangesResult>(ENDPOINTS.GUIDE_MAJOR_CHANGES(data), this.getRequestOptions());

  getAppearanceLocation = (data: GetAppearancesIdLocateRequest) =>
    http.get<GetAppearancesIdLocateResult>(ENDPOINTS.APPEARANCE_LOCATE(data), this.getRequestOptions());
}
