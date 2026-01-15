import type { Db, Filter } from 'mongodb';
import { Task } from '../../../../domain/entities/task.js';
import type { TaskFilters, TaskRepository } from '../../../../domain/repositories/task-repository.js';
import type { PaginatedResult, PaginationParams } from '../../../../domain/repositories/types.js';
import { TaskMapper } from '../../mappers/task-mapper.js';

export class MongoTaskRepository implements TaskRepository {
  constructor(private readonly db: Db) {}

  private get collection() {
    return this.db.collection('tasks');
  }

  async create(task: Task): Promise<void> {
    const doc = TaskMapper.toPersistence(task);
    // biome-ignore lint/suspicious/noExplicitAny: mongo driver type mismatch
    await this.collection.insertOne(doc as any);
  }

  async findById(id: string): Promise<Task | null> {
    // biome-ignore lint/suspicious/noExplicitAny: mongo driver type mismatch
    const doc = await this.collection.findOne({ _id: id } as any);
    if (!doc) return null;
    return TaskMapper.toDomain(doc);
  }

  async findAll(pagination: PaginationParams, filters?: TaskFilters): Promise<PaginatedResult<Task>> {
    const query: Filter<any> = {};
    if (filters?.projectId) Object.assign(query, { projectId: filters.projectId });
    if (filters?.status) Object.assign(query, { status: filters.status });
    if (filters?.labelId) {
      Object.assign(query, { labelIds: filters.labelId });
    }

    const total = await this.collection.countDocuments(query);
    const docs = await this.collection.find(query).skip(pagination.offset).limit(pagination.limit).toArray();

    const items = docs.map((doc) => TaskMapper.toDomain(doc));

    return { items, total };
  }

  async update(task: Task): Promise<void> {
    const doc = TaskMapper.toPersistence(task);
    const { _id, ...updateData } = doc;
    
    await this.collection.updateOne(
      // biome-ignore lint/suspicious/noExplicitAny: mongo driver type mismatch
      { _id: _id } as any,
      {
        $set: updateData,
      },
    );
  }

  async delete(id: string): Promise<void> {
    // biome-ignore lint/suspicious/noExplicitAny: mongo driver type mismatch
    await this.collection.deleteOne({ _id: id } as any);
  }
}
