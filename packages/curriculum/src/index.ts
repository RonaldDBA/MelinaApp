export * from './catalog';
export * from './generators';
export * from './evaluate';
export * from './games';
export * from './counting';
export { tagsOf, TAG_LABELS, spellingTags } from './tags';
export { strategyPraise } from './praise';
export { buildCommandRound } from './commands';
export { buildMemoryRound, gradeMemoryTrace, memoryPairCount, type MemoryTraceGrade } from './memory';
export { buildAlphabetRaceRound, gradeAlphabetRaceTrace, FRENCH_ALPHABET, type AlphabetRaceGrade } from './alphabet-race';
export { workedFor, workedHint, addSubWorked, sequenceWorked, type Worked } from './worked';
export { englishWords, englishWord, englishPairs, buildListenRound, listenPool, soundAlikes, LISTEN_OPTIONS, THEME_FR, type EnglishWord } from './english';
export { faceLabel as dominoFaceLabel, faceValue as dominoFaceValue } from './dominoes';
export { occurrences as hiddenWordOccurrences, LEVELS as hiddenWordLevels } from './hiddenwords';
export { schoolWeeks, schoolPool, isSchoolWeek, gridForms, levelOf as wordLevel, type SchoolWeek } from './schoolwords';

import type { ExerciseInstance, PublicExercise } from '@melina/shared';
import { basketPrompt, preschoolHint } from './preschool';
import { colorPrompt } from './preschool-garden';
export { preschoolHint } from './preschool';

/** Removes everything that must not reach the child before confirmation. */
export function toPublic(i: ExerciseInstance): PublicExercise {
  // Use the current wording when a child resumes an older round.
  const game = i.game;
  const preschoolStatement = game?.game !== 'preschool' ? undefined
    : game.activity === 'baskets' ? basketPrompt(game.sample)
    : game.activity === 'colors' ? colorPrompt(game.sample, game.scene) : undefined;
  return {
    exerciseId: i.exerciseId,
    exerciseVersion: i.exerciseVersion,
    skillId: i.skillId,
    subject: i.subject,
    difficulty: i.difficulty,
    responseType: i.responseType,
    instruction: preschoolStatement ?? i.instruction,
    statement: preschoolStatement ?? i.statement,
    visual: i.visual,
    hint: i.game?.game === 'preschool' ? preschoolHint(i.game.activity, i.game.sample, i.game.scene, i.game.variation)
      : i.game && i.questionKey.startsWith('language:') ? undefined : i.hint,
    answerFormat: i.answerFormat,
    readingHint: i.readingHint,
    game: i.game,
  };
}
export { schoolSkillLimit } from './school';
export { isPlayGame, firstGamesPlay, playStartLevel, logicAgeBands, logicGames } from './reasoning-games';
export { tileName } from './logic';
export { gradePlay, solvePlay, playDisplay, parseProgram, runProgram, blockCount } from './play';
export { buildSkillLines, comparisonLabel, ageInMonths, ageBandText, levelAgeBand, choicesAt, masteryWindow, gradeName, type ReportAttempt, type SkillLine, type LevelLine, type Comparison } from './skill-report';
