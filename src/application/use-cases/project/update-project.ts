import { NotFoundError } from '@domain/errors/not-found-error.js';
import type { ProjectRepository } from '@domain/repositories/project-repository.js';
import type { ProjectOutputDTO, UpdateProjectDTO } from '../../dtos/project-dtos.js';

/**
 * Use case for updating an existing Project.
 */
export class UpdateProjectUseCase {
  constructor(private readonly projectRepo: ProjectRepository) {}

  /**
   * Executes the use case.
   * @param id - The ID of the project to update.
   * @param input - The fields to update.
   * @throws {NotFoundError} If the project does not exist.
   * @returns The updated project data.
   */
  async execute(id: string, input: UpdateProjectDTO): Promise<ProjectOutputDTO> {
    const project = await this.projectRepo.findById(id);
    if (!project) {
      throw new NotFoundError('Project', id);
    }

    if (input.name) {
      project.name = input.name;
    }
    // Slug updates are often restricted, but if allowed:
    // if (input.slug) project.slug = Slug.create(input.slug);

    await this.projectRepo.update(project);

    return {
      id: project.id.toString(),
      name: project.name,
      slug: project.slug.value,
      createdAt: project.createdAt,
    };
  }
}
