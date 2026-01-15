import type { TypeBoxTypeProvider } from '@fastify/type-provider-typebox';
import type { FastifyInstance } from 'fastify';
import type { CreateTaskUseCase } from '../../../application/use-cases/task/create-task.js';
import type { DeleteTaskUseCase } from '../../../application/use-cases/task/delete-task.js';
import type { GetTaskUseCase } from '../../../application/use-cases/task/get-task.js';
import type { ListTasksUseCase } from '../../../application/use-cases/task/list-tasks.js';
import type { UpdateTaskUseCase } from '../../../application/use-cases/task/update-task.js';
import { BadRequestSchema, ConflictSchema, NotFoundSchema } from '../schemas/common-schemas.js';
import {
  CreateTaskBodySchema,
  TaskListQuerySchema,
  TaskParamsSchema,
  TaskSchema,
  UpdateTaskBodySchema,
} from '../schemas/task-schemas.js';

export interface TaskDependencies {
  createTask: CreateTaskUseCase;
  listTasks: ListTasksUseCase;
  getTask: GetTaskUseCase;
  updateTask: UpdateTaskUseCase;
  deleteTask: DeleteTaskUseCase;
}

export const createTaskRoutes = (deps: TaskDependencies) => async (fastify: FastifyInstance) => {
  const app = fastify.withTypeProvider<TypeBoxTypeProvider>();

  app.post(
    '/',
    {
      schema: {
        tags: ['Tasks'],
        summary: 'Create a new task',
        body: CreateTaskBodySchema,
        response: {
          201: TaskSchema,
          400: BadRequestSchema,
          409: ConflictSchema,
        },
      },
    },
    async (request, reply) => {
      const task = await deps.createTask.execute(request.body);
      reply.status(201).send({ ...task, createdAt: task.createdAt.toISOString() });
    },
  );

  app.get(
    '/',
    {
      schema: {
        tags: ['Tasks'],
        summary: 'List tasks',
        querystring: TaskListQuerySchema,
        response: {
          200: {
            type: 'object',
            properties: {
              items: { type: 'array', items: TaskSchema },
              total: { type: 'number' },
            },
          },
        },
      },
    },
    async (request) => {
      const { limit, offset, projectId, labelId, status } = request.query;
      const result = await deps.listTasks.execute(
        { limit: limit ?? 20, offset: offset ?? 0 },
        { projectId, labelId, status },
      );
      return {
        ...result,
        items: result.items.map((item) => ({ ...item, createdAt: item.createdAt.toISOString() })),
      };
    },
  );

  app.get(
    '/:id',
    {
      schema: {
        tags: ['Tasks'],
        summary: 'Get a task by ID',
        params: TaskParamsSchema,
        response: {
          200: TaskSchema,
          404: NotFoundSchema,
        },
      },
    },
    async (request) => {
      const { id } = request.params;
      const task = await deps.getTask.execute(id);
      return { ...task, createdAt: task.createdAt.toISOString() };
    },
  );

  app.put(
    '/:id',
    {
      schema: {
        tags: ['Tasks'],
        summary: 'Update a task',
        params: TaskParamsSchema,
        body: UpdateTaskBodySchema,
        response: {
          200: TaskSchema,
          404: NotFoundSchema,
        },
      },
    },
    async (request) => {
      const { id } = request.params;
      const task = await deps.updateTask.execute(id, request.body);
      return { ...task, createdAt: task.createdAt.toISOString() };
    },
  );

  app.delete(
    '/:id',
    {
      schema: {
        tags: ['Tasks'],
        summary: 'Delete a task',
        params: TaskParamsSchema,
        response: {
          204: { type: 'null' },
          404: NotFoundSchema,
        },
      },
    },
    async (request, reply) => {
      const { id } = request.params;
      await deps.deleteTask.execute(id);
      reply.status(204).send(null);
    },
  );
};
