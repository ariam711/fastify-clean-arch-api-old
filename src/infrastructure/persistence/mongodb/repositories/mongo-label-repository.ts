import type { Label } from '@domain/entities/label.js';
import type { LabelRepository } from '@domain/repositories/label-repository.js';
import type { PaginatedResult, PaginationParams } from '@domain/repositories/types.js';
import type { Db } from 'mongodb';
import { LabelMapper } from '../../mappers/label-mapper.js';
import { MongoBaseRepository } from '../base-repository.js';
import type { LabelDocument } from '../types.js';

/**
 * MongoDB implementation of the LabelRepository.
 * Extends MongoBaseRepository to inherit common CRUD operations.
 */
export class MongoLabelRepository extends MongoBaseRepository<Label, LabelDocument> implements LabelRepository {
  constructor(db: Db) {
    super(db, 'labels', LabelMapper);
  }

  /**
   * Finds a label by its exact name.
   *
   * @param name - The name to search for.
   * @returns The label if found, otherwise null.
   */
  async findByName(name: string): Promise<Label | null> {
    const doc = await this.collection.findOne({ name });
    if (!doc) return null;
    return this.mapper.toDomain(doc);
  }

  /**
   * Retrieves all labels with pagination.
   *
   * @param pagination - Limit and offset for pagination.
   * @returns A paginated list of labels.
   */
  async findAll(pagination: PaginationParams): Promise<PaginatedResult<Label>> {
    return this.findPaginated({}, pagination);
  }
}
