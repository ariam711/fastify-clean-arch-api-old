import { Task } from '../../../domain/entities/task.js';
import { type TaskStatus } from '../../../domain/entities/task.js';
import { UniqueEntityId } from '../../../domain/value-objects/unique-entity-id.js';
import type { TaskDocument } from '../mongodb/types.js';

export class TaskMapper {
  static toDomain(raw: TaskDocument): Task {
    return Task.create(
      {
        title: raw.title,
        description: raw.description,
        status: raw.status as TaskStatus,
        projectId: new UniqueEntityId(raw.projectId),
        labelIds: raw.labelIds ? raw.labelIds.map((id: string) => new UniqueEntityId(id)) : [],
        createdAt: new Date(raw.createdAt),
      },
      new UniqueEntityId(raw._id),
    );
  }

  static toPersistence(task: Task): TaskDocument {
    return {
      _id: task.id.toString(),
      title: task.title,
      description: task.description,
      status: task.status,
      projectId: task.projectId.toString(),
      labelIds: task.labelIds.map((id) => id.toString()),
      createdAt: task.createdAt,
    };
  }
}
