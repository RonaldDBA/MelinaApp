import type { Difficulty, ExerciseInstance, Rng, SkillDefinition } from '@melina/shared';
import type { GameDefinition } from '../games';
import type { ExerciseTemplate } from '../generators';
import { estimation, groupingAndSharing, mentalMath, numberSense, operationsAndParts } from './arithmetic';
import { calculator, calendar, clock, data, patternsAndFractions, probability, reasoning, temperature } from './applications';
import { geometry, measure, orientation, solidShapes } from './spatial';
import { bigNumbers, decimals, division, equivalentFractions, multiplication } from './cycle2';
import { cycleTwoLevels } from '../school';
import type { ItemGenerator, MathItem } from './item';

const domains = {
  number: 'Nombres et opérations',
  strategy: 'Résolution et calcul mental',
  space: 'Géométrie et repérage',
  measure: 'Mesures et temps',
  data: 'Statistique et probabilité',
} as const;

interface Topic {
  id: string;
  title: string;
  domain: keyof typeof domains;
  stages: readonly [string, string, string, string, string];
  generate: ItemGenerator;
}

const topics: Topic[] = [
  { id: 'numbers', title: 'Explorer les nombres', domain: 'number', stages: ['Bandes et groupements avec de petites quantités', 'Comparer jusqu’à 99', 'Dizaines et centaines jusqu’à 199', 'Nombres jusqu’à 500', 'Nombres et décompositions jusqu’à 1 000'], generate: numberSense },
  { id: 'estimation', title: 'Estimer et arrondir', domain: 'number', stages: ['Prendre un groupe comme repère', 'Choisir la dizaine la plus proche', 'Estimer une somme ou une différence', 'Arrondir à la centaine', 'Vérifier un résultat par estimation'], generate: estimation },
  { id: 'operations', title: 'Comprendre les opérations', domain: 'number', stages: ['Choisir une addition ou une soustraction', 'Trouver un terme manquant', 'Comparer des expressions', 'Calculer sans échange', 'Calculer avec un échange'], generate: operationsAndParts },
  { id: 'patterns', title: 'Les suites d’objets', domain: 'number', stages: ['Répéter un motif court', 'Répéter un motif de trois ou quatre objets', 'Compléter une case au milieu', 'Lire un motif en ordre', 'Repérer des motifs plus longs'], generate: patternsAndFractions.patterns },
  { id: 'fractions', title: 'Les parts égales', domain: 'number', stages: ['Une moitié ou un quart', 'Reconnaître un tiers', 'Compter plusieurs parts', 'Décrire la partie restante', 'Lire une bande avec plus de parts'], generate: patternsAndFractions.fractions },
  { id: 'sharing', title: 'Multiplier et partager', domain: 'number', stages: ['Voir des groupes égaux', 'Partager de petites collections', 'Trouver la taille ou le nombre de groupes', 'Raisonner sans dessin', 'Vérifier par l’opération inverse'], generate: groupingAndSharing },
  { id: 'reasoning', title: 'Résoudre un problème', domain: 'strategy', stages: ['Repérer la question', 'Choisir les données utiles', 'Choisir une opération', 'Calculer et formuler le résultat', 'Vérifier par l’opération inverse'], generate: reasoning },
  { id: 'mental', title: 'Calculer de tête', domain: 'strategy', stages: ['Les doubles', 'Faire une dizaine', 'Compensation et bonds', 'Stratégies avec des nombres à deux chiffres', 'Transférer les stratégies'], generate: mentalMath },
  { id: 'calculator', title: 'Vérifier à la calculatrice', domain: 'strategy', stages: ['Saisir une addition simple', 'Choisir le bon signe', 'Saisir des centaines', 'Lire puis comparer le résultat', 'Vérifier une opération à plusieurs chiffres'], generate: calculator },
  { id: 'shapes', title: 'Les lignes et les figures', domain: 'space', stages: ['Distinguer lignes et courbes', 'Contour ouvert ou fermé', 'Reconnaître les figures planes', 'Compter les côtés droits', 'Justifier le nom par les propriétés'], generate: geometry },
  { id: 'solids', title: 'Les solides et leurs faces', domain: 'space', stages: ['Reconnaître les solides', 'Observer les bases', 'Relier un développement à un solide', 'Distinguer les faces', 'Lire plusieurs développements'], generate: solidShapes },
  { id: 'map', title: 'Se déplacer sur un plan', domain: 'space', stages: ['Repérer un objet', 'Suivre un chemin court', 'Combiner plusieurs déplacements', 'Lire une case par ses coordonnées', 'Vérifier le trajet inverse'], generate: orientation },
  { id: 'length', title: 'Longueurs et mesures', domain: 'measure', stages: ['Mesurer à partir de zéro', 'Comparer et choisir son unité', 'Lire une règle depuis un autre repère', 'Choisir entre cm, dm et m', 'Comparer des mesures exprimées dans deux unités'], generate: measure },
  { id: 'clock', title: 'Lire l’heure', domain: 'measure', stages: ['Heures justes', 'Quarts d’heure et demies', 'Matin et après-midi', 'Lire par bonds de cinq minutes', 'Écrire l’heure sur 24 heures'], generate: clock },
  { id: 'temperature', title: 'Lire un thermomètre', domain: 'measure', stages: ['Repérer les graduations de cinq degrés', 'Lire les degrés intermédiaires', 'Comparer deux températures', 'Mesurer un changement', 'Choisir la bonne méthode de lecture'], generate: temperature },
  { id: 'calendar', title: 'Se repérer dans le calendrier', domain: 'measure', stages: ['Trouver une date', 'Lire le jour de la semaine', 'Compter les jours qui passent', 'Franchir un changement de rangée', 'Se déplacer d’une semaine'], generate: calendar },
  { id: 'data', title: 'Lire les tableaux et les graphiques', domain: 'data', stages: ['Lire un tableau ou un diagramme simple', 'Relier un vote à une catégorie', 'Utiliser la légende d’un pictogramme', 'Comparer des valeurs', 'Calculer l’écart entre deux résultats'], generate: data },
  // 2e cycle (3e and 4e année): open from 2e année too, so a child who is ready can go on; the report says which
  // school year each level belongs to (cycleTwoLevels in school.ts)
  { id: 'multiply', title: 'Les tables de multiplication', domain: 'number', stages: ['Tables de 2, 5 et 10', 'Tables de 3 et 4', 'Tables de 6 à 9', 'Trouver un facteur manquant', 'Multiplier un nombre à deux chiffres'], generate: multiplication },
  { id: 'divide', title: 'Diviser', domain: 'number', stages: ['Partager également', 'Divisions des tables de 2, 5 et 10', 'Divisions des tables de 3 à 9', 'Diviser avec un reste', 'Diviser un nombre à deux chiffres'], generate: division },
  { id: 'big-numbers', title: 'Les grands nombres', domain: 'number', stages: ['Valeur de position jusqu’à 999', 'Nombres jusqu’à 9 999', 'Valeur de position jusqu’à 99 999', 'Comparer de grands nombres', 'Arrondir à la centaine ou au millier'], generate: bigNumbers },
  { id: 'decimals', title: 'Les nombres décimaux', domain: 'number', stages: ['Les dixièmes', 'Les centièmes', 'Comparer des nombres décimaux', 'L’argent : dollars et cents', 'Additionner des nombres décimaux'], generate: decimals },
  { id: 'equivalent-fractions', title: 'Les fractions équivalentes', domain: 'number', stages: ['Lire une fraction', 'Trouver une fraction équivalente', 'Comparer avec le même dénominateur', 'Fraction d’un ensemble', 'Comparer avec le même numérateur'], generate: equivalentFractions },
  { id: 'probability', title: 'Prévoir et combiner', domain: 'data', stages: ['Certain, possible et impossible', 'Comparer deux possibilités', 'Trouver toutes les combinaisons', 'Organiser les choix dans un tableau', 'Vérifier le nombre de possibilités'], generate: probability },
];

const skillKey = (id: string) => `math.workshop-${id}`;
const gameKey = (id: string) => `game.math-workshop-${id}`;
const paperKey = (id: string) => `math-workshop.${id}`;

export function workshopRound(topicId: string, rng: Rng, difficulty: Difficulty, seed: number) {
  const topic = topics.find(candidate => candidate.id === topicId);
  if (!topic) throw new Error(`Unknown math topic: ${topicId}`);
  const value = topic.generate(rng, difficulty);
  return { round: exercise(topic, rng, difficulty, seed, true, value), movement: value.movement, packing: value.packing };
}

export const workshopSkills: SkillDefinition[] = topics.map(topic => ({
  id: skillKey(topic.id), version: 1, subject: 'mathematics',
  ...(cycleTwoLevels[skillKey(topic.id)] ? { cycle: 2, grade: 3 } : { cycle: 1, grade: 2 }),
  title: topic.title, titleFr: topic.title, description: topic.stages.join(' · '), prerequisites: [],
  exerciseTypes: [paperKey(topic.id)],
  levels: { 1: topic.stages[0], 2: topic.stages[1], 3: topic.stages[2], 4: topic.stages[3], 5: topic.stages[4] },
  curriculumRef: `Progression québécoise, ${cycleTwoLevels[skillKey(topic.id)] ? '2e cycle (3e et 4e année)' : '1er cycle'} · ${domains[topic.domain]}`,
  reviewStatus: 'to-validate',
  inspiredBy: 'Notions de l’aide-mémoire de mathématique de 2e année; exercices originaux.',
}));

function exercise(topic: Topic, rng: Rng, difficulty: Difficulty, seed: number, screen: boolean, value: MathItem = topic.generate(rng, difficulty)): ExerciseInstance {
  const answer = String(value.answer);
  const wrong = rng.shuffle([...new Set(value.distractors.map(String))]).filter(option => option !== answer
    && (typeof value.answer !== 'number' || (Number(option) >= 0 && Number(option) <= 1000))).slice(0, 3);
  const options = rng.shuffle([answer, ...wrong]);
  const clockChoices = screen && value.form === 'clock-face' && difficulty >= 2 && rng.int(0, 1) === 0;
  const question = clockChoices ? `Quelle horloge indique ${answer} ?` : value.question;
  const visual = clockChoices ? undefined : value.visual;
  const expected = typeof value.answer === 'number'
    ? { type: 'number' as const, value: value.answer }
    : { type: 'word' as const, value: answer, accentsMatter: false };
  return {
    exerciseId: screen ? gameKey(topic.id) : paperKey(topic.id), exerciseVersion: 1,
    skillId: skillKey(topic.id), subject: 'mathematics', difficulty, seed,
    responseType: expected.type,
    questionKey: `workshop:${value.form}:${question}:${JSON.stringify(visual ?? null)}`,
    instruction: 'Observe et trouve la réponse.',
    statement: screen || expected.type === 'number' ? question : `${question} Choix : ${options.join(' / ')}.`,
    ...(visual ? { visual } : {}),
    ...(screen ? { game: { game: 'math-workshop', options, ...(topic.id === 'calculator' ? { calculator: true } : {}), ...(clockChoices ? { clockChoices } : {}) } } : {}),
    expected, hint: value.hint, explanation: value.explanation,
    answerFormat: expected.type === 'number' ? 'un nombre' : 'une réponse parmi les choix',
    readingHint: expected.type === 'number' ? 'un nombre écrit en chiffres' : 'la réponse écrite',
    commonErrors: [], origin: 'Original — atelier de mathématique, 2e année.',
    retryMessage: 'Reprenons étape par étape.',
  };
}

export const workshopGames: GameDefinition[] = topics.map(topic => ({
  id: gameKey(topic.id), version: 1, title: topic.title, collection: domains[topic.domain],
  description: topic.stages.join(' · '), subject: 'mathematics', skills: [skillKey(topic.id)],
  responseType: 'number', roundsPerSession: 3,
  generate: (_skill, difficulty, rng, seed) => exercise(topic, rng, difficulty, seed, true),
}));

export const workshopTemplates: ExerciseTemplate[] = topics.map(topic => ({
  id: paperKey(topic.id), version: 1, skillId: skillKey(topic.id),
  description: topic.title, responseType: 'number',
  generate: (rng, difficulty, seed) => exercise(topic, rng, difficulty, seed, false),
}));
