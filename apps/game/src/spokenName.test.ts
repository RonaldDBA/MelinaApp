import { describe, expect, it } from 'vitest';
import { defaultSpokenName, spokenFirstName } from './spokenName';

describe('how the voice says a first name', () => {
  it('Ethan is said à la française by default', () => {
    expect(spokenFirstName('Ethan')).toBe('Étan');
    expect(spokenFirstName(' ethan ')).toBe('Étan');
    expect(defaultSpokenName('Ethan')).toBe('Étan');
  });
  it('the parents’ spelling wins, and other names stay as written', () => {
    expect(spokenFirstName('Ethan', 'Itane')).toBe('Itane');
    expect(spokenFirstName('Melina')).toBe('Melina');
    expect(spokenFirstName('Melina', '  ')).toBe('Melina');
    expect(defaultSpokenName('Melina')).toBeUndefined();
  });
});
