import { Project } from '../../../domain/entities/project.js';
import { Slug } from '../../../domain/value-objects/slug.js';
import { UniqueEntityId } from '../../../domain/value-objects/unique-entity-id.js';

export class ProjectMapper {
  static toDomain(raw: any): Project {
    return Project.create(
      {
        name: raw.name,
        slug: Slug.create(raw.slug),
        createdAt: new Date(raw.createdAt),
      },
      new UniqueEntityId(raw._id)
    );
  }

  static toPersistence(project: Project): any {
    return {
      _id: project.id.toString(),
      name: project.name,
      slug: project.slug.value,
      createdAt: project.createdAt,
    };
  }
}
