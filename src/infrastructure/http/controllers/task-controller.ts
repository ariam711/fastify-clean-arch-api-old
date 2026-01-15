import type { CreateTaskDTO, TaskOutputDTO, UpdateTaskDTO } from '@app/dtos/task-dtos.js';
import type { CreateTaskUseCase } from '@app/use-cases/task/create-task.js';
import type { DeleteTaskUseCase } from '@app/use-cases/task/delete-task.js';
import type { GetTaskUseCase } from '@app/use-cases/task/get-task.js';
import type { ListTasksUseCase } from '@app/use-cases/task/list-tasks.js';
import type { UpdateTaskUseCase } from '@app/use-cases/task/update-task.js';
import type { TaskStatus } from '@domain/entities/task.js';
import type { FastifyReply, FastifyRequest } from 'fastify';

/**
 * Controller for handling Task-related HTTP requests.
 * Delegates business logic to the appropriate Use Cases.
 */
export class TaskController {
  constructor(
    private readonly createTask: CreateTaskUseCase,
    private readonly listTasks: ListTasksUseCase,
    private readonly getTask: GetTaskUseCase,
    private readonly updateTask: UpdateTaskUseCase,
    private readonly deleteTask: DeleteTaskUseCase,
  ) {}

  /**
   * Creates a new task.
   *
   * @param request - The Fastify request containing the task data in the body.
   * @param reply - The Fastify reply object.
   * @returns The created task with a 201 status code.
   */
  async create(request: FastifyRequest<{ Body: CreateTaskDTO }>, reply: FastifyReply) {
    const task = await this.createTask.execute(request.body);
    reply.status(201).send({ ...task, createdAt: task.createdAt.toISOString() });
  }

  /**
   * Lists tasks with pagination and optional filtering.
   *
   * @param request - The Fastify request containing query parameters for pagination and filtering.
   * @returns A paginated list of tasks.
   */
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
    const result = await this.listTasks.execute({
      limit: limit ?? 20,
      offset: offset ?? 0,
      projectId,
      labelId,
      status,
    });
    return {
      ...result,
      items: result.items.map((item: TaskOutputDTO) => ({
        ...item,
        createdAt: item.createdAt.toISOString(),
      })),
    };
  }

  /**
   * Retrieves a single task by its ID.
   *
   * @param request - The Fastify request containing the task ID in the params.
   * @returns The requested task.
   */
  async get(request: FastifyRequest<{ Params: { id: string } }>) {
    const { id } = request.params;
    const task = await this.getTask.execute(id);
    return { ...task, createdAt: task.createdAt.toISOString() };
  }

  /**
   * Updates an existing task.
   *
   * @param request - The Fastify request containing the task ID in params and update data in body.
   * @returns The updated task.
   */
  async update(request: FastifyRequest<{ Params: { id: string }; Body: UpdateTaskDTO }>) {
    const { id } = request.params;
    const task = await this.updateTask.execute(id, request.body);
    return { ...task, createdAt: task.createdAt.toISOString() };
  }

  /**
   * Deletes a task by its ID.
   *
   * @param request - The Fastify request containing the task ID in the params.
   * @param reply - The Fastify reply object.
   * @returns A 204 No Content status.
   */
  async delete(request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) {
    const { id } = request.params;
    await this.deleteTask.execute(id);
    reply.status(204).send(null);
  }
}
