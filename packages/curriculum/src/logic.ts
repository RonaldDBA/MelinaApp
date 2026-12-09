import type { Difficulty, LogicColor, LogicShape, LogicSpec, LogicTile, Rng } from '@melina/shared';

/**
 * Reasoning games (08/12/2026): patterns, the odd one out and sorting, the missing square (matrices and analogies),
 * shapes that turn (mental rotation) and the garden detective (deduction). Eight levels each, from what a 3-year-old
 * can do to what a capable 10-year-old does. Ladders and ages: reports/Reasoning games engagement and cycle 2.md and
 * its notes (logic_reasoning_games.md). Levels get harder by relations, attributes, lures and steps, never by speed.
 * Every round has exactly one right option; the generators check it.
 */

export interface LogicRound {
  spec: LogicSpec;
  answer: string;
  key: string;
  explanation: string;
  hint: string;
}

const SHAPES: LogicShape[] = ['circle', 'square', 'triangle', 'star', 'heart', 'diamond', 'hexagon'];
const COLORS: LogicColor[] = ['red', 'blue', 'yellow', 'green', 'purple'];

const SHAPE_WORD: Record<LogicShape, [singular: string, feminine: boolean]> = {
  circle: ['rond', false], square: ['carré', false], triangle: ['triangle', false], star: ['étoile', true],
  heart: ['cœur', false], diamond: ['losange', false], hexagon: ['hexagone', false],
};
const COLOR_WORD: Record<LogicColor, [m: string, f: string]> = {
  red: ['rouge', 'rouge'], blue: ['bleu', 'bleue'], yellow: ['jaune', 'jaune'], green: ['vert', 'verte'], purple: ['violet', 'violette'],
};
const SIZE_WORD: Record<1 | 2 | 3, [m: string, f: string]> = { 1: ['petit', 'petite'], 2: ['moyen', 'moyenne'], 3: ['grand', 'grande'] };
const TURN_WORD: Record<number, string> = { 0: 'vers le haut', 90: 'vers la droite', 180: 'vers le bas', 270: 'vers la gauche' };

type Attrs = { shape: LogicShape; color: LogicColor; size?: 1 | 2 | 3; count?: number; turn?: number };

/** «grand triangle rouge», «3 étoiles vertes», «triangle bleu vers la droite» */
export function tileName(t: Attrs): string {
  const [noun, fem] = SHAPE_WORD[t.shape];
  const plural = (t.count ?? 1) > 1;
  const color = COLOR_WORD[t.color][fem ? 1 : 0] + (plural && !COLOR_WORD[t.color][fem ? 1 : 0].endsWith('s') ? 's' : '');
  const size = t.size ? SIZE_WORD[t.size][fem ? 1 : 0] + (plural ? 's' : '') + ' ' : '';
  const nounText = plural ? `${noun}s`.replace('eaus', 'eaux') : noun;
  const head = plural ? `${t.count} ${size}${nounText}` : `${size}${nounText}`;
  const turn = t.turn !== undefined ? ` ${TURN_WORD[((t.turn % 360) + 360) % 360] ?? ''}` : '';
  return `${head} ${color}${turn}`.trim();
}

const tile = (t: Attrs): LogicTile => ({ ...t, name: tileName(t) });
const same = (a: LogicTile, b: LogicTile) => a.name === b.name;

/** Options: the answer plus lures, unique by name, shuffled. */
function options(rng: Rng, answer: LogicTile, lures: LogicTile[], count: number): { names: string[]; choices: Record<string, LogicTile> } {
  const picked: LogicTile[] = [answer];
  for (const lure of lures) if (picked.length < count && !picked.some((p) => same(p, lure))) picked.push(lure);
  let guard = 0;
  while (picked.length < count && guard++ < 200) {
    const extra = tile({ shape: rng.pick(SHAPES), color: rng.pick(COLORS), size: answer.size, count: answer.count, turn: answer.turn });
    if (!picked.some((p) => same(p, extra))) picked.push(extra);
  }
  const shuffled = rng.shuffle(picked);
  return { names: shuffled.map((p) => p.name), choices: Object.fromEntries(shuffled.map((p) => [p.name, p])) };
}

const distinct = <T>(rng: Rng, pool: readonly T[], n: number) => rng.shuffle(pool).slice(0, n);

// ───────────────────────── 1. Patterns «Les colliers du jardin» ─────────────────────────

/** Age bands (months) per level, used by the parents' report. */
export const patternAges: Record<number, [number, number]> = { 1: [36, 42], 2: [42, 48], 3: [48, 60], 4: [60, 66], 5: [66, 78], 6: [72, 84], 7: [84, 96], 8: [96, 120] };

export const patternLevels: Record<string, string> = {
  1: 'Continuer un collier AB (rond, carré, rond, carré…) : 2 choix.',
  2: 'Continuer un collier AB avec 3 choix.',
  3: 'Colliers AAB, ABB ou ABC.',
  4: 'Trouver la perle qui manque au milieu d’un motif de 3 ou 4 (AABB, ABCD).',
  5: 'Deux règles à la fois : la forme et la couleur ne se répètent pas au même rythme.',
  6: 'Motif qui grandit : 1, 2, 3… ou 1, 3, 5 formes.',
  7: 'La forme tourne d’un quart de tour à chaque perle, et sa taille change aussi.',
  8: 'Trois règles : la forme (ABC), la couleur (AB) et le nombre qui augmente.',
};

export function buildPatternRound(level: Difficulty, rng: Rng): LogicRound {
  const shapes = distinct(rng, SHAPES.filter((s) => s !== 'hexagon'), 4);
  const colors = distinct(rng, COLORS, 3);
  let seq: LogicTile[] = [];
  let gap = 0;
  let unitText = '';
  let lures: LogicTile[] = [];
  let count = 3;
  if (level <= 3) {
    const units = level <= 2 ? [[0, 1]] : [[0, 0, 1], [0, 1, 1], [0, 1, 2]];
    const unit = rng.pick(units);
    const color = colors[0]!;
    const items = unit.map((i) => tile({ shape: shapes[i]!, color }));
    const length = level === 1 ? 5 : unit.length * 2 + rng.int(1, unit.length);
    seq = Array.from({ length: length + 1 }, (_, i) => items[i % unit.length]!);
    gap = length;
    unitText = unit.map((i) => 'ABC'[i]).join('');
    lures = [tile({ shape: shapes[3]!, color }), ...items];
    count = level === 1 ? 2 : 3;
  } else if (level === 4) {
    const unit = rng.pick([[0, 0, 1, 1], [0, 1, 2, 3], [0, 1, 1, 2], [0, 1, 2]]);
    const items = unit.map((i) => tile({ shape: shapes[i]!, color: colors[i % 3]! }));
    seq = Array.from({ length: unit.length * 3 }, (_, i) => items[i % unit.length]!);
    gap = unit.length + rng.int(0, unit.length - 1);
    unitText = unit.map((i) => 'ABCD'[i]).join('');
    lures = items;
    count = 4;
  } else if (level === 5) {
    // shape every 2, colour every 3: only both rules together give the gap
    seq = Array.from({ length: 9 }, (_, i) => tile({ shape: shapes[i % 2]!, color: colors[i % 3]! }));
    gap = rng.int(6, 8);
    unitText = 'forme AB, couleur ABC';
    const right = seq[gap]!;
    lures = [tile({ shape: right.shape!, color: colors[(gap + 1) % 3]! }), tile({ shape: shapes[(gap + 1) % 2]!, color: right.color! }), tile({ shape: shapes[(gap + 1) % 2]!, color: colors[(gap + 2) % 3]! })];
    count = 4;
  } else if (level === 6) {
    const step = rng.pick([1, 1, 2]);
    const shape = shapes[0]!;
    const color = colors[0]!;
    seq = Array.from({ length: 4 }, (_, i) => tile({ shape, color, count: 1 + i * step }));
    gap = 3;
    unitText = `+${step}`;
    const right = seq[3]!;
    lures = [tile({ shape, color, count: right.count! - 1 }), tile({ shape, color, count: right.count! + 1 }), tile({ shape, color, count: right.count! + step })].filter((t) => t.count! > 0);
    count = 4;
  } else if (level === 7) {
    const shape: LogicShape = 'triangle';
    const color = colors[0]!;
    const sizes = [1, 2, 3] as const;
    const dir = rng.pick([90, 270]);
    seq = Array.from({ length: 7 }, (_, i) => tile({ shape, color, turn: (i * dir) % 360, size: sizes[i % 3] }));
    gap = rng.int(4, 6);
    unitText = `quart de tour ${dir === 90 ? 'à droite' : 'à gauche'}, petit-moyen-grand`;
    const right = seq[gap]!;
    lures = [
      tile({ shape, color, turn: (right.turn! + 180) % 360, size: right.size }),
      tile({ shape, color, turn: right.turn, size: sizes[(gap + 1) % 3] }),
      tile({ shape, color, turn: (right.turn! + 90) % 360, size: right.size }),
    ];
    count = 4;
  } else {
    seq = Array.from({ length: 6 }, (_, i) => tile({ shape: shapes[i % 3]!, color: colors[i % 2]!, count: 1 + Math.floor(i / 2) }));
    gap = 5;
    unitText = 'forme ABC, couleur AB, nombre +1 tous les deux';
    const right = seq[gap]!;
    lures = [
      tile({ shape: right.shape!, color: colors[(gap + 1) % 2]!, count: right.count }),
      tile({ shape: right.shape!, color: right.color!, count: right.count! + 1 }),
      tile({ shape: shapes[(gap + 1) % 3]!, color: right.color!, count: right.count }),
      tile({ shape: right.shape!, color: right.color!, count: right.count! - 1 }),
    ];
    count = 5;
  }
  const answer = seq[gap]!;
  const board = seq.map((t, i) => (i === gap ? null : t));
  const { names, choices } = options(rng, answer, lures, count);
  return {
    spec: { game: 'logic', kind: 'pattern', prompt: gap === seq.length - 1 ? 'Quelle perle vient ensuite dans le collier?' : 'Quelle perle manque dans le collier?', board, columns: board.length, options: names, choices },
    answer: answer.name,
    key: `pat-${level}-${unitText}-${seq.map((t) => t.name).join('|')}-${gap}`,
    explanation: `Le collier répète une règle (${unitText}). La perle qui manque est : ${answer.name}.`,
    hint: level <= 3 ? 'Dis les perles à voix haute : qu’est-ce qui revient toujours?' : 'Cherche ce qui se répète. Regarde la forme, puis la couleur, puis le nombre.',
  };
}

// ───────────────────────── 2. Sorting «L’intrus du potager» ─────────────────────────

export const classifyAges: Record<number, [number, number]> = { 1: [42, 48], 2: [48, 54], 3: [48, 60], 4: [60, 72], 5: [72, 84], 6: [84, 96], 7: [96, 108], 8: [108, 120] };

export const classifyLevels: Record<string, string> = {
  1: 'Trouver l’intrus par la couleur (3 images de la même forme).',
  2: 'Trouver l’intrus par la forme (4 images de couleurs différentes).',
  3: 'Trouver l’intrus par la catégorie (animaux, fruits, véhicules…).',
  4: 'Trouver l’intrus par la taille ou le nombre, alors que les couleurs changent aussi.',
  5: 'Deux critères à la fois : « grand ET rouge ».',
  6: 'Placer une image dans deux ensembles qui se croisent (diagramme de Venn).',
  7: 'Découvrir la règle cachée d’un groupe, puis choisir l’image qui va avec.',
  8: 'Règles avec « pas » et « ou » : « ni rouge ni rond », « rouge ou étoile ».',
};

const CATEGORIES: Array<{ name: string; items: Array<[string, string]> }> = [
  { name: 'les animaux', items: [['🐰', 'lapin'], ['🐸', 'grenouille'], ['🐢', 'tortue'], ['🐝', 'abeille'], ['🦊', 'renard'], ['🐟', 'poisson']] },
  { name: 'les fruits', items: [['🍎', 'pomme'], ['🍐', 'poire'], ['🍓', 'fraise'], ['🍌', 'banane'], ['🍇', 'raisins'], ['🍒', 'cerises']] },
  { name: 'les véhicules', items: [['🚗', 'auto'], ['🚲', 'vélo'], ['🚌', 'autobus'], ['🚂', 'train'], ['⛵', 'voilier'], ['🚜', 'tracteur']] },
  { name: 'les vêtements', items: [['👕', 't-shirt'], ['🧦', 'bas'], ['🧢', 'casquette'], ['👖', 'pantalon'], ['🧤', 'gants'], ['👢', 'bottes']] },
];

/** Attribute values that occur exactly once among the tiles: an odd-one-out round must have only one such tile. */
function singletons(tiles: Attrs[]): Set<number> {
  const out = new Set<number>();
  for (const key of ['shape', 'color', 'size', 'count'] as const) {
    const values = tiles.map((t) => t[key]);
    // an attribute that is the same for none of the pictures (all different) singles nobody out
    if (values.every((v) => v === undefined) || new Set(values).size === values.length) continue;
    values.forEach((v, i) => { if (values.filter((w) => w === v).length === 1) out.add(i); });
  }
  return out;
}

/** One rule of the sorting levels: a test and its words. */
type Rule = { test: (t: Attrs) => boolean; words: string };
const colorRule = (c: LogicColor): Rule => ({ test: (t) => t.color === c, words: COLOR_WORD[c][0] });
const shapeRule = (s: LogicShape): Rule => ({ test: (t) => t.shape === s, words: `un ${SHAPE_WORD[s][0]}`.replace('un étoile', 'une étoile') });
const sizeRule = (z: 1 | 2 | 3): Rule => ({ test: (t) => t.size === z, words: SIZE_WORD[z][0] });

export function buildClassifyRound(level: Difficulty, rng: Rng): LogicRound {
  if (level === 3) {
    const [main, other] = distinct(rng, CATEGORIES, 2) as [typeof CATEGORIES[number], typeof CATEGORIES[number]];
    const inGroup = distinct(rng, main.items, 3);
    const odd = rng.pick(other.items);
    const tiles = rng.shuffle([...inGroup, odd]).map(([emoji, name]) => ({ name, emoji }) as LogicTile);
    return {
      spec: { game: 'logic', kind: 'odd', prompt: 'Lequel ne va pas avec les autres?', board: [], columns: 4, options: tiles.map((t) => t.name), choices: Object.fromEntries(tiles.map((t) => [t.name, t])) },
      answer: odd[1], key: `odd-3-${tiles.map((t) => t.name).sort().join('|')}`,
      explanation: `Les autres sont ${main.name}. ${odd[1][0]!.toUpperCase()}${odd[1].slice(1)} n’en fait pas partie.`,
      hint: 'Dis le nom de chaque image. Lesquelles sont de la même famille?',
    };
  }
  if (level <= 4) {
    for (let guard = 0; guard < 400; guard++) {
      const n = level === 1 ? 3 : 4;
      let tiles: Attrs[];
      let words: string;
      if (level === 1) {
        const shape = rng.pick(SHAPES);
        const [c, d] = distinct(rng, COLORS, 2) as [LogicColor, LogicColor];
        tiles = [...Array(n - 1).fill(null).map(() => ({ shape, color: c })), { shape, color: d }];
        words = 'la couleur';
      } else if (level === 2) {
        const [s, t] = distinct(rng, SHAPES, 2) as [LogicShape, LogicShape];
        const colors = distinct(rng, COLORS, n);
        tiles = colors.map((color, i) => ({ shape: i < n - 1 ? s : t, color }));
        words = 'la forme';
      } else {
        const bySize = rng.next() < 0.5;
        const shapes = distinct(rng, SHAPES, 2);
        const colors = distinct(rng, COLORS, 2);
        // the other attributes come in pairs, so they never single one picture out
        const pairs = rng.shuffle([0, 0, 1, 1]);
        const pairs2 = rng.shuffle([0, 0, 1, 1]);
        const common = bySize ? rng.pick([1, 3] as const) : rng.pick([2, 3]);
        const odd = bySize ? (common === 1 ? 3 : 1) : common === 2 ? 4 : 1;
        tiles = pairs.map((p, i) => ({ shape: shapes[p]!, color: colors[pairs2[i]!]!, ...(bySize ? { size: (i === 3 ? odd : common) as 1 | 2 | 3 } : { count: i === 3 ? odd : common }) }));
        words = bySize ? 'la taille' : 'le nombre';
      }
      const order = rng.shuffle(tiles.map((_, i) => i));
      const shown = order.map((i) => tiles[i]!);
      const oddIndex = order.indexOf(tiles.length - 1);
      const single = singletons(shown);
      if (single.size !== 1 || !single.has(oddIndex)) continue;
      // identical pictures get a number so each one can be tapped («rond rouge nº 2»)
      const named = shown.map(tile).map((t, i, all) => all.filter((u) => u.name === t.name).length > 1 ? { ...t, name: `${t.name} nº ${all.slice(0, i + 1).filter((u) => u.name === t.name).length}` } : t);
      return {
        spec: { game: 'logic', kind: 'odd', prompt: 'Lequel ne va pas avec les autres?', board: [], columns: named.length, options: named.map((t) => t.name), choices: Object.fromEntries(named.map((t) => [t.name, t])) },
        answer: named[oddIndex]!.name, key: `odd-${level}-${named.map((t) => t.name).sort().join('|')}`,
        explanation: `Regarde ${words} : c’est l’image « ${named[oddIndex]!.name} » qui est différente des autres.`,
        hint: `Compare ${level === 1 ? 'les couleurs' : level === 2 ? 'les formes' : 'la taille et le nombre'}.`,
      };
    }
    throw new Error('classify: no valid round');
  }
  // levels 5–8: rules about shape, colour and size
  const pool: Attrs[] = [];
  for (const shape of distinct(rng, SHAPES, 3)) for (const color of distinct(rng, COLORS, 3)) for (const size of [1, 3] as const) pool.push({ shape, color, size });
  const sample = rng.shuffle(pool);
  if (level === 6) {
    const a = colorRule(sample[0]!.color);
    const b = shapeRule(sample[1]!.shape);
    const item = rng.pick(sample);
    const place = a.test(item) && b.test(item) ? 'Dans les deux' : a.test(item) ? `Seulement « ${a.words} »` : b.test(item) ? `Seulement « ${b.words} »` : 'Dans aucun';
    const names = ['Seulement « ' + a.words + ' »', 'Dans les deux', 'Seulement « ' + b.words + ' »', 'Dans aucun'];
    const shownItem = tile(item);
    return {
      spec: {
        game: 'logic', kind: 'sort', prompt: 'Où va cette image?', board: [shownItem], columns: 1, boxes: [a.words, b.words],
        options: names, choices: Object.fromEntries(names.map((n) => [n, null])),
      },
      answer: place, key: `venn-${a.words}-${b.words}-${shownItem.name}`,
      explanation: `L’image « ${shownItem.name} » va : ${place.toLowerCase()}.`,
      hint: `Pose-toi deux questions : est-ce ${a.words}? Est-ce ${b.words}?`,
    };
  }
  for (let guard = 0; guard < 400; guard++) {
    let rule: Rule;
    let prompt: string;
    let clueBox: Attrs[] = [];
    if (level === 5) {
      const r1 = colorRule(rng.pick(COLORS));
      const r2 = sizeRule(rng.pick([1, 3] as const));
      rule = { test: (t) => r1.test(t) && r2.test(t), words: `${r2.words} ET ${r1.words}` };
      prompt = `Lequel est ${rule.words}?`;
    } else if (level === 7) {
      const base = rng.pick(sample);
      rule = rng.next() < 0.5 ? shapeRule(base.shape) : colorRule(base.color);
      clueBox = rng.shuffle(pool.filter(rule.test)).slice(0, 3);
      prompt = 'Ces trois images suivent une règle. Laquelle suit la même règle?';
    } else {
      const c = rng.pick(COLORS);
      const s = rng.pick(SHAPES);
      if (rng.next() < 0.5) {
        rule = { test: (t) => t.color !== c && t.shape !== s, words: `ni ${COLOR_WORD[c][0]} ni ${shapeRule(s).words.replace(/^une? /, '')}` };
        prompt = `Lequel n’est ${rule.words}?`;
      } else {
        rule = { test: (t) => t.color === c || t.shape === s, words: `${COLOR_WORD[c][0]} ou ${shapeRule(s).words}` };
        prompt = `Lequel est ${rule.words}?`;
      }
    }
    const fits = sample.filter((t) => rule.test(t) && !clueBox.includes(t));
    const misses = sample.filter((t) => !rule.test(t));
    if (!fits.length || misses.length < 3) continue;
    const answer = tile(rng.pick(fits));
    const lures = rng.shuffle(misses).slice(0, 3).map(tile);
    if (lures.some((l) => same(l, answer))) continue;
    // a level-7 rule must be the only one the three share with the answer
    if (level === 7) {
      const shared = (['shape', 'color', 'size'] as const).filter((k) => clueBox.every((t) => t[k] === clueBox[0]![k]));
      if (shared.length !== 1) continue;
      if (lures.some((l) => clueBox.every((t) => t[shared[0]!] === (l as Attrs)[shared[0]!]))) continue;
    }
    const { names, choices } = options(rng, answer, lures, 4);
    const ruleWords = level === 7 ? (clueBox.every((t) => t.shape === clueBox[0]!.shape) ? `ce sont tous des ${SHAPE_WORD[clueBox[0]!.shape][0]}s` : `ils sont tous ${COLOR_WORD[clueBox[0]!.color][0]}s`) : rule.words;
    return {
      spec: { game: 'logic', kind: level === 7 ? 'sort' : 'odd', prompt, board: clueBox.map(tile), columns: Math.max(1, clueBox.length), options: names, choices },
      answer: answer.name, key: `rule-${level}-${answer.name}-${names.join('|')}`,
      explanation: `La règle : ${ruleWords}. ${answer.name[0]!.toUpperCase()}${answer.name.slice(1)} la suit.`,
      hint: level === 7 ? 'Qu’est-ce que les trois images ont toutes en commun?' : 'Vérifie chaque image avec toute la règle, un mot à la fois.',
    };
  }
  throw new Error('classify rules: no valid round');
}

// ───────────────────────── 3. Matrices «Le carré qui manque» ─────────────────────────

export const matrixAges: Record<number, [number, number]> = { 1: [48, 54], 2: [60, 72], 3: [66, 78], 4: [78, 90], 5: [84, 96], 6: [90, 102], 7: [96, 108], 8: [108, 132] };

export const matrixLevels: Record<string, string> = {
  1: 'Carré de 2 × 2 : chaque rangée répète la même image.',
  2: 'Carré de 2 × 2 : la couleur change d’une colonne à l’autre, la forme d’une rangée à l’autre.',
  3: 'Analogie A est à B comme C est à ? : un seul changement (taille ou couleur).',
  4: 'Analogie avec deux changements à la fois.',
  5: 'Carré de 3 × 3 : chaque rangée a une fois chaque forme.',
  6: 'Carré de 3 × 3 : la forme suit les rangées et la couleur suit les colonnes.',
  7: 'Carré de 3 × 3 : le nombre augmente dans chaque rangée.',
  8: 'Carré de 3 × 3 : la forme et la couleur se répartissent chacune une fois par rangée et par colonne.',
};

export function buildMatrixRound(level: Difficulty, rng: Rng): LogicRound {
  const shapes = distinct(rng, SHAPES, 3);
  const colors = distinct(rng, COLORS, 3);
  let cells: LogicTile[] = [];
  let columns = 2;
  let gap = 3;
  let lures: LogicTile[] = [];
  let count = 4;
  let kind: LogicSpec['kind'] = 'matrix';
  let explanation = '';
  if (level === 1) {
    cells = [tile({ shape: shapes[0]!, color: colors[0]! }), tile({ shape: shapes[0]!, color: colors[0]! }), tile({ shape: shapes[1]!, color: colors[1]! }), tile({ shape: shapes[1]!, color: colors[1]! })];
    lures = [cells[0]!, tile({ shape: shapes[2]!, color: colors[2]! })];
    count = 3;
    explanation = 'Chaque rangée a deux fois la même image.';
  } else if (level === 2) {
    cells = [0, 1].flatMap((r) => [0, 1].map((c) => tile({ shape: shapes[r]!, color: colors[c]! })));
    lures = [cells[1]!, cells[2]!, tile({ shape: shapes[2]!, color: colors[1]! })];
    explanation = 'La forme suit la rangée et la couleur suit la colonne.';
  } else if (level <= 4) {
    kind = 'analogy';
    const a: Attrs = { shape: shapes[0]!, color: colors[0]!, size: 1 };
    const c: Attrs = { shape: shapes[1]!, color: level === 4 ? colors[0]! : colors[2]!, size: 1 };
    const b: Attrs = level === 3 ? { ...a, size: 3 } : { ...a, size: 3, color: colors[1]! };
    const d = level === 3 ? { ...c, size: 3 as const } : { ...c, size: 3 as const, color: colors[1]! };
    cells = [tile(a), tile(b), tile(c), tile(d)];
    lures = [tile({ ...d, size: 1 }), tile({ ...d, shape: a.shape }), tile({ ...c, color: d.color }), tile(b)];
    explanation = level === 3 ? 'De A à B, l’image grandit. C fait la même chose.' : 'De A à B, l’image grandit et change de couleur. C fait les deux changements.';
  } else {
    columns = 3;
    count = level === 8 ? 6 : 5;
    if (level === 5) {
      const color = colors[0]!;
      cells = [0, 1, 2].flatMap((r) => [0, 1, 2].map((c) => tile({ shape: shapes[(r + c) % 3]!, color })));
      explanation = 'Chaque rangée et chaque colonne a une fois chaque forme.';
    } else if (level === 6) {
      cells = [0, 1, 2].flatMap((r) => [0, 1, 2].map((c) => tile({ shape: shapes[r]!, color: colors[c]! })));
      explanation = 'La forme suit la rangée, la couleur suit la colonne.';
    } else if (level === 7) {
      const color = colors[0]!;
      cells = [0, 1, 2].flatMap((r) => [0, 1, 2].map((c) => tile({ shape: shapes[r]!, color, count: c + 1 })));
      explanation = 'Dans chaque rangée, il y a une forme de plus à chaque case.';
    } else {
      cells = [0, 1, 2].flatMap((r) => [0, 1, 2].map((c) => tile({ shape: shapes[(r + c) % 3]!, color: colors[(r + 2 * c) % 3]! })));
      explanation = 'Chaque forme et chaque couleur se trouvent une fois dans chaque rangée et chaque colonne.';
    }
    gap = rng.int(4, 8);
    const right = cells[gap]!;
    const r = Math.floor(gap / 3);
    const neighbours = cells.filter((_, i) => i !== gap && (Math.floor(i / 3) === r || i % 3 === gap % 3));
    lures = [
      ...neighbours,
      tile({ shape: right.shape!, color: colors.find((c) => c !== right.color)!, count: right.count }),
      tile({ shape: shapes.find((s) => s !== right.shape)!, color: right.color!, count: right.count }),
      ...(right.count ? [tile({ shape: right.shape!, color: right.color!, count: right.count === 3 ? 2 : right.count + 1 })] : []),
    ];
    lures = rng.shuffle(lures);
  }
  const answer = cells[gap]!;
  const { names, choices } = options(rng, answer, lures, count);
  const board = cells.map((t, i) => (i === gap ? null : t));
  return {
    spec: { game: 'logic', kind, prompt: kind === 'analogy' ? 'La 1re image devient la 2e. Que devient la 3e?' : 'Quelle image complète le carré?', board, columns, options: names, choices },
    answer: answer.name,
    key: `mat-${level}-${cells.map((t) => t.name).join('|')}-${gap}`,
    explanation,
    hint: kind === 'analogy' ? 'Qu’est-ce qui change entre la première et la deuxième image?' : 'Regarde la rangée, puis la colonne : qu’est-ce qui change, qu’est-ce qui reste pareil?',
  };
}

// ───────────────────────── 4. Mental rotation «Les formes qui tournent» ─────────────────────────

export const spatialAges: Record<number, [number, number]> = { 1: [36, 48], 2: [54, 66], 3: [66, 78], 4: [78, 90], 5: [90, 102], 6: [96, 114], 7: [108, 126], 8: [114, 132] };

export const spatialLevels: Record<string, string> = {
  1: 'Retrouver la même forme, même tournée, parmi des formes différentes.',
  2: 'Une pièce de 4 carrés tournée, parmi des pièces différentes (sans reflet).',
  3: 'Une pièce de 4 carrés tournée; un des choix est son reflet dans un miroir.',
  4: 'Pièce de 4 carrés : deux reflets et une pièce tournée de 90°, 180° ou 270°.',
  5: 'Pièce de 5 carrés, avec des reflets tournés.',
  6: 'Quelle pièce complète le carré? (la pièce n’est pas tournée)',
  7: 'Quelle pièce complète le carré? (il faut la tourner dans sa tête)',
  8: 'Pièce de 6 carrés, quatre choix tournés dont trois reflets.',
};

type Cell = [number, number];
const normalize = (cells: Cell[]): Cell[] => {
  const minX = Math.min(...cells.map((c) => c[0]));
  const minY = Math.min(...cells.map((c) => c[1]));
  return cells.map(([x, y]) => [x - minX, y - minY] as Cell).sort((a, b) => a[1] - b[1] || a[0] - b[0]);
};
const rotate = (cells: Cell[], quarter: number): Cell[] => {
  let out = cells;
  for (let i = 0; i < ((quarter % 4) + 4) % 4; i++) out = out.map(([x, y]) => [-y, x] as Cell);
  return normalize(out);
};
const mirror = (cells: Cell[]): Cell[] => normalize(cells.map(([x, y]) => [-x, y] as Cell));
const keyOf = (cells: Cell[]) => normalize(cells).map((c) => c.join(':')).join(',');
const rotations = (cells: Cell[]) => [0, 1, 2, 3].map((q) => keyOf(rotate(cells, q)));

/** Chiral pieces (their mirror image is a different piece), by number of squares. */
const PIECES: Record<number, Cell[][]> = {
  3: [[[0, 0], [1, 0], [1, 1]], [[0, 0], [0, 1], [0, 2]]],
  4: [[[0, 0], [0, 1], [0, 2], [1, 2]], [[0, 0], [1, 0], [1, 1], [2, 1]], [[0, 0], [1, 0], [2, 0], [1, 1]]],
  5: [[[0, 0], [1, 0], [1, 1], [1, 2], [2, 2]], [[0, 0], [0, 1], [0, 2], [0, 3], [1, 3]], [[1, 0], [2, 0], [0, 1], [1, 1], [1, 2]], [[0, 0], [0, 1], [1, 1], [1, 2], [1, 3]]],
  6: [[[0, 0], [0, 1], [1, 1], [1, 2], [2, 2], [3, 2]], [[0, 0], [1, 0], [1, 1], [1, 2], [2, 2], [2, 3]], [[0, 0], [0, 1], [0, 2], [1, 2], [2, 2], [2, 3]]],
};
const chiral = (cells: Cell[]) => !rotations(cells).includes(keyOf(mirror(cells)));

export function buildSpatialRound(level: Difficulty, rng: Rng): LogicRound {
  const color = rng.pick(COLORS);
  const label = (i: number) => `la pièce ${'ABCDEF'[i]}`;
  if (level === 1) {
    const shapes = distinct(rng, SHAPES.filter((s) => s !== 'circle'), 3);
    const target = tile({ shape: shapes[0]!, color, turn: 0 });
    const turn = rng.pick([90, 180, 270]);
    const pieces = rng.shuffle([{ shape: shapes[0]!, right: true }, { shape: shapes[1]!, right: false }, { shape: shapes[2]!, right: false }]);
    const tiles = pieces.map((p, i) => ({ ...tile({ shape: p.shape, color, turn: p.right ? turn : rng.pick([0, 90, 180, 270]) }), name: label(i), right: p.right }));
    const answer = tiles.find((t) => t.right)!;
    return {
      spec: { game: 'logic', kind: 'rotate', prompt: 'Quelle pièce est la même forme, mais tournée?', board: [target], columns: 1, options: tiles.map((t) => t.name), choices: Object.fromEntries(tiles.map(({ right: _r, ...t }) => [t.name, t])) },
      answer: answer.name, key: `rot-1-${shapes.join('|')}-${turn}`,
      explanation: `C’est ${answer.name} : la même forme, tournée.`,
      hint: 'Tourne la forme dans ta tête, comme un volant.',
    };
  }
  if (level === 6 || level === 7) {
    // a 3×3 square with a piece missing; the options are pieces (turned at level 7)
    for (let guard = 0; guard < 200; guard++) {
      const piece = rng.pick([...PIECES[3]!, ...PIECES[4]!]);
      const turned = rotate(piece, rng.int(0, 3));
      const w = Math.max(...turned.map((c) => c[0])) + 1;
      const h = Math.max(...turned.map((c) => c[1])) + 1;
      if (w > 3 || h > 3) continue;
      const ox = rng.int(0, 3 - w);
      const oy = rng.int(0, 3 - h);
      const hole = turned.map(([x, y]) => [x + ox, y + oy] as Cell);
      const holeKey = new Set(hole.map((c) => c.join(':')));
      const square: Cell[] = [];
      for (let y = 0; y < 3; y++) for (let x = 0; x < 3; x++) if (!holeKey.has(`${x}:${y}`)) square.push([x, y]);
      const shown = level === 7 ? rotate(turned, rng.int(1, 3)) : turned;
      const others = [...PIECES[3]!, ...PIECES[4]!].filter((p) => !rotations(p).includes(keyOf(turned)));
      const lureCells = [
        ...(chiral(turned) ? [rotate(mirror(turned), level === 7 ? rng.int(0, 3) : 0)] : []),
        ...rng.shuffle(others).slice(0, 3).map((p) => rotate(p, level === 7 ? rng.int(0, 3) : 0)),
      ].slice(0, 3);
      const all = rng.shuffle([{ cells: shown, right: true }, ...lureCells.map((cells) => ({ cells, right: false }))]);
      // level 6 lures are never the right piece; level 7 lures are never the right piece turned
      if (all.filter((p) => rotations(p.cells).includes(keyOf(turned))).length !== 1) continue;
      const tiles = all.map((p, i) => ({ name: label(i), color, cells: p.cells, right: p.right }));
      const answer = tiles.find((t) => t.right)!;
      return {
        spec: {
          game: 'logic', kind: 'rotate', prompt: 'Quelle pièce complète le carré?', board: [{ name: 'le carré troué', color, cells: square }], columns: 1,
          options: tiles.map((t) => t.name), choices: Object.fromEntries(tiles.map(({ right: _r, ...t }) => [t.name, t])),
        },
        answer: answer.name, key: `hole-${level}-${keyOf(hole)}-${keyOf(shown)}`,
        explanation: `${answer.name[0]!.toUpperCase()}${answer.name.slice(1)} remplit exactement le trou${level === 7 ? ', une fois tournée' : ''}.`,
        hint: level === 7 ? 'Compte les carrés du trou, puis tourne chaque pièce dans ta tête.' : 'Compte les carrés qui manquent et regarde leur forme.',
      };
    }
    throw new Error('spatial hole: no valid round');
  }
  const squares = level <= 4 ? 4 : level === 5 ? 5 : 6;
  for (let guard = 0; guard < 200; guard++) {
    const piece = rng.pick(PIECES[squares]!);
    if (!chiral(piece)) continue;
    const target = rotate(piece, rng.int(0, 3));
    const answerCells = rotate(target, rng.int(1, 3));
    const mirrors = level >= 3 ? [rotate(mirror(target), rng.int(0, 3)), rotate(mirror(target), rng.int(0, 3)), rotate(mirror(target), rng.int(0, 3))] : [];
    const others = Object.values(PIECES).flat().filter((p) => p.length === squares && !rotations(p).includes(keyOf(piece)) && !rotations(p).includes(keyOf(mirror(piece))));
    const wanted = level === 2 ? 2 : level === 3 ? 2 : 3;
    const mirrorCount = level === 3 ? 1 : level === 4 ? 2 : level === 5 ? 2 : level >= 8 ? 3 : 0;
    const lures = [...mirrors.slice(0, mirrorCount), ...rng.shuffle(others).map((p) => rotate(p, rng.int(0, 3)))].slice(0, wanted);
    const keys = lures.map(keyOf);
    if (new Set(keys).size !== keys.length) continue;
    const all = rng.shuffle([{ cells: answerCells, right: true }, ...lures.map((cells) => ({ cells, right: false }))]);
    if (all.filter((p) => rotations(p.cells).includes(keyOf(target))).length !== 1) continue;
    const tiles = all.map((p, i) => ({ name: label(i), color, cells: p.cells, right: p.right }));
    const answer = tiles.find((t) => t.right)!;
    return {
      spec: {
        game: 'logic', kind: 'rotate', prompt: 'Quelle pièce est la même, mais tournée? Attention aux reflets!',
        board: [{ name: 'la pièce modèle', color, cells: target }], columns: 1,
        options: tiles.map((t) => t.name), choices: Object.fromEntries(tiles.map(({ right: _r, ...t }) => [t.name, t])),
      },
      answer: answer.name, key: `rot-${level}-${keyOf(target)}-${keys.join('/')}`,
      explanation: `${answer.name[0]!.toUpperCase()}${answer.name.slice(1)} est la pièce modèle tournée. Les autres sont des reflets ou d’autres pièces.`,
      hint: 'Repère un coin de la pièce et suis-le pendant que tu la tournes dans ta tête.',
    };
  }
  throw new Error('spatial: no valid round');
}

// ───────────────────────── 5. Deduction «Le détective du jardin» ─────────────────────────

export const deductionAges: Record<number, [number, number]> = { 1: [54, 60], 2: [60, 72], 3: [72, 78], 4: [72, 84], 5: [84, 96], 6: [90, 102], 7: [96, 108], 8: [108, 132] };

export const deductionLevels: Record<string, string> = {
  1: '« Qui est-ce? » : 3 images, un indice.',
  2: '4 images, deux indices.',
  3: 'Un indice avec « pas » : « il n’est pas rouge ».',
  4: 'Grille de 4 × 4 : la rangée dit quel fruit manque.',
  5: 'Grille de 4 × 4 : il faut regarder la rangée ET la colonne.',
  6: '6 images, trois indices dont un avec « pas ».',
  7: 'Qui est le premier? Trois animaux en file et deux indices d’ordre.',
  8: 'Quatre animaux en file : trois indices d’ordre, dont un avec « pas ».',
};

const FRUITS: Array<[string, string]> = [['🍎', 'pomme'], ['🍐', 'poire'], ['🍓', 'fraise'], ['🍌', 'banane'], ['🍇', 'raisins'], ['🍊', 'orange']];
const RUNNERS: Array<[string, string, string]> = [['🐰', 'le lapin', 'lapin'], ['🐢', 'la tortue', 'tortue'], ['🐌', 'l’escargot', 'escargot'], ['🦊', 'le renard', 'renard'], ['🐸', 'la grenouille', 'grenouille']];

/** A 4×4 Latin square: each fruit once per row and column. */
function latin4(rng: Rng): number[][] {
  const base = [[0, 1, 2, 3], [1, 0, 3, 2], [2, 3, 0, 1], [3, 2, 1, 0]];
  const rows = rng.shuffle([0, 1, 2, 3]);
  const cols = rng.shuffle([0, 1, 2, 3]);
  const symbols = rng.shuffle([0, 1, 2, 3]);
  return rows.map((r) => cols.map((c) => symbols[base[r]![c]!]!));
}

export function buildDeductionRound(level: Difficulty, rng: Rng): LogicRound {
  if (level === 4 || level === 5) {
    const fruits = distinct(rng, FRUITS, 4);
    const grid = latin4(rng);
    const r = rng.int(0, 3);
    const c = rng.int(0, 3);
    const hidden = new Set<string>([`${r}:${c}`]);
    if (level === 5) {
      // a second gap in the row leaves two fruits possible; the column (all shown) holds the other one
      hidden.add(`${r}:${rng.pick([0, 1, 2, 3].filter((x) => x !== c))}`);
    }
    const board: Array<LogicTile | null> = grid.flatMap((row, y) => row.map((f, x) => (x === c && y === r ? null : hidden.has(`${y}:${x}`) ? { name: 'case vide' } : { name: fruits[f]![1], emoji: fruits[f]![0] })));
    const answer = fruits[grid[r]![c]!]!;
    const tiles = fruits.map(([emoji, name]) => ({ name, emoji }));
    return {
      spec: { game: 'logic', kind: 'grid', prompt: 'Un seul fruit de chaque sorte par rangée et par colonne. Lequel va dans la case « ? »?', board, columns: 4, options: tiles.map((t) => t.name), choices: Object.fromEntries(tiles.map((t) => [t.name, t])) },
      answer: answer[1], key: `grid-${level}-${grid.flat().join('')}-${[...hidden].join(',')}`,
      explanation: level === 4 ? `Il manque seulement ${answer[1] === 'raisins' ? 'les raisins' : `la ${answer[1]}`.replace('la orange', 'l’orange')} dans cette rangée.` : `La rangée laisse deux fruits possibles; la colonne en a déjà un, alors c’est : ${answer[1]}.`,
      hint: level === 4 ? 'Regarde les fruits de la rangée : lequel n’y est pas encore?' : 'Regarde la rangée, puis la colonne de la case qui brille.',
    };
  }
  if (level >= 7) return orderRound(level, rng);
  // who is it: candidates differ by shape, colour and size; clues settle exactly one
  const n = level === 1 ? 3 : level <= 3 ? 4 : 6;
  const wantedClues = level === 1 ? 1 : level <= 3 ? 2 : 3;
  for (let guard = 0; guard < 500; guard++) {
    const candidates: Attrs[] = [];
    const shapes = distinct(rng, SHAPES, 3);
    const colors = distinct(rng, COLORS, 3);
    while (candidates.length < n) {
      const c: Attrs = { shape: rng.pick(shapes), color: rng.pick(colors), ...(level >= 6 ? { size: rng.pick([1, 3] as const) } : {}) };
      if (!candidates.some((x) => tileName(x) === tileName(c))) candidates.push(c);
    }
    const answer = rng.pick(candidates);
    const pool: Array<{ text: string; test: (t: Attrs) => boolean; negative: boolean }> = [
      { text: `C’est ${COLOR_WORD[answer.color][0]}.`, test: (t) => t.color === answer.color, negative: false },
      { text: `C’est ${shapeRule(answer.shape).words}.`, test: (t) => t.shape === answer.shape, negative: false },
      ...(answer.size ? [{ text: `C’est ${SIZE_WORD[answer.size][0]}.`, test: (t: Attrs) => t.size === answer.size, negative: false }] : []),
      ...colors.filter((c) => c !== answer.color).map((c) => ({ text: `Ce n’est pas ${COLOR_WORD[c][0]}.`, test: (t: Attrs) => t.color !== c, negative: true })),
      ...shapes.filter((s) => s !== answer.shape).map((s) => ({ text: `Ce n’est pas ${shapeRule(s).words}.`, test: (t: Attrs) => t.shape !== s, negative: true })),
    ];
    const chosen = rng.shuffle(pool.filter((p) => (level >= 3 ? true : !p.negative))).slice(0, wantedClues);
    if (level >= 3 && !chosen.some((p) => p.negative)) continue;
    const left = candidates.filter((t) => chosen.every((p) => p.test(t)));
    if (left.length !== 1) continue;
    // every clue must be needed (no clue alone settles it when there are several)
    if (wantedClues > 1 && chosen.some((p) => candidates.filter((t) => chosen.filter((q) => q !== p).every((q) => q.test(t))).length === 1)) continue;
    const tiles = rng.shuffle(candidates).map(tile);
    return {
      spec: { game: 'logic', kind: 'who', prompt: 'Qui est-ce? Écoute les indices.', board: [], columns: Math.min(n, 3), clues: chosen.map((p) => p.text), options: tiles.map((t) => t.name), choices: Object.fromEntries(tiles.map((t) => [t.name, t])) },
      answer: tileName(answer), key: `who-${level}-${tiles.map((t) => t.name).sort().join('|')}-${chosen.map((p) => p.text).join('')}`,
      explanation: `Avec tous les indices, il ne reste que : ${tileName(answer)}.`,
      hint: 'Prends un indice à la fois et cache dans ta tête les images qui ne le suivent pas.',
    };
  }
  throw new Error('deduction: no valid round');
}

const cap = (s: string) => s[0]!.toUpperCase() + s.slice(1);

/** Clues about a line of animals (who is in front of whom, who is not first or last), checked by trying every order. */
type OrderClue = { text: string; test: (order: number[]) => boolean; negative: boolean };

function permutations(n: number): number[][] {
  if (n === 1) return [[0]];
  return permutations(n - 1).flatMap((p) => Array.from({ length: n }, (_, i) => [...p.slice(0, i), n - 1, ...p.slice(i)]));
}

function orderRound(level: Difficulty, rng: Rng): LogicRound {
  const n = level === 7 ? 3 : 4;
  const wanted = level === 7 ? 2 : 3;
  const perms = permutations(n);
  for (let guard = 0; guard < 500; guard++) {
    const animals = distinct(rng, RUNNERS, n);
    const truth = rng.shuffle(animals.map((_, i) => i)); // truth[position] = animal
    const pos = (order: number[], a: number) => order.indexOf(a);
    const pool: OrderClue[] = [];
    for (let a = 0; a < n; a++) for (let b = 0; b < n; b++) {
      if (a !== b && pos(truth, a) < pos(truth, b)) pool.push({ text: `${cap(animals[a]![1])} est devant ${animals[b]![1]}.`, test: (o) => pos(o, a) < pos(o, b), negative: false });
    }
    if (level === 8) for (let a = 0; a < n; a++) {
      const fem = animals[a]![1].startsWith('la');
      if (pos(truth, a) !== 0) pool.push({ text: `${cap(animals[a]![1])} n’est pas ${fem ? 'la première' : 'le premier'}.`, test: (o) => pos(o, a) !== 0, negative: true });
      if (pos(truth, a) !== n - 1) pool.push({ text: `${cap(animals[a]![1])} n’est pas ${fem ? 'la dernière' : 'le dernier'}.`, test: (o) => pos(o, a) !== n - 1, negative: true });
    }
    const clues = rng.shuffle(pool).slice(0, wanted);
    if (level === 8 && !clues.some((c) => c.negative)) continue;
    const ask = level === 7 ? 0 : rng.pick([0, n - 1]);
    const fits = (cs: OrderClue[]) => perms.filter((o) => cs.every((c) => c.test(o)));
    const answers = new Set(fits(clues).map((o) => o[ask]));
    if (answers.size !== 1) continue;
    // every clue is needed
    if (clues.some((c) => new Set(fits(clues.filter((d) => d !== c)).map((o) => o[ask])).size === 1)) continue;
    const answer = animals[truth[ask]!]!;
    const tiles = rng.shuffle(animals).map(([emoji, , name]) => ({ name, emoji }));
    return {
      spec: {
        game: 'logic', kind: 'order', prompt: ask === 0 ? 'Qui est le premier de la file?' : 'Qui est le dernier de la file?', board: [], columns: n,
        clues: clues.map((c) => c.text), options: tiles.map((t) => t.name), choices: Object.fromEntries(tiles.map((t) => [t.name, t])),
      },
      answer: answer[2], key: `order-${level}-${truth.map((i) => animals[i]![2]).join('>')}-${clues.map((c) => c.text).join('')}`,
      explanation: `Avec les indices, ${answer[1]} est ${ask === 0 ? 'en premier' : 'en dernier'}.`,
      hint: 'Place les animaux un à un avec tes doigts, en suivant chaque indice.',
    };
  }
  throw new Error('order: no valid round');
}
