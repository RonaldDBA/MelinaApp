import { useEffect, useRef, useState } from 'react';
import type { MemorySpec, Rect } from '@melina/shared';
import scene from '../../../../content/scenes/garden-pairs.json';
import { sfx, speak } from '../audio';
import { art } from '../stage/art';
import { Stage, at } from '../stage/Stage';
import { Confetti, EndPanel, ErrorPanel, GameHud, Guide, ResultPanel, useLater, useRounds } from './shell';
import './garden-pairs.css';
import { currentPlayer, playerName } from '../player';

const END = 'Tu as retrouvé toutes les paires du jardin!';
const zones = scene.zones as Record<'board' | 'panel' | 'endPanel' | 'error', Rect>;
type Card = MemorySpec['cards'][number];
interface BoardState {
  cards: Card[];
  faceUp: string[];
  matched: Set<string>;
  trace: string[];
  locked: boolean;
  matches: number;
}

function shuffled<T>(items: T[]): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j] as T, result[i] as T];
  }
  return result;
}

function newBoard(spec: MemorySpec): BoardState {
  return { cards: shuffled(spec.cards), faceUp: [], matched: new Set(), trace: [], locked: false, matches: 0 };
}

function restoreBoard(key: string, roundId: string, spec: MemorySpec): BoardState | null {
  try {
    const saved = JSON.parse(localStorage.getItem(key) ?? 'null');
    if (saved?.roundId !== roundId || !Array.isArray(saved.order) || !Array.isArray(saved.trace)) return null;
    const byId = new Map(spec.cards.map(card => [card.id, card]));
    const cards = saved.order.map((id: string) => byId.get(id)) as Card[];
    if (cards.length !== spec.cards.length || cards.some(card => !card) || new Set(cards).size !== cards.length) return null;
    const trace = saved.trace as string[];
    const matched = new Set<string>();
    for (let i = 0; i < trace.length; i += 2) {
      const first = byId.get(trace[i]!);
      if (!first || matched.has(first.id)) return null;
      if (i + 1 === trace.length) break;
      const second = byId.get(trace[i + 1]!);
      if (!second || first.id === second.id || matched.has(second.id)) return null;
      if (first.face === second.face && first.label === second.label) {
        matched.add(first.id);
        matched.add(second.id);
      }
    }
    return { cards, matched, trace, matches: matched.size / 2, faceUp: trace.length % 2 ? trace.slice(-1) : [], locked: matched.size === cards.length };
  } catch {
    return null;
  }
}

export function GardenPairs({ onExit }: { onExit: () => void }) {
  const rounds = useRounds('game.garden-pairs', 3, () => 'Retourne deux cartes à la fois. Prends ton temps et cherche les images pareilles.');
  const { round, status, busy } = rounds;
  const spec = round?.exercise.game?.game === 'memory' ? (round.exercise.game as MemorySpec) : undefined;
  const outcome = round?.outcome ?? null;
  const [board, setBoardState] = useState<BoardState | null>(null);
  const [sendFailed, setSendFailed] = useState(false);
  const boardRef = useRef<BoardState | null>(null);
  const later = useLater();
  const draftKey = `melina.garden-pairs.${currentPlayer()?.id ?? 'local-profile'}`;

  const installBoard = (next: BoardState | null) => {
    boardRef.current = next;
    setBoardState(next);
    if (next && round?.id) {
      try {
        localStorage.setItem(draftKey, JSON.stringify({ roundId: round.id, order: next.cards.map(card => card.id), trace: next.trace }));
      } catch {
        // Keep playing if storage is unavailable.
      }
    }
  };
  const resetBoard = (memory: MemorySpec) => installBoard(newBoard(memory));

  const submitBoard = (finished: BoardState) => {
    setSendFailed(false);
    void rounds.submit(finished.trace.join(',')).then((result) => {
      if (boardRef.current !== finished) return;
      if (!result) setSendFailed(true);
      else if (result.state === 'retry' && spec) resetBoard(spec);
    });
  };

  useEffect(() => {
    setSendFailed(false);
    if (spec && round) {
      const restored = restoreBoard(draftKey, round.id, spec);
      if (restored) {
        installBoard(restored);
        if (restored.locked) submitBoard(restored);
      } else resetBoard(spec);
    } else installBoard(null);
    return () => { boardRef.current = null; };
    // Only load saved moves when entering another board.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [round?.id]);

  const flip = (card: Card) => {
    const current = boardRef.current;
    if (!spec || !current || status !== 'playing' || busy || current.locked || current.matched.has(card.id) || current.faceUp.includes(card.id)) return;
    sfx.tap();
    const trace = [...current.trace, card.id];

    if (current.faceUp.length === 0) {
      installBoard({ ...current, faceUp: [card.id], trace });
      speak(card.label, { queue: current.trace.length > 0 });
      return;
    }

    const firstId = current.faceUp[0] as string;
    const first = current.cards.find((item) => item.id === firstId);
    if (!first) return;

    if (first.face === card.face && first.label === card.label) {
      sfx.found();
      const matched = new Set(current.matched);
      matched.add(first.id);
      matched.add(card.id);
      const next: BoardState = { ...current, faceUp: [], matched, trace, matches: current.matches + 1 };
      if (matched.size === spec.cards.length) {
        const finished = { ...next, locked: true };
        installBoard(finished);
        speak(card.label, { queue: true, onDone: () => {
          if (boardRef.current !== finished) return;
          submitBoard(finished);
        } });
      } else {
        installBoard(next);
        speak(card.label, { queue: true });
      }
      return;
    }

    sfx.soft();
    installBoard({ ...current, faceUp: [firstId, card.id], trace, locked: true });
    speak(card.label, { queue: true });
    later(() => {
      const latest = boardRef.current;
      if (latest) installBoard({ ...latest, faceUp: [], locked: false });
    }, 950, 'turn-down');
  };

  const level = round?.exercise.difficulty ?? 1;
  const columns = scene.columnsByLevel[String(level) as keyof typeof scene.columnsByLevel] ?? 4;
  const cardState = (card: Card) => board?.matched.has(card.id) ? 'matched' : board?.faceUp.includes(card.id) ? 'revealed' : 'face-down';

  return (
    <Stage background={art(scene.background)} className="game garden-pairs" data-phase={status === 'playing' ? 'question' : status}>
      <GameHud title="Les paires du jardin" rounds={rounds} onExit={onExit} />
      {status === 'loading' && <p className="scene-note">…</p>}
      {status === 'error' && <ErrorPanel rect={zones.error} rounds={rounds} />}

      {status === 'playing' && spec && board && (
        <>
          <div className="memory-progress" aria-live="polite" data-testid="memory-progress">
            Paires trouvées : {board.matches}/{spec.pairCount}
            {sendFailed && <button type="button" className="pill" onClick={() => submitBoard(board)}>Envoyer le résultat</button>}
          </div>
          <div className="memory-board" style={{ ...at(zones.board), gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }} data-testid="memory-board" data-pairs={spec.pairCount}>
            {board.cards.map((card, index) => {
              const state = cardState(card);
              const visible = state !== 'face-down';
              return (
                <button
                  key={card.id}
                  type="button"
                  className={`memory-card ${state}`}
                  data-testid="memory-card"
                  data-card-id={card.id}
                  data-state={state}
                  aria-label={visible ? `${card.label}, ${state === 'matched' ? 'paire trouvée' : 'carte retournée'}` : `Carte ${index + 1}, cachée`}
                  aria-pressed={visible}
                  disabled={busy || currentCardDisabled(board, card)}
                  onClick={() => flip(card)}
                >
                  {visible ? (
                    <>
                      <span className="memory-face" aria-hidden="true">{card.face}</span>
                      <span className="memory-label">{card.label}</span>
                    </>
                  ) : (
                    <span className="memory-back" aria-hidden="true">✿</span>
                  )}
                </button>
              );
            })}
          </div>
        </>
      )}

      {status === 'result' && outcome && (
        <ResultPanel rect={zones.panel} rounds={rounds} endMessage={END}>
          <p className="memory-result">{outcome.result === 'correct' ? 'Toutes les paires sont réunies!' : outcome.explanation}</p>
        </ResultPanel>
      )}
      {status === 'end' && <EndPanel rect={zones.endPanel} rounds={rounds} image="/art/sparkles.png" title={`Bravo, ${playerName()}!`} text="Tu as observé les images et retrouvé les paires à ton rythme." onExit={onExit} />}
      {(status === 'result' && outcome?.result === 'correct') || status === 'end' ? <Confetti key={`${round?.id}-${status}`} big={rounds.milestone !== null} small={status === 'result' && rounds.milestone === null} /> : null}
      <Guide message={rounds.message} mood={status === 'end' || (status === 'result' && outcome?.result === 'correct') ? 'happy' : 'thinking'} hidden={status === 'end'} />
    </Stage>
  );
}

function currentCardDisabled(board: BoardState, card: Card): boolean {
  return board.locked || board.matched.has(card.id) || board.faceUp.includes(card.id);
}
