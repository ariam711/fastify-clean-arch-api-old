import type { Task } from '@domain/entities/task.js';
import type { TaskFilters, TaskRepository } from '@domain/repositories/task-repository.js';
import type { PaginatedResult, PaginationParams } from '@domain/repositories/types.js';
import type { Db, Filter } from 'mongodb';
import { TaskMapper } from '../../mappers/task-mapper.js';
import { MongoBaseRepository } from '../base-repository.js';
import type { TaskDocument } from '../types.js';

export class MongoTaskRepository extends MongoBaseRepository<Task, TaskDocument> implements TaskRepository {
  constructor(db: Db) {
    super(db, 'tasks', TaskMapper);
  }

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
