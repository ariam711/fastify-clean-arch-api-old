import type { UseCase } from '@domain/core/use-case.js';
import type { LabelRepository } from '@domain/repositories/label-repository.js';
import type { PaginationParams } from '@domain/repositories/types.js';
import type { PaginatedResultDTO } from '../../dtos/common-dtos.js';
import type { LabelOutputDTO } from '../../dtos/label-dtos.js';

/**
 * Use case for listing Labels with pagination.
 */
export class ListLabelsUseCase implements UseCase<PaginationParams, PaginatedResultDTO<LabelOutputDTO>> {
  constructor(private readonly labelRepo: LabelRepository) {}

  /**
   * Executes the use case.
   * @param params - Pagination parameters (limit, offset).
   * @returns A paginated list of labels.
   */
  async execute(params: PaginationParams): Promise<PaginatedResultDTO<LabelOutputDTO>> {
    const result = await this.labelRepo.findAll(params);

    return {
      items: result.items.map((label) => ({
        id: label.id.toString(),
        name: label.name,
        color: label.color,
        createdAt: label.createdAt,
      })),
      total: result.total,
      limit: params.limit,
      offset: params.offset,
    };
  }
}
