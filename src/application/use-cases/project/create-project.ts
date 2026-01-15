import { Project } from '../../../domain/entities/project.js';
import { ConflictError } from '../../../domain/errors/conflict-error.js';
import type { ProjectRepository } from '../../../domain/repositories/project-repository.js';
import { Slug } from '../../../domain/value-objects/slug.js';
import type { CreateProjectDTO, ProjectOutputDTO } from '../../dtos/project-dtos.js';

export class CreateProjectUseCase {
  constructor(private readonly projectRepo: ProjectRepository) {}

  async execute(input: CreateProjectDTO): Promise<ProjectOutputDTO> {
    const existing = await this.projectRepo.findBySlug(input.slug);
    if (existing) {
      throw new ConflictError(`Project with slug ${input.slug} already exists`);
    }

    const project = Project.create({
      name: input.name,
      slug: Slug.create(input.slug),
      createdAt: new Date(),
    });

    await this.projectRepo.create(project);

    return {
      id: project.id.toString(),
      name: project.name,
      slug: project.slug.value,
      createdAt: project.createdAt,
    };
  }
}
