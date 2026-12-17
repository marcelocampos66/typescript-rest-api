import { Entity, Identifier } from '../../../../../../core/protocols';

type CreateProps = {
  userId: Identifier;
  tokenHash: string;
  ttlSeconds: number;
  now?: Date;
};

type RestoreProps = {
  id?: Identifier;
  userId?: unknown;
  tokenHash?: string;
  expiresAt?: Date;
  revokedAt?: Date;
  lastUsedAt?: Date;
  createdAt?: Date;
  updatedAt?: Date;
};

export type SessionChanges = {
  tokenHash?: string;
  lastUsedAt?: Date;
  revokedAt?: Date;
};

export class Session extends Entity {
  public userId: Identifier;
  public tokenHash: string;
  public expiresAt: Date;
  public revokedAt?: Date;
  public lastUsedAt?: Date;

  private constructor(props: RestoreProps) {
    super();
    if (props.id !== undefined) this.id = props.id;
    if (props.createdAt !== undefined) this.createdAt = props.createdAt;
    if (props.updatedAt !== undefined) this.updatedAt = props.updatedAt;
    if (props.userId !== undefined) this.userId = String(props.userId);
    if (props.tokenHash !== undefined) this.tokenHash = props.tokenHash;
    if (props.expiresAt !== undefined) this.expiresAt = props.expiresAt;
    if (props.revokedAt) this.revokedAt = props.revokedAt;
    if (props.lastUsedAt) this.lastUsedAt = props.lastUsedAt;
  }

  static create({ userId, tokenHash, ttlSeconds, now = new Date() }: CreateProps): Session {
    return new Session({
      userId,
      tokenHash,
      expiresAt: new Date(now.getTime() + ttlSeconds * 1000),
    });
  }

  static restore(props: RestoreProps): Session {
    return new Session(props);
  }

  isActive(now: Date = new Date()): boolean {
    return !this.revokedAt && this.expiresAt > now;
  }

  rotate(tokenHash: string, now: Date = new Date()): SessionChanges {
    this.tokenHash = tokenHash;
    this.lastUsedAt = now;

    return { tokenHash, lastUsedAt: now };
  }

  revoke(now: Date = new Date()): SessionChanges {
    this.revokedAt = now;

    return { revokedAt: now };
  }
}
