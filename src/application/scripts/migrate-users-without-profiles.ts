import 'reflect-metadata';
import 'dotenv/config';
import { container } from '../../core/dependency-injection';
import { UseCasesInstanceTokens } from '../../core/dependency-injection/tokens';
import { MigrateUsersWithoutProfiles } from '../../domains/v1/users/use-cases';
import { runScript } from './run-script';

runScript('access:migrate-users', () =>
  container.getInstance<MigrateUsersWithoutProfiles>(UseCasesInstanceTokens.MIGRATE_USERS_WITHOUT_PROFILES).execute(),
);
