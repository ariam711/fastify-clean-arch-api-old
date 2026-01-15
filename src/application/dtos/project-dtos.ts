export interface CreateProjectDTO {
  name: string;
  slug: string;
}

export interface UpdateProjectDTO {
  name?: string;
  slug?: string;
}

export interface ProjectOutputDTO {
  id: string;
  name: string;
  slug: string;
  createdAt: Date;
}
