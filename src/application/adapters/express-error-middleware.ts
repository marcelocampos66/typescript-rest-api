import { Request, Response, NextFunction, ErrorRequestHandler } from 'express';
import { AppError } from '../../core/errors';
import { errorToHttpResponse } from '../../core/helpers/http';
import { Logger } from '../../core/protocols';

type ExpressHttpError = Error & { status?: number; statusCode?: number };

export const createExpressErrorMiddleware = (logger: Logger): ErrorRequestHandler => (
  error: ExpressHttpError,
  request: Request,
  response: Response,
  _next: NextFunction,
) => {
  if (error instanceof AppError) {
    const { statusCode, body } = errorToHttpResponse(error);
    return response.status(statusCode).json(body);
  }

  const frameworkStatus = error?.status ?? error?.statusCode;
  if (typeof frameworkStatus === 'number' && frameworkStatus >= 400 && frameworkStatus < 500) {
    return response.status(frameworkStatus).json({ message: error.message });
  }

  logger.error(`Unhandled error on ${request.method} ${request.originalUrl}`, {
    name: error?.name,
    message: error?.message,
    stack: error?.stack,
  });

  const { statusCode, body } = errorToHttpResponse(error);
  return response.status(statusCode).json(body);
};
