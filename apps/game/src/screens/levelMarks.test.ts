import { describe, expect, it } from 'vitest';
import { LEVEL_MARKS, marksOn } from './levelMarks';

describe('level marks on the game cards', () => {
  it('every game shows the same number of marks: 1 at level 1, all only at its top level', () => {
    for (const max of [1, 2, 3, 4, 5, 6, 7, 8, 10]) {
      expect(marksOn(max, max)).toBe(LEVEL_MARKS);
      for (let level = 1; level < max; level++) {
        const on = marksOn(level, max);
        expect(on).toBeGreaterThanOrEqual(1);
        if (level === 1) expect(on).toBe(1);
        expect(on).toBeLessThan(LEVEL_MARKS);
        // never fewer marks for a higher level
        if (level > 1) expect(on).toBeGreaterThanOrEqual(marksOn(level - 1, max));
      }
    }
  });

  it('follows the share of the way to the top', () => {
    expect([1, 2, 3].map(level => marksOn(level, 3))).toEqual([1, 3, 5]);
    expect([1, 2, 3, 4, 5].map(level => marksOn(level, 5))).toEqual([1, 2, 3, 4, 5]);
    expect([1, 2, 3, 4, 5, 6, 7, 8].map(level => marksOn(level, 8))).toEqual([1, 2, 2, 3, 3, 4, 4, 5]);
    expect(marksOn(9, 10)).toBe(4);
    expect(marksOn(0, 5)).toBe(0);
  });
});
