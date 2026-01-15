import type { UseCase } from '@domain/core/use-case.js';
import { NotFoundError } from '@domain/errors/not-found-error.js';
import type { ProjectRepository } from '@domain/repositories/project-repository.js';
import type { ProjectOutputDTO } from '../../dtos/project-dtos.js';

/**
 * Use case for retrieving a Project by ID.
 */
export class GetProjectUseCase implements UseCase<string, ProjectOutputDTO> {
  constructor(private readonly projectRepo: ProjectRepository) {}

  /**
   * Executes the use case.
   * @param id - The ID of the project to retrieve.
   * @throws {NotFoundError} If the project does not exist.
   * @returns The project data.
   */
  async execute(id: string): Promise<ProjectOutputDTO> {
    const project = await this.projectRepo.findById(id);
    if (!project) {
      throw new NotFoundError('Project', id);
    }

    return {
      id: project.id.toString(),
      name: project.name,
      slug: project.slug.value,
      createdAt: project.createdAt,
    };
  }
}
