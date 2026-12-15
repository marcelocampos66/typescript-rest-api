import { Request, Response, NextFunction } from 'express'
import { HttpResponse, Middleware, MiddlewareArgs } from '../../core/protocols';
import { HttpStatusCode } from '../../core/helpers/http';

export const expressMiddlewareAdapter = <M extends Middleware>(middleware: M, ...args: MiddlewareArgs<M>) => {
  return async (request: Request, response: Response, next: NextFunction) => {
    try {
      const httpRequest = {
        accessToken: request.headers?.['authorization'],
        ...(request.headers || {}),
        ...(request.auth && { auth: request.auth }),
        ...(request.body && { body: request.body }),
        ...(request.params && { params: request.params }),
        ...(request.query && { query: request.query }),
      }
    
      const httpResponse: HttpResponse = await middleware.handle(httpRequest, ...args);
    
      if (httpResponse.statusCode === HttpStatusCode.OK) {
        Object.assign(request, httpResponse.body || {});
        next()
      } else {
        response.status(httpResponse.statusCode).json(httpResponse.body);
      }
    } catch (error) {
      next(error);
    }
  }
}
