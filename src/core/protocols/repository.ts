import { Identificator, Entity } from "./entity";

// export type Result<T> = T & { id: Identificator, createdAt: Date; updatedAt: Date };
export type Result<T> = T & Entity;

type EntityFields<T> = {
  [K in keyof T as T[K] extends (...args: never[]) => unknown ? never : K]: T[K];
};

type FilterValue<V> = V | null | (NonNullable<V> extends readonly (infer E)[] ? E : never);

export type Filters<T> = { [K in keyof EntityFields<T>]?: FilterValue<T[K]> };

export type Projection<T> = { [K in keyof T]?: boolean } | unknown;

export type Populate =  unknown;

export type Sort<T> = { [K in keyof T]?: 'asc' | 'desc' | 1 | -1 | 'ascending' | 'descending' };

export type Page<T> = {
  data: T[];
  _pagination: {
    total: number;
    page: number;
    limit: number;
  };
};

export type PageRequest = {
  page: number;
  size: number;
};

export type QueryOptions<T> = {
  populate?: Populate;
  select?: Projection<T>;
  includeDeleted?: boolean;
};

export type FindOptions<T> = QueryOptions<T> & {
  sort?: Sort<T>;
};

export type WriteManyOptions = {
  includeDeleted?: boolean;
};

export interface FindByIdRepository<T> {
  findById(id: Identificator, options?: QueryOptions<T>): Promise<Result<T> | null>;
}

export interface ListRepository<T> {
  list(filters?: Filters<T>, options?: FindOptions<T>): Promise<Result<T>[]>;
}

export interface PaginateRepository<T> {
  paginate(filters: Filters<T>, page: PageRequest, options?: FindOptions<T>): Promise<Page<Result<T>>>;
}

export interface FindOneRepository<T> {
  findOne(filters?: Filters<T>, options?: FindOptions<T>): Promise<Result<T> | null>;
}

export interface CreateRepository<T> {
  create(props: T): Promise<Result<T>>;
}

export interface CreateManyRepository<T> {
  createMany(props: T[]): Promise<Result<T>[]>;
}

export interface UpdateRepository<T> {
  update(id: Identificator, props: Partial<T>, options?: QueryOptions<T>): Promise<Result<T>>;
}

export interface UpdateOneRepository<T> {
  updateOne(filters: Filters<T>, props: Partial<T>, options?: QueryOptions<T>): Promise<Result<T> | null>;
}

export interface UpdateManyRepository<T> {
  updateMany(filters: Filters<T>, props: Partial<T>, options?: WriteManyOptions): Promise<number>;
}

export interface DisableRepository<T> {
  disable(id: Identificator): Promise<Result<T> | null>;
}

export interface RestoreRepository<T> {
  restore(id: Identificator): Promise<Result<T> | null>;
}

export interface DeleteRepository<T> {
  delete(id: Identificator): Promise<Result<T> | null>;
}

export interface Repository<T>
  extends FindByIdRepository<T>,
    ListRepository<T>,
    PaginateRepository<T>,
    FindOneRepository<T>,
    CreateRepository<T>,
    CreateManyRepository<T>,
    UpdateRepository<T>,
    UpdateOneRepository<T>,
    UpdateManyRepository<T>,
    DisableRepository<T>,
    RestoreRepository<T>,
    DeleteRepository<T> {}
