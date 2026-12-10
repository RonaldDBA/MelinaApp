import type { CodingSpec, Difficulty, Direction, DragSpec, PlaySpec, RhythmSpec, Rng, StopGoSpec, TraceSpec } from '@melina/shared';

import { gradePuzzle, gradeSeek, puzzleRound, seekRound, solvePuzzle } from './play-find';
import { changeRound, changeTargets, gradeChange } from './play-change';

/**
 * Coding and motor games (08/12/2026): «La coccinelle programmée», «Stop ou go!», «Le sentier de l’escargot»,
 * «Les graines à planter» and «Le tambour de la grenouille». Eight levels each. The motor games are scored on accuracy
 * and control, never on speed: reaction times are not stored or reported (reports/Reasoning games engagement and
 * cycle 2.md). Every widths, tempo and duration here is an estimate to tune on the children's own play.
 */

export interface PlayRound {
  spec: PlaySpec;
  key: string;
  pass: number;
  explanation: string;
  hint: string;
}

export interface PlayGrade {
  score: number;
  passed: boolean;
  /** a short French sentence for the result panel */
  detail: string;
  /**
   * false = right, but after slips inside the one answer (wrong taps before the right one): the round counts as
   * right with help, so it does not climb the level nor trigger the level-up dance (a 3-year-old tapping every
   * friend in turn must not move up). Absent = the score alone says it.
   */
  clean?: boolean;
}

type Cell = [number, number];
const MOVES: Record<Direction, Cell> = { R: [1, 0], L: [-1, 0], U: [0, -1], D: [0, 1] };
const DIRS: Direction[] = ['R', 'L', 'U', 'D'];
const eq = (a: Cell, b: Cell) => a[0] === b[0] && a[1] === b[1];
const has = (list: Cell[], c: Cell) => list.some((x) => eq(x, c));

// ───────────────────────── Coding «La coccinelle programmée» ─────────────────────────

export const codingAges: Record<number, [number, number]> = { 1: [48, 60], 2: [60, 66], 3: [66, 78], 4: [78, 90], 5: [84, 96], 6: [84, 102], 7: [96, 114], 8: [108, 132] };
export const codingLevels: Record<string, string> = {
  1: 'Une rangée de 4 cases : avancer jusqu’à la feuille.',
  2: 'Grille de 3 × 3 : tourner une fois, 4 flèches au plus.',
  3: 'Grille de 4 × 4 avec des roches à contourner.',
  4: 'Ramasser une feuille en chemin avant d’arriver.',
  5: 'Grille de 5 × 5 : il faut utiliser « répète » pour avoir assez de blocs.',
  6: 'Trouver et corriger l’erreur dans un programme presque juste.',
  7: 'Roches, feuilles et « répète » dans une grille de 5 × 5.',
  8: 'Un escalier : répéter un groupe de flèches.',
};

/** Shortest path (moves) from start through every leaf to the goal, avoiding rocks; null if impossible. */
export function shortestPath(spec: Pick<CodingSpec, 'width' | 'height' | 'start' | 'goal' | 'rocks' | 'leaves'>): Direction[] | null {
  const all = (1 << spec.leaves.length) - 1;
  const key = (c: Cell, m: number) => `${c[0]}:${c[1]}:${m}`;
  const startMask = spec.leaves.reduce((m, l, i) => (eq(l, spec.start) ? m | (1 << i) : m), 0);
  const queue: Array<{ c: Cell; m: number; path: Direction[] }> = [{ c: spec.start, m: startMask, path: [] }];
  const seen = new Set([key(spec.start, startMask)]);
  while (queue.length) {
    const { c, m, path } = queue.shift()!;
    if (m === all && eq(c, spec.goal)) return path;
    for (const d of DIRS) {
      const n: Cell = [c[0] + MOVES[d][0], c[1] + MOVES[d][1]];
      if (n[0] < 0 || n[1] < 0 || n[0] >= spec.width || n[1] >= spec.height || has(spec.rocks, n)) continue;
      const nm = spec.leaves.reduce((acc, l, i) => (eq(l, n) ? acc | (1 << i) : acc), m);
      const k = key(n, nm);
      if (seen.has(k)) continue;
      seen.add(k);
      queue.push({ c: n, m: nm, path: [...path, d] });
    }
  }
  return null;
}

/** Runs of the same direction: «R,R,R,U» → [[R,3],[U,1]]. */
const runs = (path: Direction[]) => path.reduce<Array<[Direction, number]>>((out, d) => {
  const last = out[out.length - 1];
  if (last && last[0] === d) last[1] += 1;
  else out.push([d, 1]);
  return out;
}, []);

/** A program for a path: one arrow per move, or «3*R» for runs when repeat blocks are allowed. */
export function programFor(path: Direction[], loops: boolean): string {
  if (!loops) return path.join(',');
  return runs(path).map(([d, n]) => (n >= 3 ? `${n}*${d}` : Array(n).fill(d).join(','))).join(',');
}

type Program = Array<{ times: number; body: Direction | Program }>;

/** Parses «R,2*U,3*(R,U)». Returns null when the text is not a program. */
export function parseProgram(text: string): Program | null {
  let i = 0;
  const s = text.replace(/\s+/g, '').toUpperCase();
  const list = (): Program | null => {
    const out: Program = [];
    for (;;) {
      let times = 1;
      const m = /^(\d{1,2})\*/.exec(s.slice(i));
      if (m) {
        times = Number(m[1]);
        i += m[0].length;
        if (times < 1 || times > 12) return null;
      }
      if (s[i] === '(') {
        i++;
        const inner = list();
        if (!inner || s[i] !== ')') return null;
        i++;
        out.push({ times, body: inner });
      } else if (s[i] && 'RLUD'.includes(s[i]!)) {
        out.push({ times, body: s[i] as Direction });
        i++;
      } else return null;
      if (s[i] === ',') {
        i++;
        continue;
      }
      return out;
    }
  };
  if (!s) return null;
  const program = list();
  return program && i === s.length ? program : null;
}

/** Blocks used: an arrow is 1; a repeat is 1 plus what it holds. */
export const blockCount = (p: Program): number => p.reduce((n, item) => n + (item.times > 1 ? 1 : 0) + (typeof item.body === 'string' ? 1 : blockCount(item.body)), 0);

/** Expands a program into moves (stops at `cap`). */
export function expand(p: Program, cap = 60): Direction[] {
  const out: Direction[] = [];
  const walk = (q: Program) => {
    for (const item of q) for (let t = 0; t < item.times && out.length <= cap; t++) {
      if (typeof item.body === 'string') out.push(item.body);
      else walk(item.body);
    }
  };
  walk(p);
  return out.slice(0, cap + 1);
}

export function runProgram(spec: CodingSpec, text: string): { ok: boolean; reason: string; cells: Cell[] } | null {
  const program = parseProgram(text);
  if (!program) return null;
  if (!spec.loops && program.some((item) => item.times > 1)) return { ok: false, reason: 'Pas de « répète » dans ce niveau.', cells: [] };
  if (blockCount(program) > spec.maxBlocks) return { ok: false, reason: `Trop de blocs : ${spec.maxBlocks} au plus.`, cells: [] };
  const moves = expand(program);
  if (moves.length > 60) return { ok: false, reason: 'Le programme est trop long.', cells: [] };
  let c: Cell = spec.start;
  const cells: Cell[] = [c];
  const picked = new Set<string>();
  for (const d of moves) {
    c = [c[0] + MOVES[d][0], c[1] + MOVES[d][1]];
    if (c[0] < 0 || c[1] < 0 || c[0] >= spec.width || c[1] >= spec.height) return { ok: false, reason: 'La coccinelle est sortie de la grille.', cells };
    if (has(spec.rocks, c)) return { ok: false, reason: 'La coccinelle s’est cognée sur une roche.', cells };
    cells.push(c);
    if (has(spec.leaves, c)) picked.add(c.join(':'));
  }
  if (picked.size < spec.leaves.length) return { ok: false, reason: 'Il reste une feuille à ramasser.', cells };
  if (!eq(c, spec.goal)) return { ok: false, reason: 'La coccinelle n’est pas arrivée sur la fleur.', cells };
  return { ok: true, reason: 'La coccinelle est arrivée!', cells };
}

function codingRound(level: Difficulty, rng: Rng): PlayRound {
  for (let guard = 0; guard < 2000; guard++) {
    const size: [number, number] = level === 1 ? [4, 1] : level === 2 ? [3, 3] : level <= 4 || level === 6 ? [4, 4] : level <= 7 ? [5, 5] : [6, 6];
    const [w, h] = size;
    const loops = level === 5 || level >= 7;
    const cell = (): Cell => [rng.int(0, w - 1), rng.int(0, h - 1)];
    let start: Cell;
    let goal: Cell;
    let rocks: Cell[] = [];
    const leaves: Cell[] = [];
    if (level === 1) {
      const right = rng.next() < 0.5;
      start = [right ? 0 : 3, 0];
      goal = [right ? 3 : 0, 0];
    } else if (level === 8) {
      const k = rng.int(3, 4);
      const x0 = rng.int(0, w - 1 - k);
      const y0 = rng.int(k, h - 1);
      start = [x0, y0];
      goal = [x0 + k, y0 - k];
      // rocks block the two plain L-shaped ways, so the stairs are the way
      rocks = [[x0 + 2, y0], [x0, y0 - 2]];
      for (let i = 0; i < 2; i++) {
        const r = cell();
        if (!eq(r, start) && !eq(r, goal) && !has(rocks, r)) rocks.push(r);
      }
    } else {
      start = cell();
      goal = cell();
      const rockCount = level === 2 ? 0 : level === 5 ? rng.int(0, 2) : rng.int(2, 4);
      for (let i = 0; i < rockCount; i++) {
        const r = cell();
        if (!eq(r, start) && !eq(r, goal) && !has(rocks, r)) rocks.push(r);
      }
      const leafCount = level === 4 ? 1 : level === 7 ? rng.int(1, 2) : 0;
      for (let i = 0; i < leafCount; i++) {
        const l = cell();
        if (!eq(l, start) && !eq(l, goal) && !has(rocks, l) && !has(leaves, l)) leaves.push(l);
      }
    }
    const base = { width: w, height: h, start, goal, rocks, leaves };
    const path = shortestPath(base);
    if (!path || !path.length) continue;
    const turns = runs(path).length - 1;
    const len = path.length;
    let maxBlocks: number;
    if (level === 1) {
      maxBlocks = len + 2;
    } else if (level === 2) {
      if (len < 2 || len > 4 || turns !== 1) continue;
      maxBlocks = 4;
    } else if (level === 3 || level === 6) {
      if (len < 4 || turns < 2) continue;
      maxBlocks = len + 1;
    } else if (level === 4) {
      if (len < 4 || len > 8) continue;
      maxBlocks = len + 1;
    } else if (level === 5) {
      const blocks = blockCount(parseProgram(programFor(path, true))!);
      // a repeat must save blocks: without it, the arrows do not fit
      if (len < 6 || blocks + 1 >= len) continue;
      maxBlocks = blocks + 1;
    } else if (level === 7) {
      const blocks = blockCount(parseProgram(programFor(path, true))!);
      if (len < 6) continue;
      maxBlocks = blocks + 2;
    } else {
      if (len !== (goal[0] - start[0]) * 2) continue;
      maxBlocks = 4;
    }
    const spec: CodingSpec = {
      game: 'coding', prompt: leaves.length ? 'Programme la coccinelle : ramasse les feuilles, puis va sur la fleur.' : 'Programme la coccinelle pour qu’elle aille sur la fleur.',
      ...base, maxBlocks, loops,
    };
    if (level === 6) {
      // a program that almost works: one arrow is wrong
      const broken = [...path];
      const at = rng.int(0, broken.length - 1);
      broken[at] = rng.pick(DIRS.filter((d) => d !== path[at]));
      spec.given = broken.join(',');
      if (runProgram(spec, spec.given)?.ok) continue;
      spec.prompt = 'Ce programme a une erreur. Corrige-le pour que la coccinelle arrive sur la fleur.';
    }
    if (level === 8) {
      const stairs = `${goal[0] - start[0]}*(R,U)`;
      if (!runProgram(spec, stairs)?.ok) continue;
    }
    if (!runProgram(spec, solveCoding(spec))?.ok) continue;
    return {
      spec, pass: 1,
      key: `code-${level}-${w}x${h}-${start.join(':')}-${goal.join(':')}-${rocks.map((r) => r.join(':')).join('|')}-${leaves.map((l) => l.join(':')).join('|')}`,
      explanation: `Un chemin possible : ${solveCoding(spec).replace(/,/g, ', ')}.`,
      hint: loops ? 'Cherche les flèches qui se répètent : un bloc « répète » les remplace.' : 'Mets ton doigt sur la coccinelle et avance case par case.',
    };
  }
  throw new Error('coding: no valid round');
}

function solveCoding(spec: CodingSpec): string {
  const path = shortestPath(spec)!;
  const plain = programFor(path, spec.loops);
  if (blockCount(parseProgram(plain)!) <= spec.maxBlocks) return plain;
  // the staircase: k × (R,U)
  return `${path.length / 2}*(${path[0]},${path[1]})`;
}

// ───────────────────────── Stop or go «Stop ou go!» ─────────────────────────

export const stopGoAges: Record<number, [number, number]> = { 1: [36, 42], 2: [42, 48], 3: [48, 60], 4: [60, 72], 5: [72, 84], 6: [84, 96], 7: [96, 108], 8: [108, 132] };
export const stopGoLevels: Record<string, string> = {
  1: 'Toucher chaque grenouille qui saute (3 secondes chacune).',
  2: 'Toucher les grenouilles, pas les fleurs.',
  3: 'Plus de fleurs, et les images restent moins longtemps.',
  4: 'La règle change au milieu : maintenant, les papillons!',
  5: 'Attention aux animaux verts qui ressemblent aux grenouilles.',
  6: 'Quand la grenouille devient rouge, on ne touche plus.',
  7: 'Règle à l’envers : touche tout, SAUF les grenouilles.',
  8: 'La règle change à chaque image : écoute avant de toucher.',
};

const FROG = { emoji: '🐸', name: 'grenouille' };
const FLOWERS = [{ emoji: '🌸', name: 'fleur' }, { emoji: '🌼', name: 'marguerite' }, { emoji: '🌷', name: 'tulipe' }];
const LOOKALIKES = [{ emoji: '🐢', name: 'tortue' }, { emoji: '🦎', name: 'lézard' }, { emoji: '🐊', name: 'crocodile' }];
const BUTTERFLY = { emoji: '🦋', name: 'papillon' };

function stopGoRound(level: Difficulty, rng: Rng): PlayRound {
  const n = level <= 2 ? 8 : 10;
  const stay = [0, 3000, 2500, 2000, 2000, 1800, 1800, 1600, 1800][level]!;
  const nogoShare = level === 1 ? 0 : level === 2 ? 0.3 : 0.4;
  const items: StopGoSpec['items'] = [];
  let prompt = 'Touche chaque grenouille qui saute!';
  for (let i = 0; i < n; i++) {
    const at = 800 + i * (stay + 600);
    const nogo = i > 0 && rng.next() < nogoShare;
    let item: { emoji: string; name: string; go: boolean; rule?: string; stopAfter?: number };
    if (level <= 3) {
      item = nogo ? { ...rng.pick(FLOWERS), go: false } : { ...FROG, go: true };
      if (level >= 2) prompt = 'Touche les grenouilles. Ne touche pas les fleurs!';
    } else if (level === 4) {
      const second = i >= n / 2;
      const target = second ? BUTTERFLY : FROG;
      const other = second ? FROG : BUTTERFLY;
      item = nogo ? { ...other, go: false } : { ...target, go: true };
      if (i === Math.floor(n / 2)) item.rule = 'Attention! Maintenant, touche les papillons!';
      prompt = 'Touche les grenouilles… jusqu’à ce que la règle change!';
    } else if (level === 5) {
      item = nogo ? { ...rng.pick(LOOKALIKES), go: false } : { ...FROG, go: true };
      prompt = 'Touche seulement les grenouilles. Attention aux autres animaux verts!';
    } else if (level === 6) {
      item = nogo ? { ...FROG, go: false, stopAfter: 450 } : { ...FROG, go: true };
      prompt = 'Touche les grenouilles. Si une grenouille devient rouge, ne la touche pas!';
    } else if (level === 7) {
      item = nogo ? { ...FROG, go: false } : { ...rng.pick([...FLOWERS, BUTTERFLY]), go: true };
      prompt = 'Touche tout… SAUF les grenouilles!';
    } else {
      const frogs = rng.next() < 0.5;
      const isFrog = rng.next() < 0.5;
      item = { ...(isFrog ? FROG : rng.pick(FLOWERS)), go: frogs === isFrog, rule: frogs ? 'Grenouilles!' : 'Fleurs!' };
      prompt = 'Écoute la règle avant chaque image : « Grenouilles! » ou « Fleurs! »';
    }
    items.push({ id: `i${i + 1}`, at, stay, ...item });
  }
  if (!items.some((it) => it.go)) items[0]!.go = true;
  return {
    spec: { game: 'stop-go', prompt, items }, pass: 0.8,
    key: `stop-${level}-${items.map((it) => `${it.name}${it.go ? '+' : '-'}`).join('')}`,
    explanation: 'Le secret : regarder, réfléchir une petite seconde, puis toucher.',
    hint: 'Pas besoin d’aller vite : regarde bien avant de toucher.',
  };
}

/** Taps: «i1@820,i3@1500» (picture id and ms since it appeared). */
function gradeStopGo(spec: StopGoSpec, answer: string): PlayGrade | null {
  const taps = new Map<string, number>();
  // «-»: no picture was tapped
  for (const part of answer === '-' ? [] : answer.split(',').filter(Boolean)) {
    const m = /^(i\d{1,2})@(\d{1,5})$/.exec(part.trim());
    if (!m || !spec.items.some((it) => it.id === m[1])) return null;
    if (!taps.has(m[1]!)) taps.set(m[1]!, Number(m[2]));
  }
  const go = spec.items.filter((it) => it.go);
  const nogo = spec.items.filter((it) => !it.go);
  const hits = go.filter((it) => taps.has(it.id)).length;
  // a stop picture tapped before it turned red was a fair tap: it does not count against her
  const rejections = nogo.filter((it) => !taps.has(it.id) || (it.stopAfter !== undefined && taps.get(it.id)! < it.stopAfter)).length;
  const hitRate = go.length ? hits / go.length : 1;
  const score = nogo.length ? (hitRate + rejections / nogo.length) / 2 : hitRate;
  const passed = score >= 0.8 && hitRate >= 0.75;
  return { score, passed, detail: `${hits} sur ${go.length} bonnes images touchées${nogo.length ? `, ${rejections} sur ${nogo.length} pièges évités` : ''}.` };
}

// ───────────────────────── Tracing «Le sentier de l’escargot» ─────────────────────────

export const traceAges: Record<number, [number, number]> = { 1: [36, 42], 2: [42, 48], 3: [48, 54], 4: [48, 60], 5: [54, 66], 6: [60, 72], 7: [72, 90], 8: [84, 120] };
export const traceLevels: Record<string, string> = {
  1: 'Suivre une ligne droite large.', 2: 'Suivre une vague.', 3: 'Suivre un zigzag.', 4: 'Faire le tour d’un cercle.',
  5: 'Faire le tour d’un carré.', 6: 'Faire le tour d’un triangle.', 7: 'Suivre une boucle.', 8: 'Tracer un huit, sentier étroit.',
};
const TRACE_WIDTH = [0, 60, 55, 45, 45, 38, 32, 28, 22];
const TRACE_NAME = ['', 'la ligne', 'la vague', 'le zigzag', 'le cercle', 'le carré', 'le triangle', 'la boucle', 'le huit'];

function densify(points: Cell[], step = 12): Cell[] {
  const out: Cell[] = [];
  for (let i = 0; i < points.length - 1; i++) {
    const [ax, ay] = points[i]!;
    const [bx, by] = points[i + 1]!;
    const n = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay) / step));
    for (let k = 0; k < n; k++) out.push([Math.round(ax + ((bx - ax) * k) / n), Math.round(ay + ((by - ay) * k) / n)]);
  }
  out.push(points[points.length - 1]!);
  return out;
}

function tracePath(level: number, rng: Rng): Cell[] {
  const cx = 500 + rng.int(-40, 40);
  const cy = 300 + rng.int(-20, 20);
  const curve = (f: (t: number) => Cell, n = 120) => Array.from({ length: n + 1 }, (_, i) => f(i / n)).map(([x, y]) => [Math.round(x), Math.round(y)] as Cell);
  switch (level) {
    case 1: return densify([[120, cy], [880, cy]]);
    case 2: { const amp = rng.int(80, 120); return curve((t) => [120 + 760 * t, cy + amp * Math.sin(t * Math.PI * 4)]); }
    case 3: { const teeth = rng.int(3, 4); return densify(Array.from({ length: teeth * 2 + 1 }, (_, i) => [120 + (760 * i) / (teeth * 2), i % 2 ? cy - 140 : cy + 140] as Cell)); }
    case 4: { const r = rng.int(190, 220); return curve((t) => [cx + r * Math.cos(-Math.PI / 2 + 2 * Math.PI * t), cy + r * Math.sin(-Math.PI / 2 + 2 * Math.PI * t)]); }
    case 5: { const s = rng.int(190, 220); return densify([[cx - s, cy - s], [cx + s, cy - s], [cx + s, cy + s], [cx - s, cy + s], [cx - s, cy - s]]); }
    case 6: { const s = rng.int(220, 250); return densify([[cx, cy - s], [cx + s, cy + s * 0.8], [cx - s, cy + s * 0.8], [cx, cy - s]]); }
    case 7: return curve((t) => [140 + 720 * t + 90 * Math.sin(t * Math.PI * 6), cy - 120 * Math.cos(t * Math.PI * 6) + 40], 220);
    default: { const a = rng.int(300, 340); const b = rng.int(200, 230); return curve((t) => [cx + a * Math.sin(2 * Math.PI * t), cy + b * Math.sin(4 * Math.PI * t) / 1.2], 240); }
  }
}

function traceRound(level: Difficulty, rng: Rng): PlayRound {
  let path = tracePath(level, rng);
  if (level <= 3 && rng.next() < 0.5) path = [...path].reverse();
  path = path.map(([x, y]) => [Math.max(30, Math.min(970, x)), Math.max(30, Math.min(570, y))] as Cell);
  const spec: TraceSpec = { game: 'trace', prompt: `Aide l’escargot : suis ${TRACE_NAME[level]} avec ton doigt, sans sortir du sentier.`, path, width: TRACE_WIDTH[level]!, name: TRACE_NAME[level]! };
  return {
    spec, pass: 1, key: `trace-${level}-${path[0]!.join(':')}-${path[Math.floor(path.length / 2)]!.join(':')}`,
    explanation: 'Doucement et sans lever le doigt : c’est comme ça que l’escargot arrive au bout.',
    hint: 'Va lentement. Regarde un peu devant ton doigt.',
  };
}

const distToSegment = ([px, py]: Cell, [ax, ay]: Cell, [bx, by]: Cell) => {
  const dx = bx - ax;
  const dy = by - ay;
  const t = dx || dy ? Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy))) : 0;
  return Math.hypot(px - (ax + t * dx), py - (ay + t * dy));
};

/** Points «x:y;x:y;…» on the 1000 × 600 board. */
function gradeTrace(spec: TraceSpec, answer: string): PlayGrade | null {
  const parts = answer.split(';').filter(Boolean);
  if (parts.length > 5000) return null;
  const points: Cell[] = [];
  for (const p of parts) {
    const m = /^(-?\d{1,4}):(-?\d{1,4})$/.exec(p.trim());
    if (!m) return null;
    points.push([Number(m[1]), Number(m[2])]);
  }
  if (!points.length) return { score: 0, passed: false, detail: 'Le sentier n’a pas été tracé.' };
  const tol = spec.width * 1.15;
  // checkpoints every ~40 units, reached in order (a few may be skipped at once, as a quick finger does)
  const checkpoints = spec.path.filter((_, i) => i % 3 === 0 || i === spec.path.length - 1);
  let next = 0;
  for (const p of points) {
    for (let k = next; k < Math.min(checkpoints.length, next + 4); k++) {
      if (Math.hypot(p[0] - checkpoints[k]![0], p[1] - checkpoints[k]![1]) <= tol) {
        next = k + 1;
        break;
      }
    }
  }
  const coverage = next / checkpoints.length;
  const inside = points.filter((p) => spec.path.some((a, i) => i < spec.path.length - 1 && distToSegment(p, a, spec.path[i + 1]!) <= tol)).length / points.length;
  const passed = coverage >= 0.9 && inside >= 0.8;
  return { score: Math.min(coverage, inside), passed, detail: `Sentier parcouru : ${Math.round(coverage * 100)} %. Dans le sentier : ${Math.round(inside * 100)} % du trait.` };
}

// ───────────────────────── Drag «Les graines à planter» ─────────────────────────

export const dragAges: Record<number, [number, number]> = { 1: [30, 36], 2: [36, 42], 3: [42, 48], 4: [48, 60], 5: [60, 72], 6: [72, 84], 7: [84, 96], 8: [96, 120] };
export const dragLevels: Record<string, string> = {
  1: 'Glisser une graine dans un grand pot.', 2: 'Deux graines, deux pots de couleur.', 3: 'Trois graines.', 4: 'Quatre graines, pots plus petits.',
  5: 'Quatre graines, pots petits et rapprochés.', 6: 'Cinq graines.', 7: 'Les pots se balancent doucement.', 8: 'Six graines, petits pots qui se balancent.',
};
const SEED_COLORS = ['rouge', 'bleu', 'jaune', 'vert', 'violet', 'orange'];
const DRAG_TABLE: Record<number, [seeds: number, r: number, sway: number, close: boolean]> = {
  1: [1, 120, 0, false], 2: [2, 100, 0, false], 3: [3, 85, 0, false], 4: [4, 70, 0, false],
  5: [4, 60, 0, true], 6: [5, 50, 0, false], 7: [4, 50, 80, false], 8: [6, 40, 120, false],
};

function dragRound(level: Difficulty, rng: Rng): PlayRound {
  const [count, r, sway, close] = DRAG_TABLE[level]!;
  const colors = rng.shuffle(SEED_COLORS).slice(0, count);
  for (let guard = 0; guard < 500; guard++) {
    const pots: DragSpec['pots'] = [];
    const gap = close ? 2.3 * r : 3 * r;
    for (const color of rng.shuffle(colors)) {
      let placed = false;
      for (let t = 0; t < 200 && !placed; t++) {
        const x = rng.int(420 + r + sway, 970 - r - sway);
        const y = rng.int(60 + r, 560 - r);
        if (pots.every((p) => Math.hypot(p.x - x, p.y - y) >= gap)) {
          pots.push({ id: `p${pots.length + 1}`, color, x, y, r, ...(sway ? { sway } : {}) });
          placed = true;
        }
      }
    }
    if (pots.length < count) continue;
    const seeds = colors.map((color, i) => ({ id: `s${i + 1}`, color, x: 140 + (i % 2) * 140, y: 90 + Math.floor(i / 2) * 150 + (count === 1 ? 210 : 0) }));
    return {
      spec: { game: 'drag', prompt: count === 1 ? 'Glisse la graine dans le pot.' : 'Glisse chaque graine dans le pot de sa couleur.', seeds, pots },
      pass: 0.6, key: `drag-${level}-${colors.join('|')}-${pots.map((p) => `${p.x}:${p.y}`).join('|')}`,
      explanation: 'Chaque graine est dans son pot : le jardin va pousser!',
      hint: 'Garde le doigt sur la graine jusqu’au pot, puis lâche.',
    };
  }
  throw new Error('drag: no valid round');
}

/** Drops «s1:p2,s2:-» (seed on a pot, or «-» outside every pot), in order. */
function gradeDrag(spec: DragSpec, answer: string): PlayGrade | null {
  const placed = new Set<string>();
  let attempts = 0;
  for (const part of answer.split(',').filter(Boolean)) {
    const [seedId, potId] = part.trim().split(':');
    const seed = spec.seeds.find((s) => s.id === seedId);
    if (!seed || (potId !== '-' && !spec.pots.some((p) => p.id === potId))) return null;
    if (placed.has(seed.id)) continue;
    attempts += 1;
    const pot = spec.pots.find((p) => p.id === potId);
    if (pot && pot.color === seed.color) placed.add(seed.id);
  }
  const score = attempts ? placed.size / attempts : 0;
  const passed = placed.size === spec.seeds.length && score >= 0.6;
  return { score, passed, detail: `${placed.size} graine${placed.size > 1 ? 's' : ''} plantée${placed.size > 1 ? 's' : ''} sur ${spec.seeds.length}, en ${attempts} essai${attempts > 1 ? 's' : ''}.` };
}

// ───────────────────────── Rhythm «Le tambour de la grenouille» ─────────────────────────

export const rhythmAges: Record<number, [number, number]> = { 1: [42, 54], 2: [54, 66], 3: [66, 78], 4: [78, 90], 5: [84, 96], 6: [96, 108], 7: [108, 120], 8: [120, 132] };
export const rhythmLevels: Record<string, string> = {
  1: 'Taper avec la grenouille : 4 coups lents.', 2: '6 coups un peu plus rapides.', 3: '8 coups réguliers.', 4: 'Un rythme long-court.',
  5: 'Continuer seule le rythme après 4 coups.', 6: 'Un motif à continuer.', 7: 'Rythme rapide et précis.', 8: 'Rythme syncopé à continuer.',
};
const RHYTHM: Record<number, [gaps: number[], beats: number, shown: number | null, tolerance: number]> = {
  1: [[1000], 4, null, 350], 2: [[800], 6, null, 300], 3: [[700], 8, null, 250], 4: [[800, 400], 8, null, 220],
  5: [[700], 8, 4, 250], 6: [[500, 500, 1000], 9, 6, 200], 7: [[500], 8, null, 160], 8: [[400, 800, 400, 800, 1200], 10, 6, 150],
};

function rhythmRound(level: Difficulty, rng: Rng): PlayRound {
  const [gaps, count, shown, tolerance] = RHYTHM[level]!;
  const offset = rng.int(0, gaps.length - 1);
  // a slightly different tempo and lead-in each time (±10 %), so the beat is felt, not memorised
  const tempo = rng.pick([0.9, 1, 1.1]);
  const lead = rng.pick([1000, 1200, 1400]);
  const beats: number[] = [lead];
  for (let i = 1; i < count; i++) beats.push(beats[i - 1]! + Math.round(gaps[(i - 1 + offset) % gaps.length]! * tempo));
  const spec: RhythmSpec = {
    game: 'rhythm', beats, shown: shown ?? count, tolerance,
    prompt: shown ? 'Tape avec la grenouille, puis continue toute seule quand elle s’arrête!' : 'Tape sur le tambour en même temps que la grenouille!',
  };
  return {
    spec, pass: 0.75, key: `rhythm-${level}-${offset}-${tempo}-${lead}`,
    explanation: 'Le rythme, c’est comme une chanson : on le sent revenir.',
    hint: 'Hoche la tête avec la grenouille avant de taper.',
  };
}

/** Tap times «1210,2190,…» in ms from the start of the tapping part. */
function gradeRhythm(spec: RhythmSpec, answer: string): PlayGrade | null {
  // «-»: no tap at all
  const taps = answer === '-' ? [] : answer.split(',').filter(Boolean).map((t) => Number(t.trim()));
  if (taps.some((t) => !Number.isInteger(t) || t < 0 || t > 60000) || taps.length > 100) return null;
  const used = new Set<number>();
  let hits = 0;
  for (const beat of spec.beats) {
    let best = -1;
    for (let i = 0; i < taps.length; i++) {
      if (used.has(i) || Math.abs(taps[i]! - beat) > spec.tolerance) continue;
      if (best < 0 || Math.abs(taps[i]! - beat) < Math.abs(taps[best]! - beat)) best = i;
    }
    if (best >= 0) {
      used.add(best);
      hits += 1;
    }
  }
  const score = hits / Math.max(spec.beats.length, taps.length);
  return { score, passed: score >= 0.75, detail: `${hits} coups sur ${spec.beats.length} en même temps que le tambour.` };
}

// ───────────────────────── shared ─────────────────────────

export const playBuilders: Record<'coding' | 'stop-go' | 'trace' | 'drag' | 'rhythm' | 'puzzle' | 'seek' | 'change', (level: Difficulty, rng: Rng) => PlayRound> = {
  coding: codingRound, 'stop-go': stopGoRound, trace: traceRound, drag: dragRound, rhythm: rhythmRound, puzzle: puzzleRound, seek: seekRound, change: changeRound,
};

/** Grades an answer from the public spec; null when the answer is not well formed. */
export function gradePlay(spec: PlaySpec, answer: string): PlayGrade | null {
  if (answer.length > 60000) return null;
  switch (spec.game) {
    case 'coding': {
      const run = runProgram(spec, answer);
      return run ? { score: run.ok ? 1 : 0, passed: run.ok, detail: run.reason } : null;
    }
    case 'stop-go': return gradeStopGo(spec, answer);
    case 'trace': return gradeTrace(spec, answer);
    case 'drag': return gradeDrag(spec, answer);
    case 'rhythm': return gradeRhythm(spec, answer);
    case 'puzzle': return gradePuzzle(spec, answer);
    case 'seek': return gradeSeek(spec, answer);
    case 'change': return gradeChange(spec, answer);
  }
}

/** A perfect answer (tests and the result panel's model answer). */
export function solvePlay(spec: PlaySpec): string {
  switch (spec.game) {
    case 'coding': return solveCoding(spec);
    case 'stop-go': return spec.items.filter((it) => it.go).map((it) => `${it.id}@600`).join(',');
    case 'trace': return spec.path.map(([x, y]) => `${x}:${y}`).join(';');
    case 'drag': return spec.seeds.map((s) => `${s.id}:${spec.pots.find((p) => p.color === s.color)!.id}`).join(',');
    case 'rhythm': return spec.beats.join(',');
    case 'puzzle': return solvePuzzle(spec);
    case 'seek': return spec.targets.map((t) => t.id).join(',');
    case 'change': return changeTargets(spec)[0]!;
  }
}

/** What the result panel shows as the expected answer. */
export function playDisplay(spec: PlaySpec): string {
  switch (spec.game) {
    case 'coding': return solveCoding(spec).replace(/,/g, ', ');
    case 'stop-go': return 'Toucher les bonnes images, laisser passer les autres.';
    case 'trace': return `Suivre ${spec.name} jusqu’au bout.`;
    case 'drag': return 'Chaque graine dans le pot de sa couleur.';
    case 'rhythm': return 'Taper en même temps que le tambour.';
    case 'puzzle': return 'Chaque pièce à sa place dans le cadre.';
    case 'change': return spec.kind === 'remove' ? 'Un ami était parti.' : 'Regarde l’ami qui a changé.';
    case 'seek': return spec.targets.length === 1 ? 'Lila était dans la foule.' : `À trouver : ${spec.targets.map((t) => t.name).join(', ')}.`;
  }
}
