import { NotFoundError } from '../../../domain/errors/not-found-error.js';
import type { ProjectRepository } from '../../../domain/repositories/project-repository.js';
import type { ProjectOutputDTO } from '../../dtos/project-dtos.js';

export class GetProjectUseCase {
  constructor(private readonly projectRepo: ProjectRepository) {}

  async execute(id: string): Promise<ProjectOutputDTO> {
    const project = await this.projectRepo.findById(id);
    if (!project) {
      throw new NotFoundError('Project', id);
    }
    return project;
  }
}
