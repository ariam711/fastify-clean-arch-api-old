import type { UseCase } from '@domain/core/use-case.js';
import { NotFoundError } from '@domain/errors/not-found-error.js';
import type { TaskRepository } from '@domain/repositories/task-repository.js';

/**
 * Use case for deleting a Task.
 */
export class DeleteTaskUseCase implements UseCase<string, void> {
  constructor(private readonly taskRepo: TaskRepository) {}

  /**
   * Executes the use case.
   * @param id - The ID of the task to delete.
   * @throws {NotFoundError} If the task does not exist.
   */
  async execute(id: string): Promise<void> {
    const task = await this.taskRepo.findById(id);
    if (!task) {
      throw new NotFoundError('Task', id);
    }

    await this.taskRepo.delete(id);
  }
}
