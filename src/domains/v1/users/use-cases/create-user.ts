import { inject, injectable } from '../../../../core/dependency-injection';
import { UseCase } from '../../../../core/protocols';
import { Result } from '../../../../core/protocols/repository';
import {
  ContainerInstanceTokens,
  CryptographyContainerInstanceTokens,
} from '../../../../core/dependency-injection/tokens';
import { Crypto } from '../../../../data/protocols/cryptography';
import { Address, User } from '../entities';
import { UserService } from '../services';
import { ProfileService } from '../../profiles/services';
import { DEFAULT_PROFILE_KEY } from '../../profiles/helpers/constants';

@injectable()
export class CreateUser implements UseCase<CreateUser.Input, CreateUser.Output> {
  constructor(
    @inject(ContainerInstanceTokens.USER_SERVICE_V1) private readonly userService: UserService,
    @inject(ContainerInstanceTokens.PROFILE_SERVICE_V1) private readonly profileService: ProfileService,
    @inject(CryptographyContainerInstanceTokens.CRYPTO_HELPER) private readonly crypto: Crypto,
  ) {}

  async execute({ name, email, password, address }: CreateUser.Input): Promise<CreateUser.Output> {
    const defaultProfile = await this.profileService.findByKey(DEFAULT_PROFILE_KEY);

    const user = User.create({
      name,
      email,
      password: await this.crypto.encrypt(password),
      address,
      profiles: defaultProfile ? [String(defaultProfile.id)] : [],
    });

    return this.userService.register(user);
  }
}

declare namespace CreateUser {
  type Input = {
    name: string;
    email: string;
    password: string;
    address?: Address;
  }

  type Output = Result<User>;
}
