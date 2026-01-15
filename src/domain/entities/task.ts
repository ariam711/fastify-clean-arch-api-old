import { Entity } from '../core/entity.js';
import { ValidationError } from '../errors/validation-error.js';
import { UniqueEntityId } from '../value-objects/unique-entity-id.js';

export type TaskStatus = 'pending' | 'completed';

export interface TaskProps {
  title: string;
  description: string | null;
  status: TaskStatus;
  projectId: UniqueEntityId;
  labelIds: UniqueEntityId[];
  createdAt: Date;
}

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

  public static create(props: TaskProps, id?: UniqueEntityId): Task {
    if (!props.title) throw new ValidationError('Task title is required');
    if (!props.projectId) throw new ValidationError('Task must belong to a project');
    return new Task(props, id);
  }

  complete() {
    this.props.status = 'completed';
  }

  reopen() {
    this.props.status = 'pending';
  }

  addLabel(labelId: UniqueEntityId) {
    if (!this.props.labelIds.find((id) => id.equals(labelId))) {
      this.props.labelIds.push(labelId);
    }
  }

  removeLabel(labelId: UniqueEntityId) {
    this.props.labelIds = this.props.labelIds.filter((id) => !id.equals(labelId));
  }

  updateLabels(labelIds: UniqueEntityId[]) {
    this.props.labelIds = labelIds;
  }
}
