import type { Difficulty, ExerciseVisual, Rng } from '@melina/shared';

export interface MathItem {
  form: string;
  question: string;
  answer: number | string;
  distractors: Array<number | string>;
  hint: string;
  explanation: string;
  visual?: ExerciseVisual;
  movement?: { start: number; jump: number; op: '+' | '-'; findJump?: boolean };
  packing?: { groups: number; perGroup: number; form: 'multiply' | 'share' | 'make-groups' };
}

export type ItemGenerator = (rng: Rng, level: Difficulty) => MathItem;

export function item(
  form: string, question: string, answer: MathItem['answer'], distractors: MathItem['distractors'],
  hint: string, explanation: string, visual?: ExerciseVisual,
): MathItem {
  return { form, question, answer, distractors, hint, explanation, visual };
}

export function numberChoices(answer: number, step = 1): number[] {
  return [answer + step, answer >= step ? answer - step : answer + 2 * step, answer + 3 * step];
}

export const pick = <T>(rng: Rng, values: readonly T[]): T => values[rng.int(0, values.length - 1)]!;
