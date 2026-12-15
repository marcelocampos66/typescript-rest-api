import { injectable } from '../../../../core/dependency-injection';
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

}
