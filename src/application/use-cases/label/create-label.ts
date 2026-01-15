import type { UseCase } from '@domain/core/use-case.js';
import { Label } from '@domain/entities/label.js';
import { ConflictError } from '@domain/errors/conflict-error.js';
import type { LabelRepository } from '@domain/repositories/label-repository.js';
import { UniqueEntityId } from '@domain/value-objects/unique-entity-id.js';
import type { CreateLabelDTO, LabelOutputDTO } from '../../dtos/label-dtos.js';

/**
 * Use case for creating a new Label.
 */
export class CreateLabelUseCase implements UseCase<CreateLabelDTO, LabelOutputDTO> {
  constructor(private readonly labelRepo: LabelRepository) {}

  /**
   * Executes the use case.
   * @param input - The data required to create a label.
   * @throws {ConflictError} If a label with the same name already exists.
   * @returns The created label data.
   */
  async execute(input: CreateLabelDTO): Promise<LabelOutputDTO> {
    const existingLabel = await this.labelRepo.findByName(input.name);
    if (existingLabel) {
      throw new ConflictError(`Label with name "${input.name}" already exists`);
    }

    const label = Label.create(
      {
        name: input.name,
        color: input.color,
        createdAt: new Date(),
      },
      new UniqueEntityId(),
    );

    await this.labelRepo.create(label);

    return {
      id: label.id.toString(),
      name: label.name,
      color: label.color,
      createdAt: label.createdAt,
    };
  }
}
