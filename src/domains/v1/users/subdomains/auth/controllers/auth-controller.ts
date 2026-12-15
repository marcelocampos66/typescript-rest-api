import { injectable, inject } from '../../../../../../core/dependency-injection';
import { bind } from '../../../../../../core/decorators';
import { Controller } from '../../../../../../core/base';
import { RefreshSession, SignIn, SignOut, SignOutEverywhere } from '../use-cases';
import { UseCasesInstanceTokens } from '../../../../../../core/dependency-injection/tokens';
import { HttpStatusCode } from '../../../../../../core/helpers/http';

@injectable()
export class AuthController extends Controller {
  constructor(
    @inject(UseCasesInstanceTokens.SIGN_IN) private readonly signIn: SignIn,
    @inject(UseCasesInstanceTokens.REFRESH_SESSION) private readonly refreshSession: RefreshSession,
    @inject(UseCasesInstanceTokens.SIGN_OUT) private readonly signOut: SignOut,
    @inject(UseCasesInstanceTokens.SIGN_OUT_EVERYWHERE) private readonly signOutEverywhere: SignOutEverywhere,
  ) {
    super();
  }

  @bind
  public async auth(request: AuthController.AuthRequest) {
    try {
      const { email, password } = request;
      const result = await this.signIn.execute({ email, password });

      return this.httpResponse(HttpStatusCode.OK, result);
    } catch (error) {
      return this.handleError(error);
    }
  }

  @bind
  public async refresh(request: AuthController.RefreshRequest) {
    try {
      const result = await this.refreshSession.execute({ refreshToken: request.refreshToken });

      return this.httpResponse(HttpStatusCode.OK, result);
    } catch (error) {
      return this.handleError(error);
    }
  }

  @bind
  public async logout(request: AuthController.AuthenticatedRequest) {
    try {
      await this.signOut.execute({ userId: request.auth.id, sessionId: request.auth.sid });

      return this.httpResponse(HttpStatusCode.NO_CONTENT, null);
    } catch (error) {
      return this.handleError(error);
    }
  }

  @bind
  public async logoutAll(request: AuthController.AuthenticatedRequest) {
    try {
      await this.signOutEverywhere.execute({ userId: request.auth.id });

      return this.httpResponse(HttpStatusCode.NO_CONTENT, null);
    } catch (error) {
      return this.handleError(error);
    }
  }
}

declare namespace AuthController {
  type AuthRequest = {
    email: string;
    password: string;
  }

  type RefreshRequest = {
    refreshToken: string;
  }

  type AuthenticatedRequest = {
    auth: Payload;
  }
}
