import { inject, injectable } from '../../../../../../core/dependency-injection';
import { UseCase } from '../../../../../../core/protocols';
import {
  ContainerInstanceTokens,
  CryptographyContainerInstanceTokens,
} from '../../../../../../core/dependency-injection/tokens';
import { UnauthorizedError } from '../../../../../../core/errors';
import { Crypto } from '../../../../../../data/protocols/cryptography';
import { UserService } from '../../../services';
import { SessionCredentials, SessionService } from '../services';
import { AuthErrorMessages } from '../helpers/enums';

const PASSWORD_PLACEHOLDER = 'no-user-placeholder';

@injectable()
export class SignIn implements UseCase<SignIn.Input, SignIn.Output> {
  constructor(
    @inject(ContainerInstanceTokens.USER_SERVICE_V1) private readonly userService: UserService,
    @inject(ContainerInstanceTokens.SESSION_SERVICE_V1) private readonly sessionService: SessionService,
    @inject(CryptographyContainerInstanceTokens.CRYPTO_HELPER) private readonly crypto: Crypto,
  ) {}

  async execute({ email, password }: SignIn.Input): Promise<SignIn.Output> {
    const user = await this.userService.findByEmailWithPassword(email);
    const passwordMatches = await this.crypto.compare(password, user?.password ?? PASSWORD_PLACEHOLDER);

    if (!user || !passwordMatches) {
      throw new UnauthorizedError(AuthErrorMessages.invalidCredentials);
    }

    return this.sessionService.open(String(user.id));
  }
}

declare namespace SignIn {
  type Input = {
    email: string;
    password: string;
  }

  type Output = SessionCredentials;
}
