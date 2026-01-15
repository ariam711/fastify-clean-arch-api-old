import 'dotenv/config';
import { asValue } from 'awilix';
import { config } from './infrastructure/config/index.js';
import { container } from './infrastructure/di/container.js';
import type { LabelController } from './infrastructure/http/controllers/label-controller.js';
import type { ProjectController } from './infrastructure/http/controllers/project-controller.js';
import type { TaskController } from './infrastructure/http/controllers/task-controller.js';
import { createLabelRoutes } from './infrastructure/http/routes/label-routes.js';
import { createProjectRoutes } from './infrastructure/http/routes/project-routes.js';
import { createTaskRoutes } from './infrastructure/http/routes/task-routes.js';
import { buildApp } from './infrastructure/http/server.js';
import { logger } from './infrastructure/logger/index.js';
import type { MongoDatabase } from './infrastructure/persistence/mongodb/mongo-database.js';

async function main() {
  try {
    // 1. Infrastructure (Persistence)
    const dbWrapper = container.resolve<MongoDatabase>('dbWrapper');
    const db = await dbWrapper.connect();

    // Register db instance
    container.register('db', asValue(db));

    // 2. Resolve Controllers
    const taskController = container.resolve<TaskController>('taskController');
    const projectController = container.resolve<ProjectController>('projectController');
    const labelController = container.resolve<LabelController>('labelController');

    // 3. Infrastructure (HTTP)
    const app = await buildApp(async (fastify) => {
      fastify.register(createProjectRoutes(projectController), { prefix: '/projects' });
      fastify.register(createLabelRoutes(labelController), { prefix: '/labels' });
      fastify.register(createTaskRoutes(taskController), { prefix: '/tasks' });
    }, {});

    const port = config.app.port;

    await app.listen({ port, host: '0.0.0.0' });
    logger.info(`Server running at http://localhost:${port}`);
    logger.info(`Documentation available at http://localhost:${port}/docs`);

    // Graceful shutdown
    const signals = ['SIGINT', 'SIGTERM'];
    for (const signal of signals) {
      process.on(signal, async () => {
        await app.close();
        await dbWrapper.disconnect();
        process.exit(0);
      });
    }
  } catch (err) {
    logger.error(err);
    process.exit(1);
  }
}

main();
