import { describe, expect, it } from 'vitest';
import { PUZZLE_FRAME, type Difficulty, type PuzzleSpec, type SeekSpec } from '@melina/shared';
import { evaluate, generateGameRound, skills } from './index';
import { gradePlay, solvePlay } from './play';
import { seekNames } from './play-find';

const levels = Array.from({ length: 10 }, (_, i) => (i + 1) as Difficulty);
const seeds = Array.from({ length: 40 }, (_, i) => 1009 + i * 7919);

describe('Le casse-tête du jardin', () => {
  it('has 10 levels, from 2 pieces with the picture as a guide to 48 pieces with an empty frame', () => {
    const skill = skills.find((s) => s.id === 'logic.puzzle')!;
    expect(Object.keys(skill.levels)).toHaveLength(10);
    const sizes = levels.map((level) => {
      const spec = generateGameRound('game.logic-puzzle', 'logic.puzzle', level, 7).game as PuzzleSpec;
      return [spec.columns * spec.rows, spec.guide];
    });
    expect(sizes).toEqual([[2, 'picture'], [4, 'picture'], [6, 'picture'], [9, 'picture'], [12, 'picture'], [16, 'picture'], [20, 'outline'], [24, 'outline'], [30, 'none'], [48, 'none']]);
  });

  it('every piece has a knob on each inner edge and waits outside the frame, inside the board', () => {
    for (const level of levels) for (const seed of seeds.slice(0, 10)) {
      const spec = generateGameRound('game.logic-puzzle', 'logic.puzzle', level, seed).game as PuzzleSpec;
      expect(spec.across).toHaveLength(spec.rows * (spec.columns - 1));
      expect(spec.down).toHaveLength((spec.rows - 1) * spec.columns);
      expect([...spec.across, ...spec.down].every((k) => k === 1 || k === -1)).toBe(true);
      expect(spec.start).toHaveLength(spec.columns * spec.rows);
      for (const [x, y] of spec.start) {
        expect(x).toBeGreaterThan(PUZZLE_FRAME.x + PUZZLE_FRAME.w);
        expect(x).toBeLessThanOrEqual(1000);
        expect(y).toBeGreaterThanOrEqual(0);
        expect(y).toBeLessThanOrEqual(600);
      }
    }
  });

  it('grades on the server: complete is right, a few tries elsewhere still pass, guessing everywhere does not', () => {
    const ex = generateGameRound('game.logic-puzzle', 'logic.puzzle', 4, 99);
    const spec = ex.game as PuzzleSpec;
    expect(evaluate(ex, solvePlay(spec)).result).toBe('correct');
    // two misses, pieces moved around in the tray, then all placed
    expect(evaluate(ex, `0:3,5:-,0:2,${solvePlay(spec)}`).result).toBe('correct');
    // every piece tried on every cell before its own
    const guess = Array.from({ length: 9 }, (_, p) => [...Array.from({ length: 9 }, (_, c) => c).filter((c) => c !== p), p].map((c) => `${p}:${c}`).join(',')).join(',');
    expect(evaluate(ex, guess).result).toBe('incorrect');
    // unfinished, malformed, or a piece moved after it snapped
    expect(evaluate(ex, '0:0,1:1').result).toBe('incorrect');
    expect(gradePlay(spec, '0:0,0:1')).toBeNull();
    expect(gradePlay(spec, '12:0')).toBeNull();
    expect(gradePlay(spec, 'x')).toBeNull();
  });

  it('shows a different picture each time before repeating one', () => {
    const recentKeys: string[] = [];
    const pictures = new Set<string>();
    for (const seed of seeds.slice(0, 10)) {
      const ex = generateGameRound('game.logic-puzzle', 'logic.puzzle', 3, seed, recentKeys, { recentKeys });
      pictures.add((ex.game as PuzzleSpec).picture);
      recentKeys.unshift(ex.questionKey);
    }
    expect(pictures.size).toBeGreaterThanOrEqual(8);
  });
});

describe('Cherche et trouve', () => {
  it('has 10 levels, from Lila among 5 animals to 5 animals among 110', () => {
    const shape = levels.map((level) => {
      const spec = generateGameRound('game.logic-seek', 'logic.seek', level, 11).game as SeekSpec;
      return [spec.items.length, spec.targets.length];
    });
    expect(shape).toEqual([[5, 1], [8, 1], [12, 2], [18, 2], [26, 3], [36, 3], [50, 3], [66, 4], [85, 4], [110, 5]]);
  });

  it('Lila is always asked first; each one to find is in the crowd exactly once; the prompt names them', () => {
    for (const level of levels) for (const seed of seeds) {
      const spec = generateGameRound('game.logic-seek', 'logic.seek', level, seed).game as SeekSpec;
      expect(spec.targets[0]!.sprite).toBe(0);
      expect(new Set(spec.items.map((i) => i.id)).size).toBe(spec.items.length);
      for (const t of spec.targets) {
        expect(spec.items.filter((i) => i.sprite === t.sprite)).toHaveLength(1);
        expect(spec.items.find((i) => i.id === t.id)?.sprite).toBe(t.sprite);
        expect(spec.prompt).toContain(t.name);
      }
      for (const i of spec.items) {
        expect(i.x - i.size / 2).toBeGreaterThanOrEqual(0);
        expect(i.x + i.size / 2).toBeLessThanOrEqual(1000);
        expect(i.y).toBeLessThanOrEqual(600);
      }
      // back to front
      expect(spec.items.map((i) => i.y)).toEqual([...spec.items.map((i) => i.y)].sort((a, b) => a - b));
      const hedgehogs = spec.items.filter((i) => seekNames[i.sprite] === 'le hérisson').length;
      expect(hedgehogs).toBe([0, 0, 0, 0, 0, 2, 3, 4, 5, 6][level - 1]);
    }
  });

  it('the ones to find stay at least two-thirds visible (nobody in front covers more than a third)', () => {
    for (const level of levels) for (const seed of seeds) {
      const spec = generateGameRound('game.logic-seek', 'logic.seek', level, seed).game as SeekSpec;
      for (const t of spec.targets) {
        const me = spec.items.find((i) => i.id === t.id)!;
        const covered = spec.items.filter((i) => i.y > me.y).reduce((sum, i) => {
          const w = Math.min(me.x + me.size / 2, i.x + i.size / 2) - Math.max(me.x - me.size / 2, i.x - i.size / 2);
          const h = Math.min(me.y, i.y) - Math.max(me.y - me.size, i.y - i.size);
          return sum + (w > 0 && h > 0 ? w * h : 0);
        }, 0);
        expect(covered).toBeLessThanOrEqual(me.size * me.size / 3 + 1);
      }
    }
  });

  it('grades on the server: all found is right, a couple of wrong taps still pass, tapping everyone does not', () => {
    const ex = generateGameRound('game.logic-seek', 'logic.seek', 5, 31);
    const spec = ex.game as SeekSpec;
    const others = spec.items.filter((i) => !spec.targets.some((t) => t.id === i.id)).map((i) => i.id);
    expect(evaluate(ex, solvePlay(spec)).result).toBe('correct');
    expect(evaluate(ex, [others[0], ...spec.targets.map((t) => t.id), others[1]].join(',')).result).toBe('correct');
    expect(evaluate(ex, spec.items.map((i) => i.id).join(',')).result).toBe('incorrect');
    expect(evaluate(ex, spec.targets[0]!.id).result).toBe('incorrect');
    expect(gradePlay(spec, 'a999')).toBeNull();
    expect(gradePlay(spec, '')).toBeNull();
  });
});
