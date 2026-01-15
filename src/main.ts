import 'dotenv/config';
import { CreateLabelUseCase } from './application/use-cases/label/create-label.js';
import { DeleteLabelUseCase } from './application/use-cases/label/delete-label.js';
import { GetLabelUseCase } from './application/use-cases/label/get-label.js';
import { ListLabelsUseCase } from './application/use-cases/label/list-labels.js';
import { UpdateLabelUseCase } from './application/use-cases/label/update-label.js';
import { CreateProjectUseCase } from './application/use-cases/project/create-project.js';
import { DeleteProjectUseCase } from './application/use-cases/project/delete-project.js';
import { GetProjectUseCase } from './application/use-cases/project/get-project.js';
import { ListProjectsUseCase } from './application/use-cases/project/list-projects.js';
import { UpdateProjectUseCase } from './application/use-cases/project/update-project.js';
import { CreateTaskUseCase } from './application/use-cases/task/create-task.js';
import { DeleteTaskUseCase } from './application/use-cases/task/delete-task.js';
import { GetTaskUseCase } from './application/use-cases/task/get-task.js';
import { ListTasksUseCase } from './application/use-cases/task/list-tasks.js';
import { UpdateTaskUseCase } from './application/use-cases/task/update-task.js';
import { createLabelRoutes } from './infrastructure/http/routes/label-routes.js';
import { createProjectRoutes } from './infrastructure/http/routes/project-routes.js';
import { createTaskRoutes } from './infrastructure/http/routes/task-routes.js';
import { buildApp } from './infrastructure/http/server.js';
import { MongoDatabase } from './infrastructure/persistence/mongodb/mongo-database.js';
import { MongoLabelRepository } from './infrastructure/persistence/mongodb/repositories/mongo-label-repository.js';
import { MongoProjectRepository } from './infrastructure/persistence/mongodb/repositories/mongo-project-repository.js';
import { MongoTaskRepository } from './infrastructure/persistence/mongodb/repositories/mongo-task-repository.js';

async function main() {
  // 1. Infrastructure (Persistence)
  const dbWrapper = new MongoDatabase();
  const db = await dbWrapper.connect();

  const projectRepo = new MongoProjectRepository(db);
  const labelRepo = new MongoLabelRepository(db);
  const taskRepo = new MongoTaskRepository(db);

  // 2. Application (Use Cases)
  const projectUseCases = {
    createProject: new CreateProjectUseCase(projectRepo),
    listProjects: new ListProjectsUseCase(projectRepo),
    getProject: new GetProjectUseCase(projectRepo),
    updateProject: new UpdateProjectUseCase(projectRepo),
    deleteProject: new DeleteProjectUseCase(projectRepo),
  };

  const labelUseCases = {
    createLabel: new CreateLabelUseCase(labelRepo),
    listLabels: new ListLabelsUseCase(labelRepo),
    getLabel: new GetLabelUseCase(labelRepo),
    updateLabel: new UpdateLabelUseCase(labelRepo),
    deleteLabel: new DeleteLabelUseCase(labelRepo),
  };

  const taskUseCases = {
    createTask: new CreateTaskUseCase(taskRepo, projectRepo, labelRepo),
    listTasks: new ListTasksUseCase(taskRepo),
    getTask: new GetTaskUseCase(taskRepo),
    updateTask: new UpdateTaskUseCase(taskRepo, labelRepo),
    deleteTask: new DeleteTaskUseCase(taskRepo),
  };

  // 3. Infrastructure (HTTP)
  const app = await buildApp(async (fastify) => {
    fastify.register(createProjectRoutes(projectUseCases), { prefix: '/projects' });
    fastify.register(createLabelRoutes(labelUseCases), { prefix: '/labels' });
    fastify.register(createTaskRoutes(taskUseCases), { prefix: '/tasks' });
  }, {});

  const port = Number(process.env.PORT) || 3000;

  try {
    await app.listen({ port, host: '0.0.0.0' });
    console.log(`Server running at http://localhost:${port}`);
    console.log(`Documentation available at http://localhost:${port}/docs`);
  } catch (err) {
    app.log.error(err);
    process.exit(1);
  }

  // Graceful shutdown
  const signals = ['SIGINT', 'SIGTERM'];
  for (const signal of signals) {
    process.on(signal, async () => {
      await app.close();
      await dbWrapper.disconnect();
      process.exit(0);
    });
  }
}

main();
