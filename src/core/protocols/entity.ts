export type Identifier = string | number | unknown;

export class Entity {
  public id?: Identifier;
  public createdAt?: Date;
  public updatedAt?: Date;
}
