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

/** Whether a skill has a per-year row (the others have no school-year anchor: practised habits, workshops). */
export const hasSchoolScope = (skillId: string) => Object.hasOwn(scope, skillId);

export function schoolSkillLimit(grade: number | null, skillId: string, maximum: Difficulty): Difficulty | null {
  if (skillId.startsWith('cognitive.preschool-')) return grade === 0 ? maximum : null;
  if (skillId.startsWith('social.grade-')) return skillId === `social.grade-${grade}` ? maximum : null;
  if (/^(fr|en)\.workshop-/.test(skillId) && grade !== 2) return null;
  if (grade !== null && grade < 2 && skillId.startsWith('math.workshop-')) return null;
  const row = scope[skillId];
  if (grade === null || !row) return maximum;
  const limit = row[Math.min(grade, 3)];
  return limit === null ? null : Math.min(limit!, maximum) as Difficulty;
}
