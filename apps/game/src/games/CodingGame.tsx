import { useEffect, useRef, useState } from 'react';
import type { CodingSpec, Direction } from '@melina/shared';
import { sfx } from '../audio';
import { at } from '../stage/Stage';
import { PlayFrame, playZones } from './PlayShell';
import { useRounds } from './shell';

/**
 * «La coccinelle programmée»: arrows (and, higher up, «répète» blocks and groups) make a program; «Go!» plays it on the
 * grid, then the server checks it. The program is written as text («R,2*U,3*(R,U)»), the same one the server reads.
 */

type Item = { times: number; body: Direction[] };
const ARROW: Record<Direction, string> = { R: '→', L: '←', U: '↑', D: '↓' };
const NAME: Record<Direction, string> = { R: 'droite', L: 'gauche', U: 'haut', D: 'bas' };
const STEP: Record<Direction, [number, number]> = { R: [1, 0], L: [-1, 0], U: [0, -1], D: [0, 1] };

const toText = (items: Item[]) => items.map((it) => {
  const head = it.times > 1 ? `${it.times}*` : '';
  return it.body.length === 1 ? `${head}${it.body[0]}` : `${head}(${it.body.join(',')})`;
}).join(',');
const blocks = (items: Item[]) => items.reduce((n, it) => n + (it.times > 1 || it.body.length > 1 ? 1 : 0) + it.body.length, 0);
const moves = (items: Item[]) => items.flatMap((it) => Array.from({ length: it.times }, () => it.body).flat()).slice(0, 61);

/** Reads a given (debugging) program: arrows only. */
const fromText = (text: string): Item[] => text.split(',').filter(Boolean).map((d) => ({ times: 1, body: [d as Direction] }));

function CodingBoard({ spec, onSubmit, busy }: { spec: CodingSpec; onSubmit: (program: string) => void; busy: boolean }) {
  const [items, setItems] = useState<Item[]>(() => (spec.given ? fromText(spec.given) : []));
  const [bug, setBug] = useState<[number, number]>(spec.start);
  const [running, setRunning] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearInterval(timer.current), []);
  const used = blocks(items);
  const full = used >= spec.maxBlocks;
  const cell = playZones.grid.w / Math.max(spec.width, spec.height);
  const gridW = cell * spec.width;
  const gridH = cell * spec.height;

  const add = (d: Direction) => {
    if (full || running) return;
    sfx.tap();
    setItems((list) => [...list, { times: 1, body: [d] }]);
  };
  const cycleTimes = () => setItems((list) => list.length ? [...list.slice(0, -1), { ...list[list.length - 1]!, times: list[list.length - 1]!.times >= 5 ? 1 : list[list.length - 1]!.times + 1 }] : list);
  const group = () => setItems((list) => {
    // the last two single arrows become one group «( → ↑ )»
    const [a, b] = list.slice(-2);
    if (!a || !b || a.times > 1 || b.times > 1 || a.body.length > 1 || b.body.length > 1) return list;
    return [...list.slice(0, -2), { times: 2, body: [a.body[0]!, b.body[0]!] }];
  });
  const go = () => {
    if (!items.length || running || busy) return;
    const path = moves(items);
    let pos = spec.start;
    let i = 0;
    setRunning(true);
    setBug(spec.start);
    timer.current = window.setInterval(() => {
      const d = path[i++];
      const next: [number, number] | null = d ? [pos[0] + STEP[d][0], pos[1] + STEP[d][1]] : null;
      const blocked = !next || next[0] < 0 || next[1] < 0 || next[0] >= spec.width || next[1] >= spec.height || spec.rocks.some((r) => r[0] === next[0] && r[1] === next[1]);
      if (blocked) {
        window.clearInterval(timer.current);
        setRunning(false);
        onSubmit(toText(items));
        return;
      }
      pos = next;
      setBug(next);
    }, 420);
  };

  return (
    <>
      <div className="coding-grid" style={at({ ...playZones.grid, w: gridW, h: gridH })} data-testid="coding-grid">
        {Array.from({ length: spec.width * spec.height }, (_, k) => {
          const x = k % spec.width;
          const y = Math.floor(k / spec.width);
          const rock = spec.rocks.some((r) => r[0] === x && r[1] === y);
          const leaf = spec.leaves.some((l) => l[0] === x && l[1] === y);
          const goal = spec.goal[0] === x && spec.goal[1] === y;
          return (
            <div key={k} className={`coding-cell ${rock ? 'rock' : ''}`} style={{ left: x * cell, top: y * cell, width: cell, height: cell, fontSize: cell * 0.55 }}>
              {rock ? '🪨' : goal ? '🌸' : leaf ? '🍃' : ''}
            </div>
          );
        })}
        <div className="coding-bug" style={{ left: bug[0] * cell, top: bug[1] * cell, width: cell, height: cell, fontSize: cell * 0.6 }} aria-label="la coccinelle">🐞</div>
      </div>
      <div className="coding-panel" style={at(playZones.program)}>
        <p className="coding-count" data-testid="coding-count">Blocs : {used} / {spec.maxBlocks}</p>
        <ol className="coding-program" data-testid="coding-program" aria-label="Programme">
          {items.map((it, i) => (
            <li key={i} className={it.body.length > 1 ? 'group' : ''}>
              {it.times > 1 && <b>{it.times} ×</b>}
              {it.body.map((d, j) => <span key={j} aria-label={NAME[d]}>{ARROW[d]}</span>)}
            </li>
          ))}
          {!items.length && <li className="empty">Ajoute des flèches</li>}
        </ol>
        <div className="coding-arrows">
          {(['L', 'U', 'D', 'R'] as Direction[]).map((d) => (
            <button key={d} type="button" className="coding-arrow" data-arrow={d} aria-label={`Flèche vers la ${NAME[d]}`.replace('la haut', 'le haut').replace('la bas', 'le bas')} disabled={full || running} onClick={() => add(d)}>{ARROW[d]}</button>
          ))}
        </div>
        <div className="coding-tools">
          {spec.loops && <button type="button" onClick={cycleTimes} disabled={!items.length || running} data-testid="coding-repeat">🔁 Répète</button>}
          {spec.loops && <button type="button" onClick={group} disabled={items.length < 2 || running} data-testid="coding-group">🧺 Grouper</button>}
          <button type="button" onClick={() => setItems((list) => list.slice(0, -1))} disabled={!items.length || running}>⌫ Effacer</button>
          <button type="button" onClick={() => { setItems([]); setBug(spec.start); }} disabled={!items.length || running}>🗑️ Tout</button>
        </div>
        <button type="button" className="coding-go" onClick={go} disabled={!items.length || running || busy} data-testid="coding-go">▶ Go!</button>
      </div>
    </>
  );
}

export function CodingGame({ onExit }: { onExit: () => void }) {
  const rounds = useRounds('game.logic-coding', 3, (r) => r.exercise.statement);
  const spec = rounds.round?.exercise.game as CodingSpec | undefined;
  return (
    <PlayFrame title="La coccinelle programmée" rounds={rounds} onExit={onExit} prompt={spec?.prompt} kind="coding"
      endTitle="La coccinelle est rentrée!" endText="Tu as programmé chaque chemin, flèche par flèche.">
      {spec && <CodingBoard key={`${rounds.round?.id}-${rounds.round?.tries}`} spec={spec} busy={rounds.busy} onSubmit={(p) => void rounds.submit(p)} />}
    </PlayFrame>
  );
}
