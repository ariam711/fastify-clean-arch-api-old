import { CreateLabelUseCase } from '@app/use-cases/label/create-label.js';
import { ConflictError } from '@domain/errors/conflict-error.js';
import type { LabelRepository } from '@domain/repositories/label-repository.js';
import { describe, expect, it, vi } from 'vitest';

/**
 * Unit Tests for CreateLabelUseCase
 *
 * Verifies the business logic for creating new labels.
 * Ensures that labels are persisted and that duplicates (by name) are prevented.
 */
describe('CreateLabelUseCase', () => {
  const mockLabelRepo = {
    findByName: vi.fn(),
    create: vi.fn().mockResolvedValue(undefined),
  } as unknown as LabelRepository;

  const useCase = new CreateLabelUseCase(mockLabelRepo);

  it('should successfully create a new label when provided with a unique name and color', async () => {
    vi.mocked(mockLabelRepo.findByName).mockResolvedValue(null);

    const result = await useCase.execute({
      name: 'Urgent',
      color: '#ff0000',
    });

    expect(result.name).toBe('Urgent');
    expect(result.color).toBe('#ff0000');
    expect(result.id).toBeDefined();
    expect(mockLabelRepo.create).toHaveBeenCalled();
  });

  it('should throw a ConflictError when attempting to create a label with a name that already exists', async () => {
    // biome-ignore lint/suspicious/noExplicitAny: mock
    vi.mocked(mockLabelRepo.findByName).mockResolvedValue({ id: '1', name: 'Urgent' } as any);

    await expect(
      useCase.execute({
        name: 'Urgent',
        color: '#00ff00',
      }),
    ).rejects.toThrow(ConflictError);
  });
});
