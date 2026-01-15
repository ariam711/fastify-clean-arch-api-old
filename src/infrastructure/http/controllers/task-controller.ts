import type { FastifyReply, FastifyRequest } from 'fastify';
import type { CreateTaskDTO, UpdateTaskDTO } from '../../../application/dtos/task-dtos.js';
import type { CreateTaskUseCase } from '../../../application/use-cases/task/create-task.js';
import type { DeleteTaskUseCase } from '../../../application/use-cases/task/delete-task.js';
import type { GetTaskUseCase } from '../../../application/use-cases/task/get-task.js';
import type { ListTasksUseCase } from '../../../application/use-cases/task/list-tasks.js';
import type { UpdateTaskUseCase } from '../../../application/use-cases/task/update-task.js';
import type { TaskStatus } from '../../../domain/entities/task.js';

export class TaskController {
  constructor(
    private readonly createTask: CreateTaskUseCase,
    private readonly listTasks: ListTasksUseCase,
    private readonly getTask: GetTaskUseCase,
    private readonly updateTask: UpdateTaskUseCase,
    private readonly deleteTask: DeleteTaskUseCase,
  ) {}

  async create(request: FastifyRequest<{ Body: CreateTaskDTO }>, reply: FastifyReply) {
    const task = await this.createTask.execute(request.body);
    reply.status(201).send({ ...task, createdAt: task.createdAt.toISOString() });
  }

  async list(
    request: FastifyRequest<{
      Querystring: {
        limit?: number;
        offset?: number;
        projectId?: string;
        labelId?: string;
        status?: TaskStatus;
      };
    }>,
  ) {
    const { limit, offset, projectId, labelId, status } = request.query;
    const result = await this.listTasks.execute(
      { limit: limit ?? 20, offset: offset ?? 0 },
      { projectId, labelId, status },
    );
    return {
      ...result,
      items: result.items.map((item) => ({ ...item, createdAt: item.createdAt.toISOString() })),
    };
  }

  async get(request: FastifyRequest<{ Params: { id: string } }>) {
    const { id } = request.params;
    const task = await this.getTask.execute(id);
    return { ...task, createdAt: task.createdAt.toISOString() };
  }

  async update(request: FastifyRequest<{ Params: { id: string }; Body: UpdateTaskDTO }>) {
    const { id } = request.params;
    const task = await this.updateTask.execute(id, request.body);
    return { ...task, createdAt: task.createdAt.toISOString() };
  }

  async delete(request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) {
    const { id } = request.params;
    await this.deleteTask.execute(id);
    reply.status(204).send(null);
  }
}
