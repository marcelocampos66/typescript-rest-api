import { injectable } from '../../../../core/dependency-injection';
import { Identifier } from '../../../../core/protocols';
import { Result } from '../../../../core/protocols/repository';
import { User } from '../../../../domains/v1/users/entities';
import { UserRepository } from '../../../../domains/v1/users/repositories';
import { UserModel } from '../models';
import { MongoRepository, MongoResult } from './mongo-repository';

@injectable()
export class MongoUserRepository extends MongoRepository<User> implements UserRepository {
  constructor() {
    super(UserModel);
  }

  protected toDomain(document: MongoResult<User>): Result<User> {
    const data = super.toDomain(document);

    return data && User.restore({ ...data, profiles: data.profiles?.map(String) });
  }

  async hasUsersWithProfile(profileId: Identifier): Promise<boolean> {
    const user = await this.findOne({ profiles: { has: profileId } }, { select: ['id'] });

    return Boolean(user);
  }

  async findByEmailWithPassword(email: string): Promise<Result<User> | null> {
    return this.findOneWhere({ email }, { select: '+password' });
  }

  async create(props: User): Promise<Result<User>> {
    const user = await super.create(props);
    if (user) delete user.password;

    return user;
  }
}
