import { Task, type TaskStatus } from '@domain/entities/task.js';
import { UniqueEntityId } from '@domain/value-objects/unique-entity-id.js';
import type { TaskDocument } from '../mongodb/types.js';

/**
 * Mapper for converting between Task Domain Entities and MongoDB Documents.
 */
// biome-ignore lint/complexity/noStaticOnlyClass: Mapper pattern
export class TaskMapper {
  /**
   * Converts a raw MongoDB document to a Task domain entity.
   *
   * @param raw - The raw MongoDB document.
   * @returns The Task domain entity.
   */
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

  /**
   * Converts a Task domain entity to a raw MongoDB document.
   *
   * @param task - The Task domain entity.
   * @returns The raw MongoDB document.
   */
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
