import type { TaskStatus } from '@domain/entities/task.js';

export interface CreateTaskDTO {
  title: string;
  description?: string | null;
  projectId: string;
  labelIds?: string[];
}

export interface TaskListFiltersDTO {
  projectId?: string;
  labelId?: string;
  status?: TaskStatus;
}

export interface UpdateTaskDTO {
  title?: string;
  description?: string | null;
  status?: TaskStatus;
  labelIds?: string[];
}

export interface TaskOutputDTO {
  id: string;
  title: string;
  description: string | null;
  status: TaskStatus;
  projectId: string;
  labelIds: string[];
  createdAt: Date;
}
