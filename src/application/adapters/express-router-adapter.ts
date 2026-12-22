import { Router as ExpressRouter, RequestHandler } from 'express';
import { RouteConfig, Router } from '../../core/protocols';
import { TransactionHandler } from '../../data/protocols/database';
import { expressMiddlewareAdapter } from './express-middleware-adapter';
import { expressRouteAdapter } from './express-route-adapter';

export class ExpressRouterAdapter implements Router {
  constructor(
    private readonly router: ExpressRouter,
    private readonly transactionHandler: TransactionHandler,
  ) {}

  get(path: string, route: RouteConfig): void {
    this.router.get(path, this.toHandlers(route));
  }

  post(path: string, route: RouteConfig): void {
    this.router.post(path, this.toHandlers(route));
  }

  put(path: string, route: RouteConfig): void {
    this.router.put(path, this.toHandlers(route));
  }

  patch(path: string, route: RouteConfig): void {
    this.router.patch(path, this.toHandlers(route));
  }

  delete(path: string, route: RouteConfig): void {
    this.router.delete(path, this.toHandlers(route));
  }

  head(path: string, route: RouteConfig): void {
    this.router.head(path, this.toHandlers(route));
  }

  private toHandlers({ middlewares = [], controller, options }: RouteConfig): RequestHandler[] {
    return [
      ...middlewares.map(({ middleware, args }) => expressMiddlewareAdapter(middleware, ...args)),
      expressRouteAdapter(controller, options, this.transactionHandler),
    ] as RequestHandler[];
  }
}
