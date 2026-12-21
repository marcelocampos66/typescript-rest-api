import { Audit } from './audit';

export interface AuditLogger {
  record(audit: Audit): Promise<void>;
}
