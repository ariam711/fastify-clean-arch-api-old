import { CreateProjectUseCase } from '@app/use-cases/project/create-project.js';
import { ConflictError } from '@domain/errors/conflict-error.js';
import type { ProjectRepository } from '@domain/repositories/project-repository.js';
import { describe, expect, it, vi } from 'vitest';

/**
 * Unit Tests for CreateProjectUseCase
 *
 * Verifies the business logic for creating new projects.
 * Ensures that projects are persisted and that duplicates (by slug) are prevented.
 */
describe('CreateProjectUseCase', () => {
  it('should successfully create a new project when provided with a unique name and slug', async () => {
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

  it('should throw a ConflictError when attempting to create a project with a slug that already exists', async () => {
    const mockRepo = {
      findBySlug: vi.fn().mockResolvedValue({ id: '1', name: 'Existing', slug: 'test' }),
    } as unknown as ProjectRepository;

    const useCase = new CreateProjectUseCase(mockRepo);

    await expect(useCase.execute({ name: 'New', slug: 'test' })).rejects.toThrow(ConflictError);
  });
});
