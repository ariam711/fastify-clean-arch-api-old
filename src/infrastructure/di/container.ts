import { CreateLabelUseCase } from '@app/use-cases/label/create-label.js';
import { DeleteLabelUseCase } from '@app/use-cases/label/delete-label.js';
import { GetLabelUseCase } from '@app/use-cases/label/get-label.js';
import { ListLabelsUseCase } from '@app/use-cases/label/list-labels.js';
import { UpdateLabelUseCase } from '@app/use-cases/label/update-label.js';
import { CreateProjectUseCase } from '@app/use-cases/project/create-project.js';
import { DeleteProjectUseCase } from '@app/use-cases/project/delete-project.js';
import { GetProjectUseCase } from '@app/use-cases/project/get-project.js';
import { ListProjectsUseCase } from '@app/use-cases/project/list-projects.js';
import { UpdateProjectUseCase } from '@app/use-cases/project/update-project.js';
import { CreateTaskUseCase } from '@app/use-cases/task/create-task.js';
import { DeleteTaskUseCase } from '@app/use-cases/task/delete-task.js';
import { GetTaskUseCase } from '@app/use-cases/task/get-task.js';
import { ListTasksUseCase } from '@app/use-cases/task/list-tasks.js';
import { UpdateTaskUseCase } from '@app/use-cases/task/update-task.js';
import { asClass, asValue, createContainer } from 'awilix';
import { config } from '../config/index.js';
import { LabelController } from '../http/controllers/label-controller.js';
import { ProjectController } from '../http/controllers/project-controller.js';
import { TaskController } from '../http/controllers/task-controller.js';
import { logger } from '../logger/index.js';
import { MongoDatabase } from '../persistence/mongodb/mongo-database.js';
import { MongoLabelRepository } from '../persistence/mongodb/repositories/mongo-label-repository.js';
import { MongoProjectRepository } from '../persistence/mongodb/repositories/mongo-project-repository.js';
import { MongoTaskRepository } from '../persistence/mongodb/repositories/mongo-task-repository.js';

/**
 * The Dependency Injection Container.
 *
 * Uses `awilix` to manage the application's dependencies.
 * - Registers configuration and logger as values.
 * - Registers the Database Wrapper as a singleton.
 * - Registers Repositories as singletons.
 * - Registers Use Cases as singletons.
 * - Registers Controllers as singletons.
 */
const container = createContainer();

// 1. Core Infrastructure (Config, Logger, DB)
container.register({
  logger: asValue(logger),
  config: asValue(config),
  dbWrapper: asClass(MongoDatabase).singleton(),
});

// 2. Repositories
container.register({
  taskRepo: asClass(MongoTaskRepository).singleton(),
  projectRepo: asClass(MongoProjectRepository).singleton(),
  labelRepo: asClass(MongoLabelRepository).singleton(),
});

// 3. Use Cases
container.register({
  createTask: asClass(CreateTaskUseCase).singleton(),
  deleteTask: asClass(DeleteTaskUseCase).singleton(),
  getTask: asClass(GetTaskUseCase).singleton(),
  listTasks: asClass(ListTasksUseCase).singleton(),
  updateTask: asClass(UpdateTaskUseCase).singleton(),

  createProject: asClass(CreateProjectUseCase).singleton(),
  deleteProject: asClass(DeleteProjectUseCase).singleton(),
  getProject: asClass(GetProjectUseCase).singleton(),
  listProjects: asClass(ListProjectsUseCase).singleton(),
  updateProject: asClass(UpdateProjectUseCase).singleton(),

  createLabel: asClass(CreateLabelUseCase).singleton(),
  deleteLabel: asClass(DeleteLabelUseCase).singleton(),
  getLabel: asClass(GetLabelUseCase).singleton(),
  listLabels: asClass(ListLabelsUseCase).singleton(),
  updateLabel: asClass(UpdateLabelUseCase).singleton(),
});

// 4. Controllers
container.register({
  taskController: asClass(TaskController).singleton(),
  projectController: asClass(ProjectController).singleton(),
  labelController: asClass(LabelController).singleton(),
});

export { container };
