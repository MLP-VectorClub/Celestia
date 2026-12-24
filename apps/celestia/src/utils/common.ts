import { range as _range, get, isPlainObject, omit } from 'lodash';
import { GetServerSidePropsContext } from 'next';

import { APP_HOST } from 'src/config';
import { HttpError } from 'src/services/http';
import { UnifiedErrorResponse, UnifiedErrorResponseTypes, isValidationErrorResponse } from 'src/types';
import { describeFailure, isPageFailure, recordFetchFailure } from 'src/utils/fetch-failure';
import { setResponseStatus } from 'src/utils/initial-prop-helpers';

export const sanitizePageParam = (value: string): number => {
  const page = parseInt(value, 10);
  if (isNaN(page) || page < 1) return 1;
  return page;
};
export const sanitizePageSizeParam =
  (values: number[]) =>
  (value: string): number => {
    const size = parseInt(value, 10);
    if (!values.includes(size)) return values[0];
    return size;
  };
export const sanitizeSearchParam = (value?: string): string => {
  if (typeof value !== 'string') return '';
  return value.trim();
};

/**
 * Clear way to make sure the first page does not show as a query param in the URL
 */
export const paginationParam = (page: number): number | undefined => (page === 1 ? undefined : page);

export const range = (start: number, end: number, step = 1): number[] => _range(start, end + step, step);

const httpStatusOf = (err: unknown): number | undefined =>
  typeof err === 'object' && err !== null && 'isHttpError' in err ? (err as HttpError).response?.status : undefined;

const mapHttpResponse = (err: HttpError | unknown): UnifiedErrorResponse => {
  const statusCode = httpStatusOf(err) ?? 0;
  switch (statusCode) {
    case 503: {
      const message = get(err, 'response.data.message') as unknown;
      if (get(err, 'response.data.readOnly') === true) {
        return { type: UnifiedErrorResponseTypes.READ_ONLY, message: typeof message === 'string' ? message : null };
      }
      return {
        type: UnifiedErrorResponseTypes.BACKEND_DOWN,
        message: typeof message === 'string' ? message : null,
      };
    }
    case 419:
      return { type: UnifiedErrorResponseTypes.MISSING_CSRF_TOKEN };
    case 401:
      return {
        type: UnifiedErrorResponseTypes.AUTHENTICATION_ERROR,
        ...(get(err, 'response.data.deviantArtRequired') === true ? { deviantArtRequired: true } : {}),
        ...(get(err, 'response.data.expired') === true ? { expired: true } : {}),
      };
    case 422: {
      const body = isValidationErrorResponse(err)
        ? err.response.data
        : {
            message: 'Could not find errors in response',
            errors: {},
          };
      return {
        type: UnifiedErrorResponseTypes.VALIDATION_ERROR,
        ...body,
      };
    }
    case 429: {
      const retryAfter = Number(get(err, 'response.headers.retry-after', NaN));
      return {
        type: UnifiedErrorResponseTypes.RATE_LIMITED,
        retryAfter,
      };
    }
    default: {
      const body = get(err, 'response.data') as unknown;
      const message = get(err, 'response.data.message') as unknown;
      if (typeof message === 'string') {
        return {
          type: UnifiedErrorResponseTypes.MESSAGE_ONLY,
          message,
          details: omit(isPlainObject(body) ? (body as Record<string, unknown>) : {}, 'message'),
        };
      }
      return {
        type: UnifiedErrorResponseTypes.UNKNOWN,
        payload: JSON.stringify(err, null, 2),
      };
    }
  }
};

export const httpResponseMapper = (err: HttpError | unknown): UnifiedErrorResponse => {
  const httpStatus = httpStatusOf(err);
  return { ...mapHttpResponse(err), ...(httpStatus ? { httpStatus } : {}) } as UnifiedErrorResponse;
};

// Always the configured host, never the browser's location: these URLs are canonical/share links,
// and rendering something different in the browser than on the server breaks hydration
export const assembleSeoUrl = (pathname?: string): string => `${APP_HOST}${pathname || ''}`;

export const handleDataFetchingError = (ctx: GetServerSidePropsContext, e: unknown): void => {
  const failure = describeFailure(e);
  const { retryAfter } = failure;
  // A page that needs a visitor who is signed in answers 403, as the old site did, whether the API says 401 or 403
  const status = failure.status === 401 ? 403 : failure.status;
  setResponseStatus(ctx, status);
  if (isPageFailure(status) && ctx.res) recordFetchFailure(ctx.res, { status, retryAfter });
  // Expected for visitors (missing page, not signed in, not allowed, rate limited) and not worth a log line each time
  if (![403, 404, 429].includes(status)) console.error(e instanceof Error && 'response' in e ? (e as HttpError).response : e);
};
