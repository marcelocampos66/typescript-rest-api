import { Identifier } from '../../../../core/protocols';
import { Repository, Result } from '../../../../core/protocols/repository';
import { User } from '../entities';

export interface UserRepository extends Repository<User> {
  hasUsersWithProfile(profileId: Identifier): Promise<boolean>;
  findByEmailWithPassword(email: string): Promise<Result<User> | null>;
}
