import type { CreateProjectDTO, ProjectOutputDTO, UpdateProjectDTO } from '@app/dtos/project-dtos.js';
import type { CreateProjectUseCase } from '@app/use-cases/project/create-project.js';
import type { DeleteProjectUseCase } from '@app/use-cases/project/delete-project.js';
import type { GetProjectUseCase } from '@app/use-cases/project/get-project.js';
import type { ListProjectsUseCase } from '@app/use-cases/project/list-projects.js';
import type { UpdateProjectUseCase } from '@app/use-cases/project/update-project.js';
import type { FastifyReply, FastifyRequest } from 'fastify';

export class ProjectController {
  constructor(
    private readonly createProject: CreateProjectUseCase,
    private readonly listProjects: ListProjectsUseCase,
    private readonly getProject: GetProjectUseCase,
    private readonly updateProject: UpdateProjectUseCase,
    private readonly deleteProject: DeleteProjectUseCase,
  ) {}

  async create(request: FastifyRequest<{ Body: CreateProjectDTO }>, reply: FastifyReply) {
    const project = await this.createProject.execute(request.body);
    reply.status(201).send({ ...project, createdAt: project.createdAt.toISOString() });
  }

  async list(
    request: FastifyRequest<{
      Querystring: {
        limit?: number;
        offset?: number;
      };
    }>,
  ) {
    const { limit, offset } = request.query;
    const result = await this.listProjects.execute({ limit: limit ?? 20, offset: offset ?? 0 });
    return {
      ...result,
      items: result.items.map((item: ProjectOutputDTO) => ({ ...item, createdAt: item.createdAt.toISOString() })),
    };
  }

  async get(request: FastifyRequest<{ Params: { id: string } }>) {
    const { id } = request.params;
    const project = await this.getProject.execute(id);
    return { ...project, createdAt: project.createdAt.toISOString() };
  }

  async update(request: FastifyRequest<{ Params: { id: string }; Body: UpdateProjectDTO }>) {
    const { id } = request.params;
    const project = await this.updateProject.execute(id, request.body);
    return { ...project, createdAt: project.createdAt.toISOString() };
  }

  async delete(request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) {
    const { id } = request.params;
    await this.deleteProject.execute(id);
    reply.status(204).send(null);
  }
}
