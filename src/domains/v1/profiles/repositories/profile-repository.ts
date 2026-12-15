import { Identificator } from '../../../../core/protocols';
import { Repository, Result } from '../../../../core/protocols/repository';
import { Profile } from '../entities';

export interface ProfileRepository extends Repository<Profile> {
  listByIds(ids: Identificator[]): Promise<Result<Profile>[]>;
  upsertSystemProfile(profile: Profile): Promise<Result<Profile>>;
}
