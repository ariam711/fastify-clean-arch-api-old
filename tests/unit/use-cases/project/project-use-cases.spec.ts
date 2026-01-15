import { DeleteProjectUseCase } from '@app/use-cases/project/delete-project.js';
import { GetProjectUseCase } from '@app/use-cases/project/get-project.js';
import { ListProjectsUseCase } from '@app/use-cases/project/list-projects.js';
import { UpdateProjectUseCase } from '@app/use-cases/project/update-project.js';
import { Project } from '@domain/entities/project.js';
import { NotFoundError } from '@domain/errors/not-found-error.js';
import type { ProjectRepository } from '@domain/repositories/project-repository.js';
import { Slug } from '@domain/value-objects/slug.js';
import { UniqueEntityId } from '@domain/value-objects/unique-entity-id.js';
import { describe, expect, it, vi } from 'vitest';

/**
 * Unit Tests for Project Use Cases
 *
 * Covers CRUD operations for Projects: Get, Delete, Update, and List.
 * Mocks the ProjectRepository to isolate business logic.
 */
describe('Project Use Cases', () => {
  const mockProjectRepo = {
    findById: vi.fn(),
    delete: vi.fn(),
    update: vi.fn(),
    findAll: vi.fn(),
  } as unknown as ProjectRepository;

  const project = Project.create(
    {
      name: 'Test Project',
      slug: Slug.create('test-project'),
      createdAt: new Date(),
    },
    new UniqueEntityId('proj-1'),
  );

  describe('GetProjectUseCase', () => {
    const useCase = new GetProjectUseCase(mockProjectRepo);

    it('should successfully retrieve a project when it exists', async () => {
      vi.mocked(mockProjectRepo.findById).mockResolvedValue(project);

      const result = await useCase.execute('proj-1');
      expect(result.id).toBe('proj-1');
      expect(result.name).toBe('Test Project');
    });

    it('should throw a NotFoundError when the project does not exist', async () => {
      vi.mocked(mockProjectRepo.findById).mockResolvedValue(null);

      await expect(useCase.execute('proj-1')).rejects.toThrow(NotFoundError);
    });
  });

  describe('DeleteProjectUseCase', () => {
    const useCase = new DeleteProjectUseCase(mockProjectRepo);

    it('should successfully delete a project when it exists', async () => {
      vi.mocked(mockProjectRepo.findById).mockResolvedValue(project);

      await useCase.execute('proj-1');
      expect(mockProjectRepo.delete).toHaveBeenCalledWith('proj-1');
    });

    it('should throw a NotFoundError when attempting to delete a non-existent project', async () => {
      vi.mocked(mockProjectRepo.findById).mockResolvedValue(null);

      await expect(useCase.execute('proj-1')).rejects.toThrow(NotFoundError);
    });
  });

  describe('UpdateProjectUseCase', () => {
    const useCase = new UpdateProjectUseCase(mockProjectRepo);

    it('should successfully update the project name when provided', async () => {
      vi.mocked(mockProjectRepo.findById).mockResolvedValue(project);

      const result = await useCase.execute('proj-1', { name: 'Updated Name' });
      expect(result.name).toBe('Updated Name');
      expect(mockProjectRepo.update).toHaveBeenCalled();
      expect(project.name).toBe('Updated Name');
    });

    it('should throw a NotFoundError when attempting to update a non-existent project', async () => {
      vi.mocked(mockProjectRepo.findById).mockResolvedValue(null);

      await expect(useCase.execute('proj-1', { name: 'New' })).rejects.toThrow(NotFoundError);
    });

    it('should not modify the project name if no new name is provided (partial update)', async () => {
      vi.mocked(mockProjectRepo.findById).mockResolvedValue(project);
      project.name = 'Test Project'; // Reset

      const result = await useCase.execute('proj-1', {});
      expect(result.name).toBe('Test Project');
      expect(mockProjectRepo.update).toHaveBeenCalled();
    });
  });

  describe('ListProjectsUseCase', () => {
    const useCase = new ListProjectsUseCase(mockProjectRepo);

    it('should return a paginated list of projects', async () => {
      vi.mocked(mockProjectRepo.findAll).mockResolvedValue({
        items: [project],
        total: 1,
      });

      const result = await useCase.execute({ limit: 10, offset: 0 });
      expect(result.items).toHaveLength(1);
      expect(result.total).toBe(1);
      expect(result.items[0].id).toBe('proj-1');
    });
  });
});
