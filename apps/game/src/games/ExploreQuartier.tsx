import type { Rect, SocialStudiesSpec } from '@melina/shared';
import { speak } from '../audio';
import { Visual } from '../components/Visual';
import { playerName } from '../player';
import { icon } from '../stage/art';
import { Confetti, EndPanel, ErrorPanel, GameHud, ResultPanel, useChoices, useRounds } from './shell';
import './explore-quartier.css';

const gameId = 'game.explore-quartier';
const title = 'Explore ton quartier';
const endMessage = 'Tu as terminé tes trois missions d’Univers social!';
const panel: Rect = { x: 365, y: 175, w: 1190, h: 620 };

interface ChoicesProps {
  disabled: boolean;
  wrong: string[];
  choose: (answer: string) => void;
}

type NeighbourhoodBoard = Extract<NonNullable<SocialStudiesSpec['board']>, { kind: 'neighbourhood' }>;
type WorldMapBoard = Extract<NonNullable<SocialStudiesSpec['board']>, { kind: 'world-map' }>;
const landmarks = ['🏫', '📚', '🛝', '🛒', '🚏', '🩺', '📮', '🏊'];

function Neighbourhood({ board, disabled, wrong, choose }: ChoicesProps & { board: NeighbourhoodBoard }) {
  return <div className="quartier-map" role="group" aria-label="Plan du quartier. Le nord est en haut. L’étoile marque le départ.">
    <div className="quartier-map-key"><span>Plan du quartier</span><span className="quartier-north" aria-hidden="true">↑ N</span></div>
    <div className="quartier-blocks">
      {Array.from({ length: 9 }, (_, cell) => {
        if (cell === board.start) return <div key={cell} className="quartier-start" aria-label="Étoile de départ">
          <span aria-hidden="true">★</span> Départ
        </div>;
        const place = board.places.find(landmark => landmark.cell === cell);
        if (!place) return <div key={cell} aria-hidden="true" />;
        const tile = landmarks.indexOf(place.icon);
        return <button key={cell} type="button" className="quartier-place" data-place={place.name} data-cell={cell} data-wrong={wrong.includes(place.name)}
          disabled={disabled || wrong.includes(place.name)} onClick={() => choose(place.name)}>
          {tile < 0 ? <span aria-hidden="true">{place.icon}</span>
            : <span className="quartier-landmark" aria-hidden="true" style={{ backgroundPosition: `${(tile % 4) * 100 / 3}% ${tile < 4 ? 0 : 100}%` }} />}
          {place.name}
        </button>;
      })}
    </div>
  </div>;
}

function Timeline({ dates, disabled, wrong, choose }: ChoicesProps & { dates: string[] }) {
  const ordered = dates.map(Number).sort((a, b) => a - b);
  const first = ordered[0]!;
  const last = ordered.at(-1)!;
  return <div className="quartier-time" role="group" aria-label={`Frise de ${first} à ${last}. Choisis une année.`}>
    <div className="quartier-axis" aria-hidden="true">{ordered.map(year => <i key={year} style={{ left: `${(year - first) / (last - first) * 100}%` }} />)}</div>
    <div className="quartier-axis-labels" aria-hidden="true"><span>{first}</span><span>{last}</span></div>
    <div className="quartier-answers">{ordered.map(year => <button type="button" key={year} data-option={year} data-wrong={wrong.includes(String(year))}
      disabled={disabled || wrong.includes(String(year))} onClick={() => choose(String(year))}>{year}</button>)}</div>
  </div>;
}

function WorldMap({ board, disabled, wrong, choose }: ChoicesProps & { board: WorldMapBoard }) {
  return <div className="quartier-world" role="group" aria-label="Carte du monde. Les terres sont en vert, les océans en bleu. Le nord est en haut.">
    <div className="quartier-map-key"><span>Carte du monde</span><span className="quartier-north" aria-hidden="true">↑ N</span></div>
    <div className="quartier-map-plot">
      <img src="/art/world-land.png" alt="" width="1440" height="720" draggable={false} />
      {board.markers.map(({ label, longitude, latitude }) => <button
        key={label} type="button" aria-label={`Repère ${label}`} data-option={label} data-wrong={wrong.includes(label)} data-pin-below={latitude > 70}
        disabled={disabled || wrong.includes(label)}
        style={{ left: `${(longitude + 180) / 3.6}%`, top: `${(90 - latitude) / 1.8}%` }}
        onClick={() => choose(label)}
      >{label}</button>)}
    </div>
    <div className="quartier-legend" aria-hidden="true"><span>Terres</span><span>Océans</span></div>
  </div>;
}

export function ExploreQuartier({ onExit }: { onExit: () => void }) {
  const rounds = useRounds(gameId, 3, round => round.exercise.statement);
  const { round, status, busy } = rounds;
  const { wrong, choose } = useChoices(rounds);
  const spec = round?.exercise.game?.game === 'social-studies' ? round.exercise.game : undefined;
  const outcome = round?.outcome;
  const choices = { disabled: busy, wrong, choose: (answer: string) => void choose(answer) };
  return <div className="stage quartier-game" data-phase={status === 'playing' ? 'question' : status} data-grade={spec?.grade}>
    <div className="quartier-frame">
      <GameHud title={title} rounds={rounds} onExit={onExit} />
      <main className="quartier-body">
        {status === 'loading' && <p className="quartier-loading" role="status">Chargement de la mission…</p>}
        {status === 'error' && <ErrorPanel rect={panel} rounds={rounds} />}
        {status === 'playing' && round && spec && <section className="quartier-sheet" aria-labelledby="quartier-question" data-board={spec.board?.kind}>
          <header className="quartier-brief">
            <p className="quartier-chapter"><span>{spec.schoolGrade ? 'Révision · ' : ''}{spec.grade === 1 ? '1re' : `${spec.grade}e`} année</span> {spec.chapter}</p>
            <h2 id="quartier-question">{round.exercise.statement}</h2>
            {spec.guidance && <p className="quartier-guidance">{spec.guidance}</p>}
            <button className="quartier-listen" type="button" onClick={() => speak(round.exercise.statement)}>
              <img src={icon('speaker_high_volume')} alt="" /> Écouter la question
            </button>
          </header>
          <div className="quartier-activity">
            {round.exercise.visual && <Visual v={round.exercise.visual} />}
            {spec.board?.kind === 'neighbourhood' ? <Neighbourhood board={spec.board} {...choices} />
              : spec.board?.kind === 'world-map' ? <WorldMap board={spec.board} {...choices} />
              : spec.board?.kind === 'timeline' ? <Timeline dates={spec.options} {...choices} />
                : <div className="quartier-answers" role="group" aria-label="Réponses">{spec.options.map(answer => <button type="button" key={answer}
                  data-option={answer} data-wrong={wrong.includes(answer)} disabled={busy || wrong.includes(answer)} onClick={() => choices.choose(answer)}>{answer}</button>)}</div>}
            {round.tries > 0 && <div className="quartier-feedback" role="status">
              <span>{rounds.message}</span>
              <button type="button" onClick={() => speak(rounds.message)} aria-label="Réécouter l’indice"><img src={icon('speaker_high_volume')} alt="" /></button>
            </div>}
          </div>
        </section>}
        {status === 'result' && outcome && <ResultPanel rect={panel} rounds={rounds} endMessage={endMessage}>
          <p className="quartier-correct">{spec?.board?.kind === 'world-map' ? 'Repère ' : ''}<span>{outcome.correctAnswerDisplay}</span></p>
        </ResultPanel>}
        {status === 'end' && <EndPanel rect={panel} rounds={rounds} image={icon('house_with_garden')} title={`Bravo, ${playerName()}!`} text={endMessage} onExit={onExit} />}
      </main>
    </div>
    {((status === 'result' && outcome?.result === 'correct') || status === 'end') && <Confetti key={`${round?.id}-${status}`} big={rounds.milestone !== null} small={status === 'result' && rounds.milestone === null} />}
  </div>;
}
