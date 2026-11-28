import { describe, expect, it } from 'vitest';
import { hashPassword, verifyPassword } from './passwords';

describe('passwords', () => {
  it('does not store the plain password and uses a new salt each time', () => {
    const first = hashPassword('secreto-de-prueba');
    expect(first).not.toContain('secreto-de-prueba');
    expect(first).not.toBe(hashPassword('secreto-de-prueba'));
  });

  it('accepts the right password and rejects a wrong one', () => {
    const stored = hashPassword('uno-dos-tres');
    expect(verifyPassword('uno-dos-tres', stored)).toBe(true);
    expect(verifyPassword('otra-cosa', stored)).toBe(false);
    expect(verifyPassword('x', 'texto-sin-formato')).toBe(false);
  });
});
