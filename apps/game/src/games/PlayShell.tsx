import type { ReactNode } from 'react';
import type { Rect } from '@melina/shared';
import scene from '../../../../content/scenes/play.json';
import { isLittlePlayer, playerName } from '../player';
import { Pictograms } from '../components/Pictograms';
import { art, icon, useArtCatalog } from '../stage/art';
import { Stage, at } from '../stage/Stage';
import { Confetti, EndPanel, ErrorPanel, GameHud, Guide, ResultPanel, type Rounds } from './shell';
import './play.css';

/** Frame shared by the coding and motor games: prompt card, the play area, result and end panels, the guide. */

type Zone = 'prompt' | 'board' | 'grid' | 'program' | 'panel' | 'endPanel';
export const playZones = scene.zones as Record<Zone, Rect>;

/** Board coordinates (1000 × 600) of a pointer event on an element showing the board. */
export function boardPoint(e: { clientX: number; clientY: number }, el: Element, w = 1000, h = 600): [number, number] {
  const r = el.getBoundingClientRect();
  return [Math.round(((e.clientX - r.left) / r.width) * w), Math.round(((e.clientY - r.top) / r.height) * h)];
}

export function PlayFrame({ title, rounds, onExit, prompt, endTitle, endText, kind, children }: {
  title: string; rounds: Rounds; onExit: () => void; prompt?: string; endTitle: string; endText: string; kind: string; children?: ReactNode;
}) {
  useArtCatalog();
  const { round, status } = rounds;
  const outcome = round?.outcome ?? null;
  return (
    <Stage background={art(scene.background)} className="game play-game" data-phase={status === 'playing' ? 'question' : status} data-kind={kind}>
      <GameHud title={title} rounds={rounds} onExit={onExit} />
      {status === 'loading' && <p className="scene-note">…</p>}
      {status === 'error' && <ErrorPanel rect={playZones.panel} rounds={rounds} />}
      {status === 'playing' && prompt && (
        <div className={`question-card play-prompt ${rounds.shake ? 'shake' : ''}`} style={at(playZones.prompt)}>{isLittlePlayer() && <Pictograms text={prompt} />}{prompt}</div>
      )}
      {status === 'playing' && children}
      {status === 'result' && outcome && (
        <ResultPanel rect={playZones.panel} rounds={rounds} endMessage={endText}>
          <p className="big-answer play-answer">{outcome.correctAnswerDisplay}</p>
        </ResultPanel>
      )}
      {status === 'end' && <EndPanel rect={playZones.endPanel} rounds={rounds} image={icon('glowing_star')} title={`${endTitle} Bravo, ${playerName()}!`} text={endText} onExit={onExit} />}
      {(status === 'result' && outcome?.result === 'correct') || status === 'end' ? <Confetti key={`${round?.id}-${status}`} big={rounds.milestone !== null} small={status === 'result' && rounds.milestone === null} /> : null}
      <Guide message={rounds.message} mood={status === 'end' || (status === 'result' && outcome?.result === 'correct') ? 'happy' : 'thinking'} hidden={status === 'end'} />
    </Stage>
  );
}
