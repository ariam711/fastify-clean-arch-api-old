import type { Task } from '../entities/task.js';
import type { PaginatedResult, PaginationParams } from './types.js';

export interface TaskFilters {
  projectId?: string;
  labelId?: string;
  status?: string;
}

/**
 * Repository interface for Task entities.
 */
export interface TaskRepository {
  /**
   * Persists a new task.
   */
  create(task: Task): Promise<void>;

  /**
   * Finds a task by its unique ID.
   */
  findById(id: string): Promise<Task | null>;

  /**
   * Retrieves a paginated list of tasks, optionally filtered.
   */
  findAll(pagination: PaginationParams, filters?: TaskFilters): Promise<PaginatedResult<Task>>;

  /**
   * Updates an existing task.
   */
  update(task: Task): Promise<void>;

  /**
   * Deletes a task by its ID.
   */
  delete(id: string): Promise<void>;
}
