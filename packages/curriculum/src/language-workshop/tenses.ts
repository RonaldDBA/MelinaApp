import type { LanguageGenerator } from './french';

/**
 * Verb tenses of cycle 2 (3e and 4e année): présent, futur proche, passé composé with «avoir», imparfait and futur
 * simple, on regular -er verbs only, so every form follows the rule the child is learning. Original sentences.
 */

const verbs = [
  ['jouer', 'au ballon'], ['aimer', 'les fraises'], ['chanter', 'une chanson'], ['regarder', 'les étoiles'],
  ['danser', 'dans le salon'], ['parler', 'à la voisine'], ['dessiner', 'un chat'], ['écouter', 'de la musique'],
] as const;

type Tense = 'present' | 'near-future' | 'past' | 'imperfect' | 'future';
const persons = ['je', 'tu', 'il', 'elle', 'nous', 'vous', 'ils', 'elles'] as const;
type Person = (typeof persons)[number];
const index = (p: Person) => ({ je: 0, tu: 1, il: 2, elle: 2, nous: 3, vous: 4, ils: 5, elles: 5 })[p];

const endings: Record<Exclude<Tense, 'near-future' | 'past'>, readonly string[]> = {
  present: ['e', 'es', 'e', 'ons', 'ez', 'ent'],
  imperfect: ['ais', 'ais', 'ait', 'ions', 'iez', 'aient'],
  future: ['erai', 'eras', 'era', 'erons', 'erez', 'eront'],
};
const aller = ['vais', 'vas', 'va', 'allons', 'allez', 'vont'];
const avoir = ['ai', 'as', 'a', 'avons', 'avez', 'ont'];

/** The verb form without the pronoun: «jouais», «vais jouer», «as joué». */
export function conjugate(verb: string, person: Person, tense: Tense): string {
  const stem = verb.slice(0, -2);
  const i = index(person);
  if (tense === 'near-future') return `${aller[i]} ${verb}`;
  if (tense === 'past') return `${avoir[i]} ${stem}é`;
  return stem + endings[tense][i];
}

/** «j’aime», «je joue»: «je» becomes «j’» before a vowel. */
export const withPronoun = (person: Person, form: string) => person === 'je' && /^[aeéiouh]/i.test(form) ? `j’${form}` : `${person} ${form}`;

const cues: Record<Tense, readonly string[]> = {
  present: ['Maintenant,', 'En ce moment,', 'Aujourd’hui,'],
  'near-future': ['Dans une minute,', 'Ce soir,', 'Bientôt,'],
  past: ['Hier,', 'Ce matin,', 'La semaine dernière,'],
  imperfect: ['Autrefois,', 'L’été dernier, chaque jour,', 'Avant, tous les samedis,'],
  future: ['L’an prochain,', 'Plus tard,', 'Dans dix ans,'],
};
const tenseNames: Record<Tense, string> = {
  present: 'le présent', 'near-future': 'le futur proche', past: 'le passé composé', imperfect: 'l’imparfait', future: 'le futur simple',
};
const tenseIn: Record<Tense, string> = {
  present: 'au présent', 'near-future': 'au futur proche', past: 'au passé composé', imperfect: 'à l’imparfait', future: 'au futur simple',
};
const hints: Record<Tense, string> = {
  present: '« Maintenant » : l’action se passe en ce moment. Écoute la terminaison qui va avec le pronom.',
  'near-future': 'L’action va arriver bientôt : on emploie « aller » + le verbe à l’infinitif.',
  past: 'L’action est finie : on emploie « avoir » + le participe passé en « é ».',
  imperfect: 'Une habitude dans le passé : les terminaisons de l’imparfait sont -ais, -ais, -ait, -ions, -iez, -aient.',
  future: 'Plus tard : l’infinitif + -ai, -as, -a, -ons, -ez, -ont.',
};

export const tenses: LanguageGenerator = (rng, level) => {
  const tense: Tense = level === 1 ? rng.pick(['present', 'near-future'] as const)
    : level === 2 ? 'past' : level === 3 ? 'imperfect' : level === 4 ? 'future'
      : rng.pick(['present', 'near-future', 'past', 'imperfect', 'future'] as const);
  const [verb, rest] = rng.pick(verbs);
  // no «je»: its elision («j’___») would give away whether the answer starts with a vowel
  const person = rng.pick(persons.filter(p => p !== 'je'));
  const answer = conjugate(verb, person, tense);
  // wrong: the same person in other tenses, and (from level 2) the right tense with another person's ending
  const otherTenses = (['present', 'near-future', 'past', 'imperfect', 'future'] as const).filter(t => t !== tense)
    .filter(t => level >= 3 || t !== 'imperfect').map(t => conjugate(verb, person, t));
  const neighbour = persons[(persons.indexOf(person) + (index(person) === 3 ? 4 : 3)) % persons.length]!;
  const otherPerson = conjugate(verb, neighbour, tense);
  const wrong = [...rng.shuffle(otherTenses).slice(0, level === 1 ? 3 : 2), ...(level >= 2 && otherPerson !== answer ? [otherPerson] : [])];
  const cue = rng.pick(cues[tense]);
  return {
    tag: `tense-${tense}-${verb}`,
    // the tense is named: «Hier, il jouait» or «Ce soir, il joue» are good French too, so the cue alone cannot decide
    prompt: `Complète la phrase avec le verbe « ${verb} » conjugué ${tenseIn[tense]}.`,
    answer, wrong,
    hint: hints[tense],
    explanation: `${cue} ${withPronoun(person, answer)} ${rest}. C’est ${tenseNames[tense]}.`,
    visual: { kind: 'text', title: 'Quel temps?', paragraphs: [`${cue} ${person} ___ ${rest}.`] },
  };
};
