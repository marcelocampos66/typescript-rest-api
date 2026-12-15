import { Middleware, MiddlewareArgs, MiddlewareBinding, RouteConfig, Router } from '../protocols';
import { ROUTES_METADATA_KEY, RouteDefinition } from '../decorators';

export const use = <M extends Middleware>(middleware: M, ...args: MiddlewareArgs<M>): MiddlewareBinding => ({
  middleware,
  args,
});

export abstract class Routes {
  public register(router: Router): void {
    const routes: RouteDefinition[] = Reflect.getMetadata(ROUTES_METADATA_KEY, this.constructor) || [];

    routes.forEach(({ httpMethod, path, propertyKey }) => {
      const route = (this as unknown as Record<string | symbol, () => RouteConfig>)[propertyKey]();
      router[httpMethod](path, route);
    });
  }
}
