/**
 * Every game card shows the same number of marks (stars for the little ones, segments for the older players), whatever
 * the game's number of levels: games have from 3 to 8 levels, and a row of 8 stars next to a row of 3 looked unfinished.
 * Level 1 is always 1 mark and the game's top level always all of them; the levels between share the rest (a game with
 * 5 levels shows exactly its level).
 * The exact level stays written on the card («Niveau N»).
 */
export const LEVEL_MARKS = 5;

export function marksOn(level: number, max: number): number {
  if (level <= 0) return 0;
  if (level >= max) return LEVEL_MARKS;
  // level 1 is always 1 mark (the same «Niveau 1» looks the same on every card); the levels between share the rest
  return Math.min(LEVEL_MARKS - 1, 1 + Math.round((level - 1) * (LEVEL_MARKS - 1) / (max - 1)));
}
