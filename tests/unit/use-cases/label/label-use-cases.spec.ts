import { describe, expect, it, vi } from 'vitest';
import { DeleteLabelUseCase } from '../../../../src/application/use-cases/label/delete-label.js';
import { GetLabelUseCase } from '../../../../src/application/use-cases/label/get-label.js';
import { ListLabelsUseCase } from '../../../../src/application/use-cases/label/list-labels.js';
import { UpdateLabelUseCase } from '../../../../src/application/use-cases/label/update-label.js';
import { Label } from '../../../../src/domain/entities/label.js';
import { NotFoundError } from '../../../../src/domain/errors/not-found-error.js';
import type { LabelRepository } from '../../../../src/domain/repositories/label-repository.js';
import { UniqueEntityId } from '../../../../src/domain/value-objects/unique-entity-id.js';

describe('Label Use Cases', () => {
  const mockLabelRepo = {
    findById: vi.fn(),
    delete: vi.fn(),
    update: vi.fn(),
    findAll: vi.fn(),
  } as unknown as LabelRepository;

  const label = Label.create(
    {
      name: 'Urgent',
      color: '#ff0000',
      createdAt: new Date(),
    },
    new UniqueEntityId('label-1'),
  );

  describe('GetLabelUseCase', () => {
    const useCase = new GetLabelUseCase(mockLabelRepo);

    it('should return label if found', async () => {
      vi.mocked(mockLabelRepo.findById).mockResolvedValue(label);

      const result = await useCase.execute('label-1');
      expect(result.id).toBe('label-1');
      expect(result.name).toBe('Urgent');
    });

    it('should throw NotFoundError if not found', async () => {
      vi.mocked(mockLabelRepo.findById).mockResolvedValue(null);

      await expect(useCase.execute('label-1')).rejects.toThrow(NotFoundError);
    });
  });

  describe('DeleteLabelUseCase', () => {
    const useCase = new DeleteLabelUseCase(mockLabelRepo);

    it('should delete label if found', async () => {
      vi.mocked(mockLabelRepo.findById).mockResolvedValue(label);

      await useCase.execute('label-1');
      expect(mockLabelRepo.delete).toHaveBeenCalledWith('label-1');
    });

    it('should throw NotFoundError if not found', async () => {
      vi.mocked(mockLabelRepo.findById).mockResolvedValue(null);

      await expect(useCase.execute('label-1')).rejects.toThrow(NotFoundError);
    });
  });

  describe('UpdateLabelUseCase', () => {
    const useCase = new UpdateLabelUseCase(mockLabelRepo);

    it('should update label name and color', async () => {
      vi.mocked(mockLabelRepo.findById).mockResolvedValue(label);

      const result = await useCase.execute('label-1', { name: 'Updated', color: '#00ff00' });
      expect(result.name).toBe('Updated');
      expect(result.color).toBe('#00ff00');
      expect(mockLabelRepo.update).toHaveBeenCalled();
    });

    it('should throw NotFoundError if not found', async () => {
      vi.mocked(mockLabelRepo.findById).mockResolvedValue(null);

      await expect(useCase.execute('label-1', { name: 'New' })).rejects.toThrow(NotFoundError);
    });

    it('should partially update', async () => {
        vi.mocked(mockLabelRepo.findById).mockResolvedValue(label);
        label.name = 'Urgent'; // Reset
        label.color = '#ff0000'; // Reset

        const result = await useCase.execute('label-1', { color: '#0000ff' });
        expect(result.name).toBe('Urgent'); // Unchanged
        expect(result.color).toBe('#0000ff'); // Changed
    });
  });

  describe('ListLabelsUseCase', () => {
    const useCase = new ListLabelsUseCase(mockLabelRepo);

    it('should list labels', async () => {
      vi.mocked(mockLabelRepo.findAll).mockResolvedValue({
        items: [label],
        total: 1,
      });

      const result = await useCase.execute({ limit: 10, offset: 0 });
      expect(result.items).toHaveLength(1);
      expect(result.total).toBe(1);
    });
  });
});
