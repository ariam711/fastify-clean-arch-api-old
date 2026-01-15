import type { CreateLabelDTO, UpdateLabelDTO } from '@app/dtos/label-dtos.js';
import type { CreateLabelUseCase } from '@app/use-cases/label/create-label.js';
import type { DeleteLabelUseCase } from '@app/use-cases/label/delete-label.js';
import type { GetLabelUseCase } from '@app/use-cases/label/get-label.js';
import type { ListLabelsUseCase } from '@app/use-cases/label/list-labels.js';
import type { UpdateLabelUseCase } from '@app/use-cases/label/update-label.js';
import { LabelController } from '@infra/http/controllers/label-controller.js';
import type { FastifyReply, FastifyRequest } from 'fastify';
import { describe, expect, it, vi } from 'vitest';

/**
 * Unit Tests for LabelController
 *
 * Verifies the HTTP interface layer for Labels.
 * Mocks the underlying use cases to ensure the controller correctly handles
 * requests, delegates to use cases, and formats responses (including status codes).
 */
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
    it('should successfully create a label and return a 201 Created status with the label data', async () => {
      vi.mocked(mockUseCases.createLabel.execute).mockResolvedValue(labelDto);
      const req = { body: { name: 'Label', color: '#000' } } as unknown as FastifyRequest<{
        Body: CreateLabelDTO;
      }>;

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
    it('should return a paginated list of labels with default pagination parameters when none are provided', async () => {
      vi.mocked(mockUseCases.listLabels.execute).mockResolvedValue({
        items: [labelDto],
        total: 1,
        limit: 20,
        offset: 0,
      });
      const req = { query: {} } as unknown as FastifyRequest<{
        Querystring: { limit?: number; offset?: number };
      }>;

      const result = await controller.list(req);

      expect(mockUseCases.listLabels.execute).toHaveBeenCalledWith({ limit: 20, offset: 0 });
      expect(result.items[0].createdAt).toEqual(expect.any(String));
    });
  });

  describe('get', () => {
    it('should return a specific label when a valid ID is provided', async () => {
      vi.mocked(mockUseCases.getLabel.execute).mockResolvedValue(labelDto);
      const req = { params: { id: '1' } } as unknown as FastifyRequest<{ Params: { id: string } }>;

      const result = await controller.get(req);

      expect(result.id).toBe('1');
      expect(result.createdAt).toEqual(expect.any(String));
    });
  });

  describe('update', () => {
    it('should successfully update a label and return the updated data', async () => {
      vi.mocked(mockUseCases.updateLabel.execute).mockResolvedValue(labelDto);
      const req = {
        params: { id: '1' },
        body: { name: 'Updated' },
      } as unknown as FastifyRequest<{ Params: { id: string }; Body: UpdateLabelDTO }>;

      const result = await controller.update(req);

      expect(result.name).toBe('Label');
      expect(result.createdAt).toEqual(expect.any(String));
    });
  });

  describe('delete', () => {
    it('should successfully delete a label and return a 204 No Content status', async () => {
      vi.mocked(mockUseCases.deleteLabel.execute).mockResolvedValue(undefined);
      const req = { params: { id: '1' } } as unknown as FastifyRequest<{ Params: { id: string } }>;

      await controller.delete(req, mockReply);

      expect(mockUseCases.deleteLabel.execute).toHaveBeenCalledWith('1');
      expect(mockReply.status).toHaveBeenCalledWith(204);
      expect(mockReply.send).toHaveBeenCalledWith(null);
    });
  });
});
