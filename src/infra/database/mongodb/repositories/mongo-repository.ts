import { Model, ProjectionType, ClientSession, Types, FilterQuery, PopulateOptions } from 'mongoose';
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
} from '../../../../core/protocols/repository';
import { Identificator } from 'src/core/protocols/entity';
import contextStorage from '../../../../core/context/context-storage';

export type MongoFilterQuery<T> = FilterQuery<T>;
export type MongoPopulate = string | string[] | PopulateOptions | PopulateOptions[];
export type MongoProjection<T> = ProjectionType<T>;
export type MongoResult<T> = T & { _id: Types.ObjectId, __v: number, createdAt: Date; updatedAt: Date };

class MongoBaseRepositoryHelpers {
  static formatDocument<T>(document: MongoResult<T>): Result<T> {
    if (!document) return;
    const { _id, __v, ...documentData } = document;

    return {
      ...documentData,
      id: _id,
    } as Result<T>
  }
}

export class MongoRepository<T> implements FindByIdRepository<T>, ListRepository<T>, PaginateRepository<T>, FindOneRepository<T>, CreateRepository<T>, CreateManyRepository<T>, UpdateRepository<T>, UpdateOneRepository<T>, UpdateManyRepository<T>, DisableRepository<T>, RestoreRepository<T>, DeleteRepository<T> {
  constructor(protected model: Model<T>) {}

  protected toDomain(document: MongoResult<T>): Result<T> {
    if (!document) return;
    return MongoBaseRepositoryHelpers.formatDocument<T>(document);
  }

  private deletedFilter(includeDeleted?: boolean) {
    return { deleted: { $in: [null, false, includeDeleted] } };
  }

  protected toMongoFilter(filters: Filters<T> = {}): MongoFilterQuery<T> {
    const { id, ...fields } = filters as Record<string, unknown>;

    return (id === undefined ? fields : { ...fields, _id: id }) as MongoFilterQuery<T>;
  }

  async findById(id: Identificator, options?: QueryOptions<T>): Promise<Result<T>> {
    const store = contextStorage.getStore() as { session?: ClientSession };

    const document = await <Promise<MongoResult<T> | null>>this.model
      .findOne(
        {
          _id: id,
          ...this.deletedFilter(options?.includeDeleted),
        },
        options?.select,
        {
          session: store?.session || null,
          populate: options?.populate as MongoPopulate,
        },
      )
      .lean()
      .exec();

    return this.toDomain(document);
  }

  async list(filters?: Filters<T>, options?: FindOptions<T>): Promise<Result<T>[]> {
    return this.listWhere(this.toMongoFilter(filters), options);
  }

  protected async listWhere(query: MongoFilterQuery<T>, { populate, select, sort, includeDeleted }: FindOptions<T> = {}): Promise<Result<T>[]> {
    const store = contextStorage.getStore() as { session?: ClientSession };
    const populateProps = populate as MongoPopulate;

    const documentList = await <Promise<Result<T>[]>><unknown>this.model
      .find(
        {
          ...this.deletedFilter(includeDeleted),
          ...query,
        },
        select,
        {
          session: store?.session || null,
          populate: populateProps,
          sort: sort || { _id: -1 },
        }
      )
      .lean()
      .exec();

    return documentList.map((document) => this.toDomain(document as MongoResult<T>));
  }

  async paginate(filters: Filters<T>, page: PageRequest, options?: FindOptions<T>): Promise<Page<Result<T>>> {
    return this.paginateWhere(this.toMongoFilter(filters), page, options);
  }

  protected async paginateWhere(
    query: MongoFilterQuery<T>,
    { page, size }: PageRequest,
    { sort, populate, includeDeleted = false, select }: FindOptions<T> = {},
  ): Promise<Page<Result<T>>> {
    const store = contextStorage.getStore() as { session?: ClientSession };
    const populateProps = populate as MongoPopulate;

    const [docs, total] = await Promise.all([
      this.model
        .find({
          ...this.deletedFilter(includeDeleted),
          ...query,
        })
        .setOptions({
          session: store?.session || null,
          populate: populateProps,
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
    return this.findOneWhere(this.toMongoFilter(filters), options);
  }

  protected async findOneWhere(query: MongoFilterQuery<T>, { populate, select, sort, includeDeleted }: FindOptions<T> = {}): Promise<Result<T> | null> {
    const store = contextStorage.getStore() as { session?: ClientSession };
    const populateProps = populate as MongoPopulate;
    
    const document = await <Promise<MongoResult<T> | null>>this.model
      .findOne(
        {
          ...this.deletedFilter(includeDeleted),
          ...query,
        },
        select,
        {
          session: store?.session || null,
          populate: populateProps,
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

  async update(id: Identificator, props: Partial<T>, options?: QueryOptions<T>): Promise<Result<T>> {
    const store = contextStorage.getStore() as { session?: ClientSession };
    
    const updatedDocument = await <Promise<MongoResult<T> | null>>this.model
      .findOneAndUpdate(
        {
          _id: id,
          ...this.deletedFilter(options?.includeDeleted),
        },
        {
          ...props,
          updatedAt: new Date(),
        },
        {
          new: true,
          session: store?.session || null,
          projection: options?.select,
          populate: options?.populate as MongoPopulate,
        }
      )
      .lean()
      .exec();

    return this.toDomain(updatedDocument);
  }

  async updateOne(filters: Filters<T>, props: Partial<T>, options?: QueryOptions<T>): Promise<Result<T> | null> {
    return this.updateOneWhere(this.toMongoFilter(filters), props, options);
  }

  protected async updateOneWhere(query: MongoFilterQuery<T>, props: Partial<T>, options?: QueryOptions<T>): Promise<Result<T> | null> {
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
          populate: options?.populate as MongoPopulate,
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

  async disable(id: Identificator): Promise<Result<T>> {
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

  async restore(id: Identificator): Promise<Result<T>> {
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

  async delete(id: Identificator): Promise<Result<T> | null> {
    const store = contextStorage.getStore() as { session?: ClientSession };

    const deletedDocument = await <Promise<MongoResult<T> | null>>this.model
      .findByIdAndDelete(id)
      .setOptions({ session: store?.session || null })
      .lean()
      .exec();

    return this.toDomain(deletedDocument);
  }
}
