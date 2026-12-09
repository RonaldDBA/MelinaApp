import { useEffect, useMemo, useRef, useState } from 'react';
import { PUZZLE_FRAME, SEEK_COLUMNS, SEEK_ROWS, type PuzzleSpec, type SeekSpec } from '@melina/shared';
import { sfx } from '../audio';
import { at } from '../stage/Stage';
import { PlayFrame, boardPoint, playZones } from './PlayShell';
import { useRounds } from './shell';
import './find.css';

/**
 * «Le casse-tête du jardin» and «Cherche et trouve» (09/12/2026). No clock: the server checks that the picture is
 * complete (or that everyone was found) and how many tries went elsewhere.
 */

// ───────────────────────── Le casse-tête du jardin ─────────────────────────

const F = PUZZLE_FRAME;

/** Outline of piece (row, column) around its own cell (0,0 to w,h), knobs included. */
export function piecePath(spec: PuzzleSpec, row: number, column: number): string {
  const { columns, rows } = spec;
  const w = F.w / columns;
  const h = F.h / rows;
  const k = 0.22 * Math.min(w, h);
  // +1: knob out of this piece, -1: hole, 0: straight border
  const top = row === 0 ? 0 : -spec.down[(row - 1) * columns + column]!;
  const right = column === columns - 1 ? 0 : spec.across[row * (columns - 1) + column]!;
  const bottom = row === rows - 1 ? 0 : spec.down[row * columns + column]!;
  const left = column === 0 ? 0 : -spec.across[row * (columns - 1) + column - 1]!;
  const edge = (ax: number, ay: number, bx: number, by: number, nx: number, ny: number, s: number) => {
    const len = Math.hypot(bx - ax, by - ay);
    const dx = (bx - ax) / len;
    const dy = (by - ay) / len;
    const p = (u: number, v: number) => `${(ax + dx * u * len + nx * v * s * k).toFixed(1)} ${(ay + dy * u * len + ny * v * s * k).toFixed(1)}`;
    if (!s) return `L ${p(1, 0)}`;
    return `L ${p(0.37, 0)} C ${p(0.42, 0.3)} ${p(0.28, 1)} ${p(0.5, 1)} C ${p(0.72, 1)} ${p(0.58, 0.3)} ${p(0.63, 0)} L ${p(1, 0)}`;
  };
  return [
    'M 0 0', edge(0, 0, w, 0, 0, -1, top), edge(w, 0, w, h, 1, 0, right), edge(w, h, 0, h, 0, 1, bottom), edge(0, h, 0, 0, -1, 0, left), 'Z',
  ].join(' ');
}

function PuzzleBoard({ spec, onSubmit }: { spec: PuzzleSpec; onSubmit: (answer: string) => void }) {
  const svg = useRef<SVGSVGElement>(null);
  const { columns, rows } = spec;
  const w = F.w / columns;
  const h = F.h / rows;
  const count = columns * rows;
  const paths = useMemo(() => Array.from({ length: count }, (_, i) => piecePath(spec, Math.floor(i / columns), i % columns)), [spec, count, columns]);
  const home = (i: number): [number, number] => [F.x + (i % columns) * w + w / 2, F.y + Math.floor(i / columns) * h + h / 2];
  const [pos, setPos] = useState<Array<[number, number]>>(() => spec.start.map(([x, y]) => [x, y]));
  const [placed, setPlaced] = useState<number[]>([]);
  // pieces drawn last are on top: the one moved last comes up
  const [order, setOrder] = useState<number[]>(() => Array.from({ length: count }, (_, i) => i));
  const [held, setHeld] = useState<{ piece: number; dx: number; dy: number } | null>(null);
  const drops = useRef<string[]>([]);
  const picture = `/art/puzzle/${spec.picture}.webp`;
  const done = placed.length === count;

  const drop = (piece: number, cx: number, cy: number) => {
    const column = Math.floor((cx - F.x) / w);
    const row = Math.floor((cy - F.y) / h);
    const inside = column >= 0 && column < columns && row >= 0 && row < rows;
    const cell = inside ? row * columns + column : -1;
    drops.current.push(`${piece}:${inside ? cell : '-'}`);
    if (cell === piece) {
      sfx.found();
      setPos((p) => p.map((q, i) => (i === piece ? home(piece) : q)));
      const next = [...placed, piece];
      setPlaced(next);
      if (next.length === count) window.setTimeout(() => onSubmit(drops.current.join(',')), 900);
    } else if (inside) sfx.tap();
  };

  return (
    <svg ref={svg} className="puzzle-board" style={at(playZones.board)} viewBox="0 0 1000 600" data-testid="puzzle-board"
      data-guide={spec.guide} data-placed={placed.length} data-count={count}
      onPointerMove={(e) => {
        if (!held) return;
        const [x, y] = boardPoint(e, svg.current!);
        setPos((p) => p.map((q, i) => (i === held.piece ? [Math.max(0, Math.min(1000, x - held.dx)), Math.max(0, Math.min(600, y - held.dy))] : q)));
      }}
      onPointerUp={() => { if (held) { const [x, y] = pos[held.piece]!; setHeld(null); drop(held.piece, x, y); } }}>
      <defs>
        {paths.map((d, i) => <clipPath key={i} id={`piece-${i}`}><path d={d} /></clipPath>)}
      </defs>
      <rect className="puzzle-frame" x={F.x - 10} y={F.y - 10} width={F.w + 20} height={F.h + 20} rx="18" />
      <rect className="puzzle-hole" x={F.x} y={F.y} width={F.w} height={F.h} />
      {spec.guide === 'picture' && <image href={picture} x={F.x} y={F.y} width={F.w} height={F.h} className="puzzle-ghost" preserveAspectRatio="none" />}
      {spec.guide === 'outline' && paths.map((d, i) => {
        const [x, y] = home(i);
        return <path key={i} d={d} className="puzzle-outline" transform={`translate(${x - w / 2} ${y - h / 2})`} />;
      })}
      <rect className="puzzle-tray" x="655" y="12" width="338" height="576" rx="30" />
      {[...placed, ...order.filter((i) => !placed.includes(i))].map((i) => {
        const [x, y] = pos[i]!;
        const column = i % columns;
        const row = Math.floor(i / columns);
        const isPlaced = placed.includes(i);
        return (
          <g key={i} className={`puzzle-piece ${isPlaced ? 'placed' : ''} ${held?.piece === i ? 'held' : ''}`} data-piece={i} data-placed={isPlaced}
            transform={`translate(${x - w / 2} ${y - h / 2})`}
            onPointerDown={(e) => {
              if (isPlaced || done) return;
              svg.current!.setPointerCapture(e.pointerId);
              const [px, py] = boardPoint(e, svg.current!);
              setHeld({ piece: i, dx: px - x, dy: py - y });
              setOrder((o) => [...o.filter((p) => p !== i), i]);
              sfx.tap();
            }}>
            <image href={picture} x={-column * w} y={-row * h} width={F.w} height={F.h} clipPath={`url(#piece-${i})`} preserveAspectRatio="none" />
            <path d={paths[i]} className="puzzle-edge" />
          </g>
        );
      })}
    </svg>
  );
}

export function Puzzle({ onExit }: { onExit: () => void }) {
  const rounds = useRounds('game.logic-puzzle', 2, (r) => r.exercise.statement);
  const spec = rounds.round?.exercise.game as PuzzleSpec | undefined;
  return (
    <PlayFrame title="Le casse-tête du jardin" rounds={rounds} onExit={onExit} prompt={spec?.prompt} kind="puzzle" endTitle="Les images sont complètes!" endText="Chaque pièce a trouvé sa place.">
      {spec && <PuzzleBoard key={`${rounds.round?.id}-${rounds.round?.tries}`} spec={spec} onSubmit={(a) => void rounds.submit(a)} />}
    </PlayFrame>
  );
}

// ───────────────────────── Cherche et trouve ─────────────────────────

const SPRITES = '/art/seek/sprites.webp';
const CELL = 256;
const PLACES: Record<SeekSpec['place'], string> = { garden: '/art/lila-hide-garden.webp', beach: '/art/seek/beach.webp', snow: '/art/seek/snow.webp' };

export const spriteStyle = (sprite: number) => ({
  backgroundImage: `url(${SPRITES})`,
  backgroundSize: `${SEEK_COLUMNS * 100}% ${SEEK_ROWS * 100}%`,
  backgroundPosition: `${(sprite % SEEK_COLUMNS) * 100 / (SEEK_COLUMNS - 1)}% ${Math.floor(sprite / SEEK_COLUMNS) * 100 / (SEEK_ROWS - 1)}%`,
});

/** Alpha of the sprite sheet, so a tap on the empty corner of an animal reaches the one behind it. */
let alphaSheet: Promise<{ data: Uint8ClampedArray; width: number } | null> | null = null;
function loadAlpha() {
  alphaSheet ??= new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      try {
        const canvas = document.createElement('canvas');
        canvas.width = img.naturalWidth;
        canvas.height = img.naturalHeight;
        const ctx = canvas.getContext('2d')!;
        ctx.drawImage(img, 0, 0);
        resolve({ data: ctx.getImageData(0, 0, canvas.width, canvas.height).data, width: canvas.width });
      } catch { resolve(null); }
    };
    img.onerror = () => resolve(null);
    img.src = SPRITES;
  });
  return alphaSheet;
}

function SeekBoard({ spec, onSubmit }: { spec: SeekSpec; onSubmit: (answer: string) => void }) {
  const board = useRef<HTMLDivElement>(null);
  const alpha = useRef<{ data: Uint8ClampedArray; width: number } | null>(null);
  const taps = useRef<string[]>([]);
  const [found, setFound] = useState<string[]>([]);
  const [miss, setMiss] = useState<string | null>(null);
  useEffect(() => { void loadAlpha().then((a) => { alpha.current = a; }); }, []);
  const wanted = new Set(spec.targets.map((t) => t.id));

  /** the animal drawn on top at this board point (back-to-front list, so search from the end) */
  const hit = (x: number, y: number) => {
    for (let n = spec.items.length - 1; n >= 0; n--) {
      const it = spec.items[n]!;
      let u = (x - (it.x - it.size / 2)) / it.size;
      const v = (y - (it.y - it.size)) / it.size;
      if (u < 0 || u > 1 || v < 0 || v > 1) continue;
      if (it.flip) u = 1 - u;
      const a = alpha.current;
      if (!a) return it;
      const px = Math.floor((it.sprite % SEEK_COLUMNS) * CELL + u * (CELL - 1));
      const py = Math.floor(Math.floor(it.sprite / SEEK_COLUMNS) * CELL + v * (CELL - 1));
      if (a.data[(py * a.width + px) * 4 + 3]! > 60) return it;
    }
    return null;
  };

  const tap = (e: React.PointerEvent) => {
    if (found.length === wanted.size) return;
    const [x, y] = boardPoint(e, board.current!);
    const it = hit(x, y);
    if (!it) return;
    taps.current.push(it.id);
    if (wanted.has(it.id)) {
      if (found.includes(it.id)) return;
      sfx.found();
      const next = [...found, it.id];
      setFound(next);
      if (next.length === wanted.size) window.setTimeout(() => onSubmit(taps.current.join(',')), 1100);
    } else {
      sfx.tap();
      setMiss(it.id);
    }
  };

  return (
    <>
      <aside className="seek-list" style={at({ x: 40, y: playZones.board.y, w: 390, h: playZones.board.h })} data-testid="seek-list" aria-label="À trouver">
        <h3>À trouver</h3>
        <ul>
          {spec.targets.map((t) => (
            <li key={t.id} data-found={found.includes(t.id)} data-target={t.sprite}>
              <span className="seek-thumb" style={spriteStyle(t.sprite)} aria-hidden="true" />
              <span>{t.name.charAt(0).toLocaleUpperCase('fr-CA') + t.name.slice(1)}</span>
              {found.includes(t.id) && <b aria-label="trouvé">✓</b>}
            </li>
          ))}
        </ul>
      </aside>
      <div ref={board} className="seek-board" style={{ ...at(playZones.board), backgroundImage: `url(${PLACES[spec.place]})` }} data-testid="seek-board"
        data-place={spec.place} data-found={found.length} onPointerDown={tap}>
        {spec.items.map((it) => (
          <span key={it.id} className="seek-item" data-item={it.id} data-sprite={it.sprite} data-found={found.includes(it.id)} data-miss={miss === it.id}
            onAnimationEnd={() => setMiss(null)}
            style={{
              left: `${(it.x - it.size / 2) / 10}%`, top: `${(it.y - it.size) / 6}%`, width: `${it.size / 10}%`, height: `${it.size / 6}%`,
              transform: it.flip ? 'scaleX(-1)' : undefined, ...spriteStyle(it.sprite),
            }} />
        ))}
      </div>
    </>
  );
}

export function Seek({ onExit }: { onExit: () => void }) {
  const rounds = useRounds('game.logic-seek', 3, (r) => r.exercise.statement);
  const spec = rounds.round?.exercise.game as SeekSpec | undefined;
  return (
    <PlayFrame title="Cherche et trouve" rounds={rounds} onExit={onExit} prompt={spec?.prompt} kind="seek" endTitle="Tout le monde est trouvé!" endText="Tu as l’œil d’un vrai détective.">
      {spec && <SeekBoard key={`${rounds.round?.id}-${rounds.round?.tries}`} spec={spec} onSubmit={(a) => void rounds.submit(a)} />}
    </PlayFrame>
  );
}
