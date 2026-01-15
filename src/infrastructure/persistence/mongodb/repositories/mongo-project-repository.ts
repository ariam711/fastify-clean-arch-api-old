import type { Db } from 'mongodb';
import { Project } from '../../../../domain/entities/project.js';
import type { ProjectRepository } from '../../../../domain/repositories/project-repository.js';
import type { PaginatedResult, PaginationParams } from '../../../../domain/repositories/types.js';
import { ProjectMapper } from '../../mappers/project-mapper.js';

export class MongoProjectRepository implements ProjectRepository {
  constructor(private readonly db: Db) {}

  private get collection() {
    return this.db.collection('projects');
  }

  async create(project: Project): Promise<void> {
    const doc = ProjectMapper.toPersistence(project);
    // biome-ignore lint/suspicious/noExplicitAny: mongo driver type mismatch
    await this.collection.insertOne(doc as any);
  }

  async findById(id: string): Promise<Project | null> {
    // biome-ignore lint/suspicious/noExplicitAny: mongo driver type mismatch
    const doc = await this.collection.findOne({ _id: id } as any);
    if (!doc) return null;
    return ProjectMapper.toDomain(doc);
  }

  async findBySlug(slug: string): Promise<Project | null> {
    const doc = await this.collection.findOne({ slug });
    if (!doc) return null;
    return ProjectMapper.toDomain(doc);
  }

  async findAll(pagination: PaginationParams): Promise<PaginatedResult<Project>> {
    const total = await this.collection.countDocuments();
    const docs = await this.collection.find().skip(pagination.offset).limit(pagination.limit).toArray();

    const items = docs.map((doc) => ProjectMapper.toDomain(doc));

    return { items, total };
  }

  async update(project: Project): Promise<void> {
    const doc = ProjectMapper.toPersistence(project);
    // biome-ignore lint/suspicious/noExplicitAny: mongo driver type mismatch
    await this.collection.updateOne(
      { _id: doc._id } as any,
      { $set: { name: doc.name } }, // Slug is immutable
    );
  }

  async delete(id: string): Promise<void> {
    // biome-ignore lint/suspicious/noExplicitAny: mongo driver type mismatch
    await this.collection.deleteOne({ _id: id } as any);
  }
}
