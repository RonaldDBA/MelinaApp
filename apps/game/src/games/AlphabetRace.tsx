import { useEffect, useRef, useState, type CSSProperties } from 'react';
import type { AlphabetRaceSpec, Rect } from '@melina/shared';
import scene from '../../../../content/scenes/alphabet-race.json';
import { currentPlayer, playerName } from '../player';
import { sfx, speak } from '../audio';
import { art } from '../stage/art';
import { Stage, at } from '../stage/Stage';
import { Confetti, EndPanel, ErrorPanel, GameHud, ResultPanel, useLater, useRounds } from './shell';
import { RaceCar, RACE_CARS, RACE_COLORS, type RaceCarColor, type RaceCarModel } from './RaceCars';
import { MovingRoad, projectRaceLetter } from './MovingRoad';
import { readRoundDraft, writeRoundDraft } from './roundDraft';
import './alphabet-race.css';

const END = 'Tu as conduit les lettres dans l’ordre de l’alphabet!';
const ALPHABET = [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'];
const zones = scene.zones as Record<string, Rect>;
type CarChoice = { model: RaceCarModel; color: RaceCarColor };
type RunState = { step: number; wave: number; damage: number; trace: string[]; collected: string[]; lane: number; locked: boolean };

function storageKey() {
  return `melina.alphabet-race.car.${currentPlayer()?.id ?? 'local-profile'}`;
}

function storedCar(): CarChoice {
  try {
    const parsed = JSON.parse(window.localStorage.getItem(storageKey()) ?? 'null') as Partial<CarChoice> | null;
    const model = RACE_CARS.some((item) => item.id === parsed?.model) ? parsed!.model as RaceCarModel : 'formula';
    const color = RACE_COLORS.some((item) => item.id === parsed?.color) ? parsed!.color as RaceCarColor : 'blue';
    return { model, color };
  } catch {
    return { model: 'formula', color: 'blue' };
  }
}

export function AlphabetRace({ onExit }: { onExit: () => void }) {
  const [car, setCar] = useState(storedCar);
  const [started, setStarted] = useState(false);
  const choose = (next: CarChoice) => {
    setCar(next);
    try { window.localStorage.setItem(storageKey(), JSON.stringify(next)); } catch { /* use the current choice for this play */ }
  };
  return started
    ? <RaceRun car={car} onExit={onExit} onChooseCar={() => setStarted(false)} />
    : <CarPicker car={car} onChoose={choose} onStart={() => setStarted(true)} onExit={onExit} />;
}

function CarPicker({ car, onChoose, onStart, onExit }: { car: CarChoice; onChoose: (choice: CarChoice) => void; onStart: () => void; onExit: () => void }) {
  const selectedModel = RACE_CARS.find((item) => item.id === car.model) ?? RACE_CARS[0]!;
  const fixedLivery = car.model === 'benny';
  return (
    <Stage background={scene.background} className="game alphabet-race race-picker" data-phase="car-picker">
      <header className="hud">
        <button className="hud-btn" onClick={onExit} aria-label="Retour à l’accueil"><img src={art('house')} alt="" /></button>
        <h1>La course des lettres</h1>
        <span className="race-title-pill">Ton garage</span>
      </header>
      <section className="race-picker-panel" data-testid="race-car-picker">
        <div className="race-picker-copy">
          <span className="race-eyebrow">🏁 AVANT LE DÉPART</span>
          <h2>Choisis ta voiture!</h2>
          <p>Six modèles à personnaliser, et une voiture spéciale Benny &amp; Co.</p>
          <div className="race-car-preview" data-testid="race-car-preview">
            <RaceCar model={car.model} color={car.color} />
          </div>
          <strong className="race-selected-name">{selectedModel.name}</strong>
          <span className="race-selected-note">{fixedLivery ? 'Rouge et noir · coq jaune' : selectedModel.note}</span>
          {fixedLivery ? (
            <div className="race-fixed-livery"><span className="race-color-dot" style={{ background: '#e92f36' }} /><span className="race-color-dot" style={{ background: '#252930' }} /><span className="race-color-dot" style={{ background: '#ffd52d' }} /><b>Peinture Benny &amp; Co.</b></div>
          ) : (
            <div className="race-colors" role="group" aria-label="Couleur de la voiture">
              {RACE_COLORS.map((color) => (
                <button key={color.id} type="button" className={`race-color ${car.color === color.id ? 'selected' : ''}`} style={{ '--swatch': color.paint } as CSSProperties} aria-label={color.name} aria-pressed={car.color === color.id} data-testid={`race-color-${color.id}`} onClick={() => onChoose({ ...car, color: color.id })}>
                  <span />
                </button>
              ))}
            </div>
          )}
          <button type="button" className="race-start big-btn" onClick={onStart} data-testid="race-start">Prendre la piste <span aria-hidden="true">🏁</span></button>
        </div>
        <div className="race-model-grid" role="group" aria-label="Modèle de voiture">
          {RACE_CARS.map((model, index) => (
            <button key={model.id} type="button" className={`race-model ${car.model === model.id ? 'selected' : ''} ${model.id === 'benny' ? 'benny-model' : ''}`} aria-pressed={car.model === model.id} data-testid={`race-model-${model.id}`} onClick={() => onChoose({ model: model.id, color: car.color })}>
              <span className="race-model-number">{index + 1}</span>
              <RaceCar model={model.id} color={car.color} />
              <strong>{model.name}</strong>
              <small>{model.id === 'benny' ? 'La voiture du rôtisseur' : model.note}</small>
            </button>
          ))}
        </div>
      </section>
    </Stage>
  );
}

function initialRun(): RunState {
  return { step: 0, wave: 0, damage: 0, trace: [], collected: [], lane: 0, locked: false };
}

function RaceRun({ car, onExit, onChooseCar }: { car: CarChoice; onExit: () => void; onChooseCar: () => void }) {
  const rounds = useRounds('game.alphabet-race', 3, round =>
    `La voiture avance toute seule. Change de voie avec les flèches. ${round.exercise.instruction}`);
  const { round, status, busy } = rounds;
  const outcome = round?.outcome ?? null;
  const spec = round?.exercise.game?.game === 'alphabet-race' ? round.exercise.game as AlphabetRaceSpec : undefined;
  const [run, setRun] = useState<RunState>(initialRun);
  const runRef = useRef(run);
  const [repairing, setRepairing] = useState(false);
  const [terminalCrash, setTerminalCrash] = useState(false);
  const [paused, setPaused] = useState(false);
  const letters = useRef<HTMLDivElement>(null);
  const playerCar = useRef<HTMLDivElement>(null);
  const mounted = useRef(true);
  const later = useLater();
  const field = `route-${round?.tries ?? 0}`;
  const setRunNow = (next: RunState) => {
    runRef.current = next;
    setRun(next);
    writeRoundDraft(round, field, next);
  };

  useEffect(() => {
    mounted.current = true;
    return () => { mounted.current = false; };
  }, []);

  useEffect(() => {
    const saved = readRoundDraft(round, field, initialRun());
    runRef.current = saved;
    setRun(saved);
    setRepairing(false);
    setTerminalCrash(false);
    setPaused(false);
    if (saved.locked && spec) {
      if (saved.step >= spec.targetCount) void rounds.submit(saved.trace.join(','));
      else void submitCrash(saved.trace);
    }
    // Each server round owns a frozen alphabet route.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [round?.id]);

  const expectedNext = (current: RunState) => {
    if (!spec) return '';
    const previousIndex = ALPHABET.indexOf(spec.previousLetter);
    return ALPHABET[previousIndex + current.step + 1] ?? '';
  };

  const submitCrash = async (trace: string[]) => {
    setRepairing(true);
    const result = await rounds.submit(trace.join(','));
    if (result?.state === 'retry') {
      later(() => {
        setRunNow(initialRun());
        setRepairing(false);
        rounds.say('Le garage a réparé la voiture. On reprend la course depuis le début!');
      }, 1050, 'repair-race');
    } else if (result?.state === 'done') {
      setRepairing(false);
      setTerminalCrash(result.round.outcome?.result !== 'correct');
    } else {
      setRepairing(false);
    }
  };

  const collectLane = (lane: number) => {
    if (!spec || status !== 'playing' || busy || paused || repairing || runRef.current.locked) return;
    const current = runRef.current;
    const choice = spec.targets[current.step]?.waves[current.wave]?.find(item => item.lane === lane);
    if (!choice) return;
    const trace = [...current.trace, choice.id];
    const nextLetter = expectedNext(current);
    const isCorrect = choice.letter === nextLetter;
    if (isCorrect) {
      sfx.found();
      const collected = [...current.collected, choice.letter];
      const next = { ...current, step: current.step + 1, wave: 0, trace, collected, locked: current.step + 1 >= spec.targetCount };
      setRunNow(next);
      if (next.step >= spec.targetCount) {
        speak(choice.letter, { onDone: () => {
          if (mounted.current && runRef.current === next) void rounds.submit(trace.join(','));
        } });
      } else {
        rounds.sayApart(`Bien joué! Quelle lettre vient après ${choice.letter} ?`, choice.letter);
      }
      return;
    }

    sfx.soft();
    const damage = current.damage + 1;
    const next = { ...current, damage, wave: current.wave + 1, trace, locked: damage >= (spec.maxDamage ?? 3) };
    setRunNow(next);
    if (damage >= (spec.maxDamage ?? 3)) void submitCrash(trace);
    else rounds.say(`Oups, ${choice.letter} ne vient pas après ${current.collected.at(-1) ?? spec.previousLetter}. Essaie la prochaine vague!`);
  };

  const steer = (lane: number) => {
    if (!spec || status !== 'playing' || paused || repairing || busy || runRef.current.locked) return;
    const current = runRef.current;
    const target = Math.min(spec.lanes - 1, Math.max(0, lane));
    if (target !== current.lane) setRunNow({ ...current, lane: target });
  };

  useEffect(() => {
    if (!spec || status !== 'playing' || repairing || terminalCrash) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.repeat || event.altKey || event.ctrlKey || event.metaKey) return;
      const current = runRef.current;
      if (/^[1-3]$/.test(event.key)) {
        event.preventDefault();
        steer(Number(event.key) - 1);
      } else if (event.key === 'ArrowLeft' || event.key.toLowerCase() === 'a') {
        event.preventDefault();
        steer(current.lane - 1);
      } else if (event.key === 'ArrowRight' || event.key.toLowerCase() === 'd') {
        event.preventDefault();
        steer(current.lane + 1);
      } else if (event.key.toLowerCase() === 'p' && !current.locked) {
        setPaused(value => !value);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [spec, status, repairing, terminalCrash, busy, field, paused]);

  const level = round?.exercise.difficulty ?? 1;
  const choices = spec?.targets[run.step]?.waves[run.wave] ?? [];
  const prev = run.collected.at(-1) ?? spec?.previousLetter ?? 'A';

  return (
    <Stage background={scene.circuitBackground} className="game alphabet-race race-run" data-phase={status === 'playing' ? 'question' : status}>
      <GameHud title="La course des lettres" rounds={rounds} onExit={onExit} />
      {(status === 'playing' || status === 'result') && spec && (
        <>
          <button type="button" className="race-change-car" onClick={onChooseCar} data-testid="race-change-car">🚘 Changer de voiture</button>
          <section className="race-dashboard" aria-live="polite" data-testid="race-dashboard">
            <div className="race-sequence">
              <span className="race-dashboard-label">Lettres attrapées</span>
              <div className="race-sequence-list">
                <span className="race-sequence-chip start-chip">{spec.previousLetter}</span>
                {run.collected.map((letter, index) => <span className="race-sequence-chip" key={`${letter}-${index}`}>{letter}</span>)}
                {run.step < spec.targetCount && <span className="race-sequence-chip next-chip" aria-label="Prochaine lettre">?</span>}
              </div>
            </div>
            <div className="race-prompt">
              <span>Quelle lettre vient après</span>
              <strong data-testid="race-previous-letter">{prev}</strong>
              <span>?</span>
            </div>
            <div className="race-damage" aria-label={`${Math.max(0, spec.maxDamage - run.damage)} pièces de carrosserie restantes`} data-testid="race-damage">
              <span className="race-dashboard-label">Carrosserie</span>
              <div>{Array.from({ length: spec.maxDamage }, (_, i) => <span key={i} className={`race-bolt ${i >= run.damage ? 'intact' : 'damaged'}`}>{i >= run.damage ? '🛡️' : '💥'}</span>)}</div>
            </div>
          </section>
          <MovingRoad lanes={spec.lanes} lane={run.lane}
            paused={paused || busy || repairing || run.locked || status !== 'playing'}
            waveKey={`${round?.id}:${field}:${run.step}:${run.wave}`}
            secondsPerWave={Math.max(3.5, 7 - (level - 1) * .65)}
            onCross={collectLane}
            onFrame={({ elapsed, progress, carX }) => {
              if (playerCar.current) playerCar.current.style.left = `${carX}px`;
              for (const letter of letters.current?.children ?? []) {
                const element = letter as HTMLElement;
                const pos = projectRaceLetter(progress, spec.lanes, Number(element.dataset.lane), elapsed);
                element.style.transform = `translate(${pos.x}px, ${pos.y}px) scale(${pos.scale}) translate(-50%, -100%)`;
              }
            }}
          />
          <div ref={letters} className="race-lanes" data-testid="race-lanes">
            {choices.map(choice => (
              <div key={choice.id} className="race-letter" data-testid="race-letter" data-letter={choice.letter} data-lane={choice.lane}
                aria-label={`Voie ${choice.lane + 1}, lettre ${choice.letter}`}>
                <span className="race-letter-face">{choice.letter}</span>
              </div>
            ))}
          </div>
          <div ref={playerCar} className={`race-player-car ${repairing ? 'car-repairing' : ''} ${run.damage > 0 ? 'car-bumped' : ''}`} data-testid="race-player-car">
            <RaceCar model={car.model} color={car.color} />
          </div>
          {status === 'playing' && <div className="race-controls" aria-label="Conduite">
            <button type="button" aria-label="Tourner à gauche" disabled={paused || repairing || run.locked || run.lane === 0} onClick={() => steer(runRef.current.lane - 1)}>←</button>
            <button type="button" aria-pressed={paused} disabled={repairing || run.locked} onClick={() => setPaused(value => !value)}>{paused ? 'Reprendre' : 'Pause'}</button>
            <button type="button" aria-label="Tourner à droite" disabled={paused || repairing || run.locked || run.lane === spec.lanes - 1} onClick={() => steer(runRef.current.lane + 1)}>→</button>
          </div>}
        </>
      )}

      {status === 'loading' && <p className="scene-note race-loading">Prépare ta voiture…</p>}
      {status === 'error' && <ErrorPanel rect={zones.result!} rounds={rounds} />}
      {status === 'result' && outcome?.result === 'correct' && (
        <ResultPanel rect={zones.result!} rounds={rounds} endMessage={END}>
          <p className="race-result-copy">{spec?.targetCount} lettres attrapées dans le bon ordre!</p>
        </ResultPanel>
      )}
      {status === 'result' && outcome?.result === 'incorrect' && terminalCrash && (
        <section className="race-crash-panel panel" data-testid="race-crash-panel">
          <div className="race-crash-icon" aria-hidden="true">🔧</div>
          <h2>La voiture est au garage</h2>
          <p>On répare tout et on reprend la course. Tu gardes ton niveau!</p>
          <button type="button" className="big-btn" onClick={() => { setTerminalCrash(false); setRunNow(initialRun()); rounds.replay(); }} data-testid="race-restart">Réparer et recommencer</button>
          <button type="button" className="big-btn secondary" onClick={onChooseCar}>Changer de voiture</button>
        </section>
      )}
      {status === 'end' && <EndPanel rect={zones.result!} rounds={rounds} image="/art/race/car-formula.png" title={`Bravo, ${playerName()}!`} text="Tu as conduit les lettres dans l’ordre de l’alphabet." onExit={onExit} />}
      {((status === 'result' && outcome?.result === 'correct') || status === 'end') && <Confetti key={`${round?.id}-${status}`} big={status === 'end'} small={status === 'result'} />}
      {repairing && <div className="race-repair-overlay" role="status" data-testid="race-repairing"><div>🧰</div><strong>Le mécanicien répare la voiture…</strong><span>La course va repartir!</span></div>}
    </Stage>
  );
}
