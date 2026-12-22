import { Controller } from './controller';
import { Middleware } from './middleware';

export type CacheOptions =
  | { noStore: true }
  | {
      scope: 'public' | 'private';
      maxAge?: number;
      noCache?: boolean;
      mustRevalidate?: boolean;
      proxyRevalidate?: boolean;
    };

export type RouteOptions = {
  transactional?: boolean;
  cache?: CacheOptions;
}

export type MiddlewareBinding = {
  middleware: Middleware;
  args: unknown[];
}

export type RouteConfig = {
  middlewares?: MiddlewareBinding[];
  controller: Controller;
  options?: RouteOptions;
}

export interface Router {
  get(path: string, route: RouteConfig): void;
  post(path: string, route: RouteConfig): void;
  put(path: string, route: RouteConfig): void;
  patch(path: string, route: RouteConfig): void;
  delete(path: string, route: RouteConfig): void;
  head(path: string, route: RouteConfig): void;
}
