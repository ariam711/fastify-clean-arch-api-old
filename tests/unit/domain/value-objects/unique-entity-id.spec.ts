import { describe, expect, it } from 'vitest';
import { UniqueEntityId } from '../../../../src/domain/value-objects/unique-entity-id.js';

describe('UniqueEntityId Value Object', () => {
  it('should create a valid UUID when no id provided', () => {
    const id = new UniqueEntityId();
    expect(id.toValue()).toBeDefined();
    expect(id.toString()).toBeDefined();
    // Simple regex check for UUID
    expect(id.toString()).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i);
  });

  it('should create with provided id', () => {
    const uuid = '123e4567-e89b-12d3-a456-426614174000';
    const id = new UniqueEntityId(uuid);
    expect(id.toValue()).toBe(uuid);
  });

  it('should verify equality', () => {
    const uuid = '123e4567-e89b-12d3-a456-426614174000';
    const id1 = new UniqueEntityId(uuid);
    const id2 = new UniqueEntityId(uuid);
    const id3 = new UniqueEntityId();

    expect(id1.equals(id2)).toBe(true);
    expect(id1.equals(id3)).toBe(false);
  });

  it('should handle null/undefined equality check', () => {
    const id1 = new UniqueEntityId();
    // biome-ignore lint/suspicious/noExplicitAny: test
    expect(id1.equals(null as any)).toBe(false);
    // biome-ignore lint/suspicious/noExplicitAny: test
    expect(id1.equals(undefined as any)).toBe(false);
  });

  it('should handle non-UniqueEntityId equality check', () => {
    const id1 = new UniqueEntityId();
    // biome-ignore lint/suspicious/noExplicitAny: test
    expect(id1.equals({} as any)).toBe(false);
  });
});
