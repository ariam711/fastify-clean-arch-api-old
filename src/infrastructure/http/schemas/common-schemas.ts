import { Type } from '@sinclair/typebox';

export const PaginationQuerySchema = Type.Object({
  limit: Type.Optional(Type.Number({ default: 20, minimum: 1, maximum: 100 })),
  offset: Type.Optional(Type.Number({ default: 0, minimum: 0 })),
});

export const ErrorResponseSchema = Type.Object({
  statusCode: Type.Number(),
  error: Type.String(),
  message: Type.String(),
});

export const NotFoundSchema = ErrorResponseSchema;
export const ConflictSchema = ErrorResponseSchema;
export const BadRequestSchema = ErrorResponseSchema;
