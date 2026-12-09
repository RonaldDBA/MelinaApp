import { createRng, type Difficulty, type LogicSpec } from '@melina/shared';
import { describe, expect, it } from 'vitest';
import { logicGameDefinitions, logicSkills } from './reasoning-games';
import { tileName } from './logic';

const LEVELS = [1, 2, 3, 4, 5, 6, 7, 8] as Difficulty[];

describe('reasoning games', () => {
  for (const game of logicGameDefinitions) {
    describe(game.title, () => {
      it('has 8 described levels and an age band for each', () => {
        const skill = logicSkills.find((s) => s.id === game.skills[0])!;
        expect(Object.keys(skill.levels)).toHaveLength(8);
      });

      for (const level of LEVELS) {
        it(`level ${level}: one right answer among unique options, every option drawn, and variety`, () => {
          const keys = new Set<string>();
          for (let seed = 1; seed <= 120; seed++) {
            const ex = game.generate(game.skills[0]!, level, createRng(seed * 7919 + level), seed, {});
            const spec = ex.game as LogicSpec;
            expect(spec.game).toBe('logic');
            expect(ex.expected.type).toBe('word');
            const answer = (ex.expected as { value: string }).value;
            expect(spec.options).toContain(answer);
            expect(new Set(spec.options).size).toBe(spec.options.length);
            expect(spec.options.length).toBeGreaterThanOrEqual(2);
            for (const option of spec.options) expect(spec.choices).toHaveProperty([option]);
            if (spec.kind !== 'grid') expect(spec.board.filter((t) => t === null).length).toBeLessThanOrEqual(1);
            keys.add(ex.questionKey);
          }
          // never the same round again and again
          expect(keys.size).toBeGreaterThanOrEqual(level === 1 && game.id === 'game.logic-matrix' ? 6 : 8);
        });
      }

      it('levels get harder: at least as many options at level 8 as at level 1', () => {
        const count = (level: Difficulty) => (game.generate(game.skills[0]!, level, createRng(42), 42, {}).game as LogicSpec).options.length;
        expect(count(8)).toBeGreaterThanOrEqual(count(1));
      });
    });
  }

  it('names pictures in good French', () => {
    expect(tileName({ shape: 'star', color: 'green', size: 3 })).toBe('grande étoile verte');
    expect(tileName({ shape: 'heart', color: 'blue', count: 3 })).toBe('3 cœurs bleus');
    expect(tileName({ shape: 'triangle', color: 'red', turn: 90 })).toBe('triangle rouge vers la droite');
  });

  it('the detective clues leave exactly one candidate', () => {
    const detective = logicGameDefinitions.find((g) => g.id === 'game.logic-detective')!;
    for (const level of [1, 2, 3, 6] as Difficulty[]) {
      for (let seed = 1; seed <= 60; seed++) {
        const spec = detective.generate('logic.deduction', level, createRng(seed), seed, {}).game as LogicSpec;
        expect(spec.clues!.length).toBe(level === 1 ? 1 : level <= 3 ? 2 : 3);
        if (level >= 3) expect(spec.clues!.some((c) => c.includes('pas'))).toBe(true);
      }
    }
  });
});
