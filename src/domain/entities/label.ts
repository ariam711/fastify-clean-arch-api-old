import { Entity } from '../core/entity.js';
import { ValidationError } from '../errors/validation-error.js';
import type { UniqueEntityId } from '../value-objects/unique-entity-id.js';

export interface LabelProps {
  name: string;
  color: string;
  createdAt: Date;
}

/**
 * Represents a Label entity.
 * Labels are used to categorize tasks and have a name and a color (hex code).
 */
export class Label extends Entity<LabelProps> {
  get name(): string {
    return this.props.name;
  }
  set name(value: string) {
    if (!value) throw new ValidationError('Label name is required');
    this.props.name = value;
  }

  get color(): string {
    return this.props.color;
  }
  set color(value: string) {
    this.props.color = value;
  }

  get createdAt(): Date {
    return this.props.createdAt;
  }

  private constructor(props: LabelProps, id?: UniqueEntityId) {
    super(props, id);
  }

  /**
   * Creates a new Label entity.
   * @param props - Label properties.
   * @param id - Optional ID.
   * @throws {ValidationError} If name is missing.
   */
  public static create(props: LabelProps, id?: UniqueEntityId): Label {
    if (!props.name) throw new ValidationError('Label name is required');
    return new Label(props, id);
  }
}
