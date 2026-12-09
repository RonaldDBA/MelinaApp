import { describe, expect, it } from 'vitest';
import type { ChangeSpec, Difficulty } from '@melina/shared';
import { generateGameRound, skills } from './index';
import { gradePlay, solvePlay } from './play';
import { changeTargets } from './play-change';

const levels = Array.from({ length: 10 }, (_, i) => (i + 1) as Difficulty);
const seeds = Array.from({ length: 30 }, (_, i) => 2003 + i * 7919);
const round = (level: Difficulty, seed: number) => generateGameRound('game.logic-change', 'logic.change', level, seed).game as ChangeSpec;
const counts = [3, 4, 4, 5, 6, 7, 8, 9, 11, 13];

describe('Qu’est-ce qui a changé?', () => {
  it('has 10 levels, from 3 big friends to 13 small ones, the kinds of change growing with the level', () => {
    expect(Object.keys(skills.find((s) => s.id === 'logic.change')!.levels)).toHaveLength(10);
    for (const level of levels) {
      const kinds = new Set(seeds.map((seed) => round(level, seed).kind));
      for (const seed of seeds.slice(0, 5)) expect(round(level, seed).before).toHaveLength(counts[level - 1]!);
      if (level === 1) expect([...kinds]).toEqual(['swap']);
      if (level < 6) expect(kinds.has('move') || kinds.has('flip')).toBe(false);
      if (level >= 8) expect(kinds.size).toBeGreaterThanOrEqual(4);
    }
  });

  it('changes exactly one thing, and nobody overlaps anybody, before or after', () => {
    for (const level of levels) for (const seed of seeds) {
      const spec = round(level, seed);
      const targets = changeTargets(spec);
      expect(targets, `${level}/${seed}/${spec.kind}`).toHaveLength(spec.kind === 'move' ? 2 : 1);
      const delta = spec.after.length - spec.before.length;
      expect(delta).toBe(spec.kind === 'add' ? 1 : spec.kind === 'remove' ? -1 : 0);
      for (const list of [spec.before, spec.after]) {
        expect(new Set(list.map((item) => item.id)).size).toBe(list.length);
        expect(new Set(list.map((item) => item.sprite)).size).toBe(list.length);
        expect(list.some((item) => item.sprite === 0), 'Lila closes her eyes: never among the friends').toBe(false);
        for (const [i, a] of list.entries()) for (const b of list.slice(i + 1)) {
          const apart = Math.abs(a.x - b.x) > (a.size + b.size) * 0.5 || Math.abs(a.y - b.y) > Math.max(a.size, b.size);
          expect(apart, `${level}/${seed} ${a.id} ${b.id}`).toBe(true);
        }
        for (const item of list) {
          expect(item.x - item.size / 2).toBeGreaterThanOrEqual(0);
          expect(item.x + item.size / 2).toBeLessThanOrEqual(1000);
          expect(item.y - item.size).toBeGreaterThanOrEqual(0);
          expect(item.y).toBeLessThanOrEqual(600);
        }
      }
      if (spec.kind === 'remove') {
        expect(spec.choices!.length).toBe(level >= 6 ? 4 : 3);
        expect(new Set(spec.choices).size).toBe(spec.choices!.length);
      } else expect(spec.choices).toBeUndefined();
    }
  });

  it('grades on the server: right first time, right after tries, wrong and malformed answers', () => {
    for (const level of levels) for (const seed of seeds.slice(0, 12)) {
      const spec = round(level, seed);
      expect(gradePlay(spec, solvePlay(spec))).toMatchObject({ passed: true, score: 1 });
      const right = new Set(changeTargets(spec));
      const others = (spec.kind === 'remove' ? spec.choices!.map((sprite) => `c${sprite}`) : spec.after.map((item) => item.id)).filter((id) => !right.has(id));
      expect(gradePlay(spec, `${others[0]},${solvePlay(spec)}`)).toMatchObject({ passed: true, score: 0.5 });
      expect(gradePlay(spec, others.slice(0, 2).join(','))).toMatchObject({ passed: false, score: 0 });
      expect(gradePlay(spec, 'x1')).toBeNull();
      expect(gradePlay(spec, spec.kind === 'remove' ? 'c999' : 'f999')).toBeNull();
    }
  });

  it('gives different pictures from one round to the next', () => {
    const keys = new Set(seeds.map((seed) => generateGameRound('game.logic-change', 'logic.change', 4, seed).questionKey));
    expect(keys.size).toBeGreaterThan(25);
  });
});
