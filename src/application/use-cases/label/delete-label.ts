import { NotFoundError } from '../../../domain/errors/not-found-error.js';
import type { LabelRepository } from '../../../domain/repositories/label-repository.js';

export class DeleteLabelUseCase {
  constructor(private readonly labelRepo: LabelRepository) {}

  async execute(id: string): Promise<void> {
    const label = await this.labelRepo.findById(id);
    if (!label) {
      throw new NotFoundError('Label', id);
    }
    await this.labelRepo.delete(id);
  }
}
