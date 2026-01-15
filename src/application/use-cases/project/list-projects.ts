import type { UseCase } from '@domain/core/use-case.js';
import type { ProjectRepository } from '@domain/repositories/project-repository.js';
import type { PaginationParams } from '@domain/repositories/types.js';
import type { PaginatedResultDTO } from '../../dtos/common-dtos.js';
import type { ProjectOutputDTO } from '../../dtos/project-dtos.js';

/**
 * Use case for listing Projects with pagination.
 */
export class ListProjectsUseCase implements UseCase<PaginationParams, PaginatedResultDTO<ProjectOutputDTO>> {
  constructor(private readonly projectRepo: ProjectRepository) {}

  /**
   * Executes the use case.
   * @param params - Pagination parameters (limit, offset).
   * @returns A paginated list of projects.
   */
  async execute(params: PaginationParams): Promise<PaginatedResultDTO<ProjectOutputDTO>> {
    const result = await this.projectRepo.findAll(params);

    return {
      items: result.items.map((project) => ({
        id: project.id.toString(),
        name: project.name,
        slug: project.slug.value,
        createdAt: project.createdAt,
      })),
      total: result.total,
      limit: params.limit,
      offset: params.offset,
    };
  }
}
