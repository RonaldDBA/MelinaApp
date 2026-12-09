import { describe, expect, it } from 'vitest';
import { preschoolAnimalLevels, preschoolShapes, soundSources, spokenSyllables, syllablePractice } from '@melina/shared';

describe('spoken syllables of the little ones’ words', () => {
  it('covers every animal, shape and sound the little games name', () => {
    const words = [...preschoolAnimalLevels[3].map(([name]) => name), ...Object.keys(preschoolShapes), ...Object.keys(soundSources)];
    expect(words.filter((word) => !spokenSyllables[word])).toEqual([]);
  });
  it('keeps every letter of the word, in order (a syllable is a piece of the written word)', () => {
    for (const [word, syllables] of Object.entries(spokenSyllables)) expect(syllables.join(''), word).toBe(word.replace(/ /g, ''));
  });
  it('says a long word slowly, then whole', () => {
    expect(syllablePractice('éléphant', 'l’')).toEqual({ word: 'l’éléphant', syllables: ['é', 'lé', 'phant'], slow: 'é… lé… phant… l’éléphant !' });
    expect(syllablePractice('chat', 'le ')?.slow).toBe('le chat !');
    expect(syllablePractice('dragon')).toBeNull();
  });
});
