import type { Db } from 'mongodb';
import { Project } from '../../../../domain/entities/project.js';
import type { ProjectRepository } from '../../../../domain/repositories/project-repository.js';
import type { PaginatedResult, PaginationParams } from '../../../../domain/repositories/types.js';

export class MongoProjectRepository implements ProjectRepository {
  constructor(private readonly db: Db) {}

  private get collection() {
    return this.db.collection<Project>('projects');
  }

  async create(project: Project): Promise<void> {
    // For simplicity, we'll store domain id as _id
    const doc = { ...project, _id: project.id };
    // biome-ignore lint/suspicious/noExplicitAny: mongo driver type mismatch
    await this.collection.insertOne(doc as any);
  }

  async findById(id: string): Promise<Project | null> {
    // biome-ignore lint/suspicious/noExplicitAny: mongo driver type mismatch
    const doc = await this.collection.findOne({ _id: id } as any);
    if (!doc) return null;
    const { _id, ...rest } = doc;
    // Reconstruct entity
    return new Project(id, rest.name, rest.slug, new Date(rest.createdAt));
  }

  async findBySlug(slug: string): Promise<Project | null> {
    const doc = await this.collection.findOne({ slug });
    if (!doc) return null;
    const { _id, ...rest } = doc;
    return new Project(_id as unknown as string, rest.name, rest.slug, new Date(rest.createdAt));
  }

  async findAll(pagination: PaginationParams): Promise<PaginatedResult<Project>> {
    const total = await this.collection.countDocuments();
    const docs = await this.collection.find().skip(pagination.offset).limit(pagination.limit).toArray();

    const items = docs.map((doc) => {
      const { _id, ...rest } = doc;
      return new Project(_id as unknown as string, rest.name, rest.slug, new Date(rest.createdAt));
    });

    return { items, total };
  }

  async update(project: Project): Promise<void> {
    await this.collection.updateOne(
      // biome-ignore lint/suspicious/noExplicitAny: mongo driver type mismatch
      { _id: project.id } as any,
      { $set: { name: project.name } }, // Slug is immutable in this implementation
    );
  }

  async delete(id: string): Promise<void> {
    // biome-ignore lint/suspicious/noExplicitAny: mongo driver type mismatch
    await this.collection.deleteOne({ _id: id } as any);
  }
}
