import { describe, expect, it, vi } from 'vitest';
import { DeleteProjectUseCase } from '../../../../src/application/use-cases/project/delete-project.js';
import { GetProjectUseCase } from '../../../../src/application/use-cases/project/get-project.js';
import { ListProjectsUseCase } from '../../../../src/application/use-cases/project/list-projects.js';
import { UpdateProjectUseCase } from '../../../../src/application/use-cases/project/update-project.js';
import { Project } from '../../../../src/domain/entities/project.js';
import { NotFoundError } from '../../../../src/domain/errors/not-found-error.js';
import type { ProjectRepository } from '../../../../src/domain/repositories/project-repository.js';
import { Slug } from '../../../../src/domain/value-objects/slug.js';
import { UniqueEntityId } from '../../../../src/domain/value-objects/unique-entity-id.js';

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

    it('should return project if found', async () => {
      vi.mocked(mockProjectRepo.findById).mockResolvedValue(project);

      const result = await useCase.execute('proj-1');
      expect(result.id).toBe('proj-1');
      expect(result.name).toBe('Test Project');
    });

    it('should throw NotFoundError if not found', async () => {
      vi.mocked(mockProjectRepo.findById).mockResolvedValue(null);

      await expect(useCase.execute('proj-1')).rejects.toThrow(NotFoundError);
    });
  });

  describe('DeleteProjectUseCase', () => {
    const useCase = new DeleteProjectUseCase(mockProjectRepo);

    it('should delete project if found', async () => {
      vi.mocked(mockProjectRepo.findById).mockResolvedValue(project);

      await useCase.execute('proj-1');
      expect(mockProjectRepo.delete).toHaveBeenCalledWith('proj-1');
    });

    it('should throw NotFoundError if not found', async () => {
      vi.mocked(mockProjectRepo.findById).mockResolvedValue(null);

      await expect(useCase.execute('proj-1')).rejects.toThrow(NotFoundError);
    });
  });

  describe('UpdateProjectUseCase', () => {
    const useCase = new UpdateProjectUseCase(mockProjectRepo);

    it('should update project name', async () => {
      vi.mocked(mockProjectRepo.findById).mockResolvedValue(project);

      const result = await useCase.execute('proj-1', { name: 'Updated Name' });
      expect(result.name).toBe('Updated Name');
      expect(mockProjectRepo.update).toHaveBeenCalled();
      expect(project.name).toBe('Updated Name'); 
    });

    it('should throw NotFoundError if not found', async () => {
      vi.mocked(mockProjectRepo.findById).mockResolvedValue(null);

      await expect(useCase.execute('proj-1', { name: 'New' })).rejects.toThrow(NotFoundError);
    });
    
    it('should not update if name is not provided', async () => {
        vi.mocked(mockProjectRepo.findById).mockResolvedValue(project);
        project.name = 'Test Project'; // Reset

        const result = await useCase.execute('proj-1', {});
        expect(result.name).toBe('Test Project');
        expect(mockProjectRepo.update).toHaveBeenCalled();
    });
  });

  describe('ListProjectsUseCase', () => {
    const useCase = new ListProjectsUseCase(mockProjectRepo);

    it('should list projects', async () => {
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
