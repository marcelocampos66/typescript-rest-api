import { NextFunction, Request, Response } from 'express';
import { HttpResponse, Controller, CacheOptions, RouteOptions } from '../../core/protocols';
import contextStorage from '../../core/context/context-storage';
import { TransactionHandler } from '../../data/protocols/database';
import { AuditAuthors } from '../../data/protocols/audit';

class RollbackSignal {
  constructor(public readonly httpResponse: HttpResponse) {}
}

const CACHEABLE_METHODS = ['GET', 'HEAD'];

function buildCacheControl(options: CacheOptions): string {
  if ('noStore' in options) {
    return 'no-store';
  }

  const { scope, maxAge, noCache, mustRevalidate, proxyRevalidate } = options;

  return [
    scope,
    maxAge !== undefined && `max-age=${maxAge}`,
    noCache && 'no-cache',
    mustRevalidate && 'must-revalidate',
    proxyRevalidate && 'proxy-revalidate',
  ]
    .filter(Boolean)
    .join(', ');
}

export const expressRouteAdapter = (
  controller: Controller,
  options?: RouteOptions,
  transactionHandler?: TransactionHandler,
) => {
  if (options?.transactional && !transactionHandler) {
    throw new Error('A transactional route requires a TransactionHandler');
  }

  return async (request: Request, response: Response, next: NextFunction) => {
    const httpRequest = {
      auth: request.auth ? request.auth : {},
      path: request.path,
      ...request.body,
      ...request.params,
      ...request.query,
    };

    const execute = async (): Promise<HttpResponse> => {
      const httpResponse = await controller(httpRequest);
      if (options?.transactional && httpResponse.statusCode >= 400) {
        throw new RollbackSignal(httpResponse);
      }

      return httpResponse;
    };

    try {
      const httpResponse = await contextStorage.store(
        { audit: { user: httpRequest.auth?.id || AuditAuthors.ANONYMOUS } },
        async () => {
          if (!options?.transactional) {
            return execute();
          }

          try {
            return await transactionHandler.run(execute);
          } catch (error) {
            if (error instanceof RollbackSignal) {
              return error.httpResponse;
            }
            throw error;
          }
        },
      );

      if (options?.cache && httpResponse.statusCode === 200 && CACHEABLE_METHODS.includes(request.method)) {
        response.setHeader('Cache-Control', buildCacheControl(options.cache));
      }

      response.status(httpResponse.statusCode).json(httpResponse.body);
    } catch (error) {
      next(error);
    }
  };
};
