import { describe, expect, it, vi } from 'vitest';
import { CreateTaskUseCase } from '../../../../src/application/use-cases/task/create-task.js';
import { NotFoundError } from '../../../../src/domain/errors/not-found-error.js';
import type { LabelRepository } from '../../../../src/domain/repositories/label-repository.js';
import type { ProjectRepository } from '../../../../src/domain/repositories/project-repository.js';
import type { TaskRepository } from '../../../../src/domain/repositories/task-repository.js';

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

  it('should create a task successfully', async () => {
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

  it('should create a task without labels', async () => {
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

  it('should throw NotFoundError if project does not exist', async () => {
    vi.mocked(mockProjectRepo.findById).mockResolvedValue(null);

    await expect(
      useCase.execute({
        title: 'New Task',
        projectId: 'non-existent',
      }),
    ).rejects.toThrow(NotFoundError);
  });

  it('should throw NotFoundError if label does not exist', async () => {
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
