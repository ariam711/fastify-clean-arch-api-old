import type { UseCase } from '@domain/core/use-case.js';
import { NotFoundError } from '@domain/errors/not-found-error.js';
import type { LabelRepository } from '@domain/repositories/label-repository.js';

/**
 * Use case for deleting a Label.
 */
export class DeleteLabelUseCase implements UseCase<string, void> {
  constructor(private readonly labelRepo: LabelRepository) {}

  /**
   * Executes the use case.
   * @param id - The ID of the label to delete.
   * @throws {NotFoundError} If the label does not exist.
   */
  async execute(id: string): Promise<void> {
    const label = await this.labelRepo.findById(id);
    if (!label) {
      throw new NotFoundError('Label', id);
    }

    await this.labelRepo.delete(id);
  }
}
