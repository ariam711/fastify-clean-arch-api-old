import { ValidationError } from '../errors/validation-error.js';

export class Label {
  constructor(
    public readonly id: string,
    public name: string,
    public color: string,
    public readonly createdAt: Date,
  ) {
    if (!name) throw new ValidationError('Label name is required');
  }
}
