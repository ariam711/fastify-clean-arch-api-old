import type { Project } from '@domain/entities/project.js';
import type { ProjectRepository } from '@domain/repositories/project-repository.js';
import type { PaginatedResult, PaginationParams } from '@domain/repositories/types.js';
import type { Db } from 'mongodb';
import { ProjectMapper } from '../../mappers/project-mapper.js';
import { MongoBaseRepository } from '../base-repository.js';
import type { ProjectDocument } from '../types.js';

/**
 * MongoDB implementation of the ProjectRepository.
 * Extends MongoBaseRepository to inherit common CRUD operations.
 */
export class MongoProjectRepository extends MongoBaseRepository<Project, ProjectDocument> implements ProjectRepository {
  constructor(db: Db) {
    super(db, 'projects', ProjectMapper);
  }

  /**
   * Finds a project by its unique slug.
   *
   * @param slug - The slug to search for.
   * @returns The project if found, otherwise null.
   */
  async findBySlug(slug: string): Promise<Project | null> {
    const doc = await this.collection.findOne({ slug });
    if (!doc) return null;
    return this.mapper.toDomain(doc);
  }

  /**
   * Retrieves all projects with pagination.
   *
   * @param pagination - Limit and offset for pagination.
   * @returns A paginated list of projects.
   */
  async findAll(pagination: PaginationParams): Promise<PaginatedResult<Project>> {
    return this.findPaginated({}, pagination);
  }
}
