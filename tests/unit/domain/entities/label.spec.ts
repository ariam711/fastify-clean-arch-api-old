import { Label } from '@domain/entities/label.js';
import { ValidationError } from '@domain/errors/validation-error.js';
import { describe, expect, it } from 'vitest';

/**
 * Unit Tests for Label Entity
 *
 * Verifies the business rules and validation logic for the Label domain entity.
 * Ensures that labels are created with valid attributes (name, color) and maintain their invariants.
 */
describe('Label Entity', () => {
  it('should create a valid label when all required properties are provided correctly', () => {
    const label = Label.create({
      name: 'Urgent',
      color: '#ff0000',
      createdAt: new Date(),
    });

    expect(label.id).toBeDefined();
    expect(label.name).toBe('Urgent');
    expect(label.color).toBe('#ff0000');
    expect(label.createdAt).toBeInstanceOf(Date);
  });

  it('should throw a ValidationError when attempting to create a label with an empty name', () => {
    expect(() =>
      Label.create({
        name: '',
        color: '#ff0000',
        createdAt: new Date(),
      }),
    ).toThrow(ValidationError);
  });

  it('should successfully update the label name when a valid new name is provided', () => {
    const label = Label.create({
      name: 'Old Name',
      color: '#ff0000',
      createdAt: new Date(),
    });

    label.name = 'New Name';
    expect(label.name).toBe('New Name');
  });

  it('should throw a ValidationError when attempting to update the label name to an empty string', () => {
    const label = Label.create({
      name: 'Old Name',
      color: '#ff0000',
      createdAt: new Date(),
    });

    expect(() => {
      label.name = '';
    }).toThrow(ValidationError);
  });

  it('should successfully update the label color when a valid new color code is provided', () => {
    const label = Label.create({
      name: 'Name',
      color: '#ff0000',
      createdAt: new Date(),
    });

    label.color = '#00ff00';
    expect(label.color).toBe('#00ff00');
  });
});
