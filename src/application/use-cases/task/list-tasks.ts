import type { TaskFilters, TaskRepository } from '../../../domain/repositories/task-repository.js';
import type { PaginatedResult, PaginationParams } from '../../../domain/repositories/types.js';
import type { TaskOutputDTO } from '../../dtos/task-dtos.js';

export class ListTasksUseCase {
  constructor(private readonly taskRepo: TaskRepository) {}

  async execute(pagination: PaginationParams, filters?: TaskFilters): Promise<PaginatedResult<TaskOutputDTO>> {
    return this.taskRepo.findAll(pagination, filters);
  }
}
