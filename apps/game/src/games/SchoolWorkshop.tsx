import { useEffect, useRef, useState } from 'react';
import type { Rect } from '@melina/shared';
import { Visual } from '../components/Visual';
import { playerName } from '../player';
import { speakEnglish } from '../audio';
import { art, icon } from '../stage/art';
import { Stage } from '../stage/Stage';
import { Confetti, EndPanel, ErrorPanel, GameHud, Guide, ResultPanel, useChoices, useRounds } from './shell';
import { EnglishVoiceGate } from './ListenGarden';
import './math-workshop.css';

const panel: Rect = { x: 245, y: 155, w: 1430, h: 645 };
const result: Rect = { x: 360, y: 170, w: 1200, h: 620 };
interface WorkshopProps { gameId: string; title: string; onExit: () => void }

export function SchoolWorkshop(props: WorkshopProps) {
  const english = props.gameId === 'game.language-workshop-listen-story' || props.gameId === 'game.language-workshop-reply';
  return english ? <EnglishVoiceGate onExit={props.onExit}><WorkshopRounds {...props} /></EnglishVoiceGate> : <WorkshopRounds {...props} />;
}

function AnswerClock({ time }: { time: string }) {
  const [hour, minute] = time.split(' h ').map(Number);
  if (hour === undefined || minute === undefined) return time;
  return <Visual v={{ kind: 'math-clock', hour, minute }} />;
}

function Calculator() {
  const [input, setInput] = useState('');
  const [output, setOutput] = useState('');
  function calculate() {
    const parts = /^(\d{1,4})\s*([+−×÷*/-])\s*(\d{1,4})$/.exec(input.trim());
    if (!parts) return setOutput('Entre deux nombres et un signe.');
    const a = Number(parts[1]);
    const b = Number(parts[3]);
    const op = parts[2];
    if ((op === '÷' || op === '/') && b === 0) return setOutput('On ne peut pas diviser par zéro.');
    const answer = op === '+' ? a + b : op === '×' || op === '*' ? a * b : op === '÷' || op === '/' ? a / b : a - b;
    setOutput(String(answer));
  }
  return <div className="workshop-calculator">
    <label>Calculatrice <input value={input} maxLength={16} placeholder="12 + 8" onChange={event => { setInput(event.target.value); setOutput(''); }}
      onKeyDown={event => { if (event.key === 'Enter') calculate(); }} /></label>
    <output aria-live="polite">{output}</output>
    <div className="workshop-calculator-keys" role="group" aria-label="Touches de la calculatrice">
      {['7','8','9','+','−','4','5','6','×','÷','1','2','3','0','C'].map(key => (
        <button type="button" key={key} aria-label={key === 'C' ? 'Effacer le calcul' : undefined} onClick={() => {
          setInput(value => key === 'C' ? '' : (value + key).slice(0, 16));
          setOutput('');
        }}>{key}</button>
      ))}
    </div>
    <button type="button" onClick={calculate} aria-label="Calculer">=</button>
  </div>;
}

function WorkshopRounds({ gameId, title, onExit }: WorkshopProps) {
  const rounds = useRounds(gameId, 3, round => round.exercise.statement);
  const { round, status, busy } = rounds;
  const { wrong, choose } = useChoices(rounds);
  const spec = round?.exercise.game;
  const outcome = round?.outcome;
  const language = spec?.game === 'language-workshop' ? spec : undefined;
  const math = spec?.game === 'math-workshop' ? spec : undefined;
  const roundAudio = language?.say;
  const spoken = useRef<string | undefined>(undefined);
  useEffect(() => {
    if (status !== 'playing' || !round || !roundAudio || spoken.current === round.id) return;
    spoken.current = round.id;
    speakEnglish(roundAudio, { queue: true });
  }, [round, roundAudio, status]);
  const isLanguage = gameId.startsWith('game.language-workshop-');
  const end = isLanguage ? 'Tu as terminé trois défis de langue!' : 'Tu as fait trois activités de mathématique!';
  const audioAnswer = Boolean(language?.sayChoices);
  return (
    <Stage background={art('orchard.bg')} className={`game ${isLanguage ? 'language-workshop' : 'math-workshop'}`} data-phase={status === 'playing' ? 'question' : status}>
      <GameHud title={title} rounds={rounds} onExit={onExit} />
      {status === 'loading' && <p className="scene-note">…</p>}
      {status === 'error' && <ErrorPanel rect={panel} rounds={rounds} />}
      {status === 'playing' && round && (math || language) && (
        <section className="workshop-sheet" style={{ left: panel.x, top: panel.y, width: panel.w, height: panel.h }}>
          <h2>{round.exercise.statement}</h2>
          {round.exercise.visual && <Visual v={round.exercise.visual} />}
          {math?.calculator && <Calculator key={round.id} />}
          {roundAudio && <button type="button" className="workshop-listen" onClick={() => speakEnglish(roundAudio, { slow: wrong.length > 0 })}>
            <img src={icon('speaker_high_volume')} alt="" /> Écouter en anglais
          </button>}
          <div className={`workshop-options${math?.clockChoices ? ' workshop-clock-choices' : ''}`} role="group" aria-label={math?.clockChoices ? 'Horloges' : 'Réponses'}>
            {(math ?? language)?.options.map((option, index) => (
              <div className="workshop-choice" key={option}>
                {audioAnswer && <button type="button" className="workshop-preview" onClick={() => speakEnglish(option)} aria-label={`Écouter le choix ${index + 1}`}>
                  <img src={icon('speaker_high_volume')} alt="" />
                </button>}
                <button type="button" data-option={option} disabled={busy || wrong.includes(option)} lang={audioAnswer ? 'en-CA' : undefined}
                  className={wrong.includes(option) ? 'workshop-wrong' : ''} onClick={() => void choose(option)}>
                  {math?.clockChoices ? <AnswerClock time={option} /> : option}
                </button>
              </div>
            ))}
          </div>
        </section>
      )}
      {status === 'result' && outcome && (
        <ResultPanel rect={result} rounds={rounds} endMessage={end}>
          {round?.exercise.visual && <Visual v={round.exercise.visual} />}
          {math?.clockChoices && <AnswerClock time={outcome.correctAnswerDisplay} />}
          {!outcome.worked && <p className="workshop-explanation">{outcome.correctAnswerDisplay}</p>}
          {audioAnswer && <button type="button" className="workshop-listen" onClick={() => speakEnglish(outcome.correctAnswerDisplay)}>
            <img src={icon('speaker_high_volume')} alt="" /> Écouter la réponse
          </button>}
        </ResultPanel>
      )}
      {status === 'end' && <EndPanel rect={result} rounds={rounds} image={icon(isLanguage ? 'open_book' : 'abacus')} title={`Bravo, ${playerName()}!`} text={end} onExit={onExit} />}
      {((status === 'result' && outcome?.result === 'correct') || status === 'end') && <Confetti key={`${round?.id}-${status}`} big={rounds.milestone !== null || status === 'end'} small={status === 'result' && rounds.milestone === null} />}
      <Guide message={rounds.message} mood={outcome?.result === 'correct' ? 'happy' : 'thinking'} hidden={status === 'end'} />
    </Stage>
  );
}
