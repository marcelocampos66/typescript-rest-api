import { Express, Router as ExpressRouter } from 'express';
import { readdir } from 'node:fs/promises';
import { join, sep } from 'node:path';
import { APP_NAME } from '../application/config/env';
import { ExpressRouterAdapter } from '../application/adapters';
import { container } from '../core/dependency-injection';
import { DatabaseInstanceTokens } from '../core/dependency-injection/tokens';
import { Routes } from '../core/base';
import { TransactionHandler } from '../data/protocols/database';

const deepReadDir = async (dirPath: string) => await Promise.all(
  (await readdir(dirPath, { withFileTypes: true })).map(async (dirent) => {
    const path = join(dirPath, dirent.name)
    return dirent.isDirectory() ? await deepReadDir(path) : path
  }),
)

const isRoutesFile = (file: string) => file.split(sep).includes('routes') && !file.endsWith('.map');

export default async (app: Express): Promise<void> => {
  const transactionHandler = container.getInstance<TransactionHandler>(DatabaseInstanceTokens.TRANSACTION_HANDLER);
  const routersByVersion = new Map<string, ExpressRouterAdapter>();

  const files = (await deepReadDir(join(__dirname, '../domains'))).flat(Number.POSITIVE_INFINITY) as string[];

  for (const file of files.filter(isRoutesFile)) {
    const filePath = file.split(sep);
    const version = filePath[filePath.indexOf('domains') + 1];

    if (!routersByVersion.has(version)) {
      const expressRouter = ExpressRouter();
      app.use(`/${APP_NAME}/${version}`, expressRouter);
      routersByVersion.set(version, new ExpressRouterAdapter(expressRouter, transactionHandler));
    }

    const RoutesClass = (await import(file)).default;
    container.getInstance<Routes>(RoutesClass).register(routersByVersion.get(version));
  }
}
