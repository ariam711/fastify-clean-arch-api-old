import { Entity } from '../core/entity.js';
import { ValidationError } from '../errors/validation-error.js';
import type { UniqueEntityId } from '../value-objects/unique-entity-id.js';

export type TaskStatus = 'pending' | 'completed';

export interface TaskProps {
  title: string;
  description: string | null;
  status: TaskStatus;
  projectId: UniqueEntityId;
  labelIds: UniqueEntityId[];
  createdAt: Date;
}

/**
 * Represents a Task entity.
 * Tasks are the core unit of work, belonging to a Project and optionally having multiple Labels.
 */
export class Task extends Entity<TaskProps> {
  get title(): string {
    return this.props.title;
  }
  set title(value: string) {
    if (!value) throw new ValidationError('Task title is required');
    this.props.title = value;
  }

  get description(): string | null {
    return this.props.description;
  }
  set description(value: string | null) {
    this.props.description = value;
  }

  get status(): TaskStatus {
    return this.props.status;
  }

  get projectId(): UniqueEntityId {
    return this.props.projectId;
  }

  get labelIds(): UniqueEntityId[] {
    return this.props.labelIds;
  }

  get createdAt(): Date {
    return this.props.createdAt;
  }

  private constructor(props: TaskProps, id?: UniqueEntityId) {
    super(props, id);
  }

  /**
   * Creates a new Task entity.
   * @param props - Task properties.
   * @param id - Optional ID.
   * @throws {ValidationError} If title or projectId is missing.
   */
  public static create(props: TaskProps, id?: UniqueEntityId): Task {
    if (!props.title) throw new ValidationError('Task title is required');
    if (!props.projectId) throw new ValidationError('Task must belong to a project');
    return new Task(props, id);
  }

  /**
   * Marks the task as completed.
   */
  complete() {
    this.props.status = 'completed';
  }

  /**
   * Reopens a completed task.
   */
  reopen() {
    this.props.status = 'pending';
  }

  /**
   * Adds a label to the task if it's not already present.
   * @param labelId - The ID of the label to add.
   */
  addLabel(labelId: UniqueEntityId) {
    if (!this.props.labelIds.find((id) => id.equals(labelId))) {
      this.props.labelIds.push(labelId);
    }
  }

  /**
   * Removes a label from the task.
   * @param labelId - The ID of the label to remove.
   */
  removeLabel(labelId: UniqueEntityId) {
    this.props.labelIds = this.props.labelIds.filter((id) => !id.equals(labelId));
  }

  /**
   * Replaces all labels with a new set.
   * @param labelIds - The new list of label IDs.
   */
  updateLabels(labelIds: UniqueEntityId[]) {
    this.props.labelIds = labelIds;
  }
}
