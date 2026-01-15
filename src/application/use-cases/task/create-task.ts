import { randomUUID } from 'node:crypto';
import { Task } from '../../../domain/entities/task.js';
import { NotFoundError } from '../../../domain/errors/not-found-error.js';
import type { LabelRepository } from '../../../domain/repositories/label-repository.js';
import type { ProjectRepository } from '../../../domain/repositories/project-repository.js';
import type { TaskRepository } from '../../../domain/repositories/task-repository.js';
import type { CreateTaskDTO, TaskOutputDTO } from '../../dtos/task-dtos.js';

export class CreateTaskUseCase {
  constructor(
    private readonly taskRepo: TaskRepository,
    private readonly projectRepo: ProjectRepository,
    private readonly labelRepo: LabelRepository,
  ) {}

  async execute(input: CreateTaskDTO): Promise<TaskOutputDTO> {
    const project = await this.projectRepo.findById(input.projectId);
    if (!project) {
      throw new NotFoundError('Project', input.projectId);
    }

    if (input.labelIds && input.labelIds.length > 0) {
      for (const labelId of input.labelIds) {
        const label = await this.labelRepo.findById(labelId);
        if (!label) {
          throw new NotFoundError('Label', labelId);
        }
      }
    }

    const task = new Task(
      randomUUID(),
      input.title,
      input.description ?? null,
      'pending',
      input.projectId,
      input.labelIds ?? [],
      new Date(),
    );

    await this.taskRepo.create(task);
    return task;
  }
}
