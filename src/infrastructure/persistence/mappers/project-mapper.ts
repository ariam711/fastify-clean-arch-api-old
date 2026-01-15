import { Project } from '@domain/entities/project.js';
import { Slug } from '@domain/value-objects/slug.js';
import { UniqueEntityId } from '@domain/value-objects/unique-entity-id.js';
import type { ProjectDocument } from '../mongodb/types.js';

/**
 * Mapper for converting between Project Domain Entities and MongoDB Documents.
 */
// biome-ignore lint/complexity/noStaticOnlyClass: Mapper pattern
export class ProjectMapper {
  /**
   * Converts a raw MongoDB document to a Project domain entity.
   *
   * @param raw - The raw MongoDB document.
   * @returns The Project domain entity.
   */
  static toDomain(raw: ProjectDocument): Project {
    return Project.create(
      {
        name: raw.name,
        slug: Slug.create(raw.slug),
        createdAt: new Date(raw.createdAt),
      },
      new UniqueEntityId(raw._id),
    );
  }

  /**
   * Converts a Project domain entity to a raw MongoDB document.
   *
   * @param project - The Project domain entity.
   * @returns The raw MongoDB document.
   */
  static toPersistence(project: Project): ProjectDocument {
    return {
      _id: project.id.toString(),
      name: project.name,
      slug: project.slug.value,
      createdAt: project.createdAt,
    };
  }
}
