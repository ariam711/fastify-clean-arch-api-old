import { Label } from '../../../domain/entities/label.js';
import { UniqueEntityId } from '../../../domain/value-objects/unique-entity-id.js';

export class LabelMapper {
  static toDomain(raw: any): Label {
    return Label.create(
      {
        name: raw.name,
        color: raw.color,
        createdAt: new Date(raw.createdAt),
      },
      new UniqueEntityId(raw._id)
    );
  }

  static toPersistence(label: Label): any {
    return {
      _id: label.id.toString(),
      name: label.name,
      color: label.color,
      createdAt: label.createdAt,
    };
  }
}
