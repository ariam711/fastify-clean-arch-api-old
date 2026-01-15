import fastifySwagger from '@fastify/swagger';
import fastifySwaggerUi from '@fastify/swagger-ui';
import type { TypeBoxTypeProvider } from '@fastify/type-provider-typebox';
import fastify, { type FastifyInstance, type FastifyServerOptions } from 'fastify';
import { errorHandler } from './error-handler.js';

/**
 * Builds the Fastify application instance.
 *
 * Configures:
 * - Swagger/OpenAPI documentation
 * - Global Error Handling
 * - Route Registration
 *
 * @param routesRegistry - A function that registers all application routes.
 * @param opts - Fastify server options.
 * @returns The configured Fastify instance.
 */
export async function buildApp(
  routesRegistry: (app: FastifyInstance) => Promise<void>,
  opts: FastifyServerOptions = {},
): Promise<FastifyInstance> {
  const app = fastify(opts).withTypeProvider<TypeBoxTypeProvider>();

  // Register Swagger
  await app.register(fastifySwagger, {
    openapi: {
      info: {
        title: 'Clean Architecture Fastify API',
        description: 'Project Management API',
        version: '1.0.0',
      },
      tags: [
        { name: 'Projects', description: 'Project management endpoints' },
        { name: 'Labels', description: 'Label management endpoints' },
        { name: 'Tasks', description: 'Task management endpoints' },
      ],
    },
  });

  await app.register(fastifySwaggerUi, {
    routePrefix: '/docs',
  });

  // Error Handler
  app.setErrorHandler(errorHandler);

  // Register Routes
  await app.register(routesRegistry);

  return app;
}
