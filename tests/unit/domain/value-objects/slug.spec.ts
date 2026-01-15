import { describe, expect, it } from 'vitest';
import { Slug } from '../../../../src/domain/value-objects/slug.js';

describe('Slug Value Object', () => {
  it('should create a valid slug', () => {
    const slug = Slug.create('valid-slug-123');
    expect(slug.value).toBe('valid-slug-123');
  });

  it('should throw error for empty slug', () => {
    expect(() => Slug.create('')).toThrow('Slug cannot be empty');
    expect(() => Slug.create('   ')).toThrow('Slug cannot be empty');
  });

  it('should throw error for invalid characters', () => {
    expect(() => Slug.create('Invalid Slug')).toThrow('Slug must contain only lowercase letters, numbers, and hyphens');
    expect(() => Slug.create('invalid_slug')).toThrow('Slug must contain only lowercase letters, numbers, and hyphens');
  });

  it('should create slug from text', () => {
    const slug = Slug.createFromText('Hello World! 123');
    expect(slug.value).toBe('hello-world-123');
  });

  it('should handle special characters in createFromText', () => {
    const slug = Slug.createFromText('  Some--Text__With  Special  Chars!!  ');
    expect(slug.value).toBe('some-text-with-special-chars');
  });

  it('should verify equality', () => {
    const slug1 = Slug.create('test-slug');
    const slug2 = Slug.create('test-slug');
    const slug3 = Slug.create('other-slug');

    expect(slug1.equals(slug2)).toBe(true);
    expect(slug1.equals(slug3)).toBe(false);
  });
});
