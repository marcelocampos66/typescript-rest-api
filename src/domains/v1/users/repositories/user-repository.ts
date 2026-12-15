import { Identificator } from '../../../../core/protocols';
import { Repository, Result } from '../../../../core/protocols/repository';
import { User } from '../entities';

export interface UserRepository extends Repository<User> {
  hasUsersWithProfile(profileId: Identificator): Promise<boolean>;
  findByEmailWithPassword(email: string): Promise<Result<User> | null>;
  assignProfileToUsersWithoutProfiles(profileId: Identificator): Promise<number>;
}
