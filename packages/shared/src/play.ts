/**
 * Round contracts of the reasoning and motor games (08/12/2026), see
 * reports/Reasoning games engagement and cycle 2.md. Everything here is drawn by the interface (no external images).
 */

export type LogicShape = 'circle' | 'square' | 'triangle' | 'star' | 'heart' | 'diamond' | 'hexagon';
export type LogicColor = 'red' | 'blue' | 'yellow' | 'green' | 'purple';

/** One picture of a reasoning game: a coloured shape (with size, count and turn), an emoji, or a small grid figure. */
export interface LogicTile {
  /** French name, unique among the options of a round: it is also the answer («grand triangle rouge»). */
  name: string;
  shape?: LogicShape;
  color?: LogicColor;
  /** 1 small, 2 medium, 3 large */
  size?: 1 | 2 | 3;
  /** how many copies of the shape (growing patterns, matrices) */
  count?: number;
  /** rotation in degrees, clockwise */
  turn?: number;
  /** a figure made of grid squares (mental rotation), cells as [column, row] in a 3×3 or 4×4 box */
  cells?: Array<[number, number]>;
  emoji?: string;
}

export type LogicKind = 'pattern' | 'odd' | 'sort' | 'matrix' | 'analogy' | 'rotate' | 'who' | 'grid' | 'order';

/** «Les colliers», «L’intrus», «Le carré qui manque», «Les formes qui tournent», «Le détective». */
export interface LogicSpec {
  game: 'logic';
  kind: LogicKind;
  prompt: string;
  /** pictures shown on the board, row by row; null is the gap to fill */
  board: Array<LogicTile | null>;
  columns: number;
  /** answer names, in the order shown */
  options: string[];
  /** the picture of each option (by name); text-only options (Venn boxes, «les deux») have none */
  choices: Record<string, LogicTile | null>;
  /** spoken and written clues (detective, ordering) */
  clues?: string[];
  /** Venn boxes: the two rules */
  boxes?: [string, string];
}

export type Direction = 'R' | 'L' | 'U' | 'D';

/** «La coccinelle programmée»: a grid, a start, a goal, rocks and leaves to pick up. */
export interface CodingSpec {
  game: 'coding';
  prompt: string;
  width: number;
  height: number;
  start: [number, number];
  goal: [number, number];
  rocks: Array<[number, number]>;
  leaves: Array<[number, number]>;
  /** most blocks allowed (a repeat block counts as one, plus what it holds) */
  maxBlocks: number;
  /** «répète» blocks are offered */
  loops: boolean;
  /** debugging levels: a program that almost works, to correct */
  given?: string;
}

/** «Stop ou go!»: pictures come one at a time; tap only those the rule says. No speed score. */
export interface StopGoSpec {
  game: 'stop-go';
  prompt: string;
  items: Array<{
    id: string;
    emoji: string;
    name: string;
    go: boolean;
    /** ms from the start */
    at: number;
    /** ms on screen */
    stay: number;
    /** stop signal: the picture turns red this many ms after it appears (do not tap any more) */
    stopAfter?: number;
    /** the rule spoken just before this picture (rule switch) */
    rule?: string;
  }>;
}

/** «Le sentier de l’escargot»: follow a path with the finger or the mouse, inside its edges. */
export interface TraceSpec {
  game: 'trace';
  prompt: string;
  /** points on a 1000 × 600 board, in order */
  path: Array<[number, number]>;
  /** half-width of the path, in board units */
  width: number;
  name: string;
}

/** «Les graines à planter»: drag each seed into the pot of the same colour. */
export interface DragSpec {
  game: 'drag';
  prompt: string;
  seeds: Array<{ id: string; color: string; x: number; y: number }>;
  /** pots on a 1000 × 600 board, radius in board units; a moving pot sways by `sway` units */
  pots: Array<{ id: string; color: string; x: number; y: number; r: number; sway?: number }>;
}

/** «Le tambour de la grenouille»: watch the beat, then tap along (or continue it). */
export interface RhythmSpec {
  game: 'rhythm';
  prompt: string;
  /** beat times in ms from the start of the tapping part */
  beats: number[];
  /** the frog shows these first beats; the child taps them all */
  shown: number;
  /** a tap counts when within this many ms of a beat */
  tolerance: number;
}

export type PlaySpec = CodingSpec | StopGoSpec | TraceSpec | DragSpec | RhythmSpec;
