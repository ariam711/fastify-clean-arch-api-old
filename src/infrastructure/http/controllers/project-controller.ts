import type { CreateProjectDTO, ProjectOutputDTO, UpdateProjectDTO } from '@app/dtos/project-dtos.js';
import type { CreateProjectUseCase } from '@app/use-cases/project/create-project.js';
import type { DeleteProjectUseCase } from '@app/use-cases/project/delete-project.js';
import type { GetProjectUseCase } from '@app/use-cases/project/get-project.js';
import type { ListProjectsUseCase } from '@app/use-cases/project/list-projects.js';
import type { UpdateProjectUseCase } from '@app/use-cases/project/update-project.js';
import type { FastifyReply, FastifyRequest } from 'fastify';

/**
 * Controller for handling Project-related HTTP requests.
 * Delegates business logic to the appropriate Use Cases.
 */
export class ProjectController {
  constructor(
    private readonly createProject: CreateProjectUseCase,
    private readonly listProjects: ListProjectsUseCase,
    private readonly getProject: GetProjectUseCase,
    private readonly updateProject: UpdateProjectUseCase,
    private readonly deleteProject: DeleteProjectUseCase,
  ) {}

  /**
   * Creates a new project.
   *
   * @param request - The Fastify request containing the project data in the body.
   * @param reply - The Fastify reply object.
   * @returns The created project with a 201 status code.
   */
  async create(request: FastifyRequest<{ Body: CreateProjectDTO }>, reply: FastifyReply) {
    const project = await this.createProject.execute(request.body);
    reply.status(201).send({ ...project, createdAt: project.createdAt.toISOString() });
  }

  /**
   * Lists projects with pagination.
   *
   * @param request - The Fastify request containing query parameters for pagination.
   * @returns A paginated list of projects.
   */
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

  /**
   * Retrieves a single project by its ID.
   *
   * @param request - The Fastify request containing the project ID in the params.
   * @returns The requested project.
   */
  async get(request: FastifyRequest<{ Params: { id: string } }>) {
    const { id } = request.params;
    const project = await this.getProject.execute(id);
    return { ...project, createdAt: project.createdAt.toISOString() };
  }

  /**
   * Updates an existing project.
   *
   * @param request - The Fastify request containing the project ID in params and update data in body.
   * @returns The updated project.
   */
  async update(request: FastifyRequest<{ Params: { id: string }; Body: UpdateProjectDTO }>) {
    const { id } = request.params;
    const project = await this.updateProject.execute(id, request.body);
    return { ...project, createdAt: project.createdAt.toISOString() };
  }

  /**
   * Deletes a project by its ID.
   *
   * @param request - The Fastify request containing the project ID in the params.
   * @param reply - The Fastify reply object.
   * @returns A 204 No Content status.
   */
  async delete(request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) {
    const { id } = request.params;
    await this.deleteProject.execute(id);
    reply.status(204).send(null);
  }
}
