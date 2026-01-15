import type { Collection, Db, Filter, OptionalUnlessRequiredId, WithoutId } from 'mongodb';
import type { Entity } from '../../../domain/core/entity.js';
import type { PaginatedResult, PaginationParams } from '../../../domain/repositories/types.js';

/**
 * Interface for a Mapper that converts between Domain Entity and Persistence Document.
 */
// biome-ignore lint/suspicious/noExplicitAny: Generic base repository needs flexible types
export interface Mapper<TEntity extends Entity<any>, TDocument> {
  toDomain(raw: TDocument): TEntity;
  toPersistence(entity: TEntity): TDocument;
}

/**
 * Base Repository implementation for MongoDB.
 * Implements common CRUD operations to adhere to DRY principle.
 */
// biome-ignore lint/suspicious/noExplicitAny: Generic base repository needs flexible types
export abstract class MongoBaseRepository<TEntity extends Entity<any>, TDocument extends { _id: string }> {
  protected constructor(
    protected readonly db: Db,
    protected readonly collectionName: string,
    protected readonly mapper: Mapper<TEntity, TDocument>,
  ) {}

  protected get collection(): Collection<TDocument> {
    return this.db.collection<TDocument>(this.collectionName);
  }

  /**
   * Persists a new entity.
   *
   * @param entity - The entity to create.
   * @returns Promise that resolves when the operation is complete.
   */
  async create(entity: TEntity): Promise<void> {
    const doc = this.mapper.toPersistence(entity);
    await this.collection.insertOne(doc as OptionalUnlessRequiredId<TDocument>);
  }

  /**
   * Finds an entity by its unique ID.
   *
   * @param id - The unique identifier of the entity.
   * @returns The entity if found, otherwise null.
   */
  async findById(id: string): Promise<TEntity | null> {
    const doc = await this.collection.findOne({ _id: id } as Filter<TDocument>);
    if (!doc) return null;
    // biome-ignore lint/suspicious/noExplicitAny: MongoDB driver types mismatch
    return this.mapper.toDomain(doc as any);
  }

  /**
   * Updates an existing entity.
   *
   * @param entity - The entity with updated values.
   * @returns Promise that resolves when the operation is complete.
   */
  async update(entity: TEntity): Promise<void> {
    const doc = this.mapper.toPersistence(entity);
    await this.collection.replaceOne({ _id: doc._id } as Filter<TDocument>, doc as WithoutId<TDocument>);
  }

  /**
   * Deletes an entity by its unique ID.
   *
   * @param id - The unique identifier of the entity to delete.
   * @returns Promise that resolves when the operation is complete.
   */
  async delete(id: string): Promise<void> {
    await this.collection.deleteOne({ _id: id } as Filter<TDocument>);
  }

  /**
   * Helper for pagination.
   * Executes a find query with limit and offset.
   *
   * @param query - The MongoDB filter query.
   * @param pagination - Pagination parameters (limit, offset).
   * @returns A result object containing the list of items and total count.
   */
  protected async findPaginated(
    query: Filter<TDocument>,
    pagination: PaginationParams,
  ): Promise<PaginatedResult<TEntity>> {
    const total = await this.collection.countDocuments(query);
    const docs = await this.collection.find(query).skip(pagination.offset).limit(pagination.limit).toArray();

    // biome-ignore lint/suspicious/noExplicitAny: MongoDB driver types mismatch
    const items = docs.map((doc) => this.mapper.toDomain(doc as any));

    return { items, total };
  }
}
