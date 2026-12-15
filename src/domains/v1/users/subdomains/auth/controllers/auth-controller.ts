import { injectable, inject } from '../../../../../../core/dependency-injection';
import { bind } from '../../../../../../core/decorators';
import { Controller } from '../../../../../../core/base';
import { SignIn } from '../use-cases';
import { UseCasesInstanceTokens } from '../../../../../../core/dependency-injection/tokens';
import { HttpStatusCode } from '../../../../../../core/helpers/http';

@injectable()
export class AuthController extends Controller {
  private readonly signIn: SignIn;

  constructor(
    @inject(UseCasesInstanceTokens.SIGN_IN) signIn: SignIn,
  ) {
    super();
    this.signIn = signIn;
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
}

declare namespace AuthController {
  type AuthRequest = {
    email: string;
    password: string;
  }
}
