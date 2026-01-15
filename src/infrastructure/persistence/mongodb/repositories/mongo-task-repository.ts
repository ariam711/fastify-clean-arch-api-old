import type { Db, Filter } from 'mongodb';
import { Task } from '../../../../domain/entities/task.js';
import type { TaskFilters, TaskRepository } from '../../../../domain/repositories/task-repository.js';
import type { PaginatedResult, PaginationParams } from '../../../../domain/repositories/types.js';

export class MongoTaskRepository implements TaskRepository {
  constructor(private readonly db: Db) {}

  private get collection() {
    return this.db.collection<Task>('tasks');
  }

  async create(task: Task): Promise<void> {
    const doc = { ...task, _id: task.id };
    // biome-ignore lint/suspicious/noExplicitAny: mongo driver type mismatch
    await this.collection.insertOne(doc as any);
  }

  async findById(id: string): Promise<Task | null> {
    // biome-ignore lint/suspicious/noExplicitAny: mongo driver type mismatch
    const doc = await this.collection.findOne({ _id: id } as any);
    if (!doc) return null;
    const { _id, ...rest } = doc;
    return new Task(
      id,
      rest.title,
      rest.description,
      rest.status,
      rest.projectId,
      rest.labelIds,
      new Date(rest.createdAt),
    );
  }

  async findAll(pagination: PaginationParams, filters?: TaskFilters): Promise<PaginatedResult<Task>> {
    const query: Filter<Task> = {};
    if (filters?.projectId) Object.assign(query, { projectId: filters.projectId });
    if (filters?.status) Object.assign(query, { status: filters.status });
    if (filters?.labelId) {
      Object.assign(query, { labelIds: filters.labelId });
    }

    const total = await this.collection.countDocuments(query);
    const docs = await this.collection.find(query).skip(pagination.offset).limit(pagination.limit).toArray();

    const items = docs.map((doc) => {
      const { _id, ...rest } = doc;
      return new Task(
        _id as unknown as string,
        rest.title,
        rest.description,
        rest.status,
        rest.projectId,
        rest.labelIds,
        new Date(rest.createdAt),
      );
    });

    return { items, total };
  }

  async update(task: Task): Promise<void> {
    await this.collection.updateOne(
      // biome-ignore lint/suspicious/noExplicitAny: mongo driver type mismatch
      { _id: task.id } as any,
      {
        $set: {
          title: task.title,
          description: task.description,
          status: task.status,
          labelIds: task.labelIds,
        },
      },
    );
  }

  async delete(id: string): Promise<void> {
    // biome-ignore lint/suspicious/noExplicitAny: mongo driver type mismatch
    await this.collection.deleteOne({ _id: id } as any);
  }
}
