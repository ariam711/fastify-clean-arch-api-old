export interface LabelDocument {
  _id: string;
  name: string;
  color: string;
  createdAt: Date;
}

export interface ProjectDocument {
  _id: string;
  name: string;
  slug: string;
  createdAt: Date;
}

export interface TaskDocument {
  _id: string;
  title: string;
  description: string | null;
  status: string;
  projectId: string;
  labelIds: string[];
  createdAt: Date;
}
