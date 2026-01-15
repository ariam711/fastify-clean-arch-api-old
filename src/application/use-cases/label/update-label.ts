import { NotFoundError } from '../../../domain/errors/not-found-error.js';
import type { LabelRepository } from '../../../domain/repositories/label-repository.js';
import type { LabelOutputDTO, UpdateLabelDTO } from '../../dtos/label-dtos.js';

export class UpdateLabelUseCase {
  constructor(private readonly labelRepo: LabelRepository) {}

  async execute(id: string, input: UpdateLabelDTO): Promise<LabelOutputDTO> {
    const label = await this.labelRepo.findById(id);
    if (!label) {
      throw new NotFoundError('Label', id);
    }

    if (input.name) label.name = input.name;
    if (input.color) label.color = input.color;

    await this.labelRepo.update(label);
    
    return {
      id: label.id.toString(),
      name: label.name,
      color: label.color,
      createdAt: label.createdAt,
    };
  }
}
