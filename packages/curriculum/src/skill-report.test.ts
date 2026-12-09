import { describe, expect, it } from 'vitest';
import { skills } from './catalog';
import { ageInMonths, buildSkillLines, choicesAt, type ReportAttempt } from './skill-report';

const all = skills;
const max = (id: string) => Object.keys(all.find((s) => s.id === id)?.levels ?? {}).length || 3;

/** n answers at a level, `ok` of them independent, spread over the given days */
function answers(skillId: string, level: number, n: number, ok: number, days: string[]): ReportAttempt[] {
  return Array.from({ length: n }, (_, i) => ({
    skillId, level, independent: i < ok, helped: i >= ok, day: days[i % days.length]!, at: `${days[i % days.length]}T10:0${i}:00Z`,
  }));
}

describe('per-skill report', () => {
  it('masters a level only with enough independent answers on at least two days', () => {
    const id = 'cognitive.preschool-shapes';
    const sameDay = buildSkillLines(all, answers(id, 2, 6, 6, ['2026-12-01']), 40, 0, max)[0]!;
    expect(sameDay.highestMastered).toBe(0);
    expect(sameDay.status).toBe('progressing');
    const twoDays = buildSkillLines(all, answers(id, 2, 6, 5, ['2026-12-01', '2026-12-02']), 40, 0, max)[0]!;
    expect(twoDays.highestMastered).toBe(2);
    expect(twoDays.status).toBe('mastered');
    expect(twoDays.levels[0]).toMatchObject({ level: 2, recentIndependent: 5, recentOf: 6, helped: 1, days: 2, masteredOn: expect.any(String) });
  });

  it('credits the easier levels a child went through quickly once a higher level is mastered', () => {
    const id = 'cognitive.preschool-shapes';
    const days = ['2026-12-01', '2026-12-02'];
    const quick = [...answers(id, 1, 3, 3, ['2026-11-30']), ...answers(id, 2, 3, 3, ['2026-11-30'])];
    expect(buildSkillLines(all, quick, 40, 0, max)[0]!.highestMastered).toBe(0);
    const line = buildSkillLines(all, [...quick, ...answers(id, 3, 6, 6, days)], 40, 0, max)[0]!;
    expect(line.highestMastered).toBe(3);
    expect(line.levels.map((l) => l.masteredOn)).toEqual(['2026-12-01', '2026-12-01', '2026-12-01']);
  });

  it('asks for 8 of 10 when a level has only two pictures (a guess is right half the time)', () => {
    const id = 'cognitive.preschool-baskets';
    expect(choicesAt(id, 1)).toBe(2);
    expect(buildSkillLines(all, answers(id, 1, 6, 6, ['2026-12-01', '2026-12-02']), 40, 0, max)[0]!.highestMastered).toBe(0);
    expect(buildSkillLines(all, answers(id, 1, 10, 8, ['2026-12-01', '2026-12-02']), 40, 0, max)[0]!.highestMastered).toBe(1);
  });

  it('compares a first game with the age when its levels are usually reached, never as a score', () => {
    const days = ['2026-12-01', '2026-12-02'];
    const shapes = (level: number, age: number) => buildSkillLines(all, [
      ...answers('cognitive.preschool-shapes', 1, 10, 10, days), ...(level >= 2 ? answers('cognitive.preschool-shapes', 2, 6, 6, days) : []),
      ...(level >= 3 ? answers('cognitive.preschool-shapes', 3, 6, 6, days) : []),
    ], age, 0, max)[0]!;
    expect(shapes(1, 40)).toMatchObject({ comparison: 'not-yet', highestMastered: 1 });
    expect(shapes(2, 40)).toMatchObject({ comparison: 'usual' });
    expect(shapes(3, 40).comparison).toBe('usual'); // level 3 starts at 42 months: not a year ahead
    const market = buildSkillLines(all, [1, 2, 3].flatMap((l) => answers('cognitive.preschool-market', l, l === 1 ? 10 : 6, l === 1 ? 10 : 6, days)), 36, 0, max)[0]!;
    expect(market).toMatchObject({ comparison: 'beyond', highestMastered: 3 });
    expect(market.reference).toBe('Niveau 3 habituellement réussi entre 4 ans et 4 ans et demi.');
    expect(market.label).toBe('Au-delà de ce qui est habituel pour son âge dans ce jeu');
    expect(market.levels[2]!.ageText).toBe('Habituellement réussi entre 4 ans et 4 ans et demi');
    expect(buildSkillLines(all, answers('cognitive.preschool-market', 1, 2, 2, days), null, 0, max)[0]!.comparison).toBe('none');
  });

  it('compares a school game with the levels worked in the school year', () => {
    const days = ['2026-12-01', '2026-12-02'];
    const placeValue = (top: number) => buildSkillLines(all, Array.from({ length: top }, (_, i) => answers('math.place-value', i + 1, 6, 6, days)).flat(), 90, 2, max)[0]!;
    expect(placeValue(2)).toMatchObject({ comparison: 'not-yet', reference: 'Les niveaux travaillés en 2e année vont de 3 à 5.' });
    expect(placeValue(3).comparison).toBe('usual');
    expect(placeValue(6)).toMatchObject({ comparison: 'beyond', highestMastered: 6, label: 'Au-delà de ce qui est travaillé en 2e année dans ce jeu' });
    // a practised habit (memory pairs) has no school anchor
    expect(buildSkillLines(all, answers('cognitive.visual-memory', 1, 6, 6, days), 90, 2, max)[0]!.comparison).toBe('none');
  });

  it('knows the age from the birth month, or from the age confirmed when the profile was made', () => {
    const today = new Date('2026-12-20T12:00:00');
    expect(ageInMonths(today, '2023-06', 3, null)).toBe(42);
    expect(ageInMonths(today, null, 3, '2026-11-20T12:00:00Z')).toBe(43); // 3 years = 36–47 months: 42, plus one month
    expect(ageInMonths(today, null, null, null)).toBeNull();
  });

  it('places 2e cycle workshops by the school year of each level, open from 2e année', () => {
    const id = 'math.workshop-multiply';
    const days = ['2026-12-01', '2026-12-02'];
    const twoLevels = [...answers(id, 1, 6, 6, days), ...answers(id, 2, 6, 6, days)];
    // a 2e année child who masters the 3e année tables is «au-delà», with the year named
    const ahead = buildSkillLines(all, twoLevels, 92, 2, max)[0]!;
    expect(ahead).toMatchObject({ highestMastered: 2, comparison: 'beyond', label: 'Au-delà de ce qui est travaillé en 2e année dans ce jeu' });
    expect(ahead.reference).toContain('3e année');
    // in 3e année the same levels are what is expected; in 4e année levels 4 and 5 are the year's own
    expect(buildSkillLines(all, twoLevels, 104, 3, max)[0]).toMatchObject({ comparison: 'usual', label: 'Au niveau attendu en 3e année' });
    const fourth = buildSkillLines(all, twoLevels, 116, 4, max)[0]!;
    expect(fourth).toMatchObject({ comparison: 'not-yet', label: 'À consolider en 4e année' });
    expect(fourth.reference).toBe('En 4e année, on travaille les niveaux 4 à 5 de ce jeu.');
    // played in 2e année without a level mastered yet: no expectation for that year
    expect(buildSkillLines(all, answers(id, 1, 2, 1, days), 92, 2, max)[0]!.comparison).toBe('none');
    expect(buildSkillLines(all, answers('math.workshop-decimals', 1, 2, 1, days), 104, 3, max)[0]!.reference).toContain('4e année');
  });

  it('compares the reasoning games with approximate age bands, never with a school year', () => {
    const id = 'logic.patterns';
    const days = ['2026-12-01', '2026-12-02'];
    const line = buildSkillLines(all, [...answers(id, 1, 6, 6, days), ...answers(id, 2, 6, 6, days)], 40, 0, max)[0]!;
    expect(line.highestMastered).toBe(2);
    expect(['usual', 'beyond']).toContain(line.comparison);
    expect(line.reference).toMatch(/Repère approximatif\.$/);
    expect(line.levels[0]!.ageText).toMatch(/^Habituellement réussi /);
    expect(buildSkillLines(all, answers(id, 1, 6, 6, days), null, 2, max)[0]!.comparison).toBe('none');
  });
});
