import { Type } from '@sinclair/typebox';

export const LabelSchema = Type.Object({
  id: Type.String({ format: 'uuid' }),
  name: Type.String({ minLength: 1 }),
  color: Type.String(),
  createdAt: Type.String({ format: 'date-time' }),
});

export const CreateLabelBodySchema = Type.Object({
  name: Type.String({ minLength: 1 }),
  color: Type.String(),
});

export const UpdateLabelBodySchema = Type.Object({
  name: Type.Optional(Type.String({ minLength: 1 })),
  color: Type.Optional(Type.String()),
});

export const LabelParamsSchema = Type.Object({
  id: Type.String({ format: 'uuid' }),
});
