import { Entity, Identificator } from '../../../../core/protocols';
import { ForbiddenError, ValidationError } from '../../../../core/errors';
import { ProfilesErrorMessages } from '../helpers/enums';
import { SystemProfileDefinition } from '../helpers/constants';

const KEY_PATTERN = /^[a-z0-9-]+$/;

type CreateProps = {
  key: string;
  name: string;
  description?: string;
  permissions: string[];
  isSystem?: boolean;
};

type RestoreProps = CreateProps & {
  id?: Identificator;
  createdAt?: Date;
  updatedAt?: Date;
};

export type ProfileChanges = {
  name?: string;
  description?: string;
  permissions?: string[];
};

export class Profile extends Entity {
  public key: string;
  public name: string;
  public description?: string;
  public permissions: string[];
  public isSystem: boolean;

  private constructor(props: RestoreProps) {
    super();
    if (props.id !== undefined) this.id = props.id;
    if (props.createdAt !== undefined) this.createdAt = props.createdAt;
    if (props.updatedAt !== undefined) this.updatedAt = props.updatedAt;
    this.key = props.key;
    this.name = props.name;
    this.permissions = [...new Set(props.permissions ?? [])];
    this.isSystem = props.isSystem ?? false;
    if (props.description !== undefined) {
      this.description = props.description;
    }
  }

  static create(props: CreateProps): Profile {
    if (!KEY_PATTERN.test(props.key ?? '')) {
      throw new ValidationError(ProfilesErrorMessages.invalidKey);
    }
    Profile.assertName(props.name);

    return new Profile(props);
  }

  static restore(props: RestoreProps): Profile {
    return new Profile(props);
  }

  update(changes: ProfileChanges): ProfileChanges {
    this.ensureEditable();

    const applied: ProfileChanges = {};
    if (changes.name !== undefined) {
      Profile.assertName(changes.name);
      this.name = applied.name = changes.name;
    }
    if (changes.description !== undefined) {
      this.description = applied.description = changes.description;
    }
    if (changes.permissions !== undefined) {
      this.permissions = applied.permissions = [...new Set(changes.permissions)];
    }

    return applied;
  }

  differencesFrom(definition: SystemProfileDefinition): string[] {
    const differences: string[] = [];
    if (!this.isSystem) differences.push('isSystem');
    if (this.name !== definition.name) differences.push('name');
    if ((this.description ?? '') !== definition.description) differences.push('description');

    const expected = new Set(definition.permissions);
    const samePermissions = this.permissions.length === expected.size
      && this.permissions.every((permission) => expected.has(permission));
    if (!samePermissions) differences.push('permissions');

    return differences;
  }

  syncWith(definition: SystemProfileDefinition): ProfileChanges {
    const differences = this.differencesFrom(definition);

    const applied: ProfileChanges = {};
    if (differences.includes('name')) {
      Profile.assertName(definition.name);
      this.name = applied.name = definition.name;
    }
    if (differences.includes('description')) {
      this.description = applied.description = definition.description;
    }
    if (differences.includes('permissions')) {
      this.permissions = applied.permissions = [...new Set(definition.permissions)];
    }

    return applied;
  }

  ensureRemovable(): void {
    this.ensureEditable();
  }

  private ensureEditable(): void {
    if (this.isSystem) {
      throw new ForbiddenError(ProfilesErrorMessages.systemProfileImmutable);
    }
  }

  private static assertName(name: string): void {
    if (!name?.trim()) {
      throw new ValidationError(ProfilesErrorMessages.nameRequired);
    }
  }
}
