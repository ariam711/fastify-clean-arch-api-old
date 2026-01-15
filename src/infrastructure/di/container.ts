import { createContainer, asClass, asValue } from 'awilix';
import { MongoDatabase } from '../persistence/mongodb/mongo-database.js';
import { MongoTaskRepository } from '../persistence/mongodb/repositories/mongo-task-repository.js';
import { MongoProjectRepository } from '../persistence/mongodb/repositories/mongo-project-repository.js';
import { MongoLabelRepository } from '../persistence/mongodb/repositories/mongo-label-repository.js';

import { CreateTaskUseCase } from '../../application/use-cases/task/create-task.js';
import { DeleteTaskUseCase } from '../../application/use-cases/task/delete-task.js';
import { GetTaskUseCase } from '../../application/use-cases/task/get-task.js';
import { ListTasksUseCase } from '../../application/use-cases/task/list-tasks.js';
import { UpdateTaskUseCase } from '../../application/use-cases/task/update-task.js';

import { CreateProjectUseCase } from '../../application/use-cases/project/create-project.js';
import { DeleteProjectUseCase } from '../../application/use-cases/project/delete-project.js';
import { GetProjectUseCase } from '../../application/use-cases/project/get-project.js';
import { ListProjectsUseCase } from '../../application/use-cases/project/list-projects.js';
import { UpdateProjectUseCase } from '../../application/use-cases/project/update-project.js';

import { CreateLabelUseCase } from '../../application/use-cases/label/create-label.js';
import { DeleteLabelUseCase } from '../../application/use-cases/label/delete-label.js';
import { GetLabelUseCase } from '../../application/use-cases/label/get-label.js';
import { ListLabelsUseCase } from '../../application/use-cases/label/list-labels.js';
import { UpdateLabelUseCase } from '../../application/use-cases/label/update-label.js';

import { TaskController } from '../http/controllers/task-controller.js';
import { ProjectController } from '../http/controllers/project-controller.js';
import { LabelController } from '../http/controllers/label-controller.js';

import { logger } from '../logger/index.js';
import { config } from '../config/index.js';

const container = createContainer();

container.register({
  logger: asValue(logger),
  config: asValue(config),
  dbWrapper: asClass(MongoDatabase).singleton(),
});

container.register({
  taskRepo: asClass(MongoTaskRepository).singleton(),
  projectRepo: asClass(MongoProjectRepository).singleton(),
  labelRepo: asClass(MongoLabelRepository).singleton(),
});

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

container.register({
  taskController: asClass(TaskController).singleton(),
  projectController: asClass(ProjectController).singleton(),
  labelController: asClass(LabelController).singleton(),
});

export { container };
