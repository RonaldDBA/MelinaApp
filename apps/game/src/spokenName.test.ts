import { describe, expect, it } from 'vitest';
import { defaultSpokenName, nameSaidInEnglish, spokenFirstName } from './spokenName';

describe('how the voice says a first name', () => {
  it('Ethan is said the English way by default (by a local English voice)', () => {
    expect(nameSaidInEnglish('Ethan')).toBe(true);
    expect(nameSaidInEnglish(' ethan ')).toBe(true);
    expect(spokenFirstName('Ethan')).toBe('Ethan');
    expect(defaultSpokenName('Ethan')).toBeUndefined();
  });
  it('the parents’ spelling wins (and is French), and other names stay as written', () => {
    expect(spokenFirstName('Ethan', 'Étan')).toBe('Étan');
    expect(nameSaidInEnglish('Ethan', 'Étan')).toBe(false);
    expect(nameSaidInEnglish('Melina')).toBe(false);
    expect(spokenFirstName('Melina')).toBe('Melina');
    expect(spokenFirstName('Melina', '  ')).toBe('Melina');
    expect(defaultSpokenName('Melina')).toBeUndefined();
  });
});
