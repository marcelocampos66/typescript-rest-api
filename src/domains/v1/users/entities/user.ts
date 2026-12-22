import { Entity, Identifier } from '../../../../core/protocols';
import { ValidationError } from '../../../../core/errors';
import { assertFilled } from '../../../../core/helpers/assertions';
import { unique } from '../../../../core/helpers/collections';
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
    if (Boolean(props.id)) this.id = props.id;
    if (Boolean(props.createdAt)) this.createdAt = props.createdAt;
    if (Boolean(props.updatedAt)) this.updatedAt = props.updatedAt;
    if (Boolean(props.name)) this.name = props.name;
    if (Boolean(props.email)) this.email = props.email;
    if (Boolean(props.password)) this.password = props.password;
    if (Boolean(props.address )) this.address = props.address;
    this.profiles = unique(props.profiles || []);
  }

  static create(props: CreateProps): User {
    assertFilled(props.name, UsersErrorMessages.nameRequired);
    assertFilled(props.email, UsersErrorMessages.emailRequired);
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
      assertFilled(changes.name, UsersErrorMessages.nameRequired);
      this.name = applied.name = changes.name;
    }
    if (changes.email !== undefined) {
      assertFilled(changes.email, UsersErrorMessages.emailRequired);
      this.email = applied.email = changes.email;
    }
    if (changes.password !== undefined) {
      assertFilled(changes.password, UsersErrorMessages.passwordRequired);
      this.password = applied.password = changes.password;
    }

    return applied;
  }

  public assignProfiles(profileIds: Identifier[]): Identifier[] {
    this.profiles = unique(profileIds);
    return this.profiles;
  }
}
