import { CreateTaskUseCase } from '@app/use-cases/task/create-task.js';
import { NotFoundError } from '@domain/errors/not-found-error.js';
import type { LabelRepository } from '@domain/repositories/label-repository.js';
import type { ProjectRepository } from '@domain/repositories/project-repository.js';
import type { TaskRepository } from '@domain/repositories/task-repository.js';
import { describe, expect, it, vi } from 'vitest';

/**
 * Unit Tests for CreateTaskUseCase
 *
 * Verifies the business logic for creating new tasks.
 * Ensures that tasks are associated with valid projects and labels.
 */
describe('CreateTaskUseCase', () => {
  const mockTaskRepo = {
    create: vi.fn().mockResolvedValue(undefined),
  } as unknown as TaskRepository;

  const mockProjectRepo = {
    findById: vi.fn(),
  } as unknown as ProjectRepository;

  const mockLabelRepo = {
    findById: vi.fn(),
  } as unknown as LabelRepository;

  const useCase = new CreateTaskUseCase(mockTaskRepo, mockProjectRepo, mockLabelRepo);

  it('should successfully create a new task when provided with a valid project and existing labels', async () => {
    // biome-ignore lint/suspicious/noExplicitAny: mock
    vi.mocked(mockProjectRepo.findById).mockResolvedValue({ id: 'proj-1' } as any);
    // biome-ignore lint/suspicious/noExplicitAny: mock
    vi.mocked(mockLabelRepo.findById).mockResolvedValue({ id: 'label-1' } as any);

    const result = await useCase.execute({
      title: 'New Task',
      projectId: 'proj-1',
      labelIds: ['label-1'],
    });

    expect(result.title).toBe('New Task');
    expect(result.projectId).toBe('proj-1');
    expect(result.labelIds).toContain('label-1');
    expect(result.id).toBeDefined();
    expect(mockTaskRepo.create).toHaveBeenCalled();
  });

  it('should successfully create a new task with no labels when labelIds are omitted or empty', async () => {
    // biome-ignore lint/suspicious/noExplicitAny: mock
    vi.mocked(mockProjectRepo.findById).mockResolvedValue({ id: 'proj-1' } as any);

    const result = await useCase.execute({
      title: 'New Task',
      projectId: 'proj-1',
    });

    expect(result.title).toBe('New Task');
    expect(result.labelIds).toEqual([]);
    expect(mockTaskRepo.create).toHaveBeenCalled();
  });

  it('should throw a NotFoundError when attempting to create a task for a non-existent project', async () => {
    vi.mocked(mockProjectRepo.findById).mockResolvedValue(null);

    await expect(
      useCase.execute({
        title: 'New Task',
        projectId: 'non-existent',
      }),
    ).rejects.toThrow(NotFoundError);
  });

  it('should throw a NotFoundError when attempting to create a task with a non-existent label', async () => {
    // biome-ignore lint/suspicious/noExplicitAny: mock
    vi.mocked(mockProjectRepo.findById).mockResolvedValue({ id: 'proj-1' } as any);
    vi.mocked(mockLabelRepo.findById).mockResolvedValue(null);

    await expect(
      useCase.execute({
        title: 'New Task',
        projectId: 'proj-1',
        labelIds: ['non-existent'],
      }),
    ).rejects.toThrow(NotFoundError);
  });
});
