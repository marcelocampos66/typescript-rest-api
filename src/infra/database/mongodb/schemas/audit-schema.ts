import { Schema } from 'mongoose';
import { Audit, Operations } from '../../../../data/protocols/audit';

export const AuditSchema = new Schema<Audit>(
  {
    entity: { type: String, required: true },
    operation: { type: String, enum: Object.values(Operations), required: true },
    registry: { type: String },
    registries: { type: [String], default: undefined },
    changes: { type: Schema.Types.Mixed },
    filter: { type: String },
    affected: { type: Number },
    modifiedBy: { type: String, required: true },
    auditedAt: { type: Date, required: true },
  },
  { versionKey: false },
);

AuditSchema.index({ entity: 1, registry: 1, auditedAt: -1 });
