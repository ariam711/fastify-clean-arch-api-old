import type { TypeBoxTypeProvider } from '@fastify/type-provider-typebox';
import type { FastifyInstance } from 'fastify';
import type { TaskController } from '../controllers/task-controller.js';
import { BadRequestSchema, ConflictSchema, NotFoundSchema } from '../schemas/common-schemas.js';
import {
  CreateTaskBodySchema,
  TaskListQuerySchema,
  TaskParamsSchema,
  TaskSchema,
  UpdateTaskBodySchema,
} from '../schemas/task-schemas.js';

export const createTaskRoutes = (controller: TaskController) => async (fastify: FastifyInstance) => {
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
    controller.create.bind(controller),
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
    controller.list.bind(controller),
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
    controller.get.bind(controller),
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
    controller.update.bind(controller),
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
    controller.delete.bind(controller),
  );
};
