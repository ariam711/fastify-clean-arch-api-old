import type { Project } from '@domain/entities/project.js';
import type { ProjectRepository } from '@domain/repositories/project-repository.js';
import type { PaginatedResult, PaginationParams } from '@domain/repositories/types.js';
import type { Db } from 'mongodb';
import { ProjectMapper } from '../../mappers/project-mapper.js';
import { MongoBaseRepository } from '../base-repository.js';
import type { ProjectDocument } from '../types.js';

export class MongoProjectRepository extends MongoBaseRepository<Project, ProjectDocument> implements ProjectRepository {
  constructor(db: Db) {
    super(db, 'projects', ProjectMapper);
  }

  async findBySlug(slug: string): Promise<Project | null> {
    const doc = await this.collection.findOne({ slug });
    if (!doc) return null;
    return this.mapper.toDomain(doc);
  }

  async findAll(pagination: PaginationParams): Promise<PaginatedResult<Project>> {
    return this.findPaginated({}, pagination);
  }
}
