import { AsyncLocalStorage } from 'node:async_hooks';

class ContextStorage<T = unknown> {
  private readonly storage: AsyncLocalStorage<T> = new AsyncLocalStorage();

  public store<R>(state: T, callback: () => R): R {
    return this.storage.run(state, callback);
  }

  public getStore(): unknown | undefined {
    return this.storage.getStore();
  }
}

export default new ContextStorage();
