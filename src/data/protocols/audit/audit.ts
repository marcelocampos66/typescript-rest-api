import { Identifier } from '../../../core/protocols';
import { Operations } from './operations';

export type AuditChange = {
  before?: unknown;
  after?: unknown;
};

export type Audit = {
  entity: string;
  operation: Operations;
  registry?: Identifier;
  registries?: Identifier[];
  changes?: Record<string, AuditChange>;
  filter?: string;
  affected?: number;
  modifiedBy: string;
  auditedAt: Date;
};
