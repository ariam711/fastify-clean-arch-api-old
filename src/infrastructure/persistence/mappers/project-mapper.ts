import { Project } from '@domain/entities/project.js';
import { Slug } from '@domain/value-objects/slug.js';
import { UniqueEntityId } from '@domain/value-objects/unique-entity-id.js';
import type { ProjectDocument } from '../mongodb/types.js';

// biome-ignore lint/complexity/noStaticOnlyClass: Mapper pattern
export class ProjectMapper {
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

  static toPersistence(project: Project): ProjectDocument {
    return {
      _id: project.id.toString(),
      name: project.name,
      slug: project.slug.value,
      createdAt: project.createdAt,
    };
  }
}
