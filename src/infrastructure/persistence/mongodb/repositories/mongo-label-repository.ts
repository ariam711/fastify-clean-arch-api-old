import type { Db } from 'mongodb';
import { Label } from '../../../../domain/entities/label.js';
import type { LabelRepository } from '../../../../domain/repositories/label-repository.js';
import type { PaginatedResult, PaginationParams } from '../../../../domain/repositories/types.js';

export class MongoLabelRepository implements LabelRepository {
  constructor(private readonly db: Db) {}

  private get collection() {
    return this.db.collection<Label>('labels');
  }

  async create(label: Label): Promise<void> {
    const doc = { ...label, _id: label.id };
    // biome-ignore lint/suspicious/noExplicitAny: mongo driver type mismatch
    await this.collection.insertOne(doc as any);
  }

  async findById(id: string): Promise<Label | null> {
    // biome-ignore lint/suspicious/noExplicitAny: mongo driver type mismatch
    const doc = await this.collection.findOne({ _id: id } as any);
    if (!doc) return null;
    const { _id, ...rest } = doc;
    return new Label(id, rest.name, rest.color, new Date(rest.createdAt));
  }

  async findByName(name: string): Promise<Label | null> {
    const doc = await this.collection.findOne({ name });
    if (!doc) return null;
    const { _id, ...rest } = doc;
    return new Label(_id as unknown as string, rest.name, rest.color, new Date(rest.createdAt));
  }

  async findAll(pagination: PaginationParams): Promise<PaginatedResult<Label>> {
    const total = await this.collection.countDocuments();
    const docs = await this.collection.find().skip(pagination.offset).limit(pagination.limit).toArray();

    const items = docs.map((doc) => {
      const { _id, ...rest } = doc;
      return new Label(_id as unknown as string, rest.name, rest.color, new Date(rest.createdAt));
    });

    return { items, total };
  }

  async update(label: Label): Promise<void> {
    await this.collection.updateOne(
      // biome-ignore lint/suspicious/noExplicitAny: mongo driver type mismatch
      { _id: label.id } as any,
      { $set: { name: label.name, color: label.color } },
    );
  }

  async delete(id: string): Promise<void> {
    // biome-ignore lint/suspicious/noExplicitAny: mongo driver type mismatch
    await this.collection.deleteOne({ _id: id } as any);
  }
}
