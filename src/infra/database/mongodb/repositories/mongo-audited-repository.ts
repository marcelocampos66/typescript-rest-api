import { ClientSession, Model, Types } from 'mongoose';
import contextStorage from '../../../../core/context/context-storage';
import { Identifier } from '../../../../core/protocols';
import { EntityField, QueryOptions, Result, WriteManyOptions } from '../../../../core/protocols/repository';
import { Audit, AuditAuthors, AuditChange, AuditLogger, Operations } from '../../../../data/protocols/audit';
import { TransactionHandler } from '../../../../data/protocols/database';
import { MongoFilterQuery, MongoQueryOptions, MongoRepository, MongoResult } from './mongo-repository';

type RawDocument = Record<string, unknown>;

const REDACTED = '[REDACTED]';
const UNTRACKED_FIELDS = new Set(['_id', 'id', '__v', 'createdAt', 'updatedAt']);
const SOFT_DELETE_FIELDS = ['deleted', 'deletedAt'];

export abstract class MongoAuditedRepository<T> extends MongoRepository<T> {
  protected readonly sensitiveFields: readonly EntityField<T>[] = [];

  constructor(
    model: Model<T>,
    private readonly auditLogger: AuditLogger,
    private readonly transactionHandler: TransactionHandler,
  ) {
    super(model);
  }

  async create(props: T): Promise<Result<T>> {
    return this.atomic(async () => {
      const created = await super.create(props);
      if (created) {
        await this.record({
          operation: Operations.INSERT,
          registry: created.id,
          changes: this.snapshot(created as RawDocument, 'after'),
        });
      }

      return created;
    });
  }

  async createMany(props: T[]): Promise<Result<T>[]> {
    return this.atomic(async () => {
      const created = await super.createMany(props);
      if (created.length) {
        await this.record({
          operation: Operations.INSERT_MANY,
          registries: created.map((document) => document.id),
          affected: created.length,
        });
      }

      return created;
    });
  }

  async update(id: Identifier, props: Partial<T>, options?: QueryOptions<T>): Promise<Result<T>> {
    return this.atomic(async () => {
      const before = await this.findRaw({ _id: id });
      const updated = await super.update(id, props, options);
      if (updated) {
        await this.recordChanges(Operations.UPDATE, id, before, await this.findRaw({ _id: id }), Object.keys(props), props);
      }

      return updated;
    });
  }

  protected async updateOneWhere(query: MongoFilterQuery<T>, props: Partial<T>, options?: MongoQueryOptions<T>): Promise<Result<T> | null> {
    return this.atomic(async () => {
      const before = await this.findRaw({ ...this.deletedFilter(options?.includeDeleted), ...query });
      if (!before) {
        return null;
      }

      const target = { $and: [query, { _id: before._id }] } as MongoFilterQuery<T>;
      const updated = await super.updateOneWhere(target, props, options);
      if (updated) {
        const registry = String(before._id);
        await this.recordChanges(Operations.UPDATE, registry, before, await this.findRaw({ _id: before._id }), Object.keys(props), props);
      }

      return updated;
    });
  }

  protected async updateManyWhere(query: MongoFilterQuery<T>, props: Partial<T>, options?: WriteManyOptions): Promise<number> {
    return this.atomic(async () => {
      const affected = await super.updateManyWhere(query, props, options);
      if (affected) {
        await this.record({
          operation: Operations.UPDATE_MANY,
          filter: JSON.stringify(query),
          affected,
          changes: this.snapshot(props as RawDocument, 'after'),
        });
      }

      return affected;
    });
  }

  async disable(id: Identifier): Promise<Result<T>> {
    return this.atomic(async () => {
      const before = await this.findRaw({ _id: id });
      if (!before || before.deleted === true) {
        return this.toDomain(before as MongoResult<T>);
      }

      const disabled = await super.disable(id);
      if (disabled) {
        await this.recordChanges(Operations.LOGICAL_DELETE, id, before, await this.findRaw({ _id: id }), SOFT_DELETE_FIELDS);
      }

      return disabled;
    });
  }

  async restore(id: Identifier): Promise<Result<T>> {
    return this.atomic(async () => {
      const before = await this.findRaw({ _id: id });
      const restored = await super.restore(id);
      if (restored) {
        await this.recordChanges(Operations.LOGICAL_RESTORE, id, before, await this.findRaw({ _id: id }), SOFT_DELETE_FIELDS);
      }

      return restored;
    });
  }

  async delete(id: Identifier): Promise<Result<T> | null> {
    return this.atomic(async () => {
      const before = await this.findRaw({ _id: id });
      const deleted = await super.delete(id);
      if (deleted) {
        await this.record({
          operation: Operations.HARD_DELETE,
          registry: id,
          changes: this.snapshot(before, 'before'),
        });
      }

      return deleted;
    });
  }

  private atomic<R>(work: () => Promise<R>): Promise<R> {
    const store = contextStorage.getStore() as { session?: ClientSession } | undefined;

    return store?.session ? work() : this.transactionHandler.run(work);
  }

  private async findRaw(query: MongoFilterQuery<T>): Promise<RawDocument | null> {
    const store = contextStorage.getStore() as { session?: ClientSession } | undefined;

    return this.model
      .findOne(query)
      .session(store?.session || null)
      .lean<RawDocument>()
      .exec();
  }

  private async recordChanges(
    operation: Operations,
    registry: Identifier,
    before: RawDocument | null,
    after: RawDocument | null,
    fields: string[],
    props: Partial<T> = {},
  ): Promise<void> {
    const changes: Record<string, AuditChange> = {};

    for (const field of fields) {
      if (UNTRACKED_FIELDS.has(field)) continue;

      if (this.isSensitive(field)) {
        if ((props as RawDocument)[field] !== undefined) {
          changes[field] = { before: REDACTED, after: REDACTED };
        }
        continue;
      }

      const previous = this.toAuditValue(before?.[field]);
      const current = this.toAuditValue(after?.[field]);
      if (this.stableStringify(previous) !== this.stableStringify(current)) {
        changes[field] = { before: previous, after: current };
      }
    }

    if (Object.keys(changes).length) {
      await this.record({ operation, registry, changes });
    }
  }

  private snapshot(document: RawDocument | null, side: keyof AuditChange): Record<string, AuditChange> {
    const changes: Record<string, AuditChange> = {};

    for (const [field, value] of Object.entries(document ?? {})) {
      if (UNTRACKED_FIELDS.has(field) || value === undefined) continue;
      changes[field] = { [side]: this.isSensitive(field) ? REDACTED : this.toAuditValue(value) };
    }

    return changes;
  }

  private async record(audit: Omit<Audit, 'entity' | 'modifiedBy' | 'auditedAt'>): Promise<void> {
    await this.auditLogger.record({
      ...audit,
      entity: this.model.modelName,
      modifiedBy: this.resolveAuthor(),
      auditedAt: new Date(),
    });
  }

  private resolveAuthor(): string {
    const store = contextStorage.getStore() as { audit?: { user?: string | null } } | undefined;

    return store?.audit?.user || AuditAuthors.SYSTEM;
  }

  private isSensitive(field: string): boolean {
    return (this.sensitiveFields as readonly string[]).includes(field);
  }

  private toAuditValue(value: unknown): unknown {
    if (value instanceof Types.ObjectId) return String(value);
    if (value instanceof Date || value === null || typeof value !== 'object') return value;
    if (Array.isArray(value)) return value.map((item) => this.toAuditValue(item));

    return Object.fromEntries(
      Object.entries(value as RawDocument)
        .filter(([, item]) => item !== undefined)
        .map(([key, item]) => [key, this.toAuditValue(item)]),
    );
  }

  private stableStringify(value: unknown): string {
    return JSON.stringify(value, (_key, item) => (
      item && typeof item === 'object' && !Array.isArray(item)
        ? Object.fromEntries(Object.entries(item).sort(([a], [b]) => a.localeCompare(b)))
        : item
    ));
  }
}
