import { schoolLevel, type AlphabetRaceSpec, type Difficulty, type ExpectedAnswer, type Rng, type SchoolLevel } from '@melina/shared';

export const FRENCH_ALPHABET = [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'];
const TARGETS: Record<SchoolLevel, number> = { 1: 3, 2: 4, 3: 5, 4: 6, 5: 8, 6: 10 };
const ALPHABET_END: Record<SchoolLevel, number> = { 1: 5, 2: 9, 3: 13, 4: 18, 5: 25, 6: 25 };
// the start letter varies at every level (levels 1–2 stay inside their small alphabet: A–F, A–J)
const START_MAX: Record<SchoolLevel, number> = { 1: 2, 2: 5, 3: 3, 4: 7, 5: 9, 6: 15 };
const RETRIES_PER_TARGET = 3;

export function buildAlphabetRaceRound(difficulty: Difficulty, rng: Rng): {
  spec: AlphabetRaceSpec;
  expected: Extract<ExpectedAnswer, { type: 'alphabet-race' }>;
} {
  const targetCount = TARGETS[schoolLevel(difficulty)];
  const maxStart = Math.min(START_MAX[schoolLevel(difficulty)], FRENCH_ALPHABET.length - targetCount - 1);
  const startIndex = rng.int(0, maxStart);
  const previousLetter = FRENCH_ALPHABET[startIndex] as string;
  const sequence = Array.from({ length: targetCount }, (_, offset) => FRENCH_ALPHABET[startIndex + offset + 1] as string);
  const lanes = difficulty === 1 ? 2 : 3;
  const pool = FRENCH_ALPHABET.slice(0, ALPHABET_END[schoolLevel(difficulty)] + 1);
  const correctIds: string[][] = [];
  const targets = sequence.map((target, step) => {
    const waves = Array.from({ length: RETRIES_PER_TARGET }, (_, waveIndex) => {
      const distractors = rng.shuffle(pool.filter((letter) => letter !== target)).slice(0, lanes - 1);
      const letters = rng.shuffle([target, ...distractors]);
      const choices = letters.map((letter, lane) => ({ id: `s${step}-w${waveIndex}-l${lane}`, letter, lane }));
      const correct = choices.find((choice) => choice.letter === target);
      if (!correct) throw new Error('Alphabet race target was not generated.');
      (correctIds[step] ??= []).push(correct.id);
      return choices;
    });
    return { waves };
  });

  return {
    spec: { game: 'alphabet-race', previousLetter, targetCount, maxDamage: 3, lanes, targets },
    expected: { type: 'alphabet-race', sequence, correctIds, maxMistakes: 2, crashAt: 3 },
  };
}

export interface AlphabetRaceGrade {
  mistakes: number;
  complete: boolean;
  crashed: boolean;
  correct: boolean;
}

/** Replays the lane choices against the frozen route; the browser cannot award its own correct answer. */
export function gradeAlphabetRaceTrace(
  spec: AlphabetRaceSpec,
  expected: Extract<ExpectedAnswer, { type: 'alphabet-race' }>,
  answer: string,
): AlphabetRaceGrade | null {
  if (answer.length > 4096 || spec.targets.length !== spec.targetCount || expected.sequence.length !== spec.targetCount || expected.correctIds.length !== spec.targetCount) return null;
  if ((spec.lanes !== 2 && spec.lanes !== 3) || spec.maxDamage !== expected.crashAt || expected.crashAt !== 3) return null;

  const ids = new Set<string>();
  for (let step = 0; step < spec.targets.length; step++) {
    const target = spec.targets[step];
    const correctForStep = expected.correctIds[step];
    if (!target || !correctForStep || target.waves.length !== RETRIES_PER_TARGET || correctForStep.length !== RETRIES_PER_TARGET) return null;
    for (let wave = 0; wave < target.waves.length; wave++) {
      const choices = target.waves[wave];
      if (!choices || choices.length !== spec.lanes) return null;
      const letters = new Set(choices.map((choice) => choice.letter));
      const lanes = new Set(choices.map((choice) => choice.lane));
      if (letters.size !== choices.length || lanes.size !== choices.length || [...lanes].some((lane) => lane < 0 || lane >= spec.lanes)) return null;
      for (const choice of choices) {
        if (!/^[A-Z]$/.test(choice.letter) || !choice.id || ids.has(choice.id)) return null;
        ids.add(choice.id);
      }
      const expectedLetter = expected.sequence[step];
      if (!expectedLetter || !choices.some((choice) => choice.id === correctForStep[wave] && choice.letter === expectedLetter)) return null;
    }
  }

  const turns = answer.split(',');
  if (!turns.length || turns.some((id) => !id)) return null;
  let step = 0;
  let retry = 0;
  let mistakes = 0;
  for (let index = 0; index < turns.length; index++) {
    const id = turns[index] as string;
    const target = spec.targets[step];
    const choices = target?.waves[retry];
    const expectedId = expected.correctIds[step]?.[retry];
    if (!choices || !expectedId || !choices.some((choice) => choice.id === id)) return null;
    if (id === expectedId) {
      step++;
      retry = 0;
    } else {
      mistakes++;
      retry++;
    }
    const ended = index === turns.length - 1;
    if (step === spec.targetCount || mistakes === expected.crashAt) {
      if (!ended) return null;
    } else if (ended) return null;
  }

  const complete = step === spec.targetCount;
  const crashed = mistakes >= expected.crashAt;
  if (!complete && !crashed) return null;
  return { mistakes, complete, crashed, correct: complete && mistakes <= expected.maxMistakes };
}
