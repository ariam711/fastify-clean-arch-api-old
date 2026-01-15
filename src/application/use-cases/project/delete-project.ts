import type { UseCase } from '@domain/core/use-case.js';
import { NotFoundError } from '@domain/errors/not-found-error.js';
import type { ProjectRepository } from '@domain/repositories/project-repository.js';

/**
 * Use case for deleting a Project.
 */
export class DeleteProjectUseCase implements UseCase<string, void> {
  constructor(private readonly projectRepo: ProjectRepository) {}

  /**
   * Executes the use case.
   * @param id - The ID of the project to delete.
   * @throws {NotFoundError} If the project does not exist.
   */
  async execute(id: string): Promise<void> {
    const project = await this.projectRepo.findById(id);
    if (!project) {
      throw new NotFoundError('Project', id);
    }

    await this.projectRepo.delete(id);
  }
}
