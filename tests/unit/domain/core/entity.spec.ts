import { Entity } from '@domain/core/entity.js';
import { UniqueEntityId } from '@domain/value-objects/unique-entity-id.js';
import { describe, expect, it } from 'vitest';

class TestEntity extends Entity<{ name: string }> {
  static create(props: { name: string }, id?: UniqueEntityId): TestEntity {
    return new TestEntity(props, id);
  }
}

describe('Entity Base Class', () => {
  it('should verify equality by ID', () => {
    const id = new UniqueEntityId();
    const entity1 = TestEntity.create({ name: 'test' }, id);
    const entity2 = TestEntity.create({ name: 'other' }, id); // Same ID, different props

    expect(entity1.equals(entity2)).toBe(true);
  });

  it('should distinguish entities with different IDs', () => {
    const entity1 = TestEntity.create({ name: 'test' });
    const entity2 = TestEntity.create({ name: 'test' });

    expect(entity1.equals(entity2)).toBe(false);
  });

  it('should return false for null/undefined equality', () => {
    const entity = TestEntity.create({ name: 'test' });
    // @ts-expect-error: testing null
    expect(entity.equals(null)).toBe(false);
    expect(entity.equals(undefined)).toBe(false);
  });

  it('should return true for same reference equality', () => {
    const entity = TestEntity.create({ name: 'test' });
    expect(entity.equals(entity)).toBe(true);
  });

  it('should return false for non-Entity objects', () => {
    const entity = TestEntity.create({ name: 'test' });
    // @ts-expect-error: testing invalid object
    expect(entity.equals({})).toBe(false);
  });
});
