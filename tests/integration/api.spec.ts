import { MongoMemoryServer } from 'mongodb-memory-server';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { CreateLabelUseCase } from '../../src/application/use-cases/label/create-label.js';
import { DeleteLabelUseCase } from '../../src/application/use-cases/label/delete-label.js';
import { GetLabelUseCase } from '../../src/application/use-cases/label/get-label.js';
import { ListLabelsUseCase } from '../../src/application/use-cases/label/list-labels.js';
import { UpdateLabelUseCase } from '../../src/application/use-cases/label/update-label.js';
import { CreateProjectUseCase } from '../../src/application/use-cases/project/create-project.js';
import { DeleteProjectUseCase } from '../../src/application/use-cases/project/delete-project.js';
import { GetProjectUseCase } from '../../src/application/use-cases/project/get-project.js';
import { ListProjectsUseCase } from '../../src/application/use-cases/project/list-projects.js';
import { UpdateProjectUseCase } from '../../src/application/use-cases/project/update-project.js';
import { CreateTaskUseCase } from '../../src/application/use-cases/task/create-task.js';
import { DeleteTaskUseCase } from '../../src/application/use-cases/task/delete-task.js';
import { GetTaskUseCase } from '../../src/application/use-cases/task/get-task.js';
import { ListTasksUseCase } from '../../src/application/use-cases/task/list-tasks.js';
import { UpdateTaskUseCase } from '../../src/application/use-cases/task/update-task.js';
import { LabelController } from '../../src/infrastructure/http/controllers/label-controller.js';
import { ProjectController } from '../../src/infrastructure/http/controllers/project-controller.js';
import { TaskController } from '../../src/infrastructure/http/controllers/task-controller.js';
import { createLabelRoutes } from '../../src/infrastructure/http/routes/label-routes.js';
import { createProjectRoutes } from '../../src/infrastructure/http/routes/project-routes.js';
import { createTaskRoutes } from '../../src/infrastructure/http/routes/task-routes.js';
import { buildApp } from '../../src/infrastructure/http/server.js';
import { MongoDatabase } from '../../src/infrastructure/persistence/mongodb/mongo-database.js';
import { MongoLabelRepository } from '../../src/infrastructure/persistence/mongodb/repositories/mongo-label-repository.js';
import { MongoProjectRepository } from '../../src/infrastructure/persistence/mongodb/repositories/mongo-project-repository.js';
import { MongoTaskRepository } from '../../src/infrastructure/persistence/mongodb/repositories/mongo-task-repository.js';

describe('Integration Tests', () => {
  let app: any;
  let dbWrapper: MongoDatabase;
  let mongod: MongoMemoryServer;

  beforeAll(async () => {
    // Start MMS
    mongod = await MongoMemoryServer.create();
    const uri = mongod.getUri();

    dbWrapper = new MongoDatabase();
    const db = await dbWrapper.connect(uri);

    const projectRepo = new MongoProjectRepository(db);
    const labelRepo = new MongoLabelRepository(db);
    const taskRepo = new MongoTaskRepository(db);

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

    const projectController = new ProjectController(
      projectUseCases.createProject,
      projectUseCases.listProjects,
      projectUseCases.getProject,
      projectUseCases.updateProject,
      projectUseCases.deleteProject,
    );

    const labelController = new LabelController(
      labelUseCases.createLabel,
      labelUseCases.listLabels,
      labelUseCases.getLabel,
      labelUseCases.updateLabel,
      labelUseCases.deleteLabel,
    );

    const taskController = new TaskController(
      taskUseCases.createTask,
      taskUseCases.listTasks,
      taskUseCases.getTask,
      taskUseCases.updateTask,
      taskUseCases.deleteTask,
    );

    app = await buildApp(async (fastify) => {
      fastify.register(createProjectRoutes(projectController), { prefix: '/projects' });
      fastify.register(createLabelRoutes(labelController), { prefix: '/labels' });
      fastify.register(createTaskRoutes(taskController), { prefix: '/tasks' });
    }, {});
  });

  afterAll(async () => {
    await app.close();
    await dbWrapper.disconnect();
    await mongod.stop();
  });

  it('should handle the full lifecycle', async () => {
    // 1. Create Project
    const createProjectRes = await app.inject({
      method: 'POST',
      url: '/projects',
      payload: { name: 'Integration Project', slug: 'integration-project' },
    });
    expect(createProjectRes.statusCode).toBe(201);
    const project = createProjectRes.json();
    expect(project.id).toBeDefined();

    // 2. Create Label
    const createLabelRes = await app.inject({
      method: 'POST',
      url: '/labels',
      payload: { name: 'Urgent', color: '#ff0000' },
    });
    expect(createLabelRes.statusCode).toBe(201);
    const label = createLabelRes.json();

    // 3. Create Task
    const createTaskRes = await app.inject({
      method: 'POST',
      url: '/tasks',
      payload: {
        title: 'Fix Bug',
        projectId: project.id,
        labelIds: [label.id],
      },
    });
    expect(createTaskRes.statusCode).toBe(201);
    const task = createTaskRes.json();
    expect(task.projectId).toBe(project.id);
    expect(task.labelIds).toContain(label.id);

    // 4. List Tasks
    const listTasksRes = await app.inject({
      method: 'GET',
      url: '/tasks',
      query: { projectId: project.id },
    });
    expect(listTasksRes.statusCode).toBe(200);
    const list = listTasksRes.json();
    expect(list.items).toHaveLength(1);
    expect(list.items[0].id).toBe(task.id);

    // 5. Update Task Status
    const updateTaskRes = await app.inject({
      method: 'PUT',
      url: `/tasks/${task.id}`,
      payload: { status: 'completed' },
    });
    expect(updateTaskRes.statusCode).toBe(200);
    expect(updateTaskRes.json().status).toBe('completed');

    // 6. Filter by Status
    const filterRes = await app.inject({
      method: 'GET',
      url: '/tasks',
      query: { status: 'completed' },
    });
    expect(filterRes.json().items).toHaveLength(1);

    // 7. Validation Error
    const invalidRes = await app.inject({
      method: 'POST',
      url: '/projects',
      payload: { name: '' }, // Missing slug
    });
    expect(invalidRes.statusCode).toBe(400);
  });
});
