import type { FastifyReply, FastifyRequest } from 'fastify';
import { describe, expect, it, vi } from 'vitest';
import type { CreateLabelUseCase } from '../../../../src/application/use-cases/label/create-label.js';
import type { DeleteLabelUseCase } from '../../../../src/application/use-cases/label/delete-label.js';
import type { GetLabelUseCase } from '../../../../src/application/use-cases/label/get-label.js';
import type { ListLabelsUseCase } from '../../../../src/application/use-cases/label/list-labels.js';
import type { UpdateLabelUseCase } from '../../../../src/application/use-cases/label/update-label.js';
import { LabelController } from '../../../../src/infrastructure/http/controllers/label-controller.js';

describe('LabelController', () => {
  const mockUseCases = {
    createLabel: { execute: vi.fn() } as unknown as CreateLabelUseCase,
    listLabels: { execute: vi.fn() } as unknown as ListLabelsUseCase,
    getLabel: { execute: vi.fn() } as unknown as GetLabelUseCase,
    updateLabel: { execute: vi.fn() } as unknown as UpdateLabelUseCase,
    deleteLabel: { execute: vi.fn() } as unknown as DeleteLabelUseCase,
  };

  const controller = new LabelController(
    mockUseCases.createLabel,
    mockUseCases.listLabels,
    mockUseCases.getLabel,
    mockUseCases.updateLabel,
    mockUseCases.deleteLabel,
  );

  const mockReply = {
    status: vi.fn().mockReturnThis(),
    send: vi.fn(),
  } as unknown as FastifyReply;

  const labelDto = {
    id: '1',
    name: 'Label',
    color: '#000',
    createdAt: new Date(),
  };

  describe('create', () => {
    it('should create label and return 201', async () => {
      vi.mocked(mockUseCases.createLabel.execute).mockResolvedValue(labelDto);
      const req = { body: { name: 'Label', color: '#000' } } as FastifyRequest<{ Body: any }>;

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
    it('should list labels with defaults', async () => {
      vi.mocked(mockUseCases.listLabels.execute).mockResolvedValue({ items: [labelDto], total: 1 });
      const req = { query: {} } as FastifyRequest<{ Querystring: any }>;

      const result = await controller.list(req);

      expect(mockUseCases.listLabels.execute).toHaveBeenCalledWith({ limit: 20, offset: 0 });
      expect(result.items[0].createdAt).toEqual(expect.any(String));
    });
  });

  describe('get', () => {
    it('should get label', async () => {
      vi.mocked(mockUseCases.getLabel.execute).mockResolvedValue(labelDto);
      const req = { params: { id: '1' } } as FastifyRequest<{ Params: any }>;

      const result = await controller.get(req);

      expect(result.id).toBe('1');
      expect(result.createdAt).toEqual(expect.any(String));
    });
  });

  describe('update', () => {
    it('should update label', async () => {
      vi.mocked(mockUseCases.updateLabel.execute).mockResolvedValue(labelDto);
      const req = { params: { id: '1' }, body: { name: 'Updated' } } as FastifyRequest<{ Params: any; Body: any }>;

      const result = await controller.update(req);

      expect(result.name).toBe('Label');
      expect(result.createdAt).toEqual(expect.any(String));
    });
  });

  describe('delete', () => {
    it('should delete label and return 204', async () => {
      vi.mocked(mockUseCases.deleteLabel.execute).mockResolvedValue(undefined);
      const req = { params: { id: '1' } } as FastifyRequest<{ Params: any }>;

      await controller.delete(req, mockReply);

      expect(mockUseCases.deleteLabel.execute).toHaveBeenCalledWith('1');
      expect(mockReply.status).toHaveBeenCalledWith(204);
      expect(mockReply.send).toHaveBeenCalledWith(null);
    });
  });
});
