import { describe, expect, it, vi } from 'vitest';
import { CreateLabelUseCase } from '../../../../src/application/use-cases/label/create-label.js';
import { ConflictError } from '../../../../src/domain/errors/conflict-error.js';
import type { LabelRepository } from '../../../../src/domain/repositories/label-repository.js';

describe('CreateLabelUseCase', () => {
  const mockLabelRepo = {
    findByName: vi.fn(),
    create: vi.fn().mockResolvedValue(undefined),
  } as unknown as LabelRepository;

  const useCase = new CreateLabelUseCase(mockLabelRepo);

  it('should create a label successfully', async () => {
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

  it('should throw ConflictError if label with name already exists', async () => {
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
