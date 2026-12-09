import { useEffect, useRef, useState } from 'react';
import type { DragSpec, RhythmSpec, StopGoSpec, TraceSpec } from '@melina/shared';
import { sfx, speak } from '../audio';
import { at } from '../stage/Stage';
import { PlayFrame, boardPoint, playZones } from './PlayShell';
import { useRounds } from './shell';

/**
 * The four motor games. Each one waits for «Je suis prêt(e)!» before anything moves, never shows a clock, and sends
 * its gesture to the server, which scores accuracy and control (never speed).
 */

function ReadyButton({ onClick, label = 'Je suis prêt!' }: { onClick: () => void; label?: string }) {
  return <button type="button" className="play-ready" data-testid="play-ready" onClick={onClick}>▶ {label}</button>;
}

/** Timers of one round, all cleared when it ends or the screen closes. */
function useTimers() {
  const ids = useRef<number[]>([]);
  useEffect(() => () => ids.current.forEach((id) => window.clearTimeout(id)), []);
  return (fn: () => void, ms: number) => { ids.current.push(window.setTimeout(fn, ms)); };
}

// ───────────────────────── Stop ou go! ─────────────────────────

function StopGoBoard({ spec, onSubmit }: { spec: StopGoSpec; onSubmit: (answer: string) => void }) {
  const [started, setStarted] = useState(false);
  const [current, setCurrent] = useState<number | null>(null);
  const [red, setRed] = useState(false);
  const [tapped, setTapped] = useState<string[]>([]);
  const [rule, setRule] = useState('');
  const shown = useRef(0);
  const taps = useRef<string[]>([]);
  const later = useTimers();
  const start = () => {
    setStarted(true);
    spec.items.forEach((item, i) => {
      if (item.rule) later(() => { setRule(item.rule!); speak(item.rule!); }, Math.max(0, item.at - 700));
      later(() => { shown.current = performance.now(); setCurrent(i); setRed(false); }, item.at);
      if (item.stopAfter !== undefined) later(() => setRed(true), item.at + item.stopAfter);
      later(() => setCurrent((c) => (c === i ? null : c)), item.at + item.stay);
    });
    const last = spec.items[spec.items.length - 1]!;
    later(() => onSubmit(taps.current.join(',') || '-'), last.at + last.stay + 300);
  };
  const item = current === null ? null : spec.items[current]!;
  const tap = () => {
    if (!item || tapped.includes(item.id)) return;
    sfx.tap();
    taps.current.push(`${item.id}@${Math.round(performance.now() - shown.current)}`);
    setTapped((t) => [...t, item.id]);
  };
  return (
    <div className="stopgo-board" style={at(playZones.board)} data-testid="stopgo-board">
      {!started && <ReadyButton onClick={start} />}
      {rule && started && <p className="stopgo-rule" data-testid="stopgo-rule">{rule}</p>}
      {item && (
        <button type="button" key={item.id} className={`stopgo-item ${red ? 'stop' : ''} ${tapped.includes(item.id) ? 'tapped' : ''}`}
          data-item={item.id} data-go={item.go} aria-label={item.name} onPointerDown={tap}>
          <span>{item.emoji}</span>
          {red && <b className="stopgo-sign">STOP</b>}
        </button>
      )}
      {started && !item && <p className="stopgo-wait" aria-hidden="true">👀</p>}
    </div>
  );
}

export function StopGo({ onExit }: { onExit: () => void }) {
  const rounds = useRounds('game.motor-stop-go', 2, (r) => r.exercise.statement);
  const spec = rounds.round?.exercise.game as StopGoSpec | undefined;
  return (
    <PlayFrame title="Stop ou go!" rounds={rounds} onExit={onExit} prompt={spec?.prompt} kind="stop-go" endTitle="Quelle attention!" endText="Tu as regardé avant de toucher.">
      {spec && <StopGoBoard key={`${rounds.round?.id}-${rounds.round?.tries}`} spec={spec} onSubmit={(a) => void rounds.submit(a)} />}
    </PlayFrame>
  );
}

// ───────────────────────── Le sentier de l’escargot ─────────────────────────

function TraceBoard({ spec, onSubmit }: { spec: TraceSpec; onSubmit: (answer: string) => void }) {
  const [trail, setTrail] = useState<Array<[number, number]>>([]);
  const drawing = useRef(false);
  const svg = useRef<SVGSVGElement>(null);
  const d = spec.path.map(([x, y], i) => `${i ? 'L' : 'M'}${x} ${y}`).join(' ');
  const [sx, sy] = spec.path[0]!;
  const [ex, ey] = spec.path[spec.path.length - 1]!;
  const point = (e: React.PointerEvent) => boardPoint(e, svg.current!);
  return (
    <svg ref={svg} className="trace-board" style={at(playZones.board)} viewBox="0 0 1000 600" data-testid="trace-board"
      onPointerDown={(e) => {
        const p = point(e);
        // start on the snail (generous: twice the path's width)
        if (Math.hypot(p[0] - sx, p[1] - sy) > spec.width * 2.2) return;
        e.currentTarget.setPointerCapture(e.pointerId);
        drawing.current = true;
        setTrail([p]);
      }}
      onPointerMove={(e) => { if (drawing.current) { const p = point(e); setTrail((t) => [...t, p]); } }}
      onPointerUp={() => {
        if (!drawing.current) return;
        drawing.current = false;
        if (trail.length >= 5) onSubmit(trail.slice(0, 4000).map(([x, y]) => `${x}:${y}`).join(';'));
        else setTrail([]);
      }}>
      <path d={d} className="trace-path" strokeWidth={spec.width * 2} />
      <path d={d} className="trace-center" />
      <polyline points={trail.map((p) => p.join(',')).join(' ')} className="trace-trail" />
      <text x={ex} y={ey + 22} textAnchor="middle" fontSize="64">🍓</text>
      <text x={sx} y={sy + 22} textAnchor="middle" fontSize="64" className="trace-snail">🐌</text>
    </svg>
  );
}

export function Trace({ onExit }: { onExit: () => void }) {
  const rounds = useRounds('game.motor-trace', 3, (r) => r.exercise.statement);
  const spec = rounds.round?.exercise.game as TraceSpec | undefined;
  return (
    <PlayFrame title="Le sentier de l’escargot" rounds={rounds} onExit={onExit} prompt={spec?.prompt} kind="trace" endTitle="L’escargot a mangé sa fraise!" endText="Tu as suivi chaque sentier avec soin.">
      {spec && <TraceBoard key={`${rounds.round?.id}-${rounds.round?.tries}`} spec={spec} onSubmit={(a) => void rounds.submit(a)} />}
    </PlayFrame>
  );
}

// ───────────────────────── Les graines à planter ─────────────────────────

const SEED_COLOR: Record<string, string> = { rouge: '#e0533d', bleu: '#3a7bd5', jaune: '#f2c230', vert: '#3aa35b', violet: '#8e5cc8', orange: '#f28c28' };
const swayAt = (sway: number | undefined, t: number) => (sway ? sway * Math.sin((2 * Math.PI * t) / 3200) : 0);

function DragBoard({ spec, onSubmit }: { spec: DragSpec; onSubmit: (answer: string) => void }) {
  const svg = useRef<SVGSVGElement>(null);
  const [now, setNow] = useState(0);
  const [placed, setPlaced] = useState<Record<string, string>>({});
  const [held, setHeld] = useState<{ id: string; x: number; y: number } | null>(null);
  const drops = useRef<string[]>([]);
  const t0 = useRef(performance.now());
  const moving = spec.pots.some((p) => p.sway);
  useEffect(() => {
    if (!moving) return;
    let raf = 0;
    const tick = () => { setNow(performance.now() - t0.current); raf = requestAnimationFrame(tick); };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [moving]);
  const potX = (p: DragSpec['pots'][number]) => p.x + swayAt(p.sway, moving ? performance.now() - t0.current : 0);
  const drop = (x: number, y: number) => {
    if (!held) return;
    const pot = spec.pots.find((p) => Math.hypot(potX(p) - x, p.y - y) <= p.r);
    drops.current.push(`${held.id}:${pot ? pot.id : '-'}`);
    const seed = spec.seeds.find((s) => s.id === held.id)!;
    setHeld(null);
    if (pot && pot.color === seed.color) {
      sfx.found();
      const next = { ...placed, [seed.id]: pot.id };
      setPlaced(next);
      if (Object.keys(next).length === spec.seeds.length) window.setTimeout(() => onSubmit(drops.current.join(',')), 500);
    }
  };
  return (
    <svg ref={svg} className="drag-board" style={at(playZones.board)} viewBox="0 0 1000 600" data-testid="drag-board" data-now={Math.round(now)}
      onPointerMove={(e) => { if (held) { const [x, y] = boardPoint(e, svg.current!); setHeld({ ...held, x, y }); } }}
      onPointerUp={(e) => { const [x, y] = boardPoint(e, svg.current!); drop(x, y); }}>
      <rect x="20" y="20" width="360" height="560" rx="40" className="drag-tray" />
      {spec.pots.map((p) => (
        <g key={p.id} data-pot={p.id} data-color={p.color} transform={`translate(${swayAt(p.sway, now)} 0)`}>
          <circle cx={p.x} cy={p.y} r={p.r} fill={SEED_COLOR[p.color]} fillOpacity="0.25" stroke={SEED_COLOR[p.color]} strokeWidth="8" />
          <text x={p.x} y={p.y + p.r * 0.3} textAnchor="middle" fontSize={p.r * 0.9}>🪴</text>
          {Object.entries(placed).filter(([, pot]) => pot === p.id).map(([seed]) => <text key={seed} x={p.x} y={p.y - p.r * 0.25} textAnchor="middle" fontSize={p.r * 0.6}>🌱</text>)}
        </g>
      ))}
      {spec.seeds.filter((s) => !placed[s.id]).map((s) => {
        const hold = held?.id === s.id;
        return (
          <g key={s.id} data-seed={s.id} data-color={s.color} className="drag-seed"
            onPointerDown={(e) => { svg.current!.setPointerCapture(e.pointerId); const [x, y] = boardPoint(e, svg.current!); setHeld({ id: s.id, x, y }); sfx.tap(); }}>
            <circle cx={hold ? held!.x : s.x} cy={hold ? held!.y : s.y} r="52" fill={SEED_COLOR[s.color]} stroke="#1f2a37" strokeWidth="4" />
            <text x={hold ? held!.x : s.x} y={(hold ? held!.y : s.y) + 18} textAnchor="middle" fontSize="48">🌰</text>
          </g>
        );
      })}
    </svg>
  );
}

export function Drag({ onExit }: { onExit: () => void }) {
  const rounds = useRounds('game.motor-drag', 3, (r) => r.exercise.statement);
  const spec = rounds.round?.exercise.game as DragSpec | undefined;
  return (
    <PlayFrame title="Les graines à planter" rounds={rounds} onExit={onExit} prompt={spec?.prompt} kind="drag" endTitle="Tout est planté!" endText="Chaque graine est dans son pot.">
      {spec && <DragBoard key={`${rounds.round?.id}-${rounds.round?.tries}`} spec={spec} onSubmit={(a) => void rounds.submit(a)} />}
    </PlayFrame>
  );
}

// ───────────────────────── Le tambour de la grenouille ─────────────────────────

function RhythmBoard({ spec, onSubmit }: { spec: RhythmSpec; onSubmit: (answer: string) => void }) {
  const [started, setStarted] = useState(false);
  const [frogBeat, setFrogBeat] = useState(false);
  const [hit, setHit] = useState(false);
  const [alone, setAlone] = useState(false);
  const t0 = useRef(0);
  const taps = useRef<number[]>([]);
  const later = useTimers();
  const start = () => {
    setStarted(true);
    t0.current = performance.now();
    spec.beats.forEach((beat, i) => {
      if (i < spec.shown) {
        later(() => { setFrogBeat(true); sfx.tap(); }, beat);
        later(() => setFrogBeat(false), beat + 160);
      } else if (i === spec.shown) later(() => setAlone(true), beat - 250);
    });
    later(() => onSubmit(taps.current.join(',') || '-'), spec.beats[spec.beats.length - 1]! + 1300);
  };
  const tap = () => {
    if (!started) return;
    taps.current.push(Math.round(performance.now() - t0.current));
    setHit(true);
    window.setTimeout(() => setHit(false), 120);
  };
  useEffect(() => {
    const key = (e: KeyboardEvent) => { if (e.code === 'Space' && !e.repeat) { e.preventDefault(); tap(); } };
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  });
  return (
    <div className="rhythm-board" style={at(playZones.board)} data-testid="rhythm-board">
      <div className={`rhythm-frog ${frogBeat ? 'beat' : ''} ${alone ? 'resting' : ''}`} aria-hidden="true">🐸</div>
      {alone && <p className="rhythm-alone" data-testid="rhythm-alone">À toi de continuer!</p>}
      {!started ? <ReadyButton onClick={start} /> : (
        <button type="button" className={`rhythm-drum ${hit ? 'hit' : ''}`} data-testid="rhythm-drum" aria-label="Taper sur le tambour" onPointerDown={tap}>🥁</button>
      )}
    </div>
  );
}

export function Rhythm({ onExit }: { onExit: () => void }) {
  const rounds = useRounds('game.motor-rhythm', 3, (r) => r.exercise.statement);
  const spec = rounds.round?.exercise.game as RhythmSpec | undefined;
  return (
    <PlayFrame title="Le tambour de la grenouille" rounds={rounds} onExit={onExit} prompt={spec?.prompt} kind="rhythm" endTitle="Quel rythme!" endText="Tu as joué en même temps que la grenouille.">
      {spec && <RhythmBoard key={`${rounds.round?.id}-${rounds.round?.tries}`} spec={spec} onSubmit={(a) => void rounds.submit(a)} />}
    </PlayFrame>
  );
}
