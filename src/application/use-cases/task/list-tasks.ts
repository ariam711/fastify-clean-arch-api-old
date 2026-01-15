import type { TaskFilters, TaskRepository } from '../../../domain/repositories/task-repository.js';
import type { PaginatedResult, PaginationParams } from '../../../domain/repositories/types.js';
import type { TaskOutputDTO } from '../../dtos/task-dtos.js';

export class ListTasksUseCase {
  constructor(private readonly taskRepo: TaskRepository) {}

  async execute(pagination: PaginationParams, filters?: TaskFilters): Promise<PaginatedResult<TaskOutputDTO>> {
    const result = await this.taskRepo.findAll(pagination, filters);
    return {
      total: result.total,
      items: result.items.map((task) => ({
        id: task.id.toString(),
        title: task.title,
        description: task.description,
        status: task.status,
        projectId: task.projectId.toString(),
        labelIds: task.labelIds.map((lid) => lid.toString()),
        createdAt: task.createdAt,
      })),
    };
  }
}
