import { useEffect, useState } from 'react';
import { isPreschoolNumberActivity, preschoolAnimals, preschoolExtraAnimals, preschoolNumberWords, preschoolQuantity, preschoolShapes, soundSources, type PreschoolSpec } from '@melina/shared';
import { isMuted, setMuted, sfx, speak, speakBravo, stopSpeaking } from '../audio';
import { currentPlayer } from '../player';
import { icon } from '../stage/art';
import { GardenHintArt, PreschoolGarden } from './PreschoolGarden';
import { PreschoolCelebration } from './PreschoolCelebration';
import { NumberSample, NumberChoice } from './PreschoolNumbers';
import { useChoices, useRounds } from './shell';
import './preschool.css';

const appleCounts = ['aucune pomme', 'une pomme', 'deux pommes', 'trois pommes'];
const end = 'Tu as fini! On rejoue?';
const endFeedback = { celebrate: false };

function Picture({ activity, value, sample = false, level = 1 }: { activity: PreschoolSpec['activity']; value: string; sample?: boolean; level?: number }) {
  if (activity === 'shapes') return <span aria-hidden="true" className="little-shape" data-shape={value} />;
  if (activity === 'animals') {
    const extraTile = preschoolExtraAnimals.findIndex(([name]) => name === value);
    const tile = extraTile >= 0 ? extraTile : preschoolAnimals.findIndex(([name]) => name === value);
    return <span className="little-animal little-animal-tile" data-extra={extraTile >= 0} aria-hidden="true"
      style={{ backgroundPosition: `${tile % 4 * 100 / 3}% ${Math.floor(tile / 4) * (extraTile >= 0 ? 50 : 100 / 3)}%` }} />;
  }

  return <span className="little-quantity" aria-hidden="true" data-tray={!sample} data-scattered={!sample && level >= 3}>
    {Array.from({ length: Number(value) }, (_, index) => sample
      ? <i key={index} />
      : <img key={index} src={icon('red_apple')} alt="" />)}
  </span>;
}

function pictureLabel(activity: PreschoolSpec['activity'], value: string) {
  if (activity === 'baskets') return appleCounts[Number(value)]!;
  if (activity === 'count-flowers') return preschoolNumberWords[Number(value)]!;
  if (activity === 'match-butterflies') return preschoolQuantity(Number(value), 'papillon');
  return value;
}

export function Preschool({ gameId, title, onExit }: { gameId: string; title: string; onExit: () => void }) {
  const playSoundAfterIntro = gameId === 'game.preschool-sounds';
  const rounds = useRounds(gameId, 3, round => round.exercise.statement, {
    onCorrect: sfx.preschoolParty, speakIntro: !playSoundAfterIntro,
  });
  const { status, round, busy, next, milestone, firstTries, roundIndex, total } = rounds;
  const { wrong, choose } = useChoices(rounds);
  const [muted, setSoundMuted] = useState(isMuted);
  const [introReplay, setIntroReplay] = useState(0);
  const [partnerMode, setPartnerMode] = useState(false);
  const spec = round?.exercise.game;
  const isChoice = status === 'playing' && spec?.game === 'preschool';
  const gardenScene = Boolean(spec?.game === 'preschool' && spec.scene);
  const statement = round?.exercise.statement ?? '';
  const level = round?.exercise.difficulty ?? 1;
  const correct = round?.outcome?.result === 'correct';
  const celebrating = status === 'result' && correct;
  const bigCelebration = milestone !== null;
  const animalGame = gameId === 'game.preschool-animals';
  const shapeGame = gameId === 'game.preschool-shapes';
  const numberActivity = spec?.game === 'preschool' && isPreschoolNumberActivity(spec.activity) ? spec.activity : undefined;
  const praiseRoundIndex = animalGame && roundIndex + 1 === total ? 0 : roundIndex;
  const perfectRound = firstTries === total;
  const firstName = currentPlayer()?.name.trim() ?? '';
  const soundLabel = spec?.game === 'preschool' && spec.activity === 'sounds' ? soundSources[spec.sample] : undefined;
  const spokenAnswer = soundLabel ? soundLabel.charAt(0).toLocaleUpperCase('fr-CA') + soundLabel.slice(1) : undefined;
  const shapeName = spec?.game === 'preschool' && spec.activity === 'shapes' ? spec.sample : undefined;
  const shape = shapeName ? preschoolShapes[shapeName as keyof typeof preschoolShapes] : undefined;
  const shapePraise = shape ? `C’est ${shape.article} ${shapeName}` : undefined;
  const shapeFeedback = shape ? `${shapePraise} ! Comme ${shape.example}.` : undefined;
  const answerFeedback = numberActivity ? round?.outcome?.explanation : shapeFeedback;
  const hint = rounds.message && rounds.message !== statement && !rounds.message.endsWith(statement)
    ? rounds.message : wrong.length > 0 ? round?.exercise.hint : '';
  const select = (value: string) => {
    sfx.unlock();
    void choose(value);
  };

  useEffect(() => {
    if (!celebrating) return;
    let active = true;
    let minimumElapsed = false;
    let speechFinished = false;
    const advance = () => {
      if (!active || !minimumElapsed || !speechFinished) return;
      active = false;
      next(end, { celebrate: perfectRound });
    };
    const onSpeechDone = () => {
      speechFinished = true;
      advance();
    };
    const praiseTimer = window.setTimeout(() => {
      speakBravo(firstName, { answer: answerFeedback ?? spokenAnswer, roundIndex: praiseRoundIndex, onDone: onSpeechDone });
    }, 260);
    const advanceTimer = window.setTimeout(() => {
      minimumElapsed = true;
      advance();
    }, 2050);
    return () => {
      active = false;
      window.clearTimeout(praiseTimer);
      window.clearTimeout(advanceTimer);
    };
  }, [celebrating, next, firstName, spokenAnswer, answerFeedback, praiseRoundIndex, perfectRound]);

  return <main className={`stage game little-game${animalGame || shapeGame || numberActivity ? ' little-game-fit' : ''}`} data-game={gameId} data-phase={isChoice ? 'question' : status} data-celebrating={celebrating}>
    {celebrating && <PreschoolCelebration milestone={bigCelebration} roundIndex={roundIndex} />}
    <header className="little-bar">
      <button type="button" className="little-control" aria-label="Retour à l’accueil" onClick={() => {
        if (celebrating || status === 'end') {
          stopSpeaking();
          sfx.hush();
        }
        onExit();
      }}><img src={icon('house')} alt="" /></button>
      <h1>{title}</h1>
      <button type="button" className="little-control" aria-label="Écouter la consigne" disabled={!isChoice || muted} onClick={() => {
        if (playSoundAfterIntro) setIntroReplay(count => count + 1);
        else speak(statement);
      }}>
        <img src={icon('speaker_high_volume')} alt="" />
      </button>
    </header>
    <div className="little-status-bar">
      {round && status !== 'loading' && status !== 'end' && <p>
        <span>Niveau {level}</span><span>Manche {roundIndex + 1} sur {total}</span>
      </p>}
      <button type="button" className="little-sound" onClick={() => {
        setMuted(!muted);
        setSoundMuted(!muted);
        if (muted && isChoice && !playSoundAfterIntro) speak(statement);
      }}>{muted ? 'Activer le son' : 'Couper le son'}</button>
    </div>
    <section className="little-board" aria-label={title} data-celebrating={celebrating}>
      {isChoice && <div className="little-task" data-activity={spec.activity} data-level={level} data-guided={wrong.length > 0}>
        <h2>{statement}</h2>
        {numberActivity && <NumberSample key={round?.id} activity={numberActivity} count={Number(spec.sample)} level={level} />}
        {(spec.activity === 'shapes' || (spec.activity === 'baskets' && wrong.length > 0)) && <div className="little-sample" role="img" aria-label={`Modèle · ${pictureLabel(spec.activity, spec.sample)}`}>
          <Picture activity={spec.activity} value={spec.sample} sample level={level} />
        </div>}
        {gardenScene ? <PreschoolGarden key={round?.id} spec={spec} wrong={wrong} busy={busy} choose={select} reveal={false}
          level={level} muted={muted} roundIndex={roundIndex} partnerMode={partnerMode} setPartnerMode={setPartnerMode}
          introText={rounds.introText} introReplay={introReplay} />
          : <div className="little-choices" role="group" aria-label="Choisis une image">
          {spec.options.map(value => <button type="button" key={value} data-choice={value} data-tried={wrong.includes(value)}
            aria-label={pictureLabel(spec.activity, value)} disabled={busy || wrong.includes(value)} onClick={() => select(value)}>
            {numberActivity ? <NumberChoice activity={numberActivity} count={Number(value)} level={level} />
              : <Picture activity={spec.activity} value={value} level={level} />}
          </button>)}
        </div>}
        {wrong.length > 0 && round?.exercise.hint ? <aside className="little-guidance" aria-label="Un coup de pouce">
          <GardenHintArt spec={spec} />
          <p role="status" className="little-hint">{hint}</p>
          <button type="button" aria-label="Réécouter l’aide" disabled={muted} onClick={() => speak(round.exercise.hint!)}>
            <img src={icon('speaker_high_volume')} alt="" />
          </button>
        </aside> : <p role="status" className="little-hint">{hint}</p>}
      </div>}
      {status === 'loading' && <p role="status">Un instant…</p>}
      {status === 'error' && <div className="little-result"><p role="alert">{rounds.error}</p><button onClick={rounds.load}>Réessayer</button></div>}
      {status === 'result' && spec?.game === 'preschool' && <div className="little-result" data-correct={correct}>
        <h2 role="status">{milestone !== null && milestone > 0 ? `Niveau ${milestone} !`
          : correct ? (firstName ? `Bravo, ${firstName} !` : 'Bravo!') : 'On regarde ensemble.'}</h2>
        {gardenScene ? <PreschoolGarden key={`result-${round?.id}`} spec={spec} wrong={wrong} busy={false} choose={select} reveal
          correct={correct} level={level} muted={muted} roundIndex={roundIndex} />
          : numberActivity ? <NumberSample activity={numberActivity} count={Number(spec.sample)} level={level} reveal />
            : <div className="little-sample" role="img" aria-label={pictureLabel(spec.activity, spec.sample)}>
            <Picture activity={spec.activity} value={spec.sample} />
          </div>}
        {correct && answerFeedback && <p className="little-hint">{answerFeedback}</p>}
        {correct && !gardenScene && <img className="little-cheering-lila" src={icon('hedgehog')} alt="" />}
        {!correct && <>{spec.activity !== 'hide' && <p className="little-hint">{round?.outcome?.explanation}</p>}
          <button type="button" onClick={() => next(end, endFeedback)}>Continuer <span aria-hidden="true">→</span></button></>}
      </div>}
      {status === 'end' && <div className="little-result">
        {spec?.game === 'preschool' && spec.activity === 'feelings'
          ? <span className="garden-lila-portrait garden-feelings-finale" data-feeling="joie" aria-hidden="true" />
          : <img className="little-animal" src={icon('hedgehog')} alt="" />}
        <h2>{end}</h2>
        <button type="button" onClick={() => {
          stopSpeaking();
          sfx.hush();
          rounds.replay();
        }}>Rejouer <span aria-hidden="true">↻</span></button>
      </div>}
    </section>
  </main>;
}
