import type { Label } from '@domain/entities/label.js';
import type { LabelRepository } from '@domain/repositories/label-repository.js';
import type { PaginatedResult, PaginationParams } from '@domain/repositories/types.js';
import type { Db } from 'mongodb';
import { LabelMapper } from '../../mappers/label-mapper.js';
import { MongoBaseRepository } from '../base-repository.js';
import type { LabelDocument } from '../types.js';

export class MongoLabelRepository extends MongoBaseRepository<Label, LabelDocument> implements LabelRepository {
  constructor(db: Db) {
    super(db, 'labels', LabelMapper);
  }

  async findByName(name: string): Promise<Label | null> {
    const doc = await this.collection.findOne({ name });
    if (!doc) return null;
    return this.mapper.toDomain(doc);
  }

  async findAll(pagination: PaginationParams): Promise<PaginatedResult<Label>> {
    return this.findPaginated({}, pagination);
  }
}
