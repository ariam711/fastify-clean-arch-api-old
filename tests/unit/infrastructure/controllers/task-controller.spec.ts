import type { CreateTaskDTO, TaskListFiltersDTO, UpdateTaskDTO } from '@app/dtos/task-dtos.js';
import type { CreateTaskUseCase } from '@app/use-cases/task/create-task.js';
import type { DeleteTaskUseCase } from '@app/use-cases/task/delete-task.js';
import type { GetTaskUseCase } from '@app/use-cases/task/get-task.js';
import type { ListTasksUseCase } from '@app/use-cases/task/list-tasks.js';
import type { UpdateTaskUseCase } from '@app/use-cases/task/update-task.js';
import { TaskController } from '@infra/http/controllers/task-controller.js';
import type { FastifyReply, FastifyRequest } from 'fastify';
import { beforeEach, describe, expect, it, vi } from 'vitest';

/**
 * Unit Tests for TaskController
 *
 * Verifies the HTTP interface layer for Tasks.
 * Mocks the underlying use cases to ensure the controller correctly handles
 * requests, delegates to use cases, and formats responses (including status codes).
 */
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

  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('create', () => {
    it('should successfully create a task and return a 201 Created status with the task data', async () => {
      vi.mocked(mockUseCases.createTask.execute).mockResolvedValue(taskDto);
      const req = {
        body: { title: 'Task', projectId: 'p1' },
      } as unknown as FastifyRequest<{ Body: CreateTaskDTO }>;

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
    it('should return a paginated list of tasks with default parameters when no filters are provided', async () => {
      vi.mocked(mockUseCases.listTasks.execute).mockResolvedValue({
        items: [taskDto],
        total: 1,
        limit: 20,
        offset: 0,
      });
      const req = { query: {} } as unknown as FastifyRequest<{
        Querystring: { limit?: number; offset?: number };
      }>;

      const result = await controller.list(req);

      expect(mockUseCases.listTasks.execute).toHaveBeenCalledWith({
        limit: 20,
        offset: 0,
        projectId: undefined,
        labelId: undefined,
        status: undefined,
      });
      expect(result.items[0].createdAt).toEqual(expect.any(String));
    });

    it('should return a filtered list of tasks when specific query parameters are provided', async () => {
      vi.mocked(mockUseCases.listTasks.execute).mockResolvedValue({
        items: [],
        total: 0,
        limit: 20,
        offset: 0,
      });
      const req = {
        query: { projectId: 'p1' },
      } as unknown as FastifyRequest<{ Querystring: TaskListFiltersDTO }>;

      await controller.list(req);

      expect(mockUseCases.listTasks.execute).toHaveBeenCalledWith(expect.objectContaining({ projectId: 'p1' }));
    });
  });

  describe('get', () => {
    it('should return a specific task when a valid ID is provided', async () => {
      vi.mocked(mockUseCases.getTask.execute).mockResolvedValue(taskDto);
      const req = { params: { id: '1' } } as unknown as FastifyRequest<{ Params: { id: string } }>;

      const result = await controller.get(req);

      expect(result.id).toBe('1');
      expect(result.createdAt).toEqual(expect.any(String));
    });
  });

  describe('update', () => {
    it('should successfully update a task and return the updated data', async () => {
      vi.mocked(mockUseCases.updateTask.execute).mockResolvedValue(taskDto);
      const req = {
        params: { id: '1' },
        body: { title: 'Updated' },
      } as unknown as FastifyRequest<{ Params: { id: string }; Body: UpdateTaskDTO }>;

      const result = await controller.update(req);

      expect(result.title).toBe('Task');
      expect(result.createdAt).toEqual(expect.any(String));
    });
  });

  describe('delete', () => {
    it('should successfully delete a task and return a 204 No Content status', async () => {
      vi.mocked(mockUseCases.deleteTask.execute).mockResolvedValue(undefined);
      const req = { params: { id: '1' } } as unknown as FastifyRequest<{ Params: { id: string } }>;

      await controller.delete(req, mockReply);

      expect(mockUseCases.deleteTask.execute).toHaveBeenCalledWith('1');
      expect(mockReply.status).toHaveBeenCalledWith(204);
      expect(mockReply.send).toHaveBeenCalledWith(null);
    });
  });
});
