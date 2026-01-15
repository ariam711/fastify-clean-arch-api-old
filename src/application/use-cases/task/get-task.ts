import type { UseCase } from '@domain/core/use-case.js';
import { NotFoundError } from '@domain/errors/not-found-error.js';
import type { TaskRepository } from '@domain/repositories/task-repository.js';
import type { TaskOutputDTO } from '../../dtos/task-dtos.js';

/**
 * Use case for retrieving a Task by ID.
 */
export class GetTaskUseCase implements UseCase<string, TaskOutputDTO> {
  constructor(private readonly taskRepo: TaskRepository) {}

  /**
   * Executes the use case.
   * @param id - The ID of the task to retrieve.
   * @throws {NotFoundError} If the task does not exist.
   * @returns The task data.
   */
  async execute(id: string): Promise<TaskOutputDTO> {
    const task = await this.taskRepo.findById(id);
    if (!task) {
      throw new NotFoundError('Task', id);
    }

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
