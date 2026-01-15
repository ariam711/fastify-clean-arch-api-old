import { NotFoundError } from '../../../domain/errors/not-found-error.js';
import type { TaskRepository } from '../../../domain/repositories/task-repository.js';
import type { TaskOutputDTO } from '../../dtos/task-dtos.js';

export class GetTaskUseCase {
  constructor(private readonly taskRepo: TaskRepository) {}

  async execute(id: string): Promise<TaskOutputDTO> {
    const task = await this.taskRepo.findById(id);
    if (!task) {
      throw new NotFoundError('Task', id);
    }
    return task;
  }
}
