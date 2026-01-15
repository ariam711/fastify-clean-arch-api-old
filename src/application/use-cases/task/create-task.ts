import type { UseCase } from '@domain/core/use-case.js';
import { Task } from '@domain/entities/task.js';
import { NotFoundError } from '@domain/errors/not-found-error.js';
import type { LabelRepository } from '@domain/repositories/label-repository.js';
import type { ProjectRepository } from '@domain/repositories/project-repository.js';
import type { TaskRepository } from '@domain/repositories/task-repository.js';
import { UniqueEntityId } from '@domain/value-objects/unique-entity-id.js';
import type { CreateTaskDTO, TaskOutputDTO } from '../../dtos/task-dtos.js';

/**
 * Use case for creating a new Task.
 */
export class CreateTaskUseCase implements UseCase<CreateTaskDTO, TaskOutputDTO> {
  constructor(
    private readonly taskRepo: TaskRepository,
    private readonly projectRepo: ProjectRepository,
    private readonly labelRepo: LabelRepository,
  ) {}

  /**
   * Executes the use case.
   * @param input - The data required to create a task.
   * @throws {NotFoundError} If the referenced Project or Label does not exist.
   * @returns The created task data.
   */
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

    const task = Task.create({
      title: input.title,
      description: input.description ?? null,
      status: 'pending',
      projectId: new UniqueEntityId(input.projectId),
      labelIds: input.labelIds ? input.labelIds.map((id) => new UniqueEntityId(id)) : [],
      createdAt: new Date(),
    });

    await this.taskRepo.create(task);

    return {
      id: task.id.toString(),
      title: task.title,
      description: task.description,
      status: task.status,
      projectId: task.projectId.toString(),
      labelIds: task.labelIds.map((id) => id.toString()),
      createdAt: task.createdAt,
    };
  }
}
