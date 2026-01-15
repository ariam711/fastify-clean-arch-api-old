import type { Task, TaskStatus } from '../entities/task.js';
import type { PaginatedResult, PaginationParams } from './types.js';

export interface TaskFilters {
  projectId?: string;
  labelId?: string;
  status?: TaskStatus;
}

export interface TaskRepository {
  create(task: Task): Promise<void>;
  findById(id: string): Promise<Task | null>;
  findAll(pagination: PaginationParams, filters?: TaskFilters): Promise<PaginatedResult<Task>>;
  update(task: Task): Promise<void>;
  delete(id: string): Promise<void>;
}
