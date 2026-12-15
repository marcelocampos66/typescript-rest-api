import { ClientSession } from 'mongoose';
import { injectable } from '../../../../core/dependency-injection';
import contextStorage from '../../../../core/context/context-storage';
import { Identificator } from '../../../../core/protocols';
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

    return data && User.restore(data);
  }

  async hasUsersWithProfile(profileId: Identificator): Promise<boolean> {
    const user = await this.findOne({
      filters: { profiles: profileId },
      select: { _id: 1 },
    });

    return Boolean(user);
  }

  async findByEmailWithPassword(email: string): Promise<Result<User> | null> {
    return this.findOne({ filters: { email }, select: '+password' });
  }

  async assignProfileToUsersWithoutProfiles(profileId: Identificator): Promise<number> {
    const store = contextStorage.getStore() as { session?: ClientSession };

    const result = await this.model
      .updateMany(
        { profiles: { $exists: false } },
        { $set: { profiles: [profileId], updatedAt: new Date() } },
        { session: store?.session || null },
      )
      .exec();

    return result.modifiedCount;
  }

  async create(props: User): Promise<Result<User>> {
    const user = await super.create(props);
    if (user) delete user.password;

    return user;
  }
}
