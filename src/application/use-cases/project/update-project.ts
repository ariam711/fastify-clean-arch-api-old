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
    // Slug is immutable

    await this.projectRepo.update(project);
    
    return {
      id: project.id.toString(),
      name: project.name,
      slug: project.slug.value,
      createdAt: project.createdAt,
    };
  }
}
