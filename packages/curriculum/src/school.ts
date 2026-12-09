import type { Difficulty } from '@melina/shared';

/** Limits of the existing exercise bank, by school year. These are not grade-equivalence scores. */
const scope: Record<string, readonly [Difficulty | null, Difficulty, Difficulty, Difficulty]> = {
  'math.place-value': [null, 2, 5, 6],
  'math.grouping-tens': [null, 1, 5, 6],
  'math.add-sub': [null, 1, 5, 6],
  'math.sequences': [null, 2, 5, 6],
  'math.counting': [1, 1, 5, 6],
  'math.representations': [1, 2, 5, 6],
  'fr.comprehension': [null, 2, 5, 6],
  'fr.plural': [null, 1, 5, 5],
  'fr.spelling': [null, 1, 6, 6],
  'fr.alphabet-order': [1, 6, 6, 6],
  'en.listen-words': [null, 6, 6, 6],
  'en.commands': [null, 6, 6, 6],
};

/**
 * 2e cycle workshops (3e and 4e année, Progression des apprentissages): the school year of each level. They are open
 * from 2e année, so a child who is ready can go on; the report then says «au-delà» instead of capping the game.
 */
export const cycleTwoLevels: Record<string, readonly number[]> = {
  'math.workshop-multiply': [3, 3, 3, 4, 4],
  'math.workshop-divide': [3, 3, 3, 4, 4],
  'math.workshop-big-numbers': [3, 3, 4, 4, 4],
  'math.workshop-decimals': [4, 4, 4, 4, 4],
  'math.workshop-equivalent-fractions': [3, 3, 3, 4, 4],
  'fr.workshop-tenses': [3, 3, 3, 4, 4],
};

/** Whether a skill has a per-year row (the others have no school-year anchor: practised habits, workshops). */
export const hasSchoolScope = (skillId: string) => Object.hasOwn(scope, skillId);

export function schoolSkillLimit(grade: number | null, skillId: string, maximum: Difficulty): Difficulty | null {
  if (skillId.startsWith('cognitive.preschool-')) return grade === 0 ? maximum : null;
  if (skillId.startsWith('social.grade-')) return skillId === `social.grade-${grade}` ? maximum : null;
  // language workshops: 2e to 4e année (the 2e année ones as review in 2e cycle; the 2e cycle ones as a challenge in 2e)
  if (/^(fr|en)\.workshop-/.test(skillId) && (grade === null || grade < 2 || grade > 4)) return null;
  if (grade !== null && grade < 2 && skillId.startsWith('math.workshop-')) return null;
  const row = scope[skillId];
  if (grade === null || !row) return maximum;
  const limit = row[Math.min(grade, 3)];
  return limit === null ? null : Math.min(limit!, maximum) as Difficulty;
}
