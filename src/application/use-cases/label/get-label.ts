import type { UseCase } from '@domain/core/use-case.js';
import { NotFoundError } from '@domain/errors/not-found-error.js';
import type { LabelRepository } from '@domain/repositories/label-repository.js';
import type { LabelOutputDTO } from '../../dtos/label-dtos.js';

/**
 * Use case for retrieving a Label by ID.
 */
export class GetLabelUseCase implements UseCase<string, LabelOutputDTO> {
  constructor(private readonly labelRepo: LabelRepository) {}

  /**
   * Executes the use case.
   * @param id - The ID of the label to retrieve.
   * @throws {NotFoundError} If the label does not exist.
   * @returns The label data.
   */
  async execute(id: string): Promise<LabelOutputDTO> {
    const label = await this.labelRepo.findById(id);
    if (!label) {
      throw new NotFoundError('Label', id);
    }

    return {
      id: label.id.toString(),
      name: label.name,
      color: label.color,
      createdAt: label.createdAt,
    };
  }
}
