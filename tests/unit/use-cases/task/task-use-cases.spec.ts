import { describe, expect, it, vi } from 'vitest';
import { DeleteTaskUseCase } from '../../../../src/application/use-cases/task/delete-task.js';
import { GetTaskUseCase } from '../../../../src/application/use-cases/task/get-task.js';
import { ListTasksUseCase } from '../../../../src/application/use-cases/task/list-tasks.js';
import { UpdateTaskUseCase } from '../../../../src/application/use-cases/task/update-task.js';
import { Task } from '../../../../src/domain/entities/task.js';
import { NotFoundError } from '../../../../src/domain/errors/not-found-error.js';
import type { LabelRepository } from '../../../../src/domain/repositories/label-repository.js';
import type { TaskRepository } from '../../../../src/domain/repositories/task-repository.js';
import { UniqueEntityId } from '../../../../src/domain/value-objects/unique-entity-id.js';

describe('Task Use Cases', () => {
  const mockTaskRepo = {
    findById: vi.fn(),
    delete: vi.fn(),
    update: vi.fn(),
    findAll: vi.fn(),
  } as unknown as TaskRepository;

  const mockLabelRepo = {
    findById: vi.fn(),
  } as unknown as LabelRepository;

  const task = Task.create(
    {
      title: 'Fix Bug',
      description: 'Critical',
      status: 'pending',
      projectId: new UniqueEntityId('proj-1'),
      labelIds: [new UniqueEntityId('label-1')],
      createdAt: new Date(),
    },
    new UniqueEntityId('task-1'),
  );

  describe('GetTaskUseCase', () => {
    const useCase = new GetTaskUseCase(mockTaskRepo);

    it('should return task if found', async () => {
      vi.mocked(mockTaskRepo.findById).mockResolvedValue(task);

      const result = await useCase.execute('task-1');
      expect(result.id).toBe('task-1');
      expect(result.title).toBe('Fix Bug');
    });

    it('should throw NotFoundError if not found', async () => {
      vi.mocked(mockTaskRepo.findById).mockResolvedValue(null);

      await expect(useCase.execute('task-1')).rejects.toThrow(NotFoundError);
    });
  });

  describe('DeleteTaskUseCase', () => {
    const useCase = new DeleteTaskUseCase(mockTaskRepo);

    it('should delete task if found', async () => {
      vi.mocked(mockTaskRepo.findById).mockResolvedValue(task);

      await useCase.execute('task-1');
      expect(mockTaskRepo.delete).toHaveBeenCalledWith('task-1');
    });

    it('should throw NotFoundError if not found', async () => {
      vi.mocked(mockTaskRepo.findById).mockResolvedValue(null);

      await expect(useCase.execute('task-1')).rejects.toThrow(NotFoundError);
    });
  });

  describe('UpdateTaskUseCase', () => {
    const useCase = new UpdateTaskUseCase(mockTaskRepo, mockLabelRepo);

    it('should update task details', async () => {
      vi.mocked(mockTaskRepo.findById).mockResolvedValue(task);
      vi.mocked(mockLabelRepo.findById).mockResolvedValue({ id: 'label-2' } as any);

      const result = await useCase.execute('task-1', {
        title: 'Updated',
        description: 'New Desc',
        status: 'completed',
        labelIds: ['label-2'],
      });

      expect(result.title).toBe('Updated');
      expect(result.description).toBe('New Desc');
      expect(result.status).toBe('completed');
      expect(result.labelIds).toContain('label-2');
      expect(mockTaskRepo.update).toHaveBeenCalled();
    });

    it('should throw NotFoundError if task not found', async () => {
      vi.mocked(mockTaskRepo.findById).mockResolvedValue(null);

      await expect(useCase.execute('task-1', { title: 'New' })).rejects.toThrow(NotFoundError);
    });

    it('should throw NotFoundError if label not found', async () => {
        vi.mocked(mockTaskRepo.findById).mockResolvedValue(task);
        vi.mocked(mockLabelRepo.findById).mockResolvedValue(null);

        await expect(useCase.execute('task-1', { labelIds: ['missing'] })).rejects.toThrow(NotFoundError);
    });
  });

  describe('ListTasksUseCase', () => {
    const useCase = new ListTasksUseCase(mockTaskRepo);

    it('should list tasks', async () => {
      vi.mocked(mockTaskRepo.findAll).mockResolvedValue({
        items: [task],
        total: 1,
      });

      const result = await useCase.execute({ limit: 10, offset: 0 });
      expect(result.items).toHaveLength(1);
      expect(result.total).toBe(1);
    });
  });
});
