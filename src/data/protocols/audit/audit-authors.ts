export enum AuditAuthors {
  ANONYMOUS = 'anonymous',
  SYSTEM = 'system',
}

export const scriptAuthor = (scriptName: string): string => `${AuditAuthors.SYSTEM}:${scriptName}`;
