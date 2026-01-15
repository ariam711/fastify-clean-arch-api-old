import type { LabelRepository } from '../../../domain/repositories/label-repository.js';
import type { PaginatedResult, PaginationParams } from '../../../domain/repositories/types.js';
import type { LabelOutputDTO } from '../../dtos/label-dtos.js';

export class ListLabelsUseCase {
  constructor(private readonly labelRepo: LabelRepository) {}

  async execute(pagination: PaginationParams): Promise<PaginatedResult<LabelOutputDTO>> {
    return this.labelRepo.findAll(pagination);
  }
}
