import type { SkillDefinition } from '@melina/shared';
import { cycleTwoLevels, hasSchoolScope, schoolSkillLimit } from './school';
import { logicAgeBands } from './reasoning-games';
import { choicesFor, gameForSkill } from './games';

/**
 * Per-skill report for parents: what the child masters in each game, the evidence behind it, and how that compares
 * with what is usual for the child's age (first games) or school year (school games).
 *
 * This is not an IQ estimate and the wording never says so: an app cannot measure intelligence, and before about
 * 6–7 years even standardized tests are unstable (see research_notes/Preschool progression and age norms §4).
 * Rules and age anchors follow the same notes (§1 ladders, §2.3 mastery rule, §3.2 scoring); they are approximate.
 */

/** One answered round, oldest first. */
export interface ReportAttempt {
  skillId: string;
  level: number;
  /** right on the first try, without a hint or a model */
  independent: boolean;
  /** with a hint, a second try or a model */
  helped: boolean;
  /** local calendar day, YYYY-MM-DD */
  day: string;
  at: string;
}

/** Typical age, in months, at which a level of a first game is usually reached ([from, to]). */
const firstGameAges: Record<string, Record<number, readonly [number, number]>> = {
  shapes: { 1: [30, 36], 2: [36, 42], 3: [42, 54] },
  baskets: { 1: [30, 36], 2: [36, 42], 3: [36, 42] },
  'count-flowers': { 1: [30, 36], 2: [36, 42], 3: [42, 48] },
  'match-butterflies': { 1: [30, 36], 2: [36, 42], 3: [42, 48] },
  animals: { 1: [24, 36], 2: [30, 42], 3: [36, 48] },
  colors: { 1: [30, 36], 2: [36, 42], 3: [36, 48] },
  hide: { 1: [30, 36], 2: [36, 42], 3: [42, 48] },
  stories: { 1: [36, 42], 2: [42, 48], 3: [42, 54] },
  feelings: { 1: [30, 36], 2: [42, 54], 3: [48, 60] },
  sounds: { 1: [24, 36], 2: [30, 42], 3: [36, 48] },
  dance: { 1: [30, 36], 2: [36, 42], 3: [42, 54] },
  teamwork: { 1: [30, 36], 2: [36, 42], 3: [48, 54] },
  market: { 1: [30, 36], 2: [42, 48], 3: [48, 54] },
  sizes: { 1: [30, 36], 2: [36, 42], 3: [36, 48] },
};

const FIRST = 'cognitive.preschool-';

/** Reasoning, coding and motor skills: their ladders carry research age bands (approximate, to be confirmed). */
const playSkill = (skillId: string) => /^(logic|motor)\./.test(skillId);

export function levelAgeBand(skillId: string, level: number): readonly [number, number] | null {
  if (playSkill(skillId)) return logicAgeBands[skillId]?.[level] ?? null;
  if (!skillId.startsWith(FIRST)) return null;
  return firstGameAges[skillId.slice(FIRST.length)]?.[level] ?? null;
}

/** How many pictures a level offers: with 2, a guess is right half the time, so mastery asks for more answers. */
export function choicesAt(skillId: string, level: number): number {
  // the pictures or answers the game really shows at that level (typed, traced or played answers: 99)
  const game = gameForSkill(skillId);
  return game ? choicesFor(game, skillId, level) : 99;
}

/** Mastery rule (§2.3): ≥ 5 of the last 6 independent answers (≥ 8 of 10 with 2 choices), on at least 2 days. */
export function masteryWindow(skillId: string, level: number) {
  return choicesAt(skillId, level) <= 2 ? { size: 10, need: 8 } : { size: 6, need: 5 };
}

export interface LevelLine {
  level: number;
  description: string;
  rounds: number;
  /** independent answers among the last `of` rounds at this level */
  recentIndependent: number;
  recentOf: number;
  helped: number;
  masteredOn: string | null;
  days: number;
  /** typical age band (first games) in months, or null */
  ageBand: readonly [number, number] | null;
  /** «Habituellement réussi vers 3 ans», or null */
  ageText: string | null;
}

export type Comparison = 'not-yet' | 'usual' | 'beyond' | 'none';

export interface SkillLine {
  skillId: string;
  title: string;
  subject: string;
  /** the level played now (the highest one with answers) */
  current: number;
  highestMastered: number;
  status: 'discovering' | 'progressing' | 'mastered';
  comparison: Comparison;
  /** the comparison in words: «Dans ce qui est habituel pour son âge», «Au niveau attendu en 2e année»… */
  label: string;
  /** what the comparison is made against, in plain French */
  reference: string;
  levels: LevelLine[];
}

const monthsText = (m: number) => {
  const years = Math.floor(m / 12);
  const rest = m - years * 12;
  return rest >= 6 ? `${years} ans et demi` : `${years} ans`;
};

/** «vers 3 ans», «entre 3 ans et demi et 4 ans» */
export function ageBandText([from, to]: readonly [number, number]) {
  const a = monthsText(from);
  const b = monthsText(to);
  return a === b ? `vers ${a}` : `entre ${a} et ${b}`;
}

export const gradeName = (grade: number) => grade === 0 ? 'au préscolaire' : grade === 1 ? 'en 1re année' : `en ${grade}e année`;

/** Mastered levels of one skill, with the day the rule was first met. */
function masteredLevels(skillId: string, attempts: ReportAttempt[]) {
  const done = new Map<number, string>();
  const byLevel = new Map<number, ReportAttempt[]>();
  for (const a of attempts) {
    const list = byLevel.get(a.level) ?? [];
    list.push(a);
    byLevel.set(a.level, list);
    if (done.has(a.level)) continue;
    const { size, need } = masteryWindow(skillId, a.level);
    const recent = list.slice(-size);
    const independent = recent.filter((x) => x.independent);
    if (independent.length >= need && new Set(independent.map((x) => x.day)).size >= 2) done.set(a.level, a.day);
  }
  // fast track (§2.3): the game moves a child up after a few right answers, so a level mastered above
  // also credits the easier levels played on the way, from the day the higher one was mastered
  for (const [level, day] of [...done.entries()].sort(([a], [b]) => b - a)) {
    for (const lower of byLevel.keys()) if (lower < level && !done.has(lower)) done.set(lower, day);
  }
  return { done, byLevel };
}

/**
 * Builds the report lines. `ageMonths` is the child's age today (null when unknown); `grade` the school year
 * (0 = préscolaire, null = unknown).
 */
export function buildSkillLines(skills: SkillDefinition[], attempts: ReportAttempt[], ageMonths: number | null, grade: number | null, maxLevel: (skillId: string) => number): SkillLine[] {
  const lines: SkillLine[] = [];
  for (const skill of skills) {
    const own = attempts.filter((a) => a.skillId === skill.id);
    if (!own.length) continue;
    const { done, byLevel } = masteredLevels(skill.id, own);
    const current = own[own.length - 1]!.level;
    const highestMastered = Math.max(0, ...done.keys());
    const levels: LevelLine[] = [...byLevel.entries()].sort(([a], [b]) => a - b).map(([level, list]) => {
      const { size } = masteryWindow(skill.id, level);
      const recent = list.slice(-size);
      return {
        level, description: (skill.levels as Record<string, string>)[String(level)] ?? '',
        rounds: list.length, recentIndependent: recent.filter((x) => x.independent).length, recentOf: recent.length,
        helped: list.filter((x) => x.helped).length, masteredOn: done.get(level) ?? null,
        days: new Set(list.map((x) => x.day)).size, ageBand: levelAgeBand(skill.id, level),
        ageText: levelAgeBand(skill.id, level) ? `Habituellement réussi ${ageBandText(levelAgeBand(skill.id, level)!)}` : null,
      };
    });
    const now = levels.find((l) => l.level === current)!;
    const status: SkillLine['status'] = now.masteredOn ? 'mastered' : now.recentOf && now.recentIndependent / now.recentOf >= 0.5 ? 'progressing' : 'discovering';
    const { comparison, reference } = compare(skill, highestMastered, ageMonths, grade, maxLevel(skill.id));
    lines.push({ skillId: skill.id, title: skill.titleFr || skill.title, subject: skill.subject, current, highestMastered, status, comparison, label: comparisonLabel(skill.id, comparison, grade), reference, levels });
  }
  return lines;
}

/** The three labels of the research notes (§4.2), never a score or a total. */
export function comparisonLabel(skillId: string, comparison: Comparison, grade: number | null) {
  if (comparison === 'none') return 'Sans comparaison';
  if (skillId.startsWith(FIRST)) {
    return comparison === 'beyond' ? 'Au-delà de ce qui est habituel pour son âge dans ce jeu'
      : comparison === 'usual' ? 'Dans ce qui est habituel pour son âge' : 'Pas encore observé dans le jeu';
  }
  const year = gradeName(grade ?? 0);
  return comparison === 'beyond' ? `Au-delà de ce qui est travaillé ${year} dans ce jeu`
    : comparison === 'usual' ? `Au niveau attendu ${year}` : `À consolider ${year}`;
}

function compare(skill: SkillDefinition, mastered: number, ageMonths: number | null, grade: number | null, max: number): { comparison: Comparison; reference: string } {
  if (skill.id.startsWith(FIRST) || playSkill(skill.id)) {
    const result = compareByAge(skill, mastered, ageMonths, max);
    // the reasoning and motor bands come from research summaries, not from a school programme
    return playSkill(skill.id) && result.comparison !== 'none' ? { ...result, reference: `${result.reference} Repère approximatif.` } : result;
  }
  return compareBySchool(skill, mastered, grade, max);
}

function compareByAge(skill: SkillDefinition, mastered: number, ageMonths: number | null, max: number): { comparison: Comparison; reference: string } {
  {
    if (ageMonths === null) return { comparison: 'none', reference: 'Âge inconnu : pas de comparaison.' };
    const bands = Array.from({ length: max }, (_, i) => levelAgeBand(skill.id, i + 1));
    // the level usually reached at this age: the highest one whose band has started
    const usual = bands.reduce((best, band, i) => band && band[0] <= ageMonths ? i + 1 : best, 0);
    const beyondBand = mastered ? bands[mastered - 1] : null;
    if (beyondBand && beyondBand[0] >= ageMonths + 12) {
      return { comparison: 'beyond', reference: `Niveau ${mastered} habituellement réussi ${ageBandText(beyondBand)}.` };
    }
    if (usual === 0) return { comparison: mastered ? 'beyond' : 'none', reference: 'Ce jeu commence au-delà de son âge.' };
    const usualBand = bands[usual - 1]!;
    if (mastered >= usual) return { comparison: 'usual', reference: `Niveau ${usual} habituellement réussi ${ageBandText(usualBand)}.` };
    return { comparison: 'not-yet', reference: `Niveau ${usual} habituellement réussi ${ageBandText(usualBand)}.` };
  }
}

function compareBySchool(skill: SkillDefinition, mastered: number, grade: number | null, max: number): { comparison: Comparison; reference: string } {
  if (grade === null) return { comparison: 'none', reference: 'Année scolaire inconnue : pas de comparaison.' };
  const years = cycleTwoLevels[skill.id];
  if (years) return compareCycleTwo(years, mastered, grade);
  const limit = schoolSkillLimit(grade, skill.id, max as never);
  const before = grade > 0 ? schoolSkillLimit(grade - 1, skill.id, max as never) : null;
  if (!hasSchoolScope(skill.id)) return { comparison: 'none', reference: 'Jeu sans repère scolaire (habileté pratiquée, pas une matière notée).' };
  if (limit === null) return { comparison: 'none', reference: `Ce jeu n’est pas prévu ${gradeName(grade)}.` };
  if (mastered > limit) return { comparison: 'beyond', reference: `Les niveaux ${gradeName(grade)} vont jusqu’au niveau ${limit}.` };
  const first = (before ?? 0) + 1;
  if (mastered >= Math.min(first, limit)) return { comparison: 'usual', reference: `Les niveaux travaillés ${gradeName(grade)} vont de ${Math.min(first, limit)} à ${limit}.` };
  return { comparison: 'not-yet', reference: `Les niveaux travaillés ${gradeName(grade)} vont de ${Math.min(first, limit)} à ${limit}.` };
}

/** 2e cycle workshops: each level belongs to 3e or 4e année, and they are open from 2e année (§ grade 3–4 extension). */
function compareCycleTwo(years: readonly number[], mastered: number, grade: number): { comparison: Comparison; reference: string } {
  const levelsOf = (year: number) => years.flatMap((y, i) => y === year ? [i + 1] : []);
  const span = (levels: number[]) => levels.length === 1 ? `le niveau ${levels[0]}` : `les niveaux ${levels[0]} à ${levels[levels.length - 1]}`;
  const masteredYear = mastered ? years[mastered - 1]! : 0;
  if (masteredYear > grade) {
    return { comparison: 'beyond', reference: `Le niveau ${mastered} correspond à la ${masteredYear}e année (Progression des apprentissages).` };
  }
  const own = levelsOf(grade);
  if (!own.length) {
    return grade < years[0]! ? { comparison: 'none', reference: `Contenu de ${years[0]}e année : un défi pour aller plus loin, sans attente ${gradeName(grade)}.` }
      : { comparison: 'usual', reference: `Les niveaux de ce jeu sont travaillés avant la ${grade}e année.` };
  }
  const reference = `En ${grade}e année, on travaille ${span(own)} de ce jeu.`;
  return { comparison: mastered >= own[0]! ? 'usual' : 'not-yet', reference };
}

/** Age in months today: from the birth month when known, otherwise from the age confirmed when the profile was made. */
export function ageInMonths(today: Date, birth: string | null | undefined, confirmedAge: number | null | undefined, confirmedAt: string | null | undefined): number | null {
  if (birth && /^\d{4}-\d{2}$/.test(birth)) {
    const [y, m] = birth.split('-').map(Number) as [number, number];
    return (today.getFullYear() - y) * 12 + (today.getMonth() + 1 - m) - (today.getDate() < 15 ? 1 : 0);
  }
  if (!Number.isInteger(confirmedAge)) return null;
  const at = confirmedAt ? new Date(confirmedAt) : today;
  const since = Math.max(0, (today.getFullYear() - at.getFullYear()) * 12 + today.getMonth() - at.getMonth() - (today.getDate() < at.getDate() ? 1 : 0));
  // an age in years means somewhere in that year: assume the middle of it
  return confirmedAge! * 12 + 6 + since;
}
