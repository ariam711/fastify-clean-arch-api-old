import { Project } from '@domain/entities/project.js';
import { ValidationError } from '@domain/errors/validation-error.js';
import { Slug } from '@domain/value-objects/slug.js';
import { describe, expect, it } from 'vitest';

/**
 * Unit Tests for Project Entity
 *
 * Verifies the business rules and validation logic for the Project domain entity.
 * Ensures that projects are created with valid attributes and maintain their invariants.
 */
describe('Project Entity', () => {
  it('should create a valid project when all required properties are provided correctly', () => {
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

  it('should throw a ValidationError when attempting to create a project with an empty name', () => {
    expect(() =>
      Project.create({
        name: '',
        slug: Slug.create('test-project'),
        createdAt: new Date(),
      }),
    ).toThrow(ValidationError);
  });

  it('should throw a ValidationError when attempting to create a project without a slug', () => {
    expect(() =>
      Project.create({
        name: 'Test Project',
        // biome-ignore lint/suspicious/noExplicitAny: test
        slug: null as any,
        createdAt: new Date(),
      }),
    ).toThrow(ValidationError);
  });

  it('should successfully update the project name when a valid new name is provided', () => {
    const project = Project.create({
      name: 'Old Name',
      slug: Slug.create('test-project'),
      createdAt: new Date(),
    });

    project.name = 'New Name';
    expect(project.name).toBe('New Name');
  });

  it('should throw a ValidationError when attempting to update the project name to an empty string', () => {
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
