import { Type } from '@sinclair/typebox';
import { PaginationQuerySchema } from './common-schemas.js';

export const TaskStatusSchema = Type.Union([Type.Literal('pending'), Type.Literal('completed')]);

export const TaskSchema = Type.Object({
  id: Type.String({ format: 'uuid' }),
  title: Type.String({ minLength: 1 }),
  description: Type.Union([Type.String(), Type.Null()]),
  status: TaskStatusSchema,
  projectId: Type.String({ format: 'uuid' }),
  labelIds: Type.Array(Type.String({ format: 'uuid' })),
  createdAt: Type.String({ format: 'date-time' }),
});

export const CreateTaskBodySchema = Type.Object({
  title: Type.String({ minLength: 1 }),
  description: Type.Optional(Type.Union([Type.String(), Type.Null()])),
  projectId: Type.String({ format: 'uuid' }),
  labelIds: Type.Optional(Type.Array(Type.String({ format: 'uuid' }))),
});

export const UpdateTaskBodySchema = Type.Object({
  title: Type.Optional(Type.String({ minLength: 1 })),
  description: Type.Optional(Type.Union([Type.String(), Type.Null()])),
  status: Type.Optional(TaskStatusSchema),
  labelIds: Type.Optional(Type.Array(Type.String({ format: 'uuid' }))),
});

export const TaskParamsSchema = Type.Object({
  id: Type.String({ format: 'uuid' }),
});

export const TaskListQuerySchema = Type.Intersect([
  PaginationQuerySchema,
  Type.Object({
    projectId: Type.Optional(Type.String({ format: 'uuid' })),
    labelId: Type.Optional(Type.String({ format: 'uuid' })),
    status: Type.Optional(TaskStatusSchema),
  }),
]);
