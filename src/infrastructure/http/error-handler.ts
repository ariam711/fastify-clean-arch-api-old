import { ConflictError } from '@domain/errors/conflict-error.js';
import { DomainError } from '@domain/errors/domain-error.js';
import { NotFoundError } from '@domain/errors/not-found-error.js';
import { ValidationError } from '@domain/errors/validation-error.js';
import type { FastifyError, FastifyReply, FastifyRequest } from 'fastify';

interface ErrorMapping {
  statusCode: number;
  error: string;
}

// Define a type for Error Constructors
// biome-ignore lint/suspicious/noExplicitAny: Error constructor signature requires any
type ErrorConstructor = new (...args: any[]) => Error;

const errorMappings = new Map<ErrorConstructor, ErrorMapping>([
  [NotFoundError, { statusCode: 404, error: 'Not Found' }],
  [ConflictError, { statusCode: 409, error: 'Conflict' }],
  [ValidationError, { statusCode: 400, error: 'Bad Request' }],
  [DomainError, { statusCode: 400, error: 'Bad Request' }],
]);

export const errorHandler = (error: FastifyError, request: FastifyRequest, reply: FastifyReply) => {
  for (const [ErrorClass, mapping] of errorMappings) {
    if (error instanceof ErrorClass) {
      reply.status(mapping.statusCode).send({
        statusCode: mapping.statusCode,
        error: mapping.error,
        message: error.message,
      });
      return;
    }
  }

  // Fastify validation errors (TypeBox)
  if (error.validation) {
    reply.status(400).send({
      statusCode: 400,
      error: 'Bad Request',
      message: error.message, // Use the actual error message from AJV/TypeBox
      details: error.validation,
    });
    return;
  }

  request.log.error(error);
  reply.status(500).send({
    statusCode: 500,
    error: 'Internal Server Error',
    message: 'Something went wrong',
  });
};
