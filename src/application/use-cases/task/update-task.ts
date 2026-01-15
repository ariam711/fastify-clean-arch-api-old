import { NotFoundError } from '@domain/errors/not-found-error.js';
import type { LabelRepository } from '@domain/repositories/label-repository.js';
import type { TaskRepository } from '@domain/repositories/task-repository.js';
import { UniqueEntityId } from '@domain/value-objects/unique-entity-id.js';
import type { TaskOutputDTO, UpdateTaskDTO } from '../../dtos/task-dtos.js';

/**
 * Use case for updating an existing Task.
 */
export class UpdateTaskUseCase {
  constructor(
    private readonly taskRepo: TaskRepository,
    private readonly labelRepo: LabelRepository,
  ) {}

  /**
   * Executes the use case.
   * @param id - The ID of the task to update.
   * @param input - The fields to update.
   * @throws {NotFoundError} If the task or referenced labels do not exist.
   * @returns The updated task data.
   */
  async execute(id: string, input: UpdateTaskDTO): Promise<TaskOutputDTO> {
    const task = await this.taskRepo.findById(id);
    if (!task) {
      throw new NotFoundError('Task', id);
    }

    if (input.title) {
      task.title = input.title;
    }
    if (input.description !== undefined) {
      task.description = input.description;
    }
    if (input.status) {
      // Use domain methods if complex logic exists, simple setter here
      if (input.status === 'completed') task.complete();
      else task.reopen();
    }

    if (input.labelIds) {
      const labelIds: UniqueEntityId[] = [];
      for (const labelId of input.labelIds) {
        const label = await this.labelRepo.findById(labelId);
        if (!label) {
          throw new NotFoundError('Label', labelId);
        }
        labelIds.push(new UniqueEntityId(labelId));
      }
      task.updateLabels(labelIds);
    }

    await this.taskRepo.update(task);

    return {
      id: task.id.toString(),
      title: task.title,
      description: task.description,
      status: task.status,
      projectId: task.projectId.toString(),
      labelIds: task.labelIds.map((id) => id.toString()),
      createdAt: task.createdAt,
    };
  }
}
