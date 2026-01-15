import { randomUUID } from 'node:crypto';

/**
 * Represents a Unique Entity Identifier (UUID).
 */
export class UniqueEntityId {
  private value: string;

  /**
   * Creates a new UniqueEntityId.
   * @param id - Optional string ID. If not provided, a random UUID is generated.
   */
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
