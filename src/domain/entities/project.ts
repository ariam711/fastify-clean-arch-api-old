import { ValidationError } from '../errors/validation-error.js';

export class Project {
  constructor(
    public readonly id: string,
    public name: string,
    public readonly slug: string,
    public readonly createdAt: Date,
  ) {
    if (!name) throw new ValidationError('Project name is required');
    if (!slug) throw new ValidationError('Project slug is required');
  }
}
