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
import { LabelController } from '@infra/http/controllers/label-controller.js';
import { ProjectController } from '@infra/http/controllers/project-controller.js';
import { TaskController } from '@infra/http/controllers/task-controller.js';
import { createLabelRoutes } from '@infra/http/routes/label-routes.js';
import { createProjectRoutes } from '@infra/http/routes/project-routes.js';
import { createTaskRoutes } from '@infra/http/routes/task-routes.js';
import { buildApp } from '@infra/http/server.js';
import { MongoDatabase } from '@infra/persistence/mongodb/mongo-database.js';
import { MongoLabelRepository } from '@infra/persistence/mongodb/repositories/mongo-label-repository.js';
import { MongoProjectRepository } from '@infra/persistence/mongodb/repositories/mongo-project-repository.js';
import { MongoTaskRepository } from '@infra/persistence/mongodb/repositories/mongo-task-repository.js';
import type { FastifyInstance } from 'fastify';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

/**
 * Integration Tests for the API
 *
 * This suite tests the entire application stack, from HTTP routes down to the database.
 * It uses `mongodb-memory-server` to run a real MongoDB instance in memory.
 *
 * Scenarios:
 * - CRUD operations for Projects, Labels, and Tasks.
 * - Error handling (404, validation errors).
 * - Full end-to-end workflows (Create Project -> Create Label -> Create Task -> List -> Update -> Filter).
 */
describe('Integration Tests', () => {
  let app: FastifyInstance;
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

  describe('Projects API', () => {
    it('should successfully create, retrieve, update, list, and delete a project when valid data is provided', async () => {
      // 1. Create
      const createRes = await app.inject({
        method: 'POST',
        url: '/projects',
        payload: { name: 'CRUD Project', slug: 'crud-project' },
      });
      expect(createRes.statusCode).toBe(201);
      const project = createRes.json();
      expect(project.name).toBe('CRUD Project');

      // 2. Get
      const getRes = await app.inject({
        method: 'GET',
        url: `/projects/${project.id}`,
      });
      expect(getRes.statusCode).toBe(200);
      expect(getRes.json().id).toBe(project.id);

      // 3. Update
      const updateRes = await app.inject({
        method: 'PUT',
        url: `/projects/${project.id}`,
        payload: { name: 'Updated Project' },
      });
      expect(updateRes.statusCode).toBe(200);
      expect(updateRes.json().name).toBe('Updated Project');

      // 4. List
      const listRes = await app.inject({
        method: 'GET',
        url: '/projects',
      });
      expect(listRes.statusCode).toBe(200);
      expect(listRes.json().items.length).toBeGreaterThan(0);

      // 5. Delete
      const deleteRes = await app.inject({
        method: 'DELETE',
        url: `/projects/${project.id}`,
      });
      expect(deleteRes.statusCode).toBe(204);

      // 6. Verify Delete
      const get404 = await app.inject({
        method: 'GET',
        url: `/projects/${project.id}`,
      });
      expect(get404.statusCode).toBe(404);
    });

    it('should return a 404 Not Found status when attempting to retrieve a non-existent project ID', async () => {
      const res = await app.inject({
        method: 'GET',
        url: '/projects/11111111-1111-1111-1111-111111111111',
      });
      if (res.statusCode !== 404) {
        console.log('Failed Project 404 Response:', res.payload);
      }
      expect(res.statusCode).toBe(404);
    });
  });

  describe('Labels API', () => {
    it('should successfully create, retrieve, update, list, and delete a label when valid data is provided', async () => {
      // 1. Create
      const createRes = await app.inject({
        method: 'POST',
        url: '/labels',
        payload: { name: 'CRUD Label', color: '#00ff00' },
      });
      expect(createRes.statusCode).toBe(201);
      const label = createRes.json();

      // 2. Get
      const getRes = await app.inject({
        method: 'GET',
        url: `/labels/${label.id}`,
      });
      expect(getRes.statusCode).toBe(200);
      expect(getRes.json().id).toBe(label.id);

      // 3. Update
      const updateRes = await app.inject({
        method: 'PUT',
        url: `/labels/${label.id}`,
        payload: { color: '#0000ff' },
      });
      expect(updateRes.statusCode).toBe(200);
      expect(updateRes.json().color).toBe('#0000ff');

      // 4. List
      const listRes = await app.inject({
        method: 'GET',
        url: '/labels',
      });
      expect(listRes.statusCode).toBe(200);
      expect(listRes.json().items.length).toBeGreaterThan(0);

      // 5. Delete
      const deleteRes = await app.inject({
        method: 'DELETE',
        url: `/labels/${label.id}`,
      });
      expect(deleteRes.statusCode).toBe(204);

      // 6. Verify Delete
      const get404 = await app.inject({
        method: 'GET',
        url: `/labels/${label.id}`,
      });
      expect(get404.statusCode).toBe(404);
    });
  });

  describe('Tasks API', () => {
    let projectId: string;
    let labelId: string;

    beforeAll(async () => {
      // Setup Project and Label for tasks
      const pRes = await app.inject({
        method: 'POST',
        url: '/projects',
        payload: { name: 'Task Project', slug: 'task-project' },
      });
      projectId = pRes.json().id;

      const lRes = await app.inject({
        method: 'POST',
        url: '/labels',
        payload: { name: 'Task Label', color: '#123456' },
      });
      labelId = lRes.json().id;
    });

    it('should successfully create, retrieve, update, list, and delete a task when valid data and associations are provided', async () => {
      // 1. Create
      const createRes = await app.inject({
        method: 'POST',
        url: '/tasks',
        payload: {
          title: 'CRUD Task',
          projectId,
          labelIds: [labelId],
        },
      });
      expect(createRes.statusCode).toBe(201);
      const task = createRes.json();

      // 2. Get
      const getRes = await app.inject({
        method: 'GET',
        url: `/tasks/${task.id}`,
      });
      expect(getRes.statusCode).toBe(200);
      expect(getRes.json().title).toBe('CRUD Task');

      // 3. Update
      const updateRes = await app.inject({
        method: 'PUT',
        url: `/tasks/${task.id}`,
        payload: { title: 'Updated Task Title' },
      });
      expect(updateRes.statusCode).toBe(200);
      expect(updateRes.json().title).toBe('Updated Task Title');

      // 4. List (Simple)
      const listRes = await app.inject({
        method: 'GET',
        url: '/tasks',
      });
      expect(listRes.statusCode).toBe(200);
      // biome-ignore lint/suspicious/noExplicitAny: mock
      expect(listRes.json().items.find((t: any) => t.id === task.id)).toBeDefined();

      // 5. Delete
      const deleteRes = await app.inject({
        method: 'DELETE',
        url: `/tasks/${task.id}`,
      });
      expect(deleteRes.statusCode).toBe(204);

      // 6. Verify Delete
      const get404 = await app.inject({
        method: 'GET',
        url: `/tasks/${task.id}`,
      });
      expect(get404.statusCode).toBe(404);
    });

    it('should return a 404 Not Found status when attempting to create a task with a non-existent project ID', async () => {
      const res = await app.inject({
        method: 'POST',
        url: '/tasks',
        payload: {
          title: 'Orphan Task',
          projectId: '11111111-1111-1111-1111-111111111111',
        },
      });
      if (res.statusCode !== 404) {
        console.log('Failed Task Creation Response:', res.payload);
      }
      expect(res.statusCode).toBe(404);
    });
  });

  describe('End-to-End Workflow', () => {
    it('should complete a full user workflow: create project -> create label -> create task -> list -> update -> filter -> validation error', async () => {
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
});
