import { CreateProjectUseCase } from '@app/use-cases/project/create-project.js';
import { ConflictError } from '@domain/errors/conflict-error.js';
import type { ProjectRepository } from '@domain/repositories/project-repository.js';
import { describe, expect, it, vi } from 'vitest';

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
