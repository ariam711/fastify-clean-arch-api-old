import { NotFoundError } from '../../../domain/errors/not-found-error.js';
import type { LabelRepository } from '../../../domain/repositories/label-repository.js';
import type { TaskRepository } from '../../../domain/repositories/task-repository.js';
import type { TaskOutputDTO, UpdateTaskDTO } from '../../dtos/task-dtos.js';

export class UpdateTaskUseCase {
  constructor(
    private readonly taskRepo: TaskRepository,
    private readonly labelRepo: LabelRepository,
  ) {}

  async execute(id: string, input: UpdateTaskDTO): Promise<TaskOutputDTO> {
    const task = await this.taskRepo.findById(id);
    if (!task) {
      throw new NotFoundError('Task', id);
    }

    if (input.title) task.title = input.title;
    if (input.description !== undefined) task.description = input.description;

    if (input.status) {
      if (input.status === 'completed') task.complete();
      else if (input.status === 'pending') task.reopen();
    }

    if (input.labelIds) {
      // Validate labels exist
      for (const labelId of input.labelIds) {
        const label = await this.labelRepo.findById(labelId);
        if (!label) {
          throw new NotFoundError('Label', labelId);
        }
      }
      task.labelIds = input.labelIds;
    }

    await this.taskRepo.update(task);
    return task;
  }
}
