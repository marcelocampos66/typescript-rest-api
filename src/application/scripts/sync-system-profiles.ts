import 'reflect-metadata';
import 'dotenv/config';
import { container } from '../../core/dependency-injection';
import { UseCasesInstanceTokens } from '../../core/dependency-injection/tokens';
import { SyncSystemProfiles } from '../../domains/v1/profiles/use-cases';
import { runScript } from './run-script';

runScript('access:sync-profiles', () =>
  container.getInstance<SyncSystemProfiles>(UseCasesInstanceTokens.SYNC_SYSTEM_PROFILES).execute(),
);
