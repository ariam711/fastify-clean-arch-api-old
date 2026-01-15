import { NotFoundError } from '../../../domain/errors/not-found-error.js';
import type { ProjectRepository } from '../../../domain/repositories/project-repository.js';
import type { ProjectOutputDTO, UpdateProjectDTO } from '../../dtos/project-dtos.js';

export class UpdateProjectUseCase {
  constructor(private readonly projectRepo: ProjectRepository) {}

  async execute(id: string, input: UpdateProjectDTO): Promise<ProjectOutputDTO> {
    const project = await this.projectRepo.findById(id);
    if (!project) {
      throw new NotFoundError('Project', id);
    }

    if (input.name) project.name = input.name;
    // Slug is readonly in this simple implementation or we need to check uniqueness again.
    // Assuming slug is immutable for simplicity unless requested otherwise.

    await this.projectRepo.update(project);
    return project;
  }
}
