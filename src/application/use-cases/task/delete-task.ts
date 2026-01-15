import { NotFoundError } from '../../../domain/errors/not-found-error.js';
import type { TaskRepository } from '../../../domain/repositories/task-repository.js';

export class DeleteTaskUseCase {
  constructor(private readonly taskRepo: TaskRepository) {}

  async execute(id: string): Promise<void> {
    const task = await this.taskRepo.findById(id);
    if (!task) {
      throw new NotFoundError('Task', id);
    }
    await this.taskRepo.delete(id);
  }
}
