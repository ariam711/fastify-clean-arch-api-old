import { Label } from '@domain/entities/label.js';
import { UniqueEntityId } from '@domain/value-objects/unique-entity-id.js';
import type { LabelDocument } from '../mongodb/types.js';

// biome-ignore lint/complexity/noStaticOnlyClass: Mapper pattern
export class LabelMapper {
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

  static toPersistence(label: Label): LabelDocument {
    return {
      _id: label.id.toString(),
      name: label.name,
      color: label.color,
      createdAt: label.createdAt,
    };
  }
}
