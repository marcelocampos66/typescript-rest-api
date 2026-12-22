export interface DependencyInjection {
  register(dependencyToken: string, dependency: any): void;

  registerSingleton(dependencyToken: string, dependency: any): void;

  registerInstance<T>(dependencyToken: string, instance: T): void;

  getInstance<T>(dependencyToken: string | (new (...args: any[]) => T)): T;
}
