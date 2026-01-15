import { NotFoundError } from '@domain/errors/not-found-error.js';
import type { LabelRepository } from '@domain/repositories/label-repository.js';
import type { LabelOutputDTO, UpdateLabelDTO } from '../../dtos/label-dtos.js';

/**
 * Use case for updating an existing Label.
 */
export class UpdateLabelUseCase {
  // Note: Multi-argument execute doesn't fit generic UseCase<In, Out> easily without wrapping args
  constructor(private readonly labelRepo: LabelRepository) {}

  /**
   * Executes the use case.
   * @param id - The ID of the label to update.
   * @param input - The fields to update.
   * @throws {NotFoundError} If the label does not exist.
   * @returns The updated label data.
   */
  async execute(id: string, input: UpdateLabelDTO): Promise<LabelOutputDTO> {
    const label = await this.labelRepo.findById(id);
    if (!label) {
      throw new NotFoundError('Label', id);
    }

    if (input.name) {
      label.name = input.name;
    }
    if (input.color) {
      label.color = input.color;
    }

    await this.labelRepo.update(label);

    return {
      id: label.id.toString(),
      name: label.name,
      color: label.color,
      createdAt: label.createdAt,
    };
  }
}
