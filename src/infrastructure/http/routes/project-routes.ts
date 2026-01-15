import type { TypeBoxTypeProvider } from '@fastify/type-provider-typebox';
import type { FastifyInstance } from 'fastify';
import type { CreateProjectUseCase } from '../../../application/use-cases/project/create-project.js';
import type { DeleteProjectUseCase } from '../../../application/use-cases/project/delete-project.js';
import type { GetProjectUseCase } from '../../../application/use-cases/project/get-project.js';
import type { ListProjectsUseCase } from '../../../application/use-cases/project/list-projects.js';
import type { UpdateProjectUseCase } from '../../../application/use-cases/project/update-project.js';
import { BadRequestSchema, ConflictSchema, NotFoundSchema, PaginationQuerySchema } from '../schemas/common-schemas.js';
import {
  CreateProjectBodySchema,
  ProjectParamsSchema,
  ProjectSchema,
  UpdateProjectBodySchema,
} from '../schemas/project-schemas.js';

export interface ProjectDependencies {
  createProject: CreateProjectUseCase;
  listProjects: ListProjectsUseCase;
  getProject: GetProjectUseCase;
  updateProject: UpdateProjectUseCase;
  deleteProject: DeleteProjectUseCase;
}

export const createProjectRoutes = (deps: ProjectDependencies) => async (fastify: FastifyInstance) => {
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
    async (request, reply) => {
      const project = await deps.createProject.execute(request.body);
      reply.status(201).send({ ...project, createdAt: project.createdAt.toISOString() });
    },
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
    async (request) => {
      const { limit, offset } = request.query;
      const result = await deps.listProjects.execute({ limit: limit ?? 20, offset: offset ?? 0 });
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
        tags: ['Projects'],
        summary: 'Get a project by ID',
        params: ProjectParamsSchema,
        response: {
          200: ProjectSchema,
          404: NotFoundSchema,
        },
      },
    },
    async (request) => {
      const { id } = request.params;
      const project = await deps.getProject.execute(id);
      return { ...project, createdAt: project.createdAt.toISOString() };
    },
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
    async (request) => {
      const { id } = request.params;
      const project = await deps.updateProject.execute(id, request.body);
      return { ...project, createdAt: project.createdAt.toISOString() };
    },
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
    async (request, reply) => {
      const { id } = request.params;
      await deps.deleteProject.execute(id);
      reply.status(204).send(null);
    },
  );
};
