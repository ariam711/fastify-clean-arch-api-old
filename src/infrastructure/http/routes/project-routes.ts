import type { TypeBoxTypeProvider } from '@fastify/type-provider-typebox';
import type { FastifyInstance } from 'fastify';
import type { ProjectController } from '../controllers/project-controller.js';
import { BadRequestSchema, ConflictSchema, NotFoundSchema, PaginationQuerySchema } from '../schemas/common-schemas.js';
import {
  CreateProjectBodySchema,
  ProjectParamsSchema,
  ProjectSchema,
  UpdateProjectBodySchema,
} from '../schemas/project-schemas.js';

export const createProjectRoutes = (controller: ProjectController) => async (fastify: FastifyInstance) => {
  const app = fastify.withTypeProvider<TypeBoxTypeProvider>();

  app.post(
    '/',
    {
      schema: {
        tags: ['Projects'],
        summary: 'Create a new project',
        body: CreateProjectBodySchema,
        response: {
          201: ProjectSchema,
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
        tags: ['Projects'],
        summary: 'List projects',
        querystring: PaginationQuerySchema,
        response: {
          200: {
            type: 'object',
            properties: {
              items: { type: 'array', items: ProjectSchema },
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
        tags: ['Projects'],
        summary: 'Get a project by ID',
        params: ProjectParamsSchema,
        response: {
          200: ProjectSchema,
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
        tags: ['Projects'],
        summary: 'Update a project',
        params: ProjectParamsSchema,
        body: UpdateProjectBodySchema,
        response: {
          200: ProjectSchema,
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
        tags: ['Projects'],
        summary: 'Delete a project',
        params: ProjectParamsSchema,
        response: {
          204: { type: 'null' },
          404: NotFoundSchema,
        },
      },
    },
    controller.delete.bind(controller),
  );
};
