import { NotFoundError } from '../../../domain/errors/not-found-error.js';
import type { ProjectRepository } from '../../../domain/repositories/project-repository.js';

export class DeleteProjectUseCase {
  constructor(private readonly projectRepo: ProjectRepository) {}

  async execute(id: string): Promise<void> {
    const project = await this.projectRepo.findById(id);
    if (!project) {
      throw new NotFoundError('Project', id);
    }
    await this.projectRepo.delete(id);
  }
}
