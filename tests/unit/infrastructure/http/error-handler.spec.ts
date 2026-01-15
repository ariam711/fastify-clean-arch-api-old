import { ConflictError } from '@domain/errors/conflict-error.js';
import { DomainError } from '@domain/errors/domain-error.js';
import { NotFoundError } from '@domain/errors/not-found-error.js';
import { ValidationError } from '@domain/errors/validation-error.js';
import { errorHandler } from '@infra/http/error-handler.js';
import type { FastifyError, FastifyReply, FastifyRequest } from 'fastify';
import { describe, expect, it, vi } from 'vitest';

/**
 * Unit Tests for Global Error Handler
 *
 * Verifies that the global error handler correctly transforms different error types
 * into the appropriate HTTP responses.
 */
describe('Error Handler', () => {
  const mockRequest = {
    log: {
      error: vi.fn(),
    },
  } as unknown as FastifyRequest;

  const mockReply = {
    status: vi.fn().mockReturnThis(),
    send: vi.fn(),
  } as unknown as FastifyReply;

  it('should respond with 404 status and error details when a NotFoundError is thrown', () => {
    const error = new NotFoundError('Entity', 'id') as unknown as FastifyError;
    errorHandler(error, mockRequest, mockReply);

    expect(mockReply.status).toHaveBeenCalledWith(404);
    expect(mockReply.send).toHaveBeenCalledWith({
      statusCode: 404,
      error: 'Not Found',
      message: expect.any(String),
    });
  });

  it('should respond with 409 status and error details when a ConflictError is thrown', () => {
    const error = new ConflictError('Conflict') as unknown as FastifyError;
    errorHandler(error, mockRequest, mockReply);

    expect(mockReply.status).toHaveBeenCalledWith(409);
    expect(mockReply.send).toHaveBeenCalledWith({
      statusCode: 409,
      error: 'Conflict',
      message: 'Conflict',
    });
  });

  it('should respond with 400 status and error details when a ValidationError is thrown', () => {
    const error = new ValidationError('Invalid') as unknown as FastifyError;
    errorHandler(error, mockRequest, mockReply);

    expect(mockReply.status).toHaveBeenCalledWith(400);
    expect(mockReply.send).toHaveBeenCalledWith({
      statusCode: 400,
      error: 'Bad Request',
      message: 'Invalid',
    });
  });

  it('should respond with 400 status and error details when a DomainError is thrown', () => {
    const error = new DomainError('Domain Error') as unknown as FastifyError;
    errorHandler(error, mockRequest, mockReply);

    expect(mockReply.status).toHaveBeenCalledWith(400);
    expect(mockReply.send).toHaveBeenCalledWith({
      statusCode: 400,
      error: 'Bad Request',
      message: 'Domain Error',
    });
  });

  it('should respond with 400 status and include validation details when a Fastify validation error occurs', () => {
    const error = {
      message: 'Validation failed',
      validation: [{ message: 'Field required' }],
    } as unknown as FastifyError;
    errorHandler(error, mockRequest, mockReply);

    expect(mockReply.status).toHaveBeenCalledWith(400);
    expect(mockReply.send).toHaveBeenCalledWith({
      statusCode: 400,
      error: 'Bad Request',
      message: 'Validation failed',
      details: [{ message: 'Field required' }],
    });
  });

  it('should respond with 500 status and log the error when an unknown error occurs', () => {
    const error = new Error('Unknown') as FastifyError;
    errorHandler(error, mockRequest, mockReply);

    expect(mockRequest.log.error).toHaveBeenCalledWith(error);
    expect(mockReply.status).toHaveBeenCalledWith(500);
    expect(mockReply.send).toHaveBeenCalledWith({
      statusCode: 500,
      error: 'Internal Server Error',
      message: 'Something went wrong',
    });
  });
});
