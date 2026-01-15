import { randomUUID } from 'node:crypto';
import { Label } from '../../../domain/entities/label.js';
import { ConflictError } from '../../../domain/errors/conflict-error.js';
import type { LabelRepository } from '../../../domain/repositories/label-repository.js';
import type { CreateLabelDTO, LabelOutputDTO } from '../../dtos/label-dtos.js';

export class CreateLabelUseCase {
  constructor(private readonly labelRepo: LabelRepository) {}

  async execute(input: CreateLabelDTO): Promise<LabelOutputDTO> {
    const existing = await this.labelRepo.findByName(input.name);
    if (existing) {
      throw new ConflictError(`Label with name ${input.name} already exists`);
    }

    const label = new Label(randomUUID(), input.name, input.color, new Date());
    await this.labelRepo.create(label);

    return label;
  }
}
