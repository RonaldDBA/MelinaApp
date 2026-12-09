import type { LogicSpec, Rect } from '@melina/shared';
import scene from '../../../../content/scenes/logic.json';
import { speak } from '../audio';
import { LogicTile } from '../components/LogicTile';
import { playerName } from '../player';
import { art, icon, useArtCatalog } from '../stage/art';
import { Stage, at } from '../stage/Stage';
import { Confetti, EndPanel, ErrorPanel, GameHud, Guide, ResultPanel, useChoices, useRounds } from './shell';
import './logic.css';

/**
 * One screen for the five reasoning games (patterns, odd one out and sorting, the missing square, shapes that turn,
 * the garden detective). The board shows the puzzle; the options are pictures with their name under them. Nothing is
 * timed: thinking takes the time it takes.
 */

type Zone = 'prompt' | 'board' | 'clues' | 'options' | 'optionsLow' | 'gridBoard' | 'gridOptions' | 'panel' | 'endPanel';
const zones = scene.zones as Record<Zone, Rect>;

const END: Record<string, [title: string, text: string]> = {
  'game.logic-patterns': ['Tous les colliers sont finis!', 'Tu as trouvé la règle de chaque collier.'],
  'game.logic-sorting': ['Le potager est bien rangé!', 'Tu as trouvé ce qui va ensemble.'],
  'game.logic-matrix': ['Tous les carrés sont complets!', 'Tu as regardé les rangées et les colonnes.'],
  'game.logic-rotate': ['Les formes ont fini de tourner!', 'Tu as tourné les pièces dans ta tête.'],
  'game.logic-detective': ['Enquête résolue!', 'Tu as suivi chaque indice jusqu’au bout.'],
};

function Board({ spec, rect }: { spec: LogicSpec; rect: Rect }) {
  if (spec.kind === 'sort' && spec.boxes) {
    // two overlapping sets (Venn): the picture to place sits above them
    return (
      <div className="logic-venn" style={at(rect)} data-testid="logic-board">
        <div className="logic-venn-item"><LogicTile tile={spec.board[0] ?? null} /></div>
        <svg className="logic-venn-sets" viewBox="0 0 900 300" aria-hidden="true">
          <ellipse cx="340" cy="150" rx="260" ry="140" className="set-a" />
          <ellipse cx="560" cy="150" rx="260" ry="140" className="set-b" />
          <text x="200" y="160" textAnchor="middle">{spec.boxes[0]}</text>
          <text x="700" y="160" textAnchor="middle">{spec.boxes[1]}</text>
        </svg>
      </div>
    );
  }
  if (!spec.board.length) return null;
  const rows = Math.ceil(spec.board.length / spec.columns);
  const gap = 16;
  // the grid card has 22 px of padding on each side
  const side = Math.min(220, (rect.w - 44 - gap * (spec.columns - 1)) / spec.columns, (rect.h - 44 - gap * (rows - 1)) / rows);
  const wide = spec.kind === 'pattern';
  return (
    <div className={`logic-board logic-${spec.kind}`} style={at(rect)} data-testid="logic-board">
      <div className="logic-grid" style={{ gridTemplateColumns: `repeat(${spec.columns}, ${side}px)`, gap }}>
        {spec.board.map((t, i) => (
          <div key={i} className={`logic-cell ${t === null ? 'logic-cell-gap' : ''} ${wide ? 'logic-bead' : ''}`} style={{ width: side, height: side }}>
            <LogicTile tile={t} />
          </div>
        ))}
      </div>
      {spec.kind === 'analogy' && <span className="logic-analogy-arrow" aria-hidden="true">→</span>}
    </div>
  );
}

export function LogicGame({ onExit, gameId, title }: { onExit: () => void; gameId: string; title: string }) {
  useArtCatalog();
  const rounds = useRounds(gameId, 4, (r) => {
    const spec = r.exercise.game as LogicSpec | undefined;
    return [spec?.prompt ?? r.exercise.statement, ...(spec?.clues ?? [])].join(' ');
  });
  const { round, status } = rounds;
  const spec = round?.exercise.game as LogicSpec | undefined;
  const outcome = round?.outcome ?? null;
  const { wrong, choose } = useChoices(rounds);
  const clues = spec?.clues ?? [];
  const textOnly = spec ? spec.options.every((o) => !spec.choices[o]) : false;
  // the 4 × 4 fruit grid is tall: the options sit beside it
  const grid = spec?.kind === 'grid';
  const optionsRect = grid ? zones.gridOptions : spec && !spec.board.length && !spec.boxes ? zones.optionsLow : zones.options;
  const many = (spec?.options.length ?? 0) > 4;
  const [endTitle, endText] = END[gameId] ?? ['Bravo!', 'Tu as bien réfléchi.'];

  return (
    <Stage background={art(scene.background)} className="game logic-game" data-phase={status === 'playing' ? 'question' : status} data-kind={spec?.kind}>
      <GameHud title={title} rounds={rounds} onExit={onExit} />
      {status === 'loading' && <p className="scene-note">…</p>}
      {status === 'error' && <ErrorPanel rect={zones.panel} rounds={rounds} />}

      {spec && status === 'playing' && (
        <>
          <div className={`question-card logic-prompt ${rounds.shake ? 'shake' : ''}`} style={at(zones.prompt)}>
            <span>{spec.prompt}</span>
            <button type="button" className="logic-listen" aria-label="Écouter la question" onClick={() => speak([spec.prompt, ...clues].join(' '))}>
              <img src={icon('speaker_high_volume')} alt="" />
            </button>
          </div>
          {clues.length > 0 && (
            <ol className="logic-clues" style={at(zones.clues)} data-testid="logic-clues">
              {clues.map((clue) => <li key={clue}><span aria-hidden="true">🔎</span>{clue}</li>)}
            </ol>
          )}
          <Board spec={spec} rect={grid ? zones.gridBoard : zones.board} />
          <div className={`logic-options ${textOnly ? 'logic-options-text' : ''} ${many ? 'logic-options-many' : ''} ${grid ? 'logic-options-side' : ''}`} style={at(optionsRect)}>
            {spec.options.map((o) => {
              const tile = spec.choices[o];
              return (
                <button key={o} type="button" className={`logic-option ${wrong.includes(o) ? 'wrong' : ''}`} data-option={o}
                  disabled={wrong.includes(o) || rounds.busy} onClick={() => void choose(o)} aria-label={o}>
                  {tile && <LogicTile tile={tile} />}
                  <span>{o}</span>
                </button>
              );
            })}
          </div>
        </>
      )}

      {status === 'result' && outcome && (
        <ResultPanel rect={zones.panel} rounds={rounds} endMessage={endText}>
          {spec?.choices[outcome.correctAnswerDisplay] ? (
            <div className="logic-answer"><LogicTile tile={spec.choices[outcome.correctAnswerDisplay]!} /><p className="big-answer">{outcome.correctAnswerDisplay}</p></div>
          ) : <p className="big-answer">{outcome.correctAnswerDisplay}</p>}
        </ResultPanel>
      )}
      {status === 'end' && <EndPanel rect={zones.endPanel} rounds={rounds} image={icon('light_bulb')} title={`${endTitle} Bravo, ${playerName()}!`} text={endText} onExit={onExit} />}
      {(status === 'result' && outcome?.result === 'correct') || status === 'end' ? <Confetti key={`${round?.id}-${status}`} big={rounds.milestone !== null} small={status === 'result' && rounds.milestone === null} /> : null}
      <Guide message={rounds.message} mood={status === 'end' || (status === 'result' && outcome?.result === 'correct') ? 'happy' : 'thinking'} hidden={status === 'end'} />
    </Stage>
  );
}
