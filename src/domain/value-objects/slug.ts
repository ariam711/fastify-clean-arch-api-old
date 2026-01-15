import { ValueObject } from './value-object.js';

export interface SlugProps {
  value: string;
}

/**
 * Represents a Slug value object.
 * Slugs are URL-friendly strings used for resource identification.
 */
export class Slug extends ValueObject<SlugProps> {
  get value(): string {
    return this.props.value;
  }

  private constructor(props: SlugProps) {
    super(props);
  }

  /**
   * Creates a new Slug instance.
   * @param slug - The slug string.
   * @throws {Error} If slug is empty or contains invalid characters.
   */
  public static create(slug: string): Slug {
    if (!slug || slug.trim().length === 0) {
      throw new Error('Slug cannot be empty');
    }
    
    // Basic validation logic (can be extended)
    const isValid = /^[a-z0-9-]+$/.test(slug);
    if (!isValid) {
      throw new Error('Slug must contain only lowercase letters, numbers, and hyphens');
    }

    return new Slug({ value: slug });
  }

  /**
   * Creates a Slug from a text string.
   * Converts text to lowercase, replaces spaces with hyphens, and removes special characters.
   * @param text - The text to convert.
   */
  public static createFromText(text: string): Slug {
    const slugText = text
      .toLowerCase()
      .trim()
      .replace(/[^\w\s-]/g, '')
      .replace(/[\s_-]+/g, '-')
      .replace(/^-+|-+$/g, '');
      
    return new Slug({ value: slugText });
  }
}
