import { Identifier, Entity } from "./entity";

// export type Result<T> = T & { id: Identifier, createdAt: Date; updatedAt: Date };
export type Result<T> = T & Entity;

type EntityFields<T> = {
  [K in keyof T as T[K] extends (...args: never[]) => unknown ? never : K]: T[K];
};

export type EntityField<T> = keyof EntityFields<T>;

export type ComparableFilter<V> = {
  not?: V | null;
  in?: readonly V[];
  notIn?: readonly V[];
  lt?: V;
  lte?: V;
  gt?: V;
  gte?: V;
};

export type StringFilter = ComparableFilter<string> & (
  | { contains: string; mode?: 'insensitive' }
  | { contains?: never; mode?: never }
);

export type BooleanFilter = {
  not?: boolean | null;
};

export type ListFilter<E> = {
  has?: E;
  hasSome?: readonly E[];
  hasEvery?: readonly E[];
  isEmpty?: boolean;
};

export type FieldFilter<V> =
  NonNullable<V> extends readonly (infer E)[] ? V | null | ListFilter<E>
  : NonNullable<V> extends string ? V | null | StringFilter
  : NonNullable<V> extends number | bigint | Date ? V | null | ComparableFilter<NonNullable<V>>
  : NonNullable<V> extends boolean ? V | null | BooleanFilter
  : V | null;

export type Filters<T> = { [K in EntityField<T>]?: FieldFilter<T[K]> } & {
  AND?: Filters<T> | readonly Filters<T>[];
  OR?: readonly Filters<T>[];
  NOT?: Filters<T> | readonly Filters<T>[];
};

export type SortOrder = 'asc' | 'desc' | 1 | -1 | 'ascending' | 'descending';

export type Sort<T> = { [K in EntityField<T>]?: SortOrder };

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

export type FieldSelection<T> =
  | { select?: readonly EntityField<T>[]; omit?: never }
  | { omit?: readonly EntityField<T>[]; select?: never };

export type QueryOptions<T> = FieldSelection<T> & {
  includeDeleted?: boolean;
};

export type FindOptions<T> = QueryOptions<T> & {
  sort?: Sort<T>;
};

export type WriteManyOptions = {
  includeDeleted?: boolean;
};

export interface FindByIdRepository<T> {
  findById(id: Identifier, options?: QueryOptions<T>): Promise<Result<T> | null>;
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
  update(id: Identifier, props: Partial<T>, options?: QueryOptions<T>): Promise<Result<T>>;
}

export interface UpdateOneRepository<T> {
  updateOne(filters: Filters<T>, props: Partial<T>, options?: QueryOptions<T>): Promise<Result<T> | null>;
}

export interface UpdateManyRepository<T> {
  updateMany(filters: Filters<T>, props: Partial<T>, options?: WriteManyOptions): Promise<number>;
}

export interface DisableRepository<T> {
  disable(id: Identifier): Promise<Result<T> | null>;
}

export interface RestoreRepository<T> {
  restore(id: Identifier): Promise<Result<T> | null>;
}

export interface DeleteRepository<T> {
  delete(id: Identifier): Promise<Result<T> | null>;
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
