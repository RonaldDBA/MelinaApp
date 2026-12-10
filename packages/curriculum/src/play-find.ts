import {
  PUZZLE_FRAME, preschoolAnimals, preschoolExtraAnimals, preschoolWorldAnimals,
  type Difficulty, type PuzzleSpec, type Rng, type SeekSpec,
} from '@melina/shared';
import type { PlayGrade, PlayRound } from './play';

/**
 * «Le casse-tête du jardin» and «Cherche et trouve» (09/12/2026, guardian's request): a jigsaw puzzle and an original
 * seek-and-find game, ten levels each, from a 3-year-old's first two-piece puzzle to 48 pieces, and from Lila alone
 * among five animals to five animals hidden in a crowd of 110. Both are graded on completion and accuracy, never speed.
 * The level settings are estimates to tune on the children's own play.
 */

// ───────────────────────── Le casse-tête du jardin ─────────────────────────

export const puzzlePictures = ['orchard', 'sugarshack', 'lake', 'autumn', 'garden', 'rink', 'beach', 'farm', 'sea', 'camp'] as const;

export const puzzleAges: Record<number, [number, number]> = {
  1: [30, 42], 2: [36, 48], 3: [42, 54], 4: [48, 60], 5: [54, 72], 6: [60, 84], 7: [72, 96], 8: [84, 108], 9: [96, 120], 10: [108, 132],
};
export const puzzleLevels: Record<string, string> = {
  1: '2 grandes pièces, l’image en modèle dans le cadre.', 2: '4 pièces, avec le modèle.', 3: '6 pièces, avec le modèle.',
  4: '9 pièces, avec le modèle.', 5: '12 pièces, avec le modèle.', 6: '16 pièces, avec le modèle.',
  7: '20 pièces : seulement le contour des pièces dans le cadre.', 8: '24 pièces, seulement le contour.',
  9: '30 pièces, cadre vide.', 10: '48 pièces, cadre vide.',
};
const PUZZLE_TABLE: Record<number, [columns: number, rows: number, guide: PuzzleSpec['guide']]> = {
  1: [2, 1, 'picture'], 2: [2, 2, 'picture'], 3: [3, 2, 'picture'], 4: [3, 3, 'picture'], 5: [4, 3, 'picture'],
  6: [4, 4, 'picture'], 7: [5, 4, 'outline'], 8: [6, 4, 'outline'], 9: [6, 5, 'none'], 10: [8, 6, 'none'],
};
/** where the pieces wait: right of the frame */
const TRAY = { x: 665, y: 20, w: 320, h: 560 };

export function puzzleRound(level: Difficulty, rng: Rng): PlayRound {
  const [columns, rows, guide] = PUZZLE_TABLE[level] ?? PUZZLE_TABLE[10]!;
  const picture = rng.pick(puzzlePictures);
  const w = PUZZLE_FRAME.w / columns;
  const h = PUZZLE_FRAME.h / rows;
  const knob = () => (rng.next() < 0.5 ? 1 : -1);
  const across = Array.from({ length: rows * (columns - 1) }, knob);
  const down = Array.from({ length: (rows - 1) * columns }, knob);
  const half = [Math.min(w / 2, TRAY.w / 2), Math.min(h / 2, TRAY.h / 2)];
  const start = rng.shuffle(Array.from({ length: columns * rows }, (_, i) => i)).map((): [number, number] => [
    Math.round(rng.int(TRAY.x + half[0]!, TRAY.x + TRAY.w - half[0]!)),
    Math.round(rng.int(TRAY.y + half[1]!, TRAY.y + TRAY.h - half[1]!)),
  ]);
  const count = columns * rows;
  return {
    spec: {
      game: 'puzzle', prompt: count === 2 ? 'Mets les deux pièces dans le cadre.' : `Remets les ${count} pièces dans le cadre.`,
      picture, columns, rows, guide, across, down, start,
    },
    pass: 0.34, key: `puzzle-${level}-${picture}`,
    explanation: 'Toutes les pièces sont à leur place : l’image est complète!',
    hint: guide === 'picture' ? 'Regarde l’image pâle dans le cadre : pose la pièce là où on voit la même chose.'
      : 'Commence par les coins et les bords : ces pièces ont un côté tout droit.',
  };
}

/** Drops «4:4,7:-,2:5» (piece on the frame cell under its centre, or «-» outside the frame), in order. */
export function gradePuzzle(spec: PuzzleSpec, answer: string): PlayGrade | null {
  const count = spec.columns * spec.rows;
  if (!/^(\d+:(\d+|-))(,\d+:(\d+|-))*$/.test(answer)) return null;
  const placed = new Set<number>();
  let wrong = 0;
  for (const drop of answer.split(',')) {
    const [p, c] = drop.split(':') as [string, string];
    const piece = Number(p);
    if (piece >= count || (c !== '-' && Number(c) >= count) || placed.has(piece)) return null;
    if (c === '-') continue;
    if (Number(c) === piece) placed.add(piece);
    else wrong++;
  }
  const complete = placed.size === count;
  const score = complete ? count / (count + wrong) : 0;
  return {
    // a piece dropped in the wrong place now and then is how a puzzle is done: up to one per four pieces
    score, passed: complete, clean: wrong <= Math.floor(count / 4),
    detail: !complete ? 'Il manque encore des pièces.' : wrong === 0 ? 'Chaque pièce posée du premier coup!' : `Image complète (${wrong} essai${wrong > 1 ? 's' : ''} ailleurs).`,
  };
}

export const solvePuzzle = (spec: PuzzleSpec) => Array.from({ length: spec.columns * spec.rows }, (_, i) => `${i}:${i}`).join(',');

// ───────────────────────── Cherche et trouve ─────────────────────────

/** Sprite i of /art/seek/sprites.webp: 0 = Lila, then the animals in atlas order. */
export const seekNames: string[] = ['Lila', ...[...preschoolAnimals, ...preschoolExtraAnimals, ...preschoolWorldAnimals].map(([name, article]) => `${article}${name}`)];
const HEDGEHOG = seekNames.indexOf('le hérisson');
/** white animals that lost part of their outline on the white atlas: kept out of the crowd */
const LEFT_OUT = new Set([seekNames.indexOf('le harfang'), seekNames.indexOf('le béluga')]);
const CROWD = seekNames.map((_, i) => i).filter((i) => i > 0 && i !== HEDGEHOG && !LEFT_OUT.has(i));

export const seekAges: Record<number, [number, number]> = { ...puzzleAges };
export const seekLevels: Record<string, string> = {
  1: 'Trouver Lila parmi 5 grands animaux.', 2: 'Lila parmi 8 animaux.', 3: 'Lila et un autre animal parmi 12.',
  4: 'Deux à trouver parmi 18.', 5: 'Trois à trouver parmi 26, plus petits.', 6: 'Trois parmi 36; des hérissons qui ressemblent à Lila; ils se cachent un peu les uns derrière les autres.',
  7: 'Trois parmi 50.', 8: 'Quatre parmi 66.', 9: 'Quatre parmi 85.', 10: 'Cinq parmi 110, tout petits.',
};
const SEEK_TABLE: Record<number, [count: number, size: number, targets: number, lookalikes: number, overlap: boolean]> = {
  1: [5, 150, 1, 0, false], 2: [8, 130, 1, 0, false], 3: [12, 115, 2, 0, false], 4: [18, 100, 2, 0, false], 5: [26, 86, 3, 0, false],
  6: [36, 78, 3, 2, true], 7: [50, 68, 3, 3, true], 8: [66, 60, 4, 4, true], 9: [85, 54, 4, 5, true], 10: [110, 48, 5, 6, true],
};
/** top of the open ground of each place, on the 600-high board */
const GROUND: Record<SeekSpec['place'], number> = { garden: 290, beach: 170, snow: 180 };
const BOTTOM = 588;

type Box = { x: number; y: number; size: number };
const area = (a: Box, b: Box) => {
  const w = Math.min(a.x + a.size / 2, b.x + b.size / 2) - Math.max(a.x - a.size / 2, b.x - b.size / 2);
  const h = Math.min(a.y, b.y) - Math.max(a.y - a.size, b.y - b.size);
  return w > 0 && h > 0 ? w * h : 0;
};

const joinNames = (names: string[]) => (names.length === 1 ? names[0]! : `${names.slice(0, -1).join(', ')} et ${names[names.length - 1]}`);

export function seekRound(level: Difficulty, rng: Rng): PlayRound {
  const [count, base, targetCount, lookalikes, overlap] = SEEK_TABLE[level] ?? SEEK_TABLE[10]!;
  const place = rng.pick(['garden', 'beach', 'snow'] as const);
  const top = GROUND[place];
  const targetSprites = [0, ...rng.shuffle(CROWD).slice(0, targetCount - 1)];
  const others = CROWD.filter((i) => !targetSprites.includes(i));
  for (let guard = 0; guard < 400; guard++) {
    const placed: Array<Box & { sprite: number; target: boolean; flip: boolean }> = [];
    const sprites = [...targetSprites, ...Array.from({ length: lookalikes }, () => HEDGEHOG)];
    while (sprites.length < count) sprites.push(rng.pick(others));
    let failed = false;
    for (const [n, sprite] of sprites.entries()) {
      const target = n < targetCount;
      let ok = false;
      for (let t = 0; t < 300 && !ok; t++) {
        const y = rng.int(Math.round(top + base * 0.55), BOTTOM);
        const size = Math.round(base * (0.8 + 0.3 * (y - top) / (BOTTOM - top)));
        const x = rng.int(Math.round(size / 2 + 8), Math.round(1000 - size / 2 - 8));
        const box = { x, y, size };
        if (!overlap) ok = placed.every((p) => area(p, box) === 0 && Math.hypot(p.x - x, p.y - y) > (p.size + size) * 0.45);
        else {
          // the targets stay at least two-thirds visible: nobody in front covers more than a third of them
          const front = (a: Box, b: Box) => (b.y > a.y ? area(a, b) : 0);
          ok = placed.every((p) => Math.hypot(p.x - x, p.y - y) > (p.size + size) * 0.22)
            && placed.filter((p) => p.target).every((p) => [...placed, box].reduce((sum, q) => sum + (q === p ? 0 : front(p, q)), 0) <= p.size * p.size / 3)
            && (!target || placed.reduce((sum, q) => sum + front(box, q), 0) <= size * size / 3);
        }
        if (ok) placed.push({ ...box, sprite, target, flip: rng.next() < 0.5 });
      }
      if (!ok) { failed = true; break; }
    }
    if (failed) continue;
    // back to front; ids say nothing about who is a target
    const order = placed.map((p, i) => ({ p, i })).sort((a, b) => a.p.y - b.p.y);
    const ids = rng.shuffle(order.map((_, i) => i));
    const items: SeekSpec['items'] = order.map(({ p }, k) => ({ id: `a${ids[k]}`, sprite: p.sprite, x: p.x, y: p.y, size: p.size, ...(p.flip ? { flip: true } : {}) }));
    const targets: SeekSpec['targets'] = targetSprites.map((sprite, n) => {
      const k = order.findIndex((o) => o.i === n);
      return { id: items[k]!.id, sprite, name: seekNames[sprite]! };
    });
    return {
      spec: { game: 'seek', prompt: `Trouve ${joinNames(targets.map((t) => t.name))}!`, place, targets, items },
      // the crowd is part of the key: two rounds with the same animals to find are still different pictures
      pass: 0.34, key: `seek-${level}-${place}-${targetSprites.join('.')}-${items.reduce((h, i) => (h * 31 + i.x * 7 + i.y * 3 + i.sprite) % 1000003, 7)}`,
      explanation: targetCount === 1 ? 'Tu as trouvé Lila dans la foule!' : 'Tu as trouvé tout le monde dans la foule!',
      hint: lookalikes ? 'Attention aux hérissons : Lila est toute ronde, avec un museau rose. Cherche une rangée à la fois.'
        : 'Regarde bien partout, une partie de l’image à la fois.',
    };
  }
  throw new Error('seek: no valid round');
}

/** Taps «a12,a3,a40» on animals, in order. */
export function gradeSeek(spec: SeekSpec, answer: string): PlayGrade | null {
  if (!/^(a\d+)(,a\d+)*$/.test(answer)) return null;
  const known = new Set(spec.items.map((i) => i.id));
  const wanted = new Set(spec.targets.map((t) => t.id));
  const found = new Set<string>();
  let wrong = 0;
  for (const tap of answer.split(',')) {
    if (!known.has(tap)) return null;
    if (wanted.has(tap)) found.add(tap);
    else wrong++;
  }
  const n = wanted.size;
  const complete = found.size === n;
  return {
    // one stray tap per four friends to find is a slip of the finger, more is guessing
    score: complete ? n / (n + wrong) : 0, passed: complete, clean: wrong <= Math.floor(n / 4),
    detail: !complete ? 'Il reste des amis à trouver.' : wrong === 0 ? 'Trouvé du premier coup!' : `Trouvé (${wrong} autre${wrong > 1 ? 's' : ''} touché${wrong > 1 ? 's' : ''}).`,
  };
}
