import { GetUsefulLinksSidebarResult } from '@went.tf/mlp-vectorclub-api-types';

import http from 'src/services/http';
import { Service } from 'src/services/service-class';
import { ENDPOINTS } from 'src/utils';

export class CoreService extends Service {
  static initCsrf = () => http.get<void>(ENDPOINTS.CSRF_INIT);

  getSidebarUsefulLinks = () => http.get<GetUsefulLinksSidebarResult>(ENDPOINTS.USEFUL_LINKS_SIDEBAR, this.getRequestOptions());
}
