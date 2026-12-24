import { GetAboutConnectionResult, GetAboutMembersResult } from '@went.tf/mlp-vectorclub-api-types';

import http from 'src/services/http';
import { Service } from 'src/services/service-class';
import { ENDPOINTS } from 'src/utils';

export class AboutService extends Service {
  static getConnection = () => http.get<GetAboutConnectionResult>(ENDPOINTS.CONNECTION_INFO);

  static getMembers = () => http.get<GetAboutMembersResult>(ENDPOINTS.MEMBERS);
}
