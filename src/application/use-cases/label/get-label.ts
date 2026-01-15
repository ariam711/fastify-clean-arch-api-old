import { NotFoundError } from '../../../domain/errors/not-found-error.js';
import type { LabelRepository } from '../../../domain/repositories/label-repository.js';
import type { LabelOutputDTO } from '../../dtos/label-dtos.js';

export class GetLabelUseCase {
  constructor(private readonly labelRepo: LabelRepository) {}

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
