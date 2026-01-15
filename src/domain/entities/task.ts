import { ValidationError } from '../errors/validation-error.js';

export type TaskStatus = 'pending' | 'completed';

export class Task {
  constructor(
    public readonly id: string,
    public title: string,
    public description: string | null,
    public status: TaskStatus,
    public readonly projectId: string,
    public labelIds: string[],
    public readonly createdAt: Date,
  ) {
    if (!title) throw new ValidationError('Task title is required');
    if (!projectId) throw new ValidationError('Task must belong to a project');
  }

  complete() {
    this.status = 'completed';
  }

  reopen() {
    this.status = 'pending';
  }

  addLabel(labelId: string) {
    if (!this.labelIds.includes(labelId)) {
      this.labelIds.push(labelId);
    }
  }

  removeLabel(labelId: string) {
    this.labelIds = this.labelIds.filter((id) => id !== labelId);
  }
}
