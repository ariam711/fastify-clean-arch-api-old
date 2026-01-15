import type { Project } from '../entities/project.js';
import type { PaginatedResult, PaginationParams } from './types.js';

/**
 * Repository interface for Project entities.
 */
export interface ProjectRepository {
  /**
   * Persists a new project.
   */
  create(project: Project): Promise<void>;

  /**
   * Finds a project by its unique ID.
   */
  findById(id: string): Promise<Project | null>;

  /**
   * Finds a project by its slug.
   */
  findBySlug(slug: string): Promise<Project | null>;

  /**
   * Retrieves a paginated list of projects.
   */
  findAll(pagination: PaginationParams): Promise<PaginatedResult<Project>>;

  /**
   * Updates an existing project.
   */
  update(project: Project): Promise<void>;

  /**
   * Deletes a project by its ID.
   */
  delete(id: string): Promise<void>;
}
