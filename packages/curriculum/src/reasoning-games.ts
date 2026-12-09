import type { Difficulty, ExerciseInstance, Rng, SkillDefinition } from '@melina/shared';
import type { GameDefinition } from './games';
import {
  buildClassifyRound, buildDeductionRound, buildMatrixRound, buildPatternRound, buildSpatialRound,
  classifyAges, classifyLevels, deductionAges, deductionLevels, matrixAges, matrixLevels, patternAges, patternLevels, spatialAges, spatialLevels,
  type LogicRound,
} from './logic';
import { puzzleAges, puzzleLevels, seekAges, seekLevels } from './play-find';
import { changeAges, changeLevels } from './play-change';
import {
  codingAges, codingLevels, dragAges, dragLevels, playBuilders, rhythmAges, rhythmLevels, stopGoAges, stopGoLevels, traceAges, traceLevels,
} from './play';

/**
 * The reasoning games (08/12/2026): one game per ladder, the same for every age. A 3-year-old starts at level 1, a
 * 7-year-old a few levels up, and anyone climbs as far as they can (8 levels). Reasoning is practised here; no claim
 * of a higher IQ or of «brain training» (reports/Reasoning games engagement and cycle 2.md).
 */

const REF = 'Raisonnement pratiqué dans le jeu (rapport « Reasoning games engagement and cycle 2 »). Les âges sont des repères approximatifs; aucun transfert général n’est revendiqué.';

type LogicGame = {
  id: string; skill: string; title: string; description: string; skillTitle: string; skillDescription: string;
  levels: Record<string, string>; ages: Record<number, [number, number]>; build: (level: Difficulty, rng: Rng) => LogicRound;
  instruction: string;
};

export const logicGames: LogicGame[] = [
  {
    id: 'game.logic-patterns', skill: 'logic.patterns', title: 'Les colliers du jardin', description: 'Trouve la perle qui continue le collier',
    skillTitle: 'Suites et motifs', skillDescription: 'Repère ce qui se répète ou grandit dans une suite et la continue.',
    levels: patternLevels, ages: patternAges, build: buildPatternRound, instruction: 'Regarde le collier et trouve la perle qui manque.',
  },
  {
    id: 'game.logic-sorting', skill: 'logic.classify', title: 'L’intrus du potager', description: 'Trouve celui qui ne va pas avec les autres',
    skillTitle: 'Classer et trier', skillDescription: 'Trouve ce qui va ensemble selon un ou plusieurs critères, et les règles cachées.',
    levels: classifyLevels, ages: classifyAges, build: buildClassifyRound, instruction: 'Écoute la question et choisis la bonne image.',
  },
  {
    id: 'game.logic-matrix', skill: 'logic.matrices', title: 'Le carré qui manque', description: 'Complète le carré magique',
    skillTitle: 'Matrices et analogies', skillDescription: 'Trouve la case qui complète un carré ou une analogie en suivant ses règles.',
    levels: matrixLevels, ages: matrixAges, build: buildMatrixRound, instruction: 'Regarde les rangées et les colonnes, puis complète le carré.',
  },
  {
    id: 'game.logic-rotate', skill: 'logic.spatial', title: 'Les formes qui tournent', description: 'Tourne les formes dans ta tête',
    skillTitle: 'Rotation mentale', skillDescription: 'Reconnaît une forme tournée et la distingue de son reflet; complète un carré avec la bonne pièce.',
    levels: spatialLevels, ages: spatialAges, build: buildSpatialRound, instruction: 'Tourne la pièce dans ta tête et trouve la bonne.',
  },
  {
    id: 'game.logic-detective', skill: 'logic.deduction', title: 'Le détective du jardin', description: 'Écoute les indices et trouve qui c’est',
    skillTitle: 'Déduction', skillDescription: 'Combine des indices (avec « pas » et l’ordre) pour éliminer les possibilités.',
    levels: deductionLevels, ages: deductionAges, build: buildDeductionRound, instruction: 'Écoute tous les indices, puis choisis.',
  },
];

export const logicSkills: SkillDefinition[] = logicGames.map((g) => ({
  id: g.skill, version: 1, subject: 'cognitive', cycle: 1, grade: 0, title: g.skillTitle, titleFr: g.title, description: g.skillDescription,
  prerequisites: [], exerciseTypes: ['logic'], levels: g.levels as SkillDefinition['levels'], curriculumRef: REF, reviewStatus: 'to-validate',
}));

/** Age bands per level of every reasoning skill (months), for the parents' report. */
export const logicAgeBands: Record<string, Record<number, [number, number]>> = Object.fromEntries(logicGames.map((g) => [g.skill, g.ages]));

export const logicGameDefinitions: GameDefinition[] = logicGames.map((g): GameDefinition => ({
  id: g.id, version: 1, title: g.title, description: g.description, collection: 'Logique', skills: [g.skill], subject: 'cognitive',
  responseType: 'word', roundsPerSession: 4,
  generate(skillId, difficulty, rng, seed, opts): ExerciseInstance {
    // avoid the last questions seen (a few tries, then accept)
    let round = g.build(difficulty, rng);
    for (let i = 0; i < 6 && (opts.recentKeys ?? []).includes(round.key); i++) round = g.build(difficulty, rng);
    return {
      exerciseId: g.id, exerciseVersion: 1, skillId, subject: 'cognitive', responseType: 'word', difficulty, seed,
      questionKey: round.key, instruction: g.instruction, statement: round.spec.prompt, hint: round.hint,
      answerFormat: 'une image', readingHint: 'une image choisie', game: round.spec,
      expected: { type: 'word', value: round.answer, accentsMatter: false },
      explanation: round.explanation, commonErrors: [], origin: 'Original — jeu de raisonnement écrit pour l’application.',
      retryMessage: 'Pas tout à fait. Regarde encore.',
    };
  },
}));

/** Reasoning, coding and motor games: open to every grade, eight levels each, the same game for every age. */
export const isPlayGame = (gameId: string) => /^game\.(logic|motor)-/.test(gameId);

/**
 * The ones whose first level suits a 3-year-old (first level from 30–42 months): the only non-preschool games on the
 * first-games home. The others wait until the préscolaire year.
 */
export const firstGamesPlay = new Set<string>(['game.logic-patterns', 'game.logic-sorting', 'game.logic-rotate', 'game.motor-stop-go', 'game.motor-trace', 'game.motor-drag', 'game.motor-rhythm', 'game.logic-puzzle', 'game.logic-seek', 'game.logic-change']);

/**
 * First level of a play game for a player who has not played it yet: a little below what the grade usually manages
 * (a session starts easy), then the staircase climbs after first-try successes and goes back down after a miss.
 */
export const playStartLevel = (grade: number | null): Difficulty => (grade === null ? 1 : Math.max(1, Math.min(5, grade + 1))) as Difficulty;

type PlayGame = {
  id: string; skill: string; kind: keyof typeof playBuilders; title: string; description: string; skillTitle: string; skillDescription: string;
  levels: Record<string, string>; ages: Record<number, [number, number]>; instruction: string;
};

/** Coding (reasoning) and the four motor games: scored on accuracy and control, never on speed. */
export const playGames: PlayGame[] = [
  {
    id: 'game.logic-coding', skill: 'logic.coding', kind: 'coding', title: 'La coccinelle programmée', description: 'Programme la coccinelle avec des flèches',
    skillTitle: 'Programmer pas à pas', skillDescription: 'Planifie une suite de déplacements, utilise « répète » et corrige un programme.',
    levels: codingLevels, ages: codingAges, instruction: 'Place les flèches, puis appuie sur « Go! ».',
  },
  {
    id: 'game.motor-stop-go', skill: 'motor.stop-go', kind: 'stop-go', title: 'Stop ou go!', description: 'Touche les grenouilles, pas les fleurs',
    skillTitle: 'Attendre avant d’agir', skillDescription: 'Touche seulement ce que la règle demande et se retient pour le reste (contrôle, pas vitesse).',
    levels: stopGoLevels, ages: stopGoAges, instruction: 'Écoute la règle, puis touche les bonnes images.',
  },
  {
    id: 'game.motor-trace', skill: 'motor.tracing', kind: 'trace', title: 'Le sentier de l’escargot', description: 'Suis le sentier sans en sortir',
    skillTitle: 'Tracer avec précision', skillDescription: 'Suit un chemin du doigt ou de la souris en restant entre ses bords.',
    levels: traceLevels, ages: traceAges, instruction: 'Pose le doigt sur l’escargot et suis le sentier.',
  },
  {
    id: 'game.motor-drag', skill: 'motor.drag', kind: 'drag', title: 'Les graines à planter', description: 'Glisse chaque graine dans son pot',
    skillTitle: 'Glisser et déposer', skillDescription: 'Déplace un objet jusqu’à une cible de plus en plus petite, puis mobile.',
    levels: dragLevels, ages: dragAges, instruction: 'Glisse chaque graine dans le pot de sa couleur.',
  },
  {
    id: 'game.motor-rhythm', skill: 'motor.rhythm', kind: 'rhythm', title: 'Le tambour de la grenouille', description: 'Tape le rythme avec la grenouille',
    skillTitle: 'Garder le rythme', skillDescription: 'Tape en même temps qu’un rythme, puis le continue seule.',
    levels: rhythmLevels, ages: rhythmAges, instruction: 'Regarde la grenouille et tape avec elle.',
  },
  {
    id: 'game.logic-puzzle', skill: 'logic.puzzle', kind: 'puzzle', title: 'Le casse-tête du jardin', description: 'Remets les pièces de l’image à leur place',
    skillTitle: 'Casse-tête', skillDescription: 'Reconstitue une image : repère les couleurs, les bords et les formes des pièces (de 2 à 48 pièces).',
    levels: puzzleLevels, ages: puzzleAges, instruction: 'Glisse chaque pièce à sa place dans le cadre.',
  },
  {
    id: 'game.logic-seek', skill: 'logic.seek', kind: 'seek', title: 'Cherche et trouve', description: 'Trouve Lila et ses amis dans la foule',
    skillTitle: 'Chercher et trouver', skillDescription: 'Cherche des animaux précis dans une foule de plus en plus grande, sans se laisser tromper par ceux qui se ressemblent.',
    levels: seekLevels, ages: seekAges, instruction: 'Regarde bien la foule et touche les animaux demandés.',
  },
  {
    id: 'game.logic-change', skill: 'logic.change', kind: 'change', title: 'Qu’est-ce qui a changé?', description: 'Lila ferme les yeux : trouve ce qui a changé',
    skillTitle: 'Remarquer un changement', skillDescription: 'Regarde une image, la garde en tête, puis trouve ce qui a changé : un ami remplacé, arrivé, parti, déplacé ou retourné.',
    levels: changeLevels, ages: changeAges, instruction: 'Regarde bien, puis trouve ce qui a changé.',
  },
];

export const playSkills: SkillDefinition[] = playGames.map((g) => ({
  id: g.skill, version: 1, subject: 'cognitive', cycle: 1, grade: 0, title: g.skillTitle, titleFr: g.title, description: g.skillDescription,
  prerequisites: [], exerciseTypes: ['play'], levels: g.levels as SkillDefinition['levels'],
  curriculumRef: g.kind === 'coding' ? REF
    : g.kind === 'puzzle' || g.kind === 'seek' || g.kind === 'change' ? 'Perception visuelle et organisation spatiale pratiquées dans le jeu; aucune limite de temps. Les âges sont des repères approximatifs à ajuster.'
    : 'Coordination pratiquée dans le jeu; précision et contrôle seulement, jamais la vitesse. Les réglages sont des estimations à ajuster.',
  reviewStatus: 'to-validate',
}));

for (const g of playGames) logicAgeBands[g.skill] = g.ages;

export const playGameDefinitions: GameDefinition[] = playGames.map((g): GameDefinition => ({
  id: g.id, version: 1, title: g.title, description: g.description, collection: ['coding', 'puzzle', 'seek', 'change'].includes(g.kind) ? 'Logique' : 'Coordination', skills: [g.skill],
  subject: 'cognitive', responseType: 'short-text', roundsPerSession: g.kind === 'stop-go' || g.kind === 'puzzle' ? 2 : 3,
  generate(skillId, difficulty, rng, seed, opts): ExerciseInstance {
    let round = playBuilders[g.kind](difficulty, rng);
    for (let i = 0; i < 6 && (opts.recentKeys ?? []).includes(round.key); i++) round = playBuilders[g.kind](difficulty, rng);
    return {
      exerciseId: g.id, exerciseVersion: 1, skillId, subject: 'cognitive', responseType: 'short-text', difficulty, seed,
      questionKey: round.key, instruction: g.instruction, statement: round.spec.prompt, hint: round.hint,
      answerFormat: 'un geste', readingHint: 'un geste à l’écran', game: round.spec,
      expected: { type: 'play', pass: round.pass },
      explanation: round.explanation, commonErrors: [], origin: g.kind === 'change' ? 'Original — jeu d’observation écrit pour l’application.' : g.kind === 'seek' ? 'Original — jeu de cherche-et-trouve écrit pour l’application.' : g.kind === 'puzzle' ? 'Original — casse-tête écrit pour l’application.' : 'Original — jeu de coordination écrit pour l’application.',
      retryMessage: 'On réessaie? Prends ton temps.',
    };
  },
}));
