import type { ProjectRepository } from '../../../domain/repositories/project-repository.js';
import type { PaginatedResult, PaginationParams } from '../../../domain/repositories/types.js';
import type { ProjectOutputDTO } from '../../dtos/project-dtos.js';

export class ListProjectsUseCase {
  constructor(private readonly projectRepo: ProjectRepository) {}

  async execute(pagination: PaginationParams): Promise<PaginatedResult<ProjectOutputDTO>> {
    const result = await this.projectRepo.findAll(pagination);
    return {
      total: result.total,
      items: result.items.map((project) => ({
        id: project.id.toString(),
        name: project.name,
        slug: project.slug.value,
        createdAt: project.createdAt,
      })),
    };
  }
}
