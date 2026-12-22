import { createHash, randomBytes, timingSafeEqual } from 'node:crypto';
import { injectable } from '../../core/dependency-injection';
import { SecureToken } from '../../data/protocols/cryptography';

@injectable()
export class NodeSecureToken implements SecureToken {
  generate(): string {
    return randomBytes(32).toString('base64url');
  }

  hash(value: string): string {
    return createHash('sha256').update(value).digest('hex');
  }

  matches(value: string, hash: string): boolean {
    const actual = Buffer.from(this.hash(value), 'hex');
    const expected = Buffer.from(hash, 'hex');

    return actual.length === expected.length && timingSafeEqual(actual, expected);
  }
}
