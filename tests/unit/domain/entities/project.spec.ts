import { Project } from '@domain/entities/project.js';
import { ValidationError } from '@domain/errors/validation-error.js';
import { Slug } from '@domain/value-objects/slug.js';
import { describe, expect, it } from 'vitest';

describe('Project Entity', () => {
  it('should create a valid project', () => {
    const project = Project.create({
      name: 'Test Project',
      slug: Slug.create('test-project'),
      createdAt: new Date(),
    });

    expect(project.id).toBeDefined();
    expect(project.name).toBe('Test Project');
    expect(project.slug.value).toBe('test-project');
    expect(project.createdAt).toBeInstanceOf(Date);
  });

  it('should throw error when name is empty', () => {
    expect(() =>
      Project.create({
        name: '',
        slug: Slug.create('test-project'),
        createdAt: new Date(),
      }),
    ).toThrow(ValidationError);
  });

  it('should throw error when slug is missing', () => {
    expect(() =>
      Project.create({
        name: 'Test Project',
        // biome-ignore lint/suspicious/noExplicitAny: test
        slug: null as any,
        createdAt: new Date(),
      }),
    ).toThrow(ValidationError);
  });

  it('should update name', () => {
    const project = Project.create({
      name: 'Old Name',
      slug: Slug.create('test-project'),
      createdAt: new Date(),
    });

    project.name = 'New Name';
    expect(project.name).toBe('New Name');
  });

  it('should throw error when updating name to empty', () => {
    const project = Project.create({
      name: 'Old Name',
      slug: Slug.create('test-project'),
      createdAt: new Date(),
    });

    expect(() => {
      project.name = '';
    }).toThrow(ValidationError);
  });
});
