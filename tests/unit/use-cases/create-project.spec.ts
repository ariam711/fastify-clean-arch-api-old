import { describe, expect, it, vi } from 'vitest';
import { CreateProjectUseCase } from '../../../src/application/use-cases/project/create-project.js';
import { ConflictError } from '../../../src/domain/errors/conflict-error.js';
import { ProjectRepository } from '../../../src/domain/repositories/project-repository.js';

describe('CreateProjectUseCase', () => {
  it('should create a project successfully', async () => {
    const mockRepo = {
      findBySlug: vi.fn().mockResolvedValue(null),
      create: vi.fn().mockResolvedValue(undefined),
    } as unknown as ProjectRepository;

    const useCase = new CreateProjectUseCase(mockRepo);
    const result = await useCase.execute({ name: 'Test Project', slug: 'test-project' });

    expect(result.name).toBe('Test Project');
    expect(result.slug).toBe('test-project');
    expect(result.id).toBeDefined();
    expect(mockRepo.create).toHaveBeenCalled();
  });

  it('should throw ConflictError if project with slug already exists', async () => {
    const mockRepo = {
      findBySlug: vi.fn().mockResolvedValue({ id: '1', name: 'Existing', slug: 'test' }),
    } as unknown as ProjectRepository;

    const useCase = new CreateProjectUseCase(mockRepo);

    await expect(useCase.execute({ name: 'New', slug: 'test' })).rejects.toThrow(ConflictError);
  });
});
