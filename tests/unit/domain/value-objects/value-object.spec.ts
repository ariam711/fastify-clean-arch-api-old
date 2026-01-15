import { describe, expect, it } from 'vitest';
import { ValueObject } from '../../../../src/domain/value-objects/value-object.js';

interface TestProps {
  name: string;
  age: number;
}

class TestValueObject extends ValueObject<TestProps> {
  constructor(props: TestProps) {
    super(props);
  }
}

describe('ValueObject', () => {
  it('should be equal if props are equal', () => {
    const vo1 = new TestValueObject({ name: 'test', age: 10 });
    const vo2 = new TestValueObject({ name: 'test', age: 10 });

    expect(vo1.equals(vo2)).toBe(true);
  });

  it('should not be equal if props are different', () => {
    const vo1 = new TestValueObject({ name: 'test', age: 10 });
    const vo2 = new TestValueObject({ name: 'test', age: 20 });

    expect(vo1.equals(vo2)).toBe(false);
  });

  it('should handle null/undefined', () => {
    const vo1 = new TestValueObject({ name: 'test', age: 10 });
    // biome-ignore lint/suspicious/noExplicitAny: test
    expect(vo1.equals(null as any)).toBe(false);
    // biome-ignore lint/suspicious/noExplicitAny: test
    expect(vo1.equals(undefined as any)).toBe(false);
  });

  it('should handle undefined props', () => {
    const vo1 = new TestValueObject({ name: 'test', age: 10 });
    // biome-ignore lint/suspicious/noExplicitAny: test
    const vo2 = { props: undefined } as any;

    expect(vo1.equals(vo2)).toBe(false);
  });
});
