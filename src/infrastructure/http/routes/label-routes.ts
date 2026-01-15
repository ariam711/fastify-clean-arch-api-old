import type { TypeBoxTypeProvider } from '@fastify/type-provider-typebox';
import type { FastifyInstance } from 'fastify';
import type { CreateLabelUseCase } from '../../../application/use-cases/label/create-label.js';
import type { DeleteLabelUseCase } from '../../../application/use-cases/label/delete-label.js';
import type { GetLabelUseCase } from '../../../application/use-cases/label/get-label.js';
import type { ListLabelsUseCase } from '../../../application/use-cases/label/list-labels.js';
import type { UpdateLabelUseCase } from '../../../application/use-cases/label/update-label.js';
import { BadRequestSchema, ConflictSchema, NotFoundSchema, PaginationQuerySchema } from '../schemas/common-schemas.js';
import {
  CreateLabelBodySchema,
  LabelParamsSchema,
  LabelSchema,
  UpdateLabelBodySchema,
} from '../schemas/label-schemas.js';

export interface LabelDependencies {
  createLabel: CreateLabelUseCase;
  listLabels: ListLabelsUseCase;
  getLabel: GetLabelUseCase;
  updateLabel: UpdateLabelUseCase;
  deleteLabel: DeleteLabelUseCase;
}

export const createLabelRoutes = (deps: LabelDependencies) => async (fastify: FastifyInstance) => {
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
    async (request, reply) => {
      const label = await deps.createLabel.execute(request.body);
      reply.status(201).send({ ...label, createdAt: label.createdAt.toISOString() });
    },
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
    async (request) => {
      const { limit, offset } = request.query;
      const result = await deps.listLabels.execute({ limit: limit ?? 20, offset: offset ?? 0 });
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
        tags: ['Labels'],
        summary: 'Get a label by ID',
        params: LabelParamsSchema,
        response: {
          200: LabelSchema,
          404: NotFoundSchema,
        },
      },
    },
    async (request) => {
      const { id } = request.params;
      const label = await deps.getLabel.execute(id);
      return { ...label, createdAt: label.createdAt.toISOString() };
    },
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
    async (request) => {
      const { id } = request.params;
      const label = await deps.updateLabel.execute(id, request.body);
      return { ...label, createdAt: label.createdAt.toISOString() };
    },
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
    async (request, reply) => {
      const { id } = request.params;
      await deps.deleteLabel.execute(id);
      reply.status(204).send(null);
    },
  );
};
