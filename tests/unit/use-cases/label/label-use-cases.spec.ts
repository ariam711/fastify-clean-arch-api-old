import { DeleteLabelUseCase } from '@app/use-cases/label/delete-label.js';
import { GetLabelUseCase } from '@app/use-cases/label/get-label.js';
import { ListLabelsUseCase } from '@app/use-cases/label/list-labels.js';
import { UpdateLabelUseCase } from '@app/use-cases/label/update-label.js';
import { Label } from '@domain/entities/label.js';
import { NotFoundError } from '@domain/errors/not-found-error.js';
import type { LabelRepository } from '@domain/repositories/label-repository.js';
import { UniqueEntityId } from '@domain/value-objects/unique-entity-id.js';
import { describe, expect, it, vi } from 'vitest';

/**
 * Unit Tests for Label Use Cases
 *
 * Covers CRUD operations for Labels: Get, Delete, Update, and List.
 * Mocks the LabelRepository to isolate business logic.
 */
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

    it('should successfully retrieve a label when it exists', async () => {
      vi.mocked(mockLabelRepo.findById).mockResolvedValue(label);

      const result = await useCase.execute('label-1');
      expect(result.id).toBe('label-1');
      expect(result.name).toBe('Urgent');
    });

    it('should throw a NotFoundError when the label does not exist', async () => {
      vi.mocked(mockLabelRepo.findById).mockResolvedValue(null);

      await expect(useCase.execute('label-1')).rejects.toThrow(NotFoundError);
    });
  });

  describe('DeleteLabelUseCase', () => {
    const useCase = new DeleteLabelUseCase(mockLabelRepo);

    it('should successfully delete a label when it exists', async () => {
      vi.mocked(mockLabelRepo.findById).mockResolvedValue(label);

      await useCase.execute('label-1');
      expect(mockLabelRepo.delete).toHaveBeenCalledWith('label-1');
    });

    it('should throw a NotFoundError when attempting to delete a non-existent label', async () => {
      vi.mocked(mockLabelRepo.findById).mockResolvedValue(null);

      await expect(useCase.execute('label-1')).rejects.toThrow(NotFoundError);
    });
  });

  describe('UpdateLabelUseCase', () => {
    const useCase = new UpdateLabelUseCase(mockLabelRepo);

    it('should successfully update label properties (name and color) when provided', async () => {
      vi.mocked(mockLabelRepo.findById).mockResolvedValue(label);

      const result = await useCase.execute('label-1', { name: 'Updated', color: '#00ff00' });
      expect(result.name).toBe('Updated');
      expect(result.color).toBe('#00ff00');
      expect(mockLabelRepo.update).toHaveBeenCalled();
    });

    it('should throw a NotFoundError when attempting to update a non-existent label', async () => {
      vi.mocked(mockLabelRepo.findById).mockResolvedValue(null);

      await expect(useCase.execute('label-1', { name: 'New' })).rejects.toThrow(NotFoundError);
    });

    it('should only update provided fields and keep others unchanged (partial update)', async () => {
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

    it('should return a paginated list of labels', async () => {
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
