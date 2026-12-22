export interface SecureToken {
  generate(): string;
  hash(value: string): string;
  matches(value: string, hash: string): boolean;
}
