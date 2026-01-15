import type { FastifyReply, FastifyRequest } from 'fastify';
import { describe, expect, it, vi } from 'vitest';
import type { CreateTaskUseCase } from '../../../../src/application/use-cases/task/create-task.js';
import type { DeleteTaskUseCase } from '../../../../src/application/use-cases/task/delete-task.js';
import type { GetTaskUseCase } from '../../../../src/application/use-cases/task/get-task.js';
import type { ListTasksUseCase } from '../../../../src/application/use-cases/task/list-tasks.js';
import type { UpdateTaskUseCase } from '../../../../src/application/use-cases/task/update-task.js';
import { TaskController } from '../../../../src/infrastructure/http/controllers/task-controller.js';

describe('TaskController', () => {
  const mockUseCases = {
    createTask: { execute: vi.fn() } as unknown as CreateTaskUseCase,
    listTasks: { execute: vi.fn() } as unknown as ListTasksUseCase,
    getTask: { execute: vi.fn() } as unknown as GetTaskUseCase,
    updateTask: { execute: vi.fn() } as unknown as UpdateTaskUseCase,
    deleteTask: { execute: vi.fn() } as unknown as DeleteTaskUseCase,
  };

  const controller = new TaskController(
    mockUseCases.createTask,
    mockUseCases.listTasks,
    mockUseCases.getTask,
    mockUseCases.updateTask,
    mockUseCases.deleteTask,
  );

  const mockReply = {
    status: vi.fn().mockReturnThis(),
    send: vi.fn(),
  } as unknown as FastifyReply;

  const taskDto = {
    id: '1',
    title: 'Task',
    description: 'Desc',
    status: 'pending' as const,
    projectId: 'p1',
    labelIds: [],
    createdAt: new Date(),
  };

  describe('create', () => {
    it('should create task and return 201', async () => {
      vi.mocked(mockUseCases.createTask.execute).mockResolvedValue(taskDto);
      const req = { body: { title: 'Task', projectId: 'p1' } } as FastifyRequest<{ Body: any }>;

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
    it('should list tasks with defaults', async () => {
      vi.mocked(mockUseCases.listTasks.execute).mockResolvedValue({ items: [taskDto], total: 1 });
      const req = { query: {} } as FastifyRequest<{ Querystring: any }>;

      const result = await controller.list(req);

      expect(mockUseCases.listTasks.execute).toHaveBeenCalledWith(
        { limit: 20, offset: 0 },
        { projectId: undefined, labelId: undefined, status: undefined },
      );
      expect(result.items[0].createdAt).toEqual(expect.any(String));
    });
    
    it('should pass filters', async () => {
        vi.mocked(mockUseCases.listTasks.execute).mockResolvedValue({ items: [], total: 0 });
        const req = { query: { projectId: 'p1' } } as FastifyRequest<{ Querystring: any }>;

        await controller.list(req);

        expect(mockUseCases.listTasks.execute).toHaveBeenCalledWith(
            expect.any(Object),
            expect.objectContaining({ projectId: 'p1' })
        );
    });
  });

  describe('get', () => {
    it('should get task', async () => {
      vi.mocked(mockUseCases.getTask.execute).mockResolvedValue(taskDto);
      const req = { params: { id: '1' } } as FastifyRequest<{ Params: any }>;

      const result = await controller.get(req);

      expect(result.id).toBe('1');
      expect(result.createdAt).toEqual(expect.any(String));
    });
  });

  describe('update', () => {
    it('should update task', async () => {
      vi.mocked(mockUseCases.updateTask.execute).mockResolvedValue(taskDto);
      const req = { params: { id: '1' }, body: { title: 'Updated' } } as FastifyRequest<{ Params: any; Body: any }>;

      const result = await controller.update(req);

      expect(result.title).toBe('Task');
      expect(result.createdAt).toEqual(expect.any(String));
    });
  });

  describe('delete', () => {
    it('should delete task and return 204', async () => {
      vi.mocked(mockUseCases.deleteTask.execute).mockResolvedValue(undefined);
      const req = { params: { id: '1' } } as FastifyRequest<{ Params: any }>;

      await controller.delete(req, mockReply);

      expect(mockUseCases.deleteTask.execute).toHaveBeenCalledWith('1');
      expect(mockReply.status).toHaveBeenCalledWith(204);
      expect(mockReply.send).toHaveBeenCalledWith(null);
    });
  });
});
