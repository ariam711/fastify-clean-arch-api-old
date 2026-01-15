import { ValueObject } from './value-object.js';

export interface SlugProps {
  value: string;
}

export class Slug extends ValueObject<SlugProps> {
  get value(): string {
    return this.props.value;
  }

  private constructor(props: SlugProps) {
    super(props);
  }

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
