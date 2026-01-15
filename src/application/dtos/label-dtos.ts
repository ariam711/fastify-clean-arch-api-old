export interface CreateLabelDTO {
  name: string;
  color: string;
}

export interface UpdateLabelDTO {
  name?: string;
  color?: string;
}

export interface LabelOutputDTO {
  id: string;
  name: string;
  color: string;
  createdAt: Date;
}
