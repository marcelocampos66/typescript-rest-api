import { inject, injectable } from '../../core/dependency-injection';
import { Middleware, PermissionResolver } from '../protocols';
import { httpResponse, HttpStatusCode } from '../helpers/http';
import { AuthorizationInstanceTokens } from '../dependency-injection/tokens';
import { hasPermissions } from '../authorization';
import { AuthorizationMiddlewareErrors } from '../helpers/enums';

@injectable()
export class AuthorizationMiddleware<P extends string = string> implements Middleware {
  constructor(
    @inject(AuthorizationInstanceTokens.PERMISSION_RESOLVER) private readonly permissionResolver: PermissionResolver,
  ) {}

  public async handle(request: AuthorizationMiddleware.Request, required: readonly P[]) {
    if (!request.auth?.id) {
      return httpResponse(HttpStatusCode.UNAUTHORIZED, { message: AuthorizationMiddlewareErrors.MISSING_AUTH });
    }

    const granted = await this.permissionResolver.getPermissions(request.auth.id);
    if (!hasPermissions(granted, required)) {
      return httpResponse(HttpStatusCode.FORBIDDEN, { message: AuthorizationMiddlewareErrors.INSUFFICIENT_PERMISSIONS });
    }

    return httpResponse(HttpStatusCode.OK);
  }
}

export namespace AuthorizationMiddleware {
  export type Request = {
    auth?: Payload;
  }
}
