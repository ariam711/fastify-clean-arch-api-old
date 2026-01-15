import type { Label } from '../entities/label.js';
import type { PaginatedResult, PaginationParams } from './types.js';

/**
 * Repository interface for Label entities.
 */
export interface LabelRepository {
  /**
   * Persists a new label.
   */
  create(label: Label): Promise<void>;
  
  /**
   * Finds a label by its unique ID.
   */
  findById(id: string): Promise<Label | null>;
  
  /**
   * Finds a label by its name.
   */
  findByName(name: string): Promise<Label | null>;
  
  /**
   * Retrieves a paginated list of labels.
   */
  findAll(pagination: PaginationParams): Promise<PaginatedResult<Label>>;
  
  /**
   * Updates an existing label.
   */
  update(label: Label): Promise<void>;
  
  /**
   * Deletes a label by its ID.
   */
  delete(id: string): Promise<void>;
}
