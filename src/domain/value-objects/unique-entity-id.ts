import { randomUUID } from 'node:crypto';

export class UniqueEntityId {
  private value: string;

  constructor(id?: string) {
    this.value = id ? id : randomUUID();
  }

  toString() {
    return this.value;
  }

  toValue() {
    return this.value;
  }

  equals(id?: UniqueEntityId): boolean {
    if (id === null || id === undefined) {
      return false;
    }
    if (!(id instanceof UniqueEntityId)) {
      return false;
    }
    return id.toValue() === this.value;
  }
}
