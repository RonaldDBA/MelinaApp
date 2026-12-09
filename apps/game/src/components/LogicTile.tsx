import type { LogicShape, LogicTile as Tile } from '@melina/shared';

/** Drawing of one reasoning-game picture: a shape (size, count, turn), an emoji or a figure of squares. */

export const LOGIC_COLORS: Record<string, string> = { red: '#e0533d', blue: '#3a7bd5', yellow: '#f2c230', green: '#3aa35b', purple: '#8e5cc8' };

const PATHS: Record<LogicShape, string> = {
  circle: 'M50 8 A42 42 0 1 1 49.9 8 Z',
  square: 'M12 12 H88 V88 H12 Z',
  triangle: 'M50 8 L92 88 H8 Z',
  star: 'M50 6 L61 37 L94 38 L68 58 L77 91 L50 72 L23 91 L32 58 L6 38 L39 37 Z',
  heart: 'M50 88 C20 66 6 48 10 30 C14 12 38 8 50 26 C62 8 86 12 90 30 C94 48 80 66 50 88 Z',
  diamond: 'M50 4 L94 50 L50 96 L6 50 Z',
  hexagon: 'M28 10 H72 L94 50 L72 90 H28 L6 50 Z',
};

/** positions (centre x, y and scale) for 1 to 6 copies of a shape */
const LAYOUT: Record<number, Array<[number, number]>> = {
  1: [[50, 50]], 2: [[28, 50], [72, 50]], 3: [[50, 28], [28, 72], [72, 72]], 4: [[28, 28], [72, 28], [28, 72], [72, 72]],
  5: [[25, 25], [75, 25], [50, 50], [25, 75], [75, 75]], 6: [[25, 28], [50, 28], [75, 28], [25, 72], [50, 72], [75, 72]],
};

export function LogicTile({ tile, className }: { tile: Tile | null; className?: string }) {
  if (!tile) {
    return (
      <svg className={`logic-tile logic-gap ${className ?? ''}`} viewBox="0 0 100 100" role="img" aria-label="case à trouver">
        <rect x="6" y="6" width="88" height="88" rx="14" className="logic-gap-box" />
        <text x="50" y="66" textAnchor="middle" className="logic-gap-mark">?</text>
      </svg>
    );
  }
  if (tile.emoji) {
    return (
      <svg className={`logic-tile ${className ?? ''}`} viewBox="0 0 100 100" role="img" aria-label={tile.name}>
        <text x="50" y="72" textAnchor="middle" fontSize="62">{tile.emoji}</text>
      </svg>
    );
  }
  if (tile.cells) {
    const w = Math.max(...tile.cells.map((c) => c[0])) + 1;
    const h = Math.max(...tile.cells.map((c) => c[1])) + 1;
    const side = Math.max(3, w, h);
    const unit = 84 / side;
    const ox = 8 + (84 - w * unit) / 2;
    const oy = 8 + (84 - h * unit) / 2;
    const fill = LOGIC_COLORS[tile.color ?? 'blue'];
    return (
      <svg className={`logic-tile ${className ?? ''}`} viewBox="0 0 100 100" role="img" aria-label={tile.name}>
        {tile.cells.map(([x, y]) => (
          <rect key={`${x}-${y}`} x={ox + x * unit + 1} y={oy + y * unit + 1} width={unit - 2} height={unit - 2} rx={unit * 0.12} fill={fill} stroke="#1f2a37" strokeWidth="1.5" />
        ))}
      </svg>
    );
  }
  if (!tile.shape) {
    // an empty square of a grid puzzle
    return <svg className={`logic-tile logic-empty ${className ?? ''}`} viewBox="0 0 100 100" role="img" aria-label={tile.name}><rect x="8" y="8" width="84" height="84" rx="12" className="logic-empty-box" /></svg>;
  }
  const count = Math.max(1, Math.min(6, tile.count ?? 1));
  const scale = (count === 1 ? 0.92 : count <= 4 ? 0.42 : 0.34) * (tile.size === 1 ? 0.55 : tile.size === 2 ? 0.75 : 1);
  const fill = LOGIC_COLORS[tile.color ?? 'blue'];
  return (
    <svg className={`logic-tile ${className ?? ''}`} viewBox="0 0 100 100" role="img" aria-label={tile.name}>
      {LAYOUT[count]!.map(([cx, cy], i) => (
        <g key={i} transform={`translate(${cx} ${cy}) rotate(${tile.turn ?? 0}) scale(${scale}) translate(-50 -50)`}>
          <path d={PATHS[tile.shape!]} fill={fill} stroke="#1f2a37" strokeWidth={3 / scale > 8 ? 8 : 3 / scale} strokeLinejoin="round" />
        </g>
      ))}
    </svg>
  );
}
