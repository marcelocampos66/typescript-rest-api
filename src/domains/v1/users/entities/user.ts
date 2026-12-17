import { Entity, Identifier } from '../../../../core/protocols';
import { ValidationError } from '../../../../core/errors';
import { UsersErrorMessages } from '../helpers/enums';

export type Address = {
  street: string;
  district: string;
  city: string;
  zipcode: string;
  number?: string;
};

type CreateProps = {
  name: string;
  email: string;
  password: string;
  address?: Address;
  profiles?: Identifier[];
};

type RestoreProps = Partial<CreateProps> & {
  id?: Identifier;
  createdAt?: Date;
  updatedAt?: Date;
  profiles?: unknown[];
};

export type UserChanges = {
  name?: string;
  email?: string;
  password?: string;
};

export class User extends Entity {
  public name: string;
  public email: string;
  public password?: string;
  public address?: Address;
  public profiles: Identifier[];

  private constructor(props: RestoreProps) {
    super();
    if (props.id !== undefined) this.id = props.id;
    if (props.createdAt !== undefined) this.createdAt = props.createdAt;
    if (props.updatedAt !== undefined) this.updatedAt = props.updatedAt;
    if (props.name !== undefined) this.name = props.name;
    if (props.email !== undefined) this.email = props.email;
    if (props.password !== undefined) this.password = props.password;
    if (props.address !== undefined) this.address = props.address;
    this.profiles = User.uniqueIds(props.profiles ?? []);
  }

  static create(props: CreateProps): User {
    User.assertName(props.name);
    User.assertEmail(props.email);
    if (!props.password) {
      throw new ValidationError(UsersErrorMessages.passwordRequired);
    }

    return new User({
      name: props.name,
      email: props.email,
      password: props.password,
      address: props.address,
      profiles: props.profiles,
    });
  }

  static restore(props: RestoreProps): User {
    return new User(props);
  }

  public update(changes: UserChanges): UserChanges {
    const applied: UserChanges = {};
    if (changes.name !== undefined) {
      User.assertName(changes.name);
      this.name = applied.name = changes.name;
    }
    if (changes.email !== undefined) {
      User.assertEmail(changes.email);
      this.email = applied.email = changes.email;
    }
    if (changes.password !== undefined) {
      this.password = applied.password = changes.password;
    }

    return applied;
  }

  public assignProfiles(profileIds: Identifier[]): Identifier[] {
    this.profiles = User.uniqueIds(profileIds);
    return this.profiles;
  }

  private static uniqueIds(ids: unknown[]): Identifier[] {
    return [...new Set(ids.map(String))];
  }

  private static assertName(name: string): void {
    if (!name?.trim()) {
      throw new ValidationError(UsersErrorMessages.nameRequired);
    }
  }

  private static assertEmail(email: string): void {
    if (!email?.trim()) {
      throw new ValidationError(UsersErrorMessages.emailRequired);
    }
  }
}
