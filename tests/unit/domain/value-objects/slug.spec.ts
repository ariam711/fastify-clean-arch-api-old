import { Slug } from '@domain/value-objects/slug.js';
import { describe, expect, it } from 'vitest';

/**
 * Unit Tests for Slug Value Object
 *
 * Verifies the creation, validation, and normalization logic for Slugs.
 * Ensures that slugs conform to URL-friendly formats (lowercase, hyphenated).
 */
describe('Slug Value Object', () => {
  it('should create a valid slug when provided with a correctly formatted string', () => {
    const slug = Slug.create('valid-slug-123');
    expect(slug.value).toBe('valid-slug-123');
  });

  it('should throw an error when attempting to create a slug with an empty string', () => {
    expect(() => Slug.create('')).toThrow('Slug cannot be empty');
    expect(() => Slug.create('   ')).toThrow('Slug cannot be empty');
  });

  it('should throw an error when the slug contains uppercase letters or special characters (other than hyphens)', () => {
    expect(() => Slug.create('Invalid Slug')).toThrow('Slug must contain only lowercase letters, numbers, and hyphens');
    expect(() => Slug.create('invalid_slug')).toThrow('Slug must contain only lowercase letters, numbers, and hyphens');
  });

  it('should generate a valid URL-friendly slug when created from arbitrary text', () => {
    const slug = Slug.createFromText('Hello World! 123');
    expect(slug.value).toBe('hello-world-123');
  });

  it('should normalize text by trimming, lowercasing, and replacing special characters with hyphens', () => {
    const slug = Slug.createFromText('  Some--Text__With  Special  Chars!!  ');
    expect(slug.value).toBe('some-text-with-special-chars');
  });

  it('should consider two slugs equal when they have the same string value', () => {
    const slug1 = Slug.create('test-slug');
    const slug2 = Slug.create('test-slug');
    const slug3 = Slug.create('other-slug');

    expect(slug1.equals(slug2)).toBe(true);
    expect(slug1.equals(slug3)).toBe(false);
  });
});
