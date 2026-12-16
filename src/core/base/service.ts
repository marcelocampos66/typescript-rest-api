import { Filters, FindOptions, Page, PageRequest, QueryOptions, Result, Repository } from '../protocols/repository';
import { FindByIdService, ListService, PaginateService, FindOneService, CreateService, UpdateService, DisableService, RestoreService, DeleteService } from '../protocols/service';
import { Identificator } from '../protocols';

export class Service<T> implements FindByIdService<T>, ListService<T>, PaginateService<T>, FindOneService<T>, CreateService<T>, UpdateService<T>, DisableService<T>, RestoreService<T>, DeleteService<T> {
  constructor(protected repository: Repository<T>) {}

  async findById(id: Identificator, options?: QueryOptions<T>): Promise<Result<T>> {
    return this.repository.findById(id, options);
  }

  async list(filters?: Filters<T>, options?: FindOptions<T>): Promise<Result<T>[]> {
    return this.repository.list(filters, options);
  }

  async paginate(filters: Filters<T>, page: PageRequest, options?: FindOptions<T>): Promise<Page<Result<T>>> {
    return this.repository.paginate(filters, page, options);
  }

  async findOne(filters?: Filters<T>, options?: FindOptions<T>): Promise<Result<T>> {
    return this.repository.findOne(filters, options);
  }

  async create(props: T): Promise<Result<T>> {
    return this.repository.create(props);
  }

  async update(id: Identificator, props: Partial<T>, options?: QueryOptions<T>): Promise<Result<T>> {
    return this.repository.update(id, props, options)
  }

  async disable(id: Identificator): Promise<Result<T>> {
    return this.repository.disable(id);
  }

  async restore(id: Identificator): Promise<Result<T>> {
    return this.repository.restore(id);
  }

  async delete(id: Identificator): Promise<Result<T>> {
    return this.repository.delete(id);
  }
}
