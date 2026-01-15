import { describe, expect, it } from 'vitest';
import { Task } from '../../../../src/domain/entities/task.js';
import { ValidationError } from '../../../../src/domain/errors/validation-error.js';
import { UniqueEntityId } from '../../../../src/domain/value-objects/unique-entity-id.js';

describe('Task Entity', () => {
  const projectId = new UniqueEntityId();

  it('should create a valid task', () => {
    const task = Task.create({
      title: 'Test Task',
      description: 'Description',
      status: 'pending',
      projectId,
      labelIds: [],
      createdAt: new Date(),
    });

    expect(task.id).toBeDefined();
    expect(task.title).toBe('Test Task');
    expect(task.description).toBe('Description');
    expect(task.status).toBe('pending');
    expect(task.projectId).toBe(projectId);
    expect(task.labelIds).toEqual([]);
  });

  it('should throw error when title is empty', () => {
    expect(() =>
      Task.create({
        title: '',
        description: 'Description',
        status: 'pending',
        projectId,
        labelIds: [],
        createdAt: new Date(),
      }),
    ).toThrow(ValidationError);
  });

  it('should throw error when projectId is missing', () => {
    expect(() =>
      Task.create({
        title: 'Task',
        description: 'Description',
        status: 'pending',
        // biome-ignore lint/suspicious/noExplicitAny: test
        projectId: null as any,
        labelIds: [],
        createdAt: new Date(),
      }),
    ).toThrow(ValidationError);
  });

  it('should update title', () => {
    const task = Task.create({
      title: 'Old Title',
      description: null,
      status: 'pending',
      projectId,
      labelIds: [],
      createdAt: new Date(),
    });

    task.title = 'New Title';
    expect(task.title).toBe('New Title');
  });

  it('should throw error when updating title to empty', () => {
    const task = Task.create({
      title: 'Old Title',
      description: null,
      status: 'pending',
      projectId,
      labelIds: [],
      createdAt: new Date(),
    });

    expect(() => {
      task.title = '';
    }).toThrow(ValidationError);
  });

  it('should update description', () => {
    const task = Task.create({
      title: 'Task',
      description: 'Old Desc',
      status: 'pending',
      projectId,
      labelIds: [],
      createdAt: new Date(),
    });

    task.description = 'New Desc';
    expect(task.description).toBe('New Desc');
    
    task.description = null;
    expect(task.description).toBeNull();
  });

  it('should change status', () => {
    const task = Task.create({
      title: 'Task',
      description: null,
      status: 'pending',
      projectId,
      labelIds: [],
      createdAt: new Date(),
    });

    task.complete();
    expect(task.status).toBe('completed');

    task.reopen();
    expect(task.status).toBe('pending');
  });

  it('should manage labels', () => {
    const task = Task.create({
      title: 'Task',
      description: null,
      status: 'pending',
      projectId,
      labelIds: [],
      createdAt: new Date(),
    });

    const label1 = new UniqueEntityId();
    const label2 = new UniqueEntityId();

    task.addLabel(label1);
    expect(task.labelIds).toHaveLength(1);
    expect(task.labelIds[0].equals(label1)).toBe(true);

    // Duplicate add should be ignored
    task.addLabel(label1);
    expect(task.labelIds).toHaveLength(1);

    task.addLabel(label2);
    expect(task.labelIds).toHaveLength(2);

    task.removeLabel(label1);
    expect(task.labelIds).toHaveLength(1);
    expect(task.labelIds[0].equals(label2)).toBe(true);
    
    task.updateLabels([label1, label2]);
    expect(task.labelIds).toHaveLength(2);
  });
});
