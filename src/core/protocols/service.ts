import { Identificator } from './entity';
import { Filters, FindOptions, Page, PageRequest, QueryOptions, Result } from './repository';

export interface FindByIdService<T> {
  findById(id: Identificator, options?: QueryOptions<T>): Promise<Result<T> | null>;
}

export interface ListService<T> {
  list(filters?: Filters<T>, options?: FindOptions<T>): Promise<Result<T>[]>;
}

export interface PaginateService<T> {
  paginate(filters: Filters<T>, page: PageRequest, options?: FindOptions<T>): Promise<Page<Result<T>>>;
}

export interface FindOneService<T> {
  findOne(filters?: Filters<T>, options?: FindOptions<T>): Promise<Result<T> | null>;
}

export interface CreateService<T> {
  create(props: T): Promise<Result<T>>;
}

export interface UpdateService<T> {
  update(id: Identificator, props: Partial<T>, options?: QueryOptions<T>): Promise<Result<T>>;
}

export interface DisableService<T> {
  disable(id: Identificator): Promise<Result<T> | null>;
}

export interface RestoreService<T> {
  restore(id: Identificator): Promise<Result<T> | null>;
}

export interface DeleteService<T> {
  delete(id: Identificator): Promise<Result<T> | null>;
}
