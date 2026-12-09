import { createRng, type CodingSpec, type Difficulty, type DragSpec, type PlaySpec, type RhythmSpec, type StopGoSpec, type TraceSpec } from '@melina/shared';
import { describe, expect, it } from 'vitest';
import { evaluate } from './evaluate';
import { blockCount, gradePlay, parseProgram, runProgram, solvePlay } from './play';
import { playGameDefinitions, playSkills } from './reasoning-games';

const LEVELS = [1, 2, 3, 4, 5, 6, 7, 8] as Difficulty[];

describe('coding and motor games', () => {
  for (const game of playGameDefinitions) {
    describe(game.title, () => {
      it('has 8 described levels (10 for the puzzle, seek-and-find and change games)', () => {
        expect(Object.keys(playSkills.find((s) => s.id === game.skills[0])!.levels)).toHaveLength(['game.logic-puzzle', 'game.logic-seek', 'game.logic-change'].includes(game.id) ? 10 : 8);
      });
      for (const level of LEVELS) {
        it(`level ${level}: the model answer passes, an empty answer does not, rounds vary`, () => {
          const keys = new Set<string>();
          for (let seed = 1; seed <= 40; seed++) {
            const ex = game.generate(game.skills[0]!, level, createRng(seed * 104729 + level), seed, {});
            const spec = ex.game as PlaySpec;
            expect(ex.expected.type).toBe('play');
            expect(evaluate(ex, solvePlay(spec)).result, ex.questionKey).toBe('correct');
            expect(evaluate(ex, '').result).not.toBe('correct');
            keys.add(ex.questionKey);
          }
          // level 1 of the ladybug (left or right) and of stop or go (frogs only) have few variants by design
          expect(keys.size).toBeGreaterThanOrEqual(game.id === 'game.motor-rhythm' || level === 1 ? 1 : 5);
        });
      }
    });
  }

  it('coding: parses repeats, counts blocks and simulates', () => {
    expect(blockCount(parseProgram('R,R,R')!)).toBe(3);
    expect(blockCount(parseProgram('3*R')!)).toBe(2);
    expect(blockCount(parseProgram('3*(R,U)')!)).toBe(3);
    expect(parseProgram('R,,U')).toBeNull();
    expect(parseProgram('3*(R,U')).toBeNull();
    const spec: CodingSpec = { game: 'coding', prompt: '', width: 3, height: 3, start: [0, 2], goal: [2, 0], rocks: [[1, 2]], leaves: [], maxBlocks: 6, loops: true };
    expect(runProgram(spec, 'R,R,U,U')!.ok).toBe(false); // the rock
    expect(runProgram(spec, 'U,U,R,R')!.ok).toBe(true);
    expect(runProgram(spec, '2*(U,R)')!.ok).toBe(true); // stairs around the rock
    expect(runProgram({ ...spec, maxBlocks: 2 }, '2*(U,R)')!.ok).toBe(false); // too many blocks
    expect(runProgram({ ...spec, loops: false }, '2*(U,R)')!.ok).toBe(false); // no repeat at this level
  });

  it('coding level 8 needs a group repeat (stairs)', () => {
    const game = playGameDefinitions.find((g) => g.id === 'game.logic-coding')!;
    for (let seed = 1; seed <= 30; seed++) {
      const spec = game.generate('logic.coding', 8, createRng(seed), seed, {}).game as CodingSpec;
      expect(solvePlay(spec)).toMatch(/\*\(/);
    }
  });

  it('stop or go: tapping a flower or missing frogs fails; a red picture tapped before it turned red is fair', () => {
    const spec: StopGoSpec = {
      game: 'stop-go', prompt: '', items: [
        { id: 'i1', emoji: '🐸', name: 'grenouille', go: true, at: 0, stay: 2000 },
        { id: 'i2', emoji: '🌸', name: 'fleur', go: false, at: 0, stay: 2000 },
        { id: 'i3', emoji: '🐸', name: 'grenouille', go: true, at: 0, stay: 2000 },
        { id: 'i4', emoji: '🐸', name: 'grenouille', go: false, at: 0, stay: 2000, stopAfter: 450 },
      ],
    };
    expect(gradePlay(spec, 'i1@500,i3@700')!.passed).toBe(true);
    expect(gradePlay(spec, 'i1@500,i3@700,i4@300')!.passed).toBe(true);
    expect(gradePlay(spec, 'i1@500,i2@400,i3@700,i4@900')!.passed).toBe(false);
    expect(gradePlay(spec, 'i1@500')!.passed).toBe(false);
    expect(gradePlay(spec, 'x9@1')).toBeNull();
  });

  it('tracing: wandering off the path or stopping halfway fails', () => {
    const spec: TraceSpec = { game: 'trace', prompt: '', name: 'la ligne', width: 40, path: Array.from({ length: 60 }, (_, i) => [100 + i * 12, 300] as [number, number]) };
    const along = spec.path.map(([x, y]) => `${x}:${y + 20}`).join(';');
    expect(gradePlay(spec, along)!.passed).toBe(true);
    expect(gradePlay(spec, spec.path.slice(0, 30).map(([x, y]) => `${x}:${y}`).join(';'))!.passed).toBe(false);
    expect(gradePlay(spec, spec.path.map(([x, y]) => `${x}:${y + 120}`).join(';'))!.passed).toBe(false);
    expect(gradePlay(spec, 'a:b')).toBeNull();
  });

  it('drag: every seed in its pot, with few wrong tries', () => {
    const spec: DragSpec = { game: 'drag', prompt: '', seeds: [{ id: 's1', color: 'rouge', x: 0, y: 0 }, { id: 's2', color: 'bleu', x: 0, y: 0 }], pots: [{ id: 'p1', color: 'bleu', x: 0, y: 0, r: 50 }, { id: 'p2', color: 'rouge', x: 0, y: 0, r: 50 }] };
    expect(gradePlay(spec, 's1:p2,s2:p1')!.passed).toBe(true);
    expect(gradePlay(spec, 's1:p1,s1:p2,s2:p1')!.passed).toBe(true); // 2 of 3
    expect(gradePlay(spec, 's1:p1,s1:-,s1:p1,s1:p2,s2:p1')!.passed).toBe(false); // 2 of 5
    expect(gradePlay(spec, 's1:p2')!.passed).toBe(false);
  });

  it('rhythm: taps within the tolerance count; drumming everywhere does not', () => {
    const spec: RhythmSpec = { game: 'rhythm', prompt: '', beats: [1000, 2000, 3000, 4000], shown: 4, tolerance: 300 };
    expect(gradePlay(spec, '1100,1900,3200,4050')!.passed).toBe(true);
    expect(gradePlay(spec, '1500,2500,3500,4500')!.passed).toBe(false);
    const spam = Array.from({ length: 40 }, (_, i) => i * 120).join(',');
    expect(gradePlay(spec, spam)!.passed).toBe(false);
  });
});
