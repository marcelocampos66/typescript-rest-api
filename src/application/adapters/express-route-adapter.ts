import { NextFunction, Request, Response } from 'express';
import crypto from 'node:crypto';
import { HttpResponse, Controller, CacheOptions, RouteOptions } from '../../core/protocols';
import contextStorage from '../../core/context/context-storage';
import { TransactionHandler } from '../../data/protocols/database';
import { AuditAuthors } from '../../data/protocols/audit';

class RollbackSignal {
  constructor(public readonly httpResponse: HttpResponse) {}
}

function setCacheHeaders(response: Response, body: any, options: CacheOptions): boolean {
  const {
    maxAge,
    type,
    revalidate = 'no-revalidate',
  } = options;

  const bodyRaw = typeof body === 'object' ? JSON.stringify(body) : body;

  if (bodyRaw) {
    const hash = crypto.createHash('sha256').update(bodyRaw).digest('base64');

    if (response.req.headers['if-none-match'] === hash) {
      response.status(304).end(); // Not Modified
      return true;
    }

    response.setHeader('ETag', hash);
  }

  const revalidateFlag =
    revalidate === 'no-revalidate' ? '' : `, ${revalidate}`;

  let noCacheFlag = '';

  switch (options.noCacheType) {
    case 'no-store':
      noCacheFlag = ', no-store';
      break;
    case 'no-cache':
      noCacheFlag = ', no-cache';
      break;
    case 'both':
      noCacheFlag = ', no-store, no-cache';
      break;
  }

  response.setHeader(
    'Cache-Control',
    `${type}, max-age=${maxAge}${revalidateFlag}${noCacheFlag}`
  );

  return false;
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

      if (httpResponse.statusCode === 200 && options?.cache) {
        const isCached = setCacheHeaders(response, httpResponse.body, options.cache);
        if (isCached) return;
      }

      response.status(httpResponse.statusCode).json(httpResponse.body);
    } catch (error) {
      next(error);
    }
  };
};
