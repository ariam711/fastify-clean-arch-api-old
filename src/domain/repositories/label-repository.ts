import type { Label } from '../entities/label.js';
import type { PaginatedResult, PaginationParams } from './types.js';

export interface LabelRepository {
  create(label: Label): Promise<void>;
  findById(id: string): Promise<Label | null>;
  findByName(name: string): Promise<Label | null>;
  findAll(pagination: PaginationParams): Promise<PaginatedResult<Label>>;
  update(label: Label): Promise<void>;
  delete(id: string): Promise<void>;
}
