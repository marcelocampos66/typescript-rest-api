import { HttpResponse } from './';

export interface Middleware<T = unknown> {
  handle(httpRequest: T, ...args: unknown[]): Promise<HttpResponse>;
}

export type MiddlewareArgs<M extends Middleware> =
  Parameters<M['handle']> extends [unknown, ...infer Args] ? Args : never;
