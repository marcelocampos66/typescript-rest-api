import { container } from '../../core/dependency-injection';
import { registerCoreModule, registerDomainModule, registerInfraModule } from '../dependency-injection';
import { APP_NAME, MONGO_DB_NAME } from '../config/env';
import { DatabaseInstanceTokens, LoggerInstanceTokens } from '../../core/dependency-injection/tokens';
import { ClientProvider } from '../../data/protocols/database';
import { Logger } from '../../core/protocols';
import { AppError } from '../../core/errors';
import contextStorage from '../../core/context/context-storage';
import { scriptAuthor } from '../../data/protocols/audit';

export const runScript = async (name: string, work: () => Promise<unknown>): Promise<void> => {
  registerCoreModule();
  registerInfraModule();
  registerDomainModule();

  const logger = container.getInstance<Logger>(LoggerInstanceTokens.LOGGER);
  const clientProvider = container.getInstance<ClientProvider>(DatabaseInstanceTokens.CLIENT_PROVIDER);
  let exitCode = 0;

  try {
    await clientProvider.connect({ dbName: MONGO_DB_NAME, appName: `${APP_NAME}:${name}` });
    const result = await contextStorage.store({ audit: { user: scriptAuthor(name) } }, work);
    logger.info(`${name}: done`, { result });
  } catch (error) {
    exitCode = 1;
    if (error instanceof AppError) {
      logger.error(`${name}: ${error.message}`);
    } else {
      logger.error(`${name}: failed`, { error });
    }
  } finally {
    await clientProvider.disconnect().catch(() => undefined);
    process.exit(exitCode);
  }
};
