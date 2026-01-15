import type { CreateProjectDTO, UpdateProjectDTO } from '@app/dtos/project-dtos.js';
import type { CreateProjectUseCase } from '@app/use-cases/project/create-project.js';
import type { DeleteProjectUseCase } from '@app/use-cases/project/delete-project.js';
import type { GetProjectUseCase } from '@app/use-cases/project/get-project.js';
import type { ListProjectsUseCase } from '@app/use-cases/project/list-projects.js';
import type { UpdateProjectUseCase } from '@app/use-cases/project/update-project.js';
import { ProjectController } from '@infra/http/controllers/project-controller.js';
import type { FastifyReply, FastifyRequest } from 'fastify';
import { describe, expect, it, vi } from 'vitest';

/**
 * Unit Tests for ProjectController
 *
 * Verifies the HTTP interface layer for Projects.
 * Mocks the underlying use cases to ensure the controller correctly handles
 * requests, delegates to use cases, and formats responses (including status codes).
 */
describe('ProjectController', () => {
  const mockUseCases = {
    createProject: { execute: vi.fn() } as unknown as CreateProjectUseCase,
    listProjects: { execute: vi.fn() } as unknown as ListProjectsUseCase,
    getProject: { execute: vi.fn() } as unknown as GetProjectUseCase,
    updateProject: { execute: vi.fn() } as unknown as UpdateProjectUseCase,
    deleteProject: { execute: vi.fn() } as unknown as DeleteProjectUseCase,
  };

  const controller = new ProjectController(
    mockUseCases.createProject,
    mockUseCases.listProjects,
    mockUseCases.getProject,
    mockUseCases.updateProject,
    mockUseCases.deleteProject,
  );

  const mockReply = {
    status: vi.fn().mockReturnThis(),
    send: vi.fn(),
  } as unknown as FastifyReply;

  const projectDto = {
    id: '1',
    name: 'Project',
    slug: 'project',
    createdAt: new Date(),
  };

  describe('create', () => {
    it('should successfully create a project and return a 201 Created status with the project data', async () => {
      vi.mocked(mockUseCases.createProject.execute).mockResolvedValue(projectDto);
      const req = {
        body: { name: 'Project', slug: 'project' },
      } as unknown as FastifyRequest<{ Body: CreateProjectDTO }>;

      await controller.create(req, mockReply);

      expect(mockReply.status).toHaveBeenCalledWith(201);
      expect(mockReply.send).toHaveBeenCalledWith(
        expect.objectContaining({
          id: '1',
          createdAt: expect.any(String),
        }),
      );
    });
  });

  describe('list', () => {
    it('should return a paginated list of projects with default pagination parameters when none are provided', async () => {
      vi.mocked(mockUseCases.listProjects.execute).mockResolvedValue({
        items: [projectDto],
        total: 1,
        limit: 20,
        offset: 0,
      });
      const req = { query: {} } as unknown as FastifyRequest<{
        Querystring: { limit?: number; offset?: number };
      }>;

      const result = await controller.list(req);

      expect(mockUseCases.listProjects.execute).toHaveBeenCalledWith({ limit: 20, offset: 0 });
      expect(result.items[0].createdAt).toEqual(expect.any(String));
    });

    it('should return a paginated list of projects using the provided query parameters', async () => {
      vi.mocked(mockUseCases.listProjects.execute).mockResolvedValue({
        items: [],
        total: 0,
        limit: 20,
        offset: 0,
      });
      const req = {
        query: { limit: 10, offset: 5 },
      } as unknown as FastifyRequest<{ Querystring: { limit?: number; offset?: number } }>;

      await controller.list(req);

      expect(mockUseCases.listProjects.execute).toHaveBeenCalledWith({ limit: 10, offset: 5 });
    });
  });

  describe('get', () => {
    it('should return a specific project when a valid ID is provided', async () => {
      vi.mocked(mockUseCases.getProject.execute).mockResolvedValue(projectDto);
      const req = { params: { id: '1' } } as unknown as FastifyRequest<{ Params: { id: string } }>;

      const result = await controller.get(req);

      expect(result.id).toBe('1');
      expect(result.createdAt).toEqual(expect.any(String));
    });
  });

  describe('update', () => {
    it('should successfully update a project and return the updated data', async () => {
      vi.mocked(mockUseCases.updateProject.execute).mockResolvedValue(projectDto);
      const req = {
        params: { id: '1' },
        body: { name: 'Updated' },
      } as unknown as FastifyRequest<{ Params: { id: string }; Body: UpdateProjectDTO }>;

      const result = await controller.update(req);

      expect(result.name).toBe('Project');
      expect(result.createdAt).toEqual(expect.any(String));
    });
  });

  describe('delete', () => {
    it('should successfully delete a project and return a 204 No Content status', async () => {
      vi.mocked(mockUseCases.deleteProject.execute).mockResolvedValue(undefined);
      const req = { params: { id: '1' } } as unknown as FastifyRequest<{ Params: { id: string } }>;

      await controller.delete(req, mockReply);

      expect(mockUseCases.deleteProject.execute).toHaveBeenCalledWith('1');
      expect(mockReply.status).toHaveBeenCalledWith(204);
      expect(mockReply.send).toHaveBeenCalledWith(null);
    });
  });
});
