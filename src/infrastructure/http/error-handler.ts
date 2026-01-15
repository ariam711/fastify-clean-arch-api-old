import type { FastifyError, FastifyReply, FastifyRequest } from 'fastify';
import { ConflictError } from '../../domain/errors/conflict-error.js';
import { DomainError } from '../../domain/errors/domain-error.js';
import { NotFoundError } from '../../domain/errors/not-found-error.js';
import { ValidationError } from '../../domain/errors/validation-error.js';

export const errorHandler = (error: FastifyError, request: FastifyRequest, reply: FastifyReply) => {
  if (error instanceof NotFoundError) {
    reply.status(404).send({
      statusCode: 404,
      error: 'Not Found',
      message: error.message,
    });
    return;
  }

  if (error instanceof ConflictError) {
    reply.status(409).send({
      statusCode: 409,
      error: 'Conflict',
      message: error.message,
    });
    return;
  }

  if (error instanceof ValidationError) {
    reply.status(400).send({
      statusCode: 400,
      error: 'Bad Request',
      message: error.message,
    });
    return;
  }

  if (error instanceof DomainError) {
    reply.status(400).send({
      statusCode: 400,
      error: 'Bad Request',
      message: error.message,
    });
    return;
  }

  // Fastify validation errors (TypeBox)
  if (error.validation) {
    reply.status(400).send({
      statusCode: 400,
      error: 'Bad Request',
      message: 'Validation Error',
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
