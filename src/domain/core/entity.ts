import { UniqueEntityId } from '../value-objects/unique-entity-id.js';

export abstract class Entity<T> {
  protected readonly _id: UniqueEntityId;
  public readonly props: T;

  get id(): UniqueEntityId {
    return this._id;
  }

  constructor(props: T, id?: UniqueEntityId) {
    this._id = id ? id : new UniqueEntityId();
    this.props = props;
  }

  public equals(object?: Entity<T>): boolean {
    if (object === null || object === undefined) {
      return false;
    }

    if (this === object) {
      return true;
    }

    if (!(object instanceof Entity)) {
      return false;
    }

    return this._id.equals(object._id);
  }
}
