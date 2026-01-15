import type { UseCase } from '@domain/core/use-case.js';
import type { TaskRepository } from '@domain/repositories/task-repository.js';
import type { PaginatedResultDTO } from '../../dtos/common-dtos.js';
import type { TaskListFiltersDTO, TaskOutputDTO } from '../../dtos/task-dtos.js';

export interface ListTasksInput extends TaskListFiltersDTO {
  limit: number;
  offset: number;
}

/**
 * Use case for listing Tasks with pagination and filters.
 */
export class ListTasksUseCase implements UseCase<ListTasksInput, PaginatedResultDTO<TaskOutputDTO>> {
  constructor(private readonly taskRepo: TaskRepository) {}

  /**
   * Executes the use case.
   * @param input - Pagination and filter parameters.
   * @returns A paginated list of tasks.
   */
  async execute(input: ListTasksInput): Promise<PaginatedResultDTO<TaskOutputDTO>> {
    const { limit, offset, ...filters } = input;
    const result = await this.taskRepo.findAll({ limit, offset }, filters);

    return {
      items: result.items.map((task) => ({
        id: task.id.toString(),
        title: task.title,
        description: task.description,
        status: task.status,
        projectId: task.projectId.toString(),
        labelIds: task.labelIds.map((id) => id.toString()),
        createdAt: task.createdAt,
      })),
      total: result.total,
      limit,
      offset,
    };
  }
}
