import { describe, expect, it, vi, beforeEach } from 'vitest';
import type { Db, Collection } from 'mongodb';
import { MongoLabelRepository } from '../../../../../../src/infrastructure/persistence/mongodb/repositories/mongo-label-repository.js';
import { Label } from '../../../../../../src/domain/entities/label.js';
import { UniqueEntityId } from '../../../../../../src/domain/value-objects/unique-entity-id.js';

describe('MongoLabelRepository', () => {
  let repository: MongoLabelRepository;
  let mockDb: Db;
  let mockCollection: Collection;

  beforeEach(() => {
    mockCollection = {
      insertOne: vi.fn(),
      findOne: vi.fn(),
      find: vi.fn().mockReturnThis(),
      skip: vi.fn().mockReturnThis(),
      limit: vi.fn().mockReturnThis(),
      toArray: vi.fn(),
      countDocuments: vi.fn(),
      updateOne: vi.fn(),
      deleteOne: vi.fn(),
    } as unknown as Collection;

    mockDb = {
      collection: vi.fn().mockReturnValue(mockCollection),
    } as unknown as Db;

    repository = new MongoLabelRepository(mockDb);
  });

  const label = Label.create(
    {
      name: 'Urgent',
      color: '#ff0000',
      createdAt: new Date(),
    },
    new UniqueEntityId('label-1'),
  );

  const labelDoc = {
    _id: 'label-1',
    name: 'Urgent',
    color: '#ff0000',
    createdAt: label.createdAt,
  };

  describe('create', () => {
    it('should insert label document', async () => {
      await repository.create(label);
      expect(mockCollection.insertOne).toHaveBeenCalledWith(labelDoc);
    });
  });

  describe('findById', () => {
    it('should return label if found', async () => {
      vi.mocked(mockCollection.findOne).mockResolvedValue(labelDoc);

      const result = await repository.findById('label-1');
      expect(result?.id.toString()).toBe('label-1');
    });

    it('should return null if not found', async () => {
      vi.mocked(mockCollection.findOne).mockResolvedValue(null);

      const result = await repository.findById('label-1');
      expect(result).toBeNull();
    });
  });

  describe('findByName', () => {
    it('should return label if found', async () => {
      vi.mocked(mockCollection.findOne).mockResolvedValue(labelDoc);

      const result = await repository.findByName('Urgent');
      expect(result?.name).toBe('Urgent');
    });

    it('should return null if not found', async () => {
      vi.mocked(mockCollection.findOne).mockResolvedValue(null);

      const result = await repository.findByName('Urgent');
      expect(result).toBeNull();
    });
  });

  describe('findAll', () => {
    it('should return paginated labels', async () => {
      vi.mocked(mockCollection.countDocuments).mockResolvedValue(1);
      vi.mocked(mockCollection.toArray).mockResolvedValue([labelDoc]);

      const result = await repository.findAll({ limit: 10, offset: 0 });

      expect(result.total).toBe(1);
      expect(result.items).toHaveLength(1);
      expect(result.items[0].id.toString()).toBe('label-1');
    });
  });

  describe('update', () => {
    it('should update label', async () => {
      await repository.update(label);
      expect(mockCollection.updateOne).toHaveBeenCalledWith(
        { _id: 'label-1' },
        { $set: { name: 'Urgent', color: '#ff0000' } },
      );
    });
  });

  describe('delete', () => {
    it('should delete label', async () => {
      await repository.delete('label-1');
      expect(mockCollection.deleteOne).toHaveBeenCalledWith({ _id: 'label-1' });
    });
  });
});
