import { describe, expect, it } from 'vitest';
import { createRng } from '@melina/shared';
import { buildMemoryRound, evaluate, gradeMemoryTrace, generateGameRound, memoryPairCount, tagsOf, toPublic } from './index';

const levels = [
  [1, 2],
  [2, 3],
  [3, 4],
  [4, 5],
  [5, 6],
  [6, 8],
] as const;

describe('Les paires du jardin', () => {
  it.each(levels)('builds a complete level %i board with %i pairs', (difficulty, pairCount) => {
    const ex = generateGameRound('game.garden-pairs', 'cognitive.visual-memory', difficulty, 108 + difficulty);
    const spec = ex.game;
    expect(spec?.game).toBe('memory');
    if (spec?.game !== 'memory' || ex.expected.type !== 'memory') throw new Error('Memory round missing its contract.');
    expect(spec.pairCount).toBe(pairCount);
    expect(spec.cards).toHaveLength(pairCount * 2);
    expect(new Set(spec.cards.map((card) => card.id)).size).toBe(pairCount * 2);
    expect(ex.expected.pairs).toHaveLength(pairCount);
    for (const [a, b] of ex.expected.pairs) {
      expect(a).not.toBe(b);
      const first = spec.cards.find((card) => card.id === a);
      const second = spec.cards.find((card) => card.id === b);
      expect(first && second && { face: first.face, label: first.label }).toEqual(second && { face: second.face, label: second.label });
    }
    expect(tagsOf(ex)).toEqual([`memory-pairs-${pairCount}`]);
    const correctTrace = ex.expected.pairs.flat().join(',');
    expect(evaluate(ex, correctTrace).result).toBe('correct');
  });

  it('sets a gentle error budget and does not use a timer in the skill progression', () => {
    for (const [difficulty, pairs] of levels) {
      const round = buildMemoryRound(difficulty, createRng(500 + difficulty));
      expect(round.expected.maxMistakes).toBe(Math.max(1, pairs - 1)); // a good memory always fits, random flips rarely
      expect(JSON.stringify(round.spec)).not.toMatch(/time|timer|seconds/i);
    }
  });

  it('grades the replayed moves, not a client-provided result flag', () => {
    const ex = generateGameRound('game.garden-pairs', 'cognitive.visual-memory', 1, 12);
    const spec = ex.game;
    const expected = ex.expected;
    if (spec?.game !== 'memory' || expected.type !== 'memory') throw new Error('Memory round missing its contract.');
    const [[a, b], [c, d]] = expected.pairs as [[string, string], [string, string]];
    const oneMiss = `${a},${c},${a},${b},${c},${d}`;
    const tooManyMisses = `${a},${c},${a},${c},${a},${b},${c},${d}`;
    expect(gradeMemoryTrace(spec, expected, oneMiss)).toEqual({ mistakes: 1, withinMistakeBudget: true });
    expect(gradeMemoryTrace(spec, expected, tooManyMisses)).toEqual({ mistakes: 2, withinMistakeBudget: false });
    expect(evaluate(ex, tooManyMisses).result).toBe('correct');
    expect(gradeMemoryTrace(spec, expected, `${a},${b}`)).toBeNull();
    expect(gradeMemoryTrace(spec, expected, `${a},${b},${a},${c}`)).toBeNull();
  });

  it('keeps the private scoring map out of the public exercise', () => {
    const ex = generateGameRound('game.garden-pairs', 'cognitive.visual-memory', 2, 77);
    const publicRound = toPublic(ex);
    expect(JSON.stringify(publicRound)).not.toContain('expected');
    expect(publicRound.game).not.toHaveProperty('maxMistakes');
    expect(publicRound.game).not.toHaveProperty('pairs');
    expect(memoryPairCount(6)).toBe(8);
  });
});
