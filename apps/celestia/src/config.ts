import { GuideName } from '@went.tf/mlp-vectorclub-api-types';
import { range } from 'lodash';

import http from 'src/services/http';
import { toPublicUrl } from 'src/utils/public-url';

export type AppI18nNamespaces =
  'about' | 'admin' | 'colorGuide' | 'common' | 'connection' | 'events' | 'oauth' | 'picker' | 'privacyPolicy' | 'show' | 'tools' | 'users';

export const APP_NAME = 'MLP Vector Club';
export const APP_DESCRIPTION = 'Handling requests, reservations & the Color Guide since 2015';
export const APP_HOST = process.env.NEXT_PUBLIC_FRONTEND_HOST as string;
export const API_HOST = process.env.NEXT_PUBLIC_BACKEND_HOST as string;

/** Greyed-out notices shown while the real ones load, so the content below does not jump. Set to how many notices the site usually has (none at the moment: 0 shows no placeholder) */
export const NOTICE_PLACEHOLDERS = 0;

export const GITHUB_URL = 'https://github.com/MLP-VectorClub/Celestia';
export const PROJECT_NAME = GITHUB_URL.split('/').pop();
export const BACKEND_GITHUB_URL = 'https://github.com/MLP-VectorClub/Luna';
export const BACKEND_PROJECT_NAME = BACKEND_GITHUB_URL.split('/').pop();
export const DEVIANTART_GROUP_URL = 'https://www.deviantart.com/mlp-vectorclub';
export const DEVIANTART_GROUP_NAME = 'MLP-VectorClub';
export const DISCORD_INVITE_LINK = 'https://discord.mlpvector.club';
export const DEV_EMAIL = 'mail@went.tf';

export const DEV_ENV = process.env.NODE_ENV !== 'production';
export const IS_CLIENT_SIDE = typeof window !== 'undefined';
/** The API's own address for people to open: https even where the server-side requests use http (see `toPublicUrl`) */
export const API_DOCS_URL = toPublicUrl(API_HOST) as string;

/**
 * Global prefix for all api calls, no trailing slash
 */
export const API_PREFIX = process.env.NEXT_PUBLIC_API_PREFIX || '';
http.defaults.baseURL = IS_CLIENT_SIDE ? API_PREFIX : process.env.NEXT_PUBLIC_BACKEND_HOST;

export const GUEST_AVATAR = '/img/guest.svg';

export const CSRF_COOKIE_NAME = 'XSRF-TOKEN';

export const GUIDE_NAMES: readonly GuideName[] = ['pony', 'eqg'] as const;

export const GUIDE_PAGE_SIZES: readonly number[] = range(7, 20 + 1);

export const DEFAULT_I18N_NAMESPACES: AppI18nNamespaces[] = ['common'];
