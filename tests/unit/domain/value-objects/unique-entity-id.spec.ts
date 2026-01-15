import { UniqueEntityId } from '@domain/value-objects/unique-entity-id.js';
import { describe, expect, it } from 'vitest';

/**
 * Unit Tests for UniqueEntityId Value Object
 *
 * Verifies the generation and validation of Unique Entity Identifiers (UUIDs).
 * Ensures correct equality comparison and string representation.
 */
describe('UniqueEntityId Value Object', () => {
  it('should automatically generate a valid UUID when no specific ID is provided', () => {
    const id = new UniqueEntityId();
    expect(id.toValue()).toBeDefined();
    expect(id.toString()).toBeDefined();
    // Simple regex check for UUID
    expect(id.toString()).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i);
  });

  it('should use the provided ID when initialized with an existing UUID string', () => {
    const uuid = '123e4567-e89b-12d3-a456-426614174000';
    const id = new UniqueEntityId(uuid);
    expect(id.toValue()).toBe(uuid);
  });

  it('should consider two UniqueEntityIds equal when they hold the same UUID value', () => {
    const uuid = '123e4567-e89b-12d3-a456-426614174000';
    const id1 = new UniqueEntityId(uuid);
    const id2 = new UniqueEntityId(uuid);
    const id3 = new UniqueEntityId();

    expect(id1.equals(id2)).toBe(true);
    expect(id1.equals(id3)).toBe(false);
  });

  it('should return false when comparing a UniqueEntityId with null or undefined', () => {
    const id1 = new UniqueEntityId();
    // biome-ignore lint/suspicious/noExplicitAny: test
    expect(id1.equals(null as any)).toBe(false);
    // biome-ignore lint/suspicious/noExplicitAny: test
    expect(id1.equals(undefined as any)).toBe(false);
  });

  it('should return false when comparing a UniqueEntityId with a non-UniqueEntityId object', () => {
    const id1 = new UniqueEntityId();
    // biome-ignore lint/suspicious/noExplicitAny: test
    expect(id1.equals({} as any)).toBe(false);
  });
});
