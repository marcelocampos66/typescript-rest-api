import { inject, injectable } from '../../../../../../core/dependency-injection';
import { UseCase } from '../../../../../../core/protocols';
import {
  ContainerInstanceTokens,
  CryptographyContainerInstanceTokens,
} from '../../../../../../core/dependency-injection/tokens';
import { UnauthorizedError } from '../../../../../../core/errors';
import { Crypto, JwtCrypto } from '../../../../../../data/protocols/cryptography';
import { UserService } from '../../../services';
import { AuthErrorMessages } from '../helpers/enums';

const PASSWORD_PLACEHOLDER = 'no-user-placeholder';

@injectable()
export class SignIn implements UseCase<SignIn.Input, SignIn.Output> {
  private readonly userService: UserService;
  private readonly crypto: Crypto;
  private readonly jwtCrypto: JwtCrypto;

  constructor(
    @inject(ContainerInstanceTokens.USER_SERVICE_V1) userService: UserService,
    @inject(CryptographyContainerInstanceTokens.CRYPTO_HELPER) crypto: Crypto,
    @inject(CryptographyContainerInstanceTokens.JWT_CRYPTO_HELPER) jwtCrypto: JwtCrypto,
  ) {
    this.userService = userService;
    this.crypto = crypto;
    this.jwtCrypto = jwtCrypto;
  }

  async execute({ email, password }: SignIn.Input): Promise<SignIn.Output> {
    const user = await this.userService.findByEmailWithPassword(email);
    const passwordMatches = await this.crypto.compare(password, user?.password ?? PASSWORD_PLACEHOLDER);

    if (!user || !passwordMatches) {
      throw new UnauthorizedError(AuthErrorMessages.invalidCredentials);
    }

    const payload: TokenPayload = {
      id: String(user.id),
      email: user.email,
    };
    const accessToken = await this.jwtCrypto.encrypt(payload);

    return { accessToken };
  }
}

declare namespace SignIn {
  type Input = {
    email: string;
    password: string;
  }

  type Output = {
    accessToken: string;
  }
}
