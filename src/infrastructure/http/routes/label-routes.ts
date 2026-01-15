import type { TypeBoxTypeProvider } from '@fastify/type-provider-typebox';
import type { FastifyInstance } from 'fastify';
import type { LabelController } from '../controllers/label-controller.js';
import { BadRequestSchema, ConflictSchema, NotFoundSchema, PaginationQuerySchema } from '../schemas/common-schemas.js';
import {
  CreateLabelBodySchema,
  LabelParamsSchema,
  LabelSchema,
  UpdateLabelBodySchema,
} from '../schemas/label-schemas.js';

export const createLabelRoutes = (controller: LabelController) => async (fastify: FastifyInstance) => {
  const app = fastify.withTypeProvider<TypeBoxTypeProvider>();

  app.post(
    '/',
    {
      schema: {
        tags: ['Labels'],
        summary: 'Create a new label',
        body: CreateLabelBodySchema,
        response: {
          201: LabelSchema,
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
        tags: ['Labels'],
        summary: 'List labels',
        querystring: PaginationQuerySchema,
        response: {
          200: {
            type: 'object',
            properties: {
              items: { type: 'array', items: LabelSchema },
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
        tags: ['Labels'],
        summary: 'Get a label by ID',
        params: LabelParamsSchema,
        response: {
          200: LabelSchema,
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
        tags: ['Labels'],
        summary: 'Update a label',
        params: LabelParamsSchema,
        body: UpdateLabelBodySchema,
        response: {
          200: LabelSchema,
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
        tags: ['Labels'],
        summary: 'Delete a label',
        params: LabelParamsSchema,
        response: {
          204: { type: 'null' },
          404: NotFoundSchema,
        },
      },
    },
    controller.delete.bind(controller),
  );
};
