import { ClientSession } from 'mongoose';
import { injectable } from '../../../../core/dependency-injection';
import contextStorage from '../../../../core/context/context-storage';
import { Identificator } from '../../../../core/protocols';
import { Result } from '../../../../core/protocols/repository';
import { Profile } from '../../../../domains/v1/profiles/entities';
import { ProfileRepository } from '../../../../domains/v1/profiles/repositories';
import { ProfileModel } from '../models';
import { MongoRepository, MongoResult } from './mongo-repository';

@injectable()
export class MongoProfileRepository extends MongoRepository<Profile> implements ProfileRepository {
  constructor() {
    super(ProfileModel);
  }

  protected toDomain(document: MongoResult<Profile>): Result<Profile> {
    const data = super.toDomain(document);

    return data && Profile.restore(data);
  }

  async listByIds(ids: Identificator[]): Promise<Result<Profile>[]> {
    if (!ids.length) {
      return [];
    }

    return this.list({ filters: { _id: { $in: ids } } });
  }

  async upsertSystemProfile(profile: Profile): Promise<Result<Profile>> {
    const store = contextStorage.getStore() as { session?: ClientSession };

    const document = await this.model
      .findOneAndUpdate(
        { key: profile.key, isSystem: true },
        {
          $set: {
            name: profile.name,
            description: profile.description,
            permissions: profile.permissions,
            deleted: false,
            updatedAt: new Date(),
          },
          $setOnInsert: { key: profile.key, isSystem: true, createdAt: new Date() },
          $unset: { deletedAt: 1 },
        },
        { upsert: true, new: true, session: store?.session || null },
      )
      .lean()
      .exec();

    return this.toDomain(document as never);
  }
}
