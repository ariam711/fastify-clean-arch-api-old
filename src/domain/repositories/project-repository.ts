import type { Project } from '../entities/project.js';
import type { PaginatedResult, PaginationParams } from './types.js';

export interface ProjectRepository {
  create(project: Project): Promise<void>;
  findById(id: string): Promise<Project | null>;
  findBySlug(slug: string): Promise<Project | null>;
  findAll(pagination: PaginationParams): Promise<PaginatedResult<Project>>;
  update(project: Project): Promise<void>;
  delete(id: string): Promise<void>;
}
