import { describe, expect, it } from 'vitest';
import { Label } from '../../../../src/domain/entities/label.js';
import { ValidationError } from '../../../../src/domain/errors/validation-error.js';

describe('Label Entity', () => {
  it('should create a valid label', () => {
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

  it('should throw error when name is empty', () => {
    expect(() =>
      Label.create({
        name: '',
        color: '#ff0000',
        createdAt: new Date(),
      }),
    ).toThrow(ValidationError);
  });

  it('should update name', () => {
    const label = Label.create({
      name: 'Old Name',
      color: '#ff0000',
      createdAt: new Date(),
    });

    label.name = 'New Name';
    expect(label.name).toBe('New Name');
  });

  it('should throw error when updating name to empty', () => {
    const label = Label.create({
      name: 'Old Name',
      color: '#ff0000',
      createdAt: new Date(),
    });

    expect(() => {
      label.name = '';
    }).toThrow(ValidationError);
  });

  it('should update color', () => {
    const label = Label.create({
      name: 'Name',
      color: '#ff0000',
      createdAt: new Date(),
    });

    label.color = '#00ff00';
    expect(label.color).toBe('#00ff00');
  });
});
