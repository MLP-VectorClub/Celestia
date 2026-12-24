import { GetShowRequest, GetShowResult } from '@went.tf/mlp-vectorclub-api-types';

import http from 'src/services/http';
import { Service } from 'src/services/service-class';
import { ENDPOINTS } from 'src/utils';

export class ShowService extends Service {
  static getIndex = (data: GetShowRequest) => http.get<GetShowResult>(ENDPOINTS.SHOW(data));
}
