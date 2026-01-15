import type { UseCase } from '@domain/core/use-case.js';
import { Project } from '@domain/entities/project.js';
import { ConflictError } from '@domain/errors/conflict-error.js';
import type { ProjectRepository } from '@domain/repositories/project-repository.js';
import { Slug } from '@domain/value-objects/slug.js';
import { UniqueEntityId } from '@domain/value-objects/unique-entity-id.js';
import type { CreateProjectDTO, ProjectOutputDTO } from '../../dtos/project-dtos.js';

/**
 * Use case for creating a new Project.
 */
export class CreateProjectUseCase implements UseCase<CreateProjectDTO, ProjectOutputDTO> {
  constructor(private readonly projectRepo: ProjectRepository) {}

  /**
   * Executes the use case.
   * @param input - The data required to create a project.
   * @throws {ConflictError} If a project with the same slug already exists.
   * @returns The created project data.
   */
  async execute(input: CreateProjectDTO): Promise<ProjectOutputDTO> {
    const slug = Slug.create(input.slug);

    const existingProject = await this.projectRepo.findBySlug(slug.value);
    if (existingProject) {
      throw new ConflictError('Project with this slug already exists');
    }

    const project = Project.create(
      {
        name: input.name,
        slug: slug,
        createdAt: new Date(),
      },
      new UniqueEntityId(),
    );

    await this.projectRepo.create(project);

    return {
      id: project.id.toString(),
      name: project.name,
      slug: project.slug.value,
      createdAt: project.createdAt,
    };
  }
}
