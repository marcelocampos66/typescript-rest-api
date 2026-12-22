import 'reflect-metadata';
import 'dotenv/config';
import { container } from '../../core/dependency-injection';
import { UseCasesInstanceTokens } from '../../core/dependency-injection/tokens';
import { ValidationError } from '../../core/errors';
import { GrantAdmin } from '../../domains/v1/users/use-cases';
import { runScript } from './run-script';

const email = process.argv[2];

runScript('access:grant-admin', async () => {
  if (!email) {
    throw new ValidationError('Usage: npm run access:grant-admin -- <email>');
  }

  return container.getInstance<GrantAdmin>(UseCasesInstanceTokens.GRANT_ADMIN).execute({ email });
});
