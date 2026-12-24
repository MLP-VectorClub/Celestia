import { describe, expect, it } from 'vitest';

import { describeApiError, fieldErrors } from 'src/hooks/mutation';
import { HttpError } from 'src/services/http';
import { UnifiedErrorResponseTypes } from 'src/types';
import { httpResponseMapper } from 'src/utils/common';

const httpError = (status: number, data: unknown) => Object.assign(new HttpError('x'), { response: { status, data, headers: {} } });

describe('httpResponseMapper', () => {
  it('keeps the hints of a conflict next to its message', () => {
    expect(httpResponseMapper(httpError(409, { message: 'Reserver differs', retry: true }))).toEqual({
      type: UnifiedErrorResponseTypes.MESSAGE_ONLY,
      message: 'Reserver differs',
      details: { retry: true },
      httpStatus: 409,
    });
  });

  it('keeps the HTTP status of every kind of answer, and none when there was no answer', () => {
    expect(httpResponseMapper(httpError(404, { message: 'Not found' })).httpStatus).toBe(404);
    expect(httpResponseMapper(httpError(429, {}))).toMatchObject({ type: UnifiedErrorResponseTypes.RATE_LIMITED, httpStatus: 429 });
    expect(httpResponseMapper(httpError(503, {}))).toMatchObject({ type: UnifiedErrorResponseTypes.BACKEND_DOWN, httpStatus: 503 });
    expect(httpResponseMapper(httpError(503, { message: 'Read-only', readOnly: true }))).toMatchObject({
      type: UnifiedErrorResponseTypes.READ_ONLY,
      message: 'Read-only',
      httpStatus: 503,
    });
    expect(httpResponseMapper(new Error('boom'))).not.toHaveProperty('httpStatus');
  });
});

describe('describeApiError / fieldErrors', () => {
  it('words the read-only refusal differently from a service that is down', () => {
    const readOnly = httpResponseMapper(httpError(503, { message: 'Read-only', readOnly: true }));
    const down = httpResponseMapper(httpError(503, { message: 'Deploying, back in a moment' }));
    expect(describeApiError(readOnly)).toMatch(/read-only/);
    expect(describeApiError(down)).toBe('Deploying, back in a moment');
    expect(describeApiError(httpResponseMapper(httpError(503, {})))).toMatch(/not available/);
  });

  it('shows the first validation message and maps messages to fields', () => {
    const error = httpResponseMapper(
      httpError(422, { message: 'The given data was invalid.', errors: { imageUrl: ['Unsupported provider'] } })
    );
    expect(describeApiError(error)).toBe('Unsupported provider');
    expect(fieldErrors(error)).toEqual({ imageUrl: 'Unsupported provider' });
  });

  it('shows plain messages and has no fields for other errors', () => {
    const error = httpResponseMapper(httpError(409, { message: 'This post has not been reserved by anypony yet' }));
    expect(describeApiError(error)).toBe('This post has not been reserved by anypony yet');
    expect(fieldErrors(error)).toEqual({});
  });

  it('asks guests to sign in', () => {
    expect(describeApiError(httpResponseMapper(httpError(401, { message: 'Unauthorized' })))).toMatch(/sign in/i);
  });

  it('tells a two-factor challenge that ran out from a wrong code', () => {
    expect(httpResponseMapper(httpError(401, { message: 'expired', expired: true }))).toMatchObject({
      type: UnifiedErrorResponseTypes.AUTHENTICATION_ERROR,
      expired: true,
    });
    expect(httpResponseMapper(httpError(401, { message: 'That code is not right' }))).not.toHaveProperty('expired');
  });
});
