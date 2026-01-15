import type { FastifyError, FastifyReply, FastifyRequest } from 'fastify';
import { describe, expect, it, vi } from 'vitest';
import { ConflictError } from '../../../../src/domain/errors/conflict-error.js';
import { DomainError } from '../../../../src/domain/errors/domain-error.js';
import { NotFoundError } from '../../../../src/domain/errors/not-found-error.js';
import { ValidationError } from '../../../../src/domain/errors/validation-error.js';
import { errorHandler } from '../../../../src/infrastructure/http/error-handler.js';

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

  it('should handle NotFoundError', () => {
    const error = new NotFoundError('Entity', 'id') as unknown as FastifyError;
    errorHandler(error, mockRequest, mockReply);

    expect(mockReply.status).toHaveBeenCalledWith(404);
    expect(mockReply.send).toHaveBeenCalledWith({
      statusCode: 404,
      error: 'Not Found',
      message: expect.any(String),
    });
  });

  it('should handle ConflictError', () => {
    const error = new ConflictError('Conflict') as unknown as FastifyError;
    errorHandler(error, mockRequest, mockReply);

    expect(mockReply.status).toHaveBeenCalledWith(409);
    expect(mockReply.send).toHaveBeenCalledWith({
      statusCode: 409,
      error: 'Conflict',
      message: 'Conflict',
    });
  });

  it('should handle ValidationError', () => {
    const error = new ValidationError('Invalid') as unknown as FastifyError;
    errorHandler(error, mockRequest, mockReply);

    expect(mockReply.status).toHaveBeenCalledWith(400);
    expect(mockReply.send).toHaveBeenCalledWith({
      statusCode: 400,
      error: 'Bad Request',
      message: 'Invalid',
    });
  });

  it('should handle DomainError', () => {
    const error = new DomainError('Domain Error') as unknown as FastifyError;
    errorHandler(error, mockRequest, mockReply);

    expect(mockReply.status).toHaveBeenCalledWith(400);
    expect(mockReply.send).toHaveBeenCalledWith({
      statusCode: 400,
      error: 'Bad Request',
      message: 'Domain Error',
    });
  });

  it('should handle Fastify validation errors', () => {
    const error = {
      validation: [{ message: 'Field required' }],
    } as unknown as FastifyError;
    errorHandler(error, mockRequest, mockReply);

    expect(mockReply.status).toHaveBeenCalledWith(400);
    expect(mockReply.send).toHaveBeenCalledWith({
      statusCode: 400,
      error: 'Bad Request',
      message: 'Validation Error',
      details: [{ message: 'Field required' }],
    });
  });

  it('should handle unknown errors', () => {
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
