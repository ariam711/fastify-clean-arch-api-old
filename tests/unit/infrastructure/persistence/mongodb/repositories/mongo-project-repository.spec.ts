import { describe, expect, it, vi, beforeEach } from 'vitest';
import type { Db, Collection } from 'mongodb';
import { MongoProjectRepository } from '../../../../../../src/infrastructure/persistence/mongodb/repositories/mongo-project-repository.js';
import { Project } from '../../../../../../src/domain/entities/project.js';
import { UniqueEntityId } from '../../../../../../src/domain/value-objects/unique-entity-id.js';
import { Slug } from '../../../../../../src/domain/value-objects/slug.js';

describe('MongoProjectRepository', () => {
  let repository: MongoProjectRepository;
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

    repository = new MongoProjectRepository(mockDb);
  });

  const project = Project.create(
    {
      name: 'Project',
      slug: Slug.create('project'),
      createdAt: new Date(),
    },
    new UniqueEntityId('proj-1'),
  );

  const projectDoc = {
    _id: 'proj-1',
    name: 'Project',
    slug: 'project',
    createdAt: project.createdAt,
  };

  describe('create', () => {
    it('should insert project document', async () => {
      await repository.create(project);
      expect(mockCollection.insertOne).toHaveBeenCalledWith(projectDoc);
    });
  });

  describe('findById', () => {
    it('should return project if found', async () => {
      vi.mocked(mockCollection.findOne).mockResolvedValue(projectDoc);

      const result = await repository.findById('proj-1');
      expect(result?.id.toString()).toBe('proj-1');
    });

    it('should return null if not found', async () => {
      vi.mocked(mockCollection.findOne).mockResolvedValue(null);

      const result = await repository.findById('proj-1');
      expect(result).toBeNull();
    });
  });

  describe('findBySlug', () => {
    it('should return project if found', async () => {
      vi.mocked(mockCollection.findOne).mockResolvedValue(projectDoc);

      const result = await repository.findBySlug('project');
      expect(result?.slug.value).toBe('project');
    });

    it('should return null if not found', async () => {
      vi.mocked(mockCollection.findOne).mockResolvedValue(null);

      const result = await repository.findBySlug('project');
      expect(result).toBeNull();
    });
  });

  describe('findAll', () => {
    it('should return paginated projects', async () => {
      vi.mocked(mockCollection.countDocuments).mockResolvedValue(1);
      vi.mocked(mockCollection.toArray).mockResolvedValue([projectDoc]);

      const result = await repository.findAll({ limit: 10, offset: 0 });

      expect(result.total).toBe(1);
      expect(result.items).toHaveLength(1);
      expect(result.items[0].id.toString()).toBe('proj-1');
    });
  });

  describe('update', () => {
    it('should update project', async () => {
      await repository.update(project);
      expect(mockCollection.updateOne).toHaveBeenCalledWith(
        { _id: 'proj-1' },
        { $set: { name: 'Project' } },
      );
    });
  });

  describe('delete', () => {
    it('should delete project', async () => {
      await repository.delete('proj-1');
      expect(mockCollection.deleteOne).toHaveBeenCalledWith({ _id: 'proj-1' });
    });
  });
});
