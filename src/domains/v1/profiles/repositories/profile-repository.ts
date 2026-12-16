import { Identifier } from '../../../../core/protocols';
import { Repository, Result } from '../../../../core/protocols/repository';
import { Profile } from '../entities';

export interface ProfileRepository extends Repository<Profile> {
  listByIds(ids: Identifier[]): Promise<Result<Profile>[]>;
}
