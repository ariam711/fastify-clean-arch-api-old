import { Project } from '@domain/entities/project.js';
import { Slug } from '@domain/value-objects/slug.js';
import { UniqueEntityId } from '@domain/value-objects/unique-entity-id.js';
import { MongoProjectRepository } from '@infra/persistence/mongodb/repositories/mongo-project-repository.js';
import type { Db } from 'mongodb';
import { beforeEach, describe, expect, it, vi } from 'vitest';

/**
 * Unit Tests for MongoProjectRepository
 *
 * Verifies the data access layer for Projects using MongoDB.
 * Mocks the MongoDB driver to ensure correct interaction (insert, find, update, delete)
 * and proper mapping between domain entities and database documents.
 */
describe('MongoProjectRepository', () => {
  let repository: MongoProjectRepository;
  let mockDb: Db;
  // biome-ignore lint/suspicious/noExplicitAny: mock
  let mockCollection: any;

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
      replaceOne: vi.fn(),
      deleteOne: vi.fn(),
    };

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
    it('should successfully persist a new project document to the collection', async () => {
      await repository.create(project);
      expect(mockCollection.insertOne).toHaveBeenCalledWith(projectDoc);
    });
  });

  describe('findById', () => {
    it('should return the correctly mapped project entity when found by ID', async () => {
      vi.mocked(mockCollection.findOne).mockResolvedValue(projectDoc);

      const result = await repository.findById('proj-1');
      expect(result?.id.toString()).toBe('proj-1');
    });

    it('should return null when no project document is found for the given ID', async () => {
      vi.mocked(mockCollection.findOne).mockResolvedValue(null);

      const result = await repository.findById('proj-1');
      expect(result).toBeNull();
    });
  });

  describe('findBySlug', () => {
    it('should return the correctly mapped project entity when found by slug', async () => {
      vi.mocked(mockCollection.findOne).mockResolvedValue(projectDoc);

      const result = await repository.findBySlug('project');
      expect(result?.slug.value).toBe('project');
    });

    it('should return null when no project document is found for the given slug', async () => {
      vi.mocked(mockCollection.findOne).mockResolvedValue(null);

      const result = await repository.findBySlug('project');
      expect(result).toBeNull();
    });
  });

  describe('findAll', () => {
    it('should return a paginated list of project entities and the total count', async () => {
      vi.mocked(mockCollection.countDocuments).mockResolvedValue(1);
      vi.mocked(mockCollection.toArray).mockResolvedValue([projectDoc]);

      const result = await repository.findAll({ limit: 10, offset: 0 });

      expect(result.total).toBe(1);
      expect(result.items).toHaveLength(1);
      expect(result.items[0].id.toString()).toBe('proj-1');
    });
  });

  describe('update', () => {
    it('should successfully update an existing project document', async () => {
      await repository.update(project);
      expect(mockCollection.replaceOne).toHaveBeenCalledWith({ _id: 'proj-1' }, projectDoc);
    });
  });

  describe('delete', () => {
    it('should successfully delete a project document from the collection', async () => {
      await repository.delete('proj-1');
      expect(mockCollection.deleteOne).toHaveBeenCalledWith({ _id: 'proj-1' });
    });
  });
});
