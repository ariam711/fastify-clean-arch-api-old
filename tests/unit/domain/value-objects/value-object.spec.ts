import { ValueObject } from '@domain/value-objects/value-object.js';
import { describe, expect, it } from 'vitest';

interface TestProps {
  name: string;
  age: number;
}

class TestValueObject extends ValueObject<TestProps> {}

/**
 * Unit Tests for Abstract ValueObject
 *
 * Verifies the structural equality logic for Value Objects.
 * Uses a concrete TestValueObject implementation to test the abstract base class.
 */
describe('ValueObject', () => {
  it('should consider two value objects equal when all their properties match deeply', () => {
    const vo1 = new TestValueObject({ name: 'test', age: 10 });
    const vo2 = new TestValueObject({ name: 'test', age: 10 });

    expect(vo1.equals(vo2)).toBe(true);
  });

  it('should consider two value objects unequal when any property differs', () => {
    const vo1 = new TestValueObject({ name: 'test', age: 10 });
    const vo2 = new TestValueObject({ name: 'test', age: 20 });

    expect(vo1.equals(vo2)).toBe(false);
  });

  it('should return false when comparing a value object with null or undefined', () => {
    const vo1 = new TestValueObject({ name: 'test', age: 10 });
    // biome-ignore lint/suspicious/noExplicitAny: test
    expect(vo1.equals(null as any)).toBe(false);
    // biome-ignore lint/suspicious/noExplicitAny: test
    expect(vo1.equals(undefined as any)).toBe(false);
  });

  it('should return false when comparing with an object that has undefined props', () => {
    const vo1 = new TestValueObject({ name: 'test', age: 10 });
    // biome-ignore lint/suspicious/noExplicitAny: test
    const vo2 = { props: undefined } as any;

    expect(vo1.equals(vo2)).toBe(false);
  });
});
