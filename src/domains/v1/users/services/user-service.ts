import { inject, injectable } from '../../../../core/dependency-injection';
import { Identifier } from '../../../../core/protocols';
import { Crypto } from '../../../../data/protocols/cryptography';
import { UserRepository } from '../repositories';
import { User, UserChanges } from '../entities';
import {
  ContainerInstanceTokens,
  CryptographyContainerInstanceTokens,
} from '../../../../core/dependency-injection/tokens';
import { Service } from '../../../../core/base';
import { Result } from '../../../../core/protocols/repository';
import { ConflictError, NotFoundError } from '../../../../core/errors';
import { UsersErrorMessages } from '../helpers/enums';

@injectable()
export class UserService extends Service<User> {
  private readonly crypto: Crypto;
  private readonly userRepository: UserRepository;

  constructor(
    @inject(ContainerInstanceTokens.USER_REPOSITORY_V1) userRepository: UserRepository,
    @inject(CryptographyContainerInstanceTokens.CRYPTO_HELPER) crypto: Crypto,
  ) {
    super(userRepository);
    this.userRepository = userRepository;
    this.crypto = crypto;
  }

  public async findByEmail(email: string) {
    return this.repository.findOne({ email });
  }

  public async findByEmailWithPassword(email: string) {
    return this.userRepository.findByEmailWithPassword(email);
  }

  public async hasUsersWithProfile(profileId: Identifier): Promise<boolean> {
    return this.userRepository.hasUsersWithProfile(profileId);
  }

  public async assignProfileToUsersWithoutProfiles(profileId: Identifier): Promise<number> {
    return this.repository.updateMany({ profiles: null }, { profiles: [profileId] });
  }

  public async register(user: User): Promise<Result<User>> {
    await this.ensureEmailAvailable(user.email);

    return this.repository.create(user);
  }

  public async updateUser(userId: Identifier, data: UserService.UpdateUserInput): Promise<void> {
    const user = await this.findUser(userId);

    if (data.email !== undefined && data.email !== user.email) {
      await this.ensureEmailAvailable(data.email);
    }

    const changes: UserChanges = { name: data.name, email: data.email };
    if (data.password !== undefined) {
      changes.password = await this.crypto.encrypt(data.password);
    }

    const applied = user.update(changes);
    if (Object.keys(applied).length) {
      await this.repository.update(userId, applied);
    }
  }

  public async assignProfiles(userId: Identifier, profileIds: Identifier[]): Promise<Result<User>> {
    const user = await this.findUser(userId);
    const profiles = user.assignProfiles(profileIds);

    return this.repository.update(userId, { profiles });
  }

  private async findUser(userId: Identifier): Promise<Result<User>> {
    const user = await super.findById(userId);
    if (!user) {
      throw new NotFoundError(UsersErrorMessages.notFound);
    }

    return user;
  }

  private async ensureEmailAvailable(email: string): Promise<void> {
    if (await this.findByEmail(email)) {
      throw new ConflictError(UsersErrorMessages.emailAlreadyRegistered);
    }
  }
}

declare namespace UserService {
  type UpdateUserInput = {
    name?: string;
    email?: string;
    password?: string;
  }
}
