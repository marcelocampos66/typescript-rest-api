import { Repository, Result } from '../../../../core/protocols/repository';
import { User } from '../entities';

export interface UserRepository extends Repository<User> {
  hasUsersWithProfile(profileId: string): Promise<boolean>;
  findByEmailWithPassword(email: string): Promise<Result<User> | null>;
}
