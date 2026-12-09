import { describe, expect, it } from 'vitest';
import type { Difficulty } from '@melina/shared';
import { evaluate, generateGameRound, toPublic } from './index';

describe('La course des lettres', () => {
  it('starts levels 1 and 2 on different letters, not always after A (no identical rounds in a session)', () => {
    for (const difficulty of [1, 2] as Difficulty[]) {
      const starts = new Set(Array.from({ length: 30 }, (_, seed) => (generateGameRound('game.alphabet-race', 'fr.alphabet-order', difficulty, seed).game as { previousLetter: string }).previousLetter));
      expect(starts.size).toBeGreaterThan(2);
    }
  });

  it('builds answerable routes at all six levels without exposing the grading key', () => {
    for (const difficulty of [1, 2, 3, 4, 5, 6] as Difficulty[]) {
      for (let seed = 1; seed <= 60; seed++) {
        const exercise = generateGameRound('game.alphabet-race', 'fr.alphabet-order', difficulty, seed);
        const spec = exercise.game;
        const expected = exercise.expected;
        expect(spec?.game).toBe('alphabet-race');
        if (spec?.game !== 'alphabet-race' || expected.type !== 'alphabet-race') continue;
        expect(spec.targetCount).toBe(expected.sequence.length);
        expect(spec.lanes).toBe(difficulty === 1 ? 2 : 3);
        expect(expected.correctIds).toHaveLength(spec.targetCount);
        const correctTrace = expected.correctIds.map((ids) => ids[0]).join(',');
        expect(evaluate(exercise, correctTrace).result).toBe('correct');
        const publicRound = toPublic(exercise);
        expect(JSON.stringify(publicRound)).not.toContain('correctIds');
        expect(JSON.stringify(publicRound)).not.toContain('"expected"');
        for (let step = 0; step < spec.targetCount; step++) {
          const target = spec.targets[step]!;
          expect(target.waves).toHaveLength(3);
          for (let wave = 0; wave < target.waves.length; wave++) {
            const choices = target.waves[wave]!;
            expect(choices).toHaveLength(spec.lanes);
            expect(new Set(choices.map((choice) => choice.letter)).size).toBe(spec.lanes);
            expect(choices.find((choice) => choice.id === expected.correctIds[step]![wave])?.letter).toBe(expected.sequence[step]);
          }
        }
      }
    }
  });

  it('allows two misses, breaks after the third, and rejects incomplete or forged traces', () => {
    const exercise = generateGameRound('game.alphabet-race', 'fr.alphabet-order', 2, 89);
    if (exercise.game?.game !== 'alphabet-race' || exercise.expected.type !== 'alphabet-race') throw new Error('Expected alphabet race round');
    const { game: spec, expected } = exercise;
    const wrong = (step: number, wave: number) => spec.targets[step]!.waves[wave]!.find((choice) => choice.id !== expected.correctIds[step]![wave])!.id;
    const twoMisses = [wrong(0, 0), wrong(0, 1), expected.correctIds[0]![2], ...expected.correctIds.slice(1).map((ids) => ids[0]!)].join(',');
    expect(evaluate(exercise, twoMisses).result).toBe('correct');
    const crash = [wrong(0, 0), wrong(0, 1), wrong(0, 2)].join(',');
    expect(evaluate(exercise, crash).result).toBe('incorrect');
    expect(evaluate(exercise, expected.correctIds.slice(0, 2).map((ids) => ids[0]).join(',')).result).toBe('incorrect');
    const futureId = spec.targets[1]!.waves[0]![0]!.id;
    expect(evaluate(exercise, futureId).result).toBe('incorrect');
  });
});
