import { schoolLevel, type Difficulty, type Rng, type SchoolLevel } from '@melina/shared';
import { splitArticle } from './plural';
import { schoolWeeks } from './schoolwords';

// Keep an explicit noun list. The spelling list also contains verbs, adjectives and pronouns.
const masculine = [
  'café', 'côté', 'été', 'boucher', 'souper', 'frère', 'cornet', 'furet', 'plaisir', 'bout', 'biberon',
  'monstre', 'suçon', 'trombone', 'an', 'dimanche', 'fantôme', 'panda', 'moment', 'parent', 'vendredi', 'vent',
  'automne', 'sofa', 'chemin', 'lutin', 'chanteur', 'cœur', 'bruit', 'fruit', 'garçon', 'légume', 'citron',
  'coq', 'cube', 'cousin', 'trésor', 'perroquet', 'arbre', 'hiver', 'jardin', 'bourdon', 'canard', 'homme',
  'oncle', 'prince', 'porc',
];
const feminine = [
  'école', 'fée', 'idée', 'poupée', 'chèvre', 'fenêtre', 'fête', 'forêt', 'guêpe', 'prière', 'tête',
  'paire', 'peine', 'reine', 'semaine', 'leçon', 'bombe', 'chanson', 'montagne', 'potion', 'campagne',
  'chambre', 'jument', 'banane', 'cerise', 'lecture', 'nature', 'patate', 'salade', 'tomate', 'auto',
  'moto', 'main', 'peur', 'sœur', 'figure', 'girafe', 'guitare', 'image', 'orange', 'poire', 'carotte',
  'cousine', 'rose', 'tasse', 'musique', 'patte', 'cour', 'journée', 'cane', 'femme', 'princesse', 'tante', 'truie',
];

interface SchoolPlural {
  singular: string;
  plural: string;
  rule: string;
  sourceWords: string[];
}

function noun(article: 'un' | 'une', singular: string, rule = 's', plural = `${singular}s`): SchoolPlural {
  return { singular: `${article} ${singular}`, plural: `des ${plural}`, rule, sourceWords: [singular] };
}

function group(singular: string, plural: string, sourceWords: string[]): SchoolPlural {
  return { singular, plural: `des ${plural}`, rule: 'gn', sourceWords };
}

const schoolPlurals = [
  ...masculine.map(word => noun('un', word)),
  ...feminine.map(word => noun('une', word)),
  ...['nez', 'temps', 'bois', 'cactus', 'fils', 'virus', 'printemps'].map(word => noun('un', word, 'same', word)),
  ...['voix', 'brebis', 'souris'].map(word => noun('une', word, 'same', word)),
  ...['chameau', 'tableau', 'traîneau', 'cheveu', 'vœu', 'oiseau'].map(word => noun('un', word, 'x', `${word}x`)),
  noun('une', 'peau', 'x', 'peaux'),
  noun('un', 'loup', 's'),
  noun('un', 'bisou', 'sou'),
  noun('un', 'mal', 'aux', 'maux'),
  group('une chambre blanche', 'chambres blanches', ['chambre', 'blanche']),
  group('un panda blanc', 'pandas blancs', ['panda', 'blanc']),
  group('un parent embêté', 'parents embêtés', ['parent', 'embêté']),
  group('un lutin vilain', 'lutins vilains', ['lutin', 'vilain']),
  group('un long chemin', 'longs chemins', ['long', 'chemin']),
  group('une longue semaine', 'longues semaines', ['longue', 'semaine']),
  group('un grand chameau', 'grands chameaux', ['grand', 'chameau']),
  group('une voix forte', 'voix fortes', ['voix', 'forte']),
  group('un vent froid', 'vents froids', ['vent', 'froid']),
  group('un jardin propre', 'jardins propres', ['jardin', 'propre']),
];

const rulesByLevel: Record<SchoolLevel, readonly string[]> = {
  1: ['s'], 2: ['s', 'x'], 3: ['same', 'x'], 4: ['eus', 'sou', 'xou'], 5: ['gn'], 6: ['als', 'aux'],
};

const sourceWeek = new Map<string, number>();
schoolWeeks.forEach((week, index) => {
  for (const { text, forms } of week.words) {
    for (const word of [...forms, ...text.replace(/\([^)]*\)/g, '').split('/').map(form => form.trim())]) {
      if (!sourceWeek.has(word)) sourceWeek.set(word, index);
    }
  }
});

const entries = schoolPlurals.map(plural => ({
  plural, week: Math.max(...plural.sourceWords.map(word => sourceWeek.get(word) ?? Infinity)),
}));

export const schoolPluralRule = new Map(schoolPlurals.map(entry => [splitArticle(entry.singular)[1], entry.rule]));

/** How many school words fit this level and week (a single one: the general list fills in; level 4 had only «un bisou»). */
export function schoolPluralPoolSize(level: Difficulty, weekKey: string | null | undefined): number {
  const selectedWeek = schoolWeeks.findIndex(week => week.key === weekKey);
  const eligible = entries.filter(entry => entry.week <= (selectedWeek < 0 ? schoolWeeks.length - 1 : selectedWeek));
  const compatible = eligible.filter(entry => rulesByLevel[schoolLevel(level)].includes(entry.plural.rule)).length;
  // level 3 also reviews the week's regular nouns (see schoolPluralFor)
  const review = level === 3 ? eligible.filter(entry => entry.week === selectedWeek && entry.plural.rule === 's').length : 0;
  return compatible + review;
}

export function schoolPluralFor(rng: Rng, level: Difficulty, weekKey: string | null | undefined, recentKeys: readonly string[]) {
  const selectedWeek = schoolWeeks.findIndex(week => week.key === weekKey);
  const eligible = entries.filter(entry => entry.week <= (selectedWeek < 0 ? schoolWeeks.length - 1 : selectedWeek));
  const compatible = eligible.filter(entry => rulesByLevel[schoolLevel(level)].includes(entry.plural.rule));
  const focus = compatible.filter(entry => entry.week === selectedWeek);
  // At level 3, alternate new regular nouns with the less familiar endings already studied.
  const review = level === 3 && !focus.length && rng.int(0, 2) !== 0
    ? eligible.filter(entry => entry.week === selectedWeek && entry.plural.rule === 's')
    : [];
  for (const pool of [focus, review, compatible]) {
    if (!pool.length) continue;
    const fresh = pool.filter(({ plural }) => !recentKeys.includes(`wf-${splitArticle(plural.singular)[1].replace(/ /g, '_')}`));
    if (fresh.length) return rng.pick(fresh).plural;
  }
  return (focus[0] ?? review[0] ?? compatible[0])?.plural;
}
