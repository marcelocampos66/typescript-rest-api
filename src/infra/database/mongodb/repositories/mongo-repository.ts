import { Model, ProjectionType, ClientSession, Types, FilterQuery, PopulateOptions, SortOrder } from 'mongoose';
import {
  CreateRepository,
  CreateManyRepository,
  FindOneRepository,
  Result,
  FindByIdRepository,
  ListRepository,
  PaginateRepository,
  Page,
  UpdateRepository,
  UpdateOneRepository,
  UpdateManyRepository,
  DeleteRepository,
  DisableRepository,
  RestoreRepository,
  Filters,
  FindOptions,
  PageRequest,
  QueryOptions,
  WriteManyOptions,
  EntityField,
} from '../../../../core/protocols/repository';
import { Identifier } from '../../../../core/protocols/entity';
import contextStorage from '../../../../core/context/context-storage';

export type MongoFilterQuery<T> = FilterQuery<T>;
export type MongoPopulate = string | string[] | PopulateOptions | PopulateOptions[];
export type MongoProjection<T> = ProjectionType<T>;
export type MongoResult<T> = T & { _id: Types.ObjectId, __v: number, createdAt: Date; updatedAt: Date };
export type MongoSort = Record<string, SortOrder>;
export type MongoQueryOptions<T> = {
  populate?: MongoPopulate;
  select?: MongoProjection<T> | string;
  sort?: MongoSort;
  includeDeleted?: boolean;
};

const COMPARISON_OPERATORS: Record<string, string> = {
  not: '$ne',
  in: '$in',
  notIn: '$nin',
  lt: '$lt',
  lte: '$lte',
  gt: '$gt',
  gte: '$gte',
};

const FILTER_OPERATORS = new Set([
  ...Object.keys(COMPARISON_OPERATORS),
  'contains',
  'mode',
  'has',
  'hasSome',
  'hasEvery',
  'isEmpty',
]);

type FilterObject = Record<string, unknown>;

class MongoBaseRepositoryHelpers {
  static formatDocument<T>(document: MongoResult<T>): Result<T> {
    if (!document) return;
    const { _id, __v, ...documentData } = document;

    return {
      ...documentData,
      id: _id === undefined ? undefined : String(_id),
    } as Result<T>
  }
}

export class MongoRepository<T> implements FindByIdRepository<T>, ListRepository<T>, PaginateRepository<T>, FindOneRepository<T>, CreateRepository<T>, CreateManyRepository<T>, UpdateRepository<T>, UpdateOneRepository<T>, UpdateManyRepository<T>, DisableRepository<T>, RestoreRepository<T>, DeleteRepository<T> {
  constructor(protected model: Model<T>) {}

  protected toDomain(document: MongoResult<T>): Result<T> {
    if (!document) return;
    return MongoBaseRepositoryHelpers.formatDocument<T>(document);
  }

  protected deletedFilter(includeDeleted?: boolean) {
    return { deleted: { $in: [null, false, includeDeleted] } };
  }

  protected toMongoFilter(filters: Filters<T> = {} as Filters<T>): MongoFilterQuery<T> {
    return this.translateFilters(filters as FilterObject) as MongoFilterQuery<T>;
  }

  private translateFilters(filters: FilterObject): FilterObject {
    const query: FilterObject = {};
    const and: FilterObject[] = [];

    for (const [key, value] of Object.entries(filters)) {
      if (value === undefined) continue;

      if (key === 'AND') {
        and.push(...this.toFilterList(value).map((filter) => this.translateFilters(filter)));
      } else if (key === 'OR') {
        const or = this.toFilterList(value).map((filter) => this.translateFilters(filter));
        and.push(or.length ? { $or: or } : { _id: { $in: [] } });
      } else if (key === 'NOT') {
        const not = this.toFilterList(value).map((filter) => this.translateFilters(filter));
        if (not.length) and.push({ $nor: not });
      } else if (this.isOperatorObject(value)) {
        const condition = this.translateOperators(value);
        if (Object.keys(condition).length) query[this.toMongoField(key)] = condition;
      } else {
        query[this.toMongoField(key)] = value;
      }
    }

    return and.length ? { ...query, $and: and } : query;
  }

  private translateOperators(operators: FilterObject): FilterObject {
    const condition: FilterObject = {};
    const all: unknown[] = [];

    for (const [operator, value] of Object.entries(operators)) {
      if (value === undefined) continue;

      if (operator in COMPARISON_OPERATORS) {
        condition[COMPARISON_OPERATORS[operator]] = value;
      } else if (operator === 'contains') {
        condition.$regex = this.escapeRegex(String(value));
        if (operators.mode === 'insensitive') condition.$options = 'i';
      } else if (operator === 'has') {
        all.push(value);
      } else if (operator === 'hasEvery') {
        all.push(...(value as unknown[]));
      } else if (operator === 'hasSome') {
        condition.$in = value;
      } else if (operator === 'isEmpty') {
        Object.assign(condition, value ? { $size: 0 } : { $exists: true, $not: { $size: 0 } });
      }
    }

    if (all.length) condition.$all = all;

    return condition;
  }

  private isOperatorObject(value: unknown): value is FilterObject {
    if (value === null || typeof value !== 'object' || Array.isArray(value)) return false;

    const prototype = Object.getPrototypeOf(value);
    if (prototype !== Object.prototype && prototype !== null) return false;

    return Object.keys(value).every((key) => FILTER_OPERATORS.has(key));
  }

  private toFilterList(value: unknown): FilterObject[] {
    return (Array.isArray(value) ? value : [value]) as FilterObject[];
  }

  private escapeRegex(value: string): string {
    return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }

  protected toMongoOptions({ select, omit, sort, includeDeleted }: FindOptions<T> = {}): MongoQueryOptions<T> {
    const projection = select ?? omit;

    return {
      includeDeleted,
      ...(projection && {
        select: Object.fromEntries(projection.map((field) => [this.toMongoField(field), select ? 1 : 0])) as MongoProjection<T>,
      }),
      ...(sort && {
        sort: Object.fromEntries(Object.entries(sort).map(([field, order]) => [this.toMongoField(field), order])) as MongoSort,
      }),
    };
  }

  private toMongoField(field: EntityField<T> | string): string {
    return field === 'id' ? '_id' : String(field);
  }

  async findById(id: Identifier, options?: QueryOptions<T>): Promise<Result<T>> {
    const store = contextStorage.getStore() as { session?: ClientSession };
    const { select, includeDeleted } = this.toMongoOptions(options);

    const document = await <Promise<MongoResult<T> | null>>this.model
      .findOne(
        {
          _id: id,
          ...this.deletedFilter(includeDeleted),
        },
        select,
        {
          session: store?.session || null,
        },
      )
      .lean()
      .exec();

    return this.toDomain(document);
  }

  async list(filters?: Filters<T>, options?: FindOptions<T>): Promise<Result<T>[]> {
    return this.listWhere(this.toMongoFilter(filters), this.toMongoOptions(options));
  }

  protected async listWhere(query: MongoFilterQuery<T>, { populate, select, sort, includeDeleted }: MongoQueryOptions<T> = {}): Promise<Result<T>[]> {
    const store = contextStorage.getStore() as { session?: ClientSession };

    const documentList = await <Promise<Result<T>[]>><unknown>this.model
      .find(
        {
          ...this.deletedFilter(includeDeleted),
          ...query,
        },
        select,
        {
          session: store?.session || null,
          populate,
          sort: sort || { _id: -1 },
        }
      )
      .lean()
      .exec();

    return documentList.map((document) => this.toDomain(document as MongoResult<T>));
  }

  async paginate(filters: Filters<T>, page: PageRequest, options?: FindOptions<T>): Promise<Page<Result<T>>> {
    return this.paginateWhere(this.toMongoFilter(filters), page, this.toMongoOptions(options));
  }

  protected async paginateWhere(
    query: MongoFilterQuery<T>,
    { page, size }: PageRequest,
    { sort, populate, includeDeleted = false, select }: MongoQueryOptions<T> = {},
  ): Promise<Page<Result<T>>> {
    const store = contextStorage.getStore() as { session?: ClientSession };

    const [docs, total] = await Promise.all([
      this.model
        .find({
          ...this.deletedFilter(includeDeleted),
          ...query,
        })
        .setOptions({
          session: store?.session || null,
          populate,
          sort: sort || { _id: -1 },
          projection: select,
          limit: size,
          skip: (page - 1) * size,
        })
        .lean()
        .exec(),
      this.model
        .countDocuments({
          ...this.deletedFilter(includeDeleted),
          ...query,
        })
        .exec(),
    ]);

    return {
      data: <Result<T>[]>docs.map((document) => this.toDomain(document as MongoResult<T>)),
      _pagination: {
        total: Number(total),
        page: Number(page),
        limit: Number(size),
      },
    };
  }

  async findOne(filters?: Filters<T>, options?: FindOptions<T>): Promise<Result<T> | null> {
    return this.findOneWhere(this.toMongoFilter(filters), this.toMongoOptions(options));
  }

  protected async findOneWhere(query: MongoFilterQuery<T>, { populate, select, sort, includeDeleted }: MongoQueryOptions<T> = {}): Promise<Result<T> | null> {
    const store = contextStorage.getStore() as { session?: ClientSession };
    
    const document = await <Promise<MongoResult<T> | null>>this.model
      .findOne(
        {
          ...this.deletedFilter(includeDeleted),
          ...query,
        },
        select,
        {
          session: store?.session || null,
          populate,
          sort: sort || { _id: -1 },
        }
      )
      .lean()
      .exec();

    return this.toDomain(document);
  }

  async create(props: T): Promise<Result<T>>  {
    const store = contextStorage.getStore() as { session?: ClientSession };

    const [document] = await this.model.create([props], {
      session: store?.session || null,
    });

    const mongoDocument: MongoResult<T> = document.toObject();

    return this.toDomain(mongoDocument);
  }

  async createMany(props: T[]): Promise<Result<T>[]> {
    if (!props.length) {
      return [];
    }

    const store = contextStorage.getStore() as { session?: ClientSession };

    const documents = await this.model.insertMany(props, {
      session: store?.session || null,
    });

    return documents.map((document) => this.toDomain(document.toObject() as MongoResult<T>));
  }

  async update(id: Identifier, props: Partial<T>, options?: QueryOptions<T>): Promise<Result<T>> {
    const store = contextStorage.getStore() as { session?: ClientSession };
    const { select, includeDeleted } = this.toMongoOptions(options);
    
    const updatedDocument = await <Promise<MongoResult<T> | null>>this.model
      .findOneAndUpdate(
        {
          _id: id,
          ...this.deletedFilter(includeDeleted),
        },
        {
          ...props,
          updatedAt: new Date(),
        },
        {
          new: true,
          session: store?.session || null,
          projection: select,
        }
      )
      .lean()
      .exec();

    return this.toDomain(updatedDocument);
  }

  async updateOne(filters: Filters<T>, props: Partial<T>, options?: QueryOptions<T>): Promise<Result<T> | null> {
    return this.updateOneWhere(this.toMongoFilter(filters), props, this.toMongoOptions(options));
  }

  protected async updateOneWhere(query: MongoFilterQuery<T>, props: Partial<T>, options?: MongoQueryOptions<T>): Promise<Result<T> | null> {
    const store = contextStorage.getStore() as { session?: ClientSession };

    const updatedDocument = await <Promise<MongoResult<T> | null>>this.model
      .findOneAndUpdate(
        {
          ...this.deletedFilter(options?.includeDeleted),
          ...query,
        },
        {
          ...props,
          updatedAt: new Date(),
        },
        {
          new: true,
          session: store?.session || null,
          projection: options?.select,
          populate: options?.populate,
        }
      )
      .lean()
      .exec();

    return this.toDomain(updatedDocument) ?? null;
  }

  async updateMany(filters: Filters<T>, props: Partial<T>, options?: WriteManyOptions): Promise<number> {
    return this.updateManyWhere(this.toMongoFilter(filters), props, options);
  }

  protected async updateManyWhere(query: MongoFilterQuery<T>, props: Partial<T>, options?: WriteManyOptions): Promise<number> {
    const store = contextStorage.getStore() as { session?: ClientSession };

    const result = await this.model
      .updateMany(
        {
          ...this.deletedFilter(options?.includeDeleted),
          ...query,
        },
        {
          ...props,
          updatedAt: new Date(),
        },
        {
          session: store?.session || null,
        }
      )
      .exec();

    return result.modifiedCount;
  }

  async disable(id: Identifier): Promise<Result<T>> {
    const store = contextStorage.getStore() as { session?: ClientSession };

    const disabledDocument = await <Promise<MongoResult<T> | null>>this.model
      .findOneAndUpdate(
        {
          _id: id,
        },
        {
          deleted: true,
          deletedAt: new Date(),
        },
        {
          new: true,
          session: store?.session || null,
        }
      )
      .lean()
      .exec();

    return this.toDomain(disabledDocument);
  }

  async restore(id: Identifier): Promise<Result<T>> {
    const store = contextStorage.getStore() as { session?: ClientSession };

    const restoredDocument = await <Promise<MongoResult<T> | null>>this.model
      .findOneAndUpdate(
        { _id: id, deleted: true }, 
        { deleted: false, $unset: { deletedAt: null } },
      )
      .setOptions({ new: true, session: store?.session || null })
      .lean()
      .exec();
    
    return this.toDomain(restoredDocument);
  }

  async delete(id: Identifier): Promise<Result<T> | null> {
    const store = contextStorage.getStore() as { session?: ClientSession };

    const deletedDocument = await <Promise<MongoResult<T> | null>>this.model
      .findByIdAndDelete(id)
      .setOptions({ session: store?.session || null })
      .lean()
      .exec();

    return this.toDomain(deletedDocument);
  }
}
