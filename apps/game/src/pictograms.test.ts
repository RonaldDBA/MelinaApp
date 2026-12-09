import { describe, expect, it } from 'vitest';
import { pictogramsFor } from './pictograms';

describe('pictograms of the instructions', () => {
  it('reads the verbs of the little ones’ sentences', () => {
    expect(pictogramsFor('Écoute et trouve le bon panier.')).toEqual(['listen', 'look']);
    expect(pictogramsFor('Touche le carré.')).toEqual(['touch']);
    expect(pictogramsFor('Touche les grenouilles, pas les fleurs')).toEqual(['touch', 'wait']);
    expect(pictogramsFor('Attends le signal!')).toEqual(['wait']);
  });
  it('shows nothing for a sentence without an action verb, and never more than three', () => {
    expect(pictogramsFor('Bravo!')).toEqual([]);
    expect(pictogramsFor('Écoute, regarde, touche, puis attends.')).toHaveLength(3);
  });
});
