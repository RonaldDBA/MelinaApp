import { schoolLevel, type Difficulty, type ExpectedAnswer, type MemorySpec, type Rng } from '@melina/shared';

const MOTIFS = [
  { id: 'sunflower', face: '🌻', label: 'tournesol' },
  { id: 'apple', face: '🍎', label: 'pomme' },
  { id: 'frog', face: '🐸', label: 'grenouille' },
  { id: 'butterfly', face: '🦋', label: 'papillon' },
  { id: 'ladybug', face: '🐞', label: 'coccinelle' },
  { id: 'bee', face: '🐝', label: 'abeille' },
  { id: 'rabbit', face: '🐰', label: 'lapin' },
  { id: 'turtle', face: '🐢', label: 'tortue' },
  { id: 'fish', face: '🐟', label: 'poisson' },
  { id: 'pear', face: '🍐', label: 'poire' },
  { id: 'rainbow', face: '🌈', label: 'arc-en-ciel' },
  { id: 'sun', face: '☀️', label: 'soleil' },
] as const;

export const memoryPairCount = (difficulty: Difficulty): number =>
  ({ 1: 2, 2: 3, 3: 4, 4: 5, 5: 6, 6: 8 })[schoolLevel(difficulty)];

export function buildMemoryRound(difficulty: Difficulty, rng: Rng): { spec: MemorySpec; expected: Extract<ExpectedAnswer, { type: 'memory' }> } {
  const pairCount = memoryPairCount(difficulty);
  const selected = rng.shuffle(MOTIFS).slice(0, pairCount);
  const unshuffled = selected.flatMap((motif, pair) => [
    { pair, face: motif.face, label: motif.label },
    { pair, face: motif.face, label: motif.label },
  ]);
  const shuffled = rng.shuffle(unshuffled);
  const cards = shuffled.map((card, i) => ({ id: `card-${i + 1}`, face: card.face, label: card.label }));
  const pairs = selected.map((_, pair) => shuffled.flatMap((card, i) => (card.pair === pair ? [cards[i]!.id] : [])) as [string, string]);
  return {
    spec: { game: 'memory', cards, pairCount },
    // budget = pairs − 1: a child who remembers what she saw always stays within it (simulated), random tapping
    // almost never does from 4 pairs (12 % at 4, 4 % at 5, under 1 % at 6 and 8). The old pairs / 2 let a perfect
    // memory fail 4 times in 10 at 5 pairs.
    expected: { type: 'memory', pairs, maxMistakes: Math.max(1, pairCount - 1) },
  };
}

export interface MemoryTraceGrade {
  mistakes: number;
  withinMistakeBudget: boolean;
}

/** Replays the child's turn history against the private round snapshot. */
export function gradeMemoryTrace(
  spec: MemorySpec,
  expected: Extract<ExpectedAnswer, { type: 'memory' }>,
  answer: string,
): MemoryTraceGrade | null {
  if (answer.length > 64 * 1024 || spec.cards.length !== spec.pairCount * 2 || expected.pairs.length !== spec.pairCount) return null;
  const turns = answer.split(',');
  if (turns.length < spec.cards.length || turns.length % 2 !== 0 || turns.some((id) => !id)) return null;

  const cardIds = new Set(spec.cards.map((card) => card.id));
  const pairOf = new Map<string, number>();
  expected.pairs.forEach((pair, pairIndex) => {
    if (pair.length !== 2 || pair[0] === pair[1]) return;
    pair.forEach((id) => pairOf.set(id, pairIndex));
  });
  if (cardIds.size !== spec.cards.length || pairOf.size !== spec.cards.length || [...cardIds].some((id) => !pairOf.has(id))) return null;

  const matched = new Set<string>();
  let mistakes = 0;
  for (let i = 0; i < turns.length; i += 2) {
    const a = turns[i] as string;
    const b = turns[i + 1] as string;
    if (!cardIds.has(a) || !cardIds.has(b) || a === b || matched.has(a) || matched.has(b)) return null;
    if (pairOf.get(a) === pairOf.get(b)) {
      matched.add(a);
      matched.add(b);
    } else mistakes++;
  }
  if (matched.size !== spec.cards.length) return null;
  return { mistakes, withinMistakeBudget: mistakes <= expected.maxMistakes };
}
