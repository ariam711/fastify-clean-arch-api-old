import { Label } from '@domain/entities/label.js';
import { UniqueEntityId } from '@domain/value-objects/unique-entity-id.js';
import type { LabelDocument } from '../mongodb/types.js';

/**
 * Mapper for converting between Label Domain Entities and MongoDB Documents.
 */
// biome-ignore lint/complexity/noStaticOnlyClass: Mapper pattern
export class LabelMapper {
  /**
   * Converts a raw MongoDB document to a Label domain entity.
   *
   * @param raw - The raw MongoDB document.
   * @returns The Label domain entity.
   */
  static toDomain(raw: LabelDocument): Label {
    return Label.create(
      {
        name: raw.name,
        color: raw.color,
        createdAt: new Date(raw.createdAt),
      },
      new UniqueEntityId(raw._id),
    );
  }

  /**
   * Converts a Label domain entity to a raw MongoDB document.
   *
   * @param label - The Label domain entity.
   * @returns The raw MongoDB document.
   */
  static toPersistence(label: Label): LabelDocument {
    return {
      _id: label.id.toString(),
      name: label.name,
      color: label.color,
      createdAt: label.createdAt,
    };
  }
}
