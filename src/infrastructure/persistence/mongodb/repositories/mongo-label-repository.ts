import type { Db } from 'mongodb';
import { Label } from '../../../../domain/entities/label.js';
import type { LabelRepository } from '../../../../domain/repositories/label-repository.js';
import type { PaginatedResult, PaginationParams } from '../../../../domain/repositories/types.js';
import { LabelMapper } from '../../mappers/label-mapper.js';
import type { LabelDocument } from '../types.js';

export class MongoLabelRepository implements LabelRepository {
  constructor(private readonly db: Db) {}

  private get collection() {
    return this.db.collection<LabelDocument>('labels');
  }

  async create(label: Label): Promise<void> {
    const doc = LabelMapper.toPersistence(label);
    await this.collection.insertOne(doc);
  }

  async findById(id: string): Promise<Label | null> {
    const doc = await this.collection.findOne({ _id: id });
    if (!doc) return null;
    return LabelMapper.toDomain(doc);
  }

  async findByName(name: string): Promise<Label | null> {
    const doc = await this.collection.findOne({ name });
    if (!doc) return null;
    return LabelMapper.toDomain(doc);
  }

  async findAll(pagination: PaginationParams): Promise<PaginatedResult<Label>> {
    const total = await this.collection.countDocuments();
    const docs = await this.collection.find().skip(pagination.offset).limit(pagination.limit).toArray();

    const items = docs.map((doc) => LabelMapper.toDomain(doc));

    return { items, total };
  }

  async update(label: Label): Promise<void> {
    const doc = LabelMapper.toPersistence(label);
    await this.collection.updateOne(
      { _id: doc._id },
      { $set: { name: doc.name, color: doc.color } },
    );
  }

  async delete(id: string): Promise<void> {
    await this.collection.deleteOne({ _id: id });
  }
}
