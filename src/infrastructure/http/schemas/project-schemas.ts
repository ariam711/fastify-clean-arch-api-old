import { Type } from '@sinclair/typebox';

export const ProjectSchema = Type.Object({
  id: Type.String({ format: 'uuid' }),
  name: Type.String({ minLength: 1 }),
  slug: Type.String({ minLength: 1 }),
  createdAt: Type.String({ format: 'date-time' }),
});

export const CreateProjectBodySchema = Type.Object({
  name: Type.String({ minLength: 1 }),
  slug: Type.String({ minLength: 1 }),
});

export const UpdateProjectBodySchema = Type.Object({
  name: Type.Optional(Type.String({ minLength: 1 })),
  // Slug is generally immutable or requires careful handling, ignoring for update as per UseCase
});

export const ProjectParamsSchema = Type.Object({
  id: Type.String({ format: 'uuid' }),
});
