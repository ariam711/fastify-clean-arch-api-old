import type { Task } from '@domain/entities/task.js';
import type { TaskFilters, TaskRepository } from '@domain/repositories/task-repository.js';
import type { PaginatedResult, PaginationParams } from '@domain/repositories/types.js';
import type { Db, Filter } from 'mongodb';
import { TaskMapper } from '../../mappers/task-mapper.js';
import { MongoBaseRepository } from '../base-repository.js';
import type { TaskDocument } from '../types.js';

/**
 * MongoDB implementation of the TaskRepository.
 * Extends MongoBaseRepository to inherit common CRUD operations.
 */
export class MongoTaskRepository extends MongoBaseRepository<Task, TaskDocument> implements TaskRepository {
  constructor(db: Db) {
    super(db, 'tasks', TaskMapper);
  }

  /**
   * Finds all tasks matching the given filters and pagination parameters.
   *
   * @param pagination - Limit and offset for pagination.
   * @param filters - Optional filters for filtering by project, status, or label.
   * @returns A paginated list of tasks.
   */
  async findAll(pagination: PaginationParams, filters?: TaskFilters): Promise<PaginatedResult<Task>> {
    const query: Filter<TaskDocument> = {};
    if (filters?.projectId) Object.assign(query, { projectId: filters.projectId });
    if (filters?.status) Object.assign(query, { status: filters.status });
    if (filters?.labelId) {
      Object.assign(query, { labelIds: filters.labelId });
    }

    return this.findPaginated(query, pagination);
  }
}
