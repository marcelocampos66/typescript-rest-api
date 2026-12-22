import { HttpResponse } from '../../protocols';
import {
  AppError,
  ConflictError,
  ExternalServiceError,
  ForbiddenError,
  NotFoundError,
  UnauthorizedError,
  ValidationError,
} from '../../errors';
import { HttpStatusCode, httpResponse } from './index';

type ErrorClass = abstract new (...args: any[]) => AppError;

export const INTERNAL_ERROR_MESSAGE = 'Internal server error';

const STATUS_BY_ERROR: ReadonlyArray<[ErrorClass, HttpStatusCode]> = [
  [ValidationError, HttpStatusCode.BAD_REQUEST],
  [UnauthorizedError, HttpStatusCode.UNAUTHORIZED],
  [ForbiddenError, HttpStatusCode.FORBIDDEN],
  [NotFoundError, HttpStatusCode.NOT_FOUND],
  [ConflictError, HttpStatusCode.CONFLICT],
];

export const errorToHttpResponse = (error: unknown): HttpResponse => {
  if (error instanceof ExternalServiceError) {
    return httpResponse(
      error.unreachable ? HttpStatusCode.SERVICE_UNAVAILABLE : HttpStatusCode.BAD_GATEWAY,
      { message: 'External service request failed' },
    );
  }

  const match = STATUS_BY_ERROR.find(([ErrorType]) => error instanceof ErrorType);
  if (match) {
    return httpResponse(match[1], { message: (error as AppError).message });
  }

  return httpResponse(HttpStatusCode.INTERNAL_SERVER_ERROR, { message: INTERNAL_ERROR_MESSAGE });
};
