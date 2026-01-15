import type { LabelRepository } from '../../../domain/repositories/label-repository.js';
import type { PaginatedResult, PaginationParams } from '../../../domain/repositories/types.js';
import type { LabelOutputDTO } from '../../dtos/label-dtos.js';

export class ListLabelsUseCase {
  constructor(private readonly labelRepo: LabelRepository) {}

  async execute(pagination: PaginationParams): Promise<PaginatedResult<LabelOutputDTO>> {
    const result = await this.labelRepo.findAll(pagination);
    return {
      total: result.total,
      items: result.items.map((label) => ({
        id: label.id.toString(),
        name: label.name,
        color: label.color,
        createdAt: label.createdAt,
      })),
    };
  }
}
