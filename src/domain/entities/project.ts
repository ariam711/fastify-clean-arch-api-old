import { Entity } from '../core/entity.js';
import { ValidationError } from '../errors/validation-error.js';
import type { Slug } from '../value-objects/slug.js';
import type { UniqueEntityId } from '../value-objects/unique-entity-id.js';

export interface ProjectProps {
  name: string;
  slug: Slug;
  createdAt: Date;
}

/**
 * Represents a Project entity in the domain.
 * Projects act as containers for tasks and have a unique slug for URL-friendly identification.
 */
export class Project extends Entity<ProjectProps> {
  get name(): string {
    return this.props.name;
  }
  set name(value: string) {
    if (!value) throw new ValidationError('Project name is required');
    this.props.name = value;
  }

  get slug(): Slug {
    return this.props.slug;
  }

  get createdAt(): Date {
    return this.props.createdAt;
  }

  private constructor(props: ProjectProps, id?: UniqueEntityId) {
    super(props, id);
  }

  /**
   * Creates a new Project entity.
   * @param props - The properties of the project.
   * @param id - Optional unique identifier (if rehydrating from storage).
   * @throws {ValidationError} If name or slug is missing.
   * @returns A new Project instance.
   */
  public static create(props: ProjectProps, id?: UniqueEntityId): Project {
    if (!props.name) throw new ValidationError('Project name is required');
    if (!props.slug) throw new ValidationError('Project slug is required');
    return new Project(props, id);
  }
}
