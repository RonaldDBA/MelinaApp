import { useEffect, useRef, useState } from 'react';
import { isPreschoolNumberActivity, preschoolAnimals, preschoolExtraAnimals, preschoolWorldAnimals, preschoolNumberWords, preschoolQuantity, preschoolShapes, soundSources, syllablePractice, type PreschoolSpec } from '@melina/shared';
import { APPLAUSE_MS, isMuted, setMuted, sfx, speak, speakBravo, stopSpeaking } from '../audio';
import { celebratePlayerChampion, DANCE_MS } from '../components/PlayerLevelDance';
import { currentPlayer } from '../player';
import { art, icon } from '../stage/art';
import { GardenHintArt, PreschoolGarden } from './PreschoolGarden';
import { PreschoolCelebration } from './PreschoolCelebration';
import { NumberSample, NumberChoice } from './PreschoolNumbers';
import { useChoices, useRounds } from './shell';
import { Pictograms } from '../components/Pictograms';
import './preschool.css';
import { TrophyPhoto } from '../components/TrophyPhoto';

const appleCounts = ['aucune pomme', 'une pomme', 'deux pommes', 'trois pommes', 'quatre pommes'];
const end = 'Tu as fini! On rejoue?';
// the end screen speaks for itself: «Bravo» with the player's name (recorded voice or local voice), then the end line
const endFeedback = { celebrate: false, quiet: true };
/** How long the night sky and the result take to fade out before the next round (preschool.css, little-sky-out). */
const LEAVE_MS = 320;

function EndStar({ earned }: { earned: boolean }) {
  return <svg className="little-end-star" data-earned={earned} viewBox="0 0 24 24" aria-hidden="true">
    <path d="M12 2.5l2.9 6.3 6.9.7-5.2 4.6 1.5 6.8L12 17.4l-6.1 3.5 1.5-6.8-5.2-4.6 6.9-.7Z" />
  </svg>;
}

function Picture({ activity, value, sample = false, level = 1 }: { activity: PreschoolSpec['activity']; value: string; sample?: boolean; level?: number }) {
  if (activity === 'shapes') return <span aria-hidden="true" className="little-shape" data-shape={value} />;
  if (activity === 'animals') {
    // three sheets: farm and garden (4 × 4), woodland (4 × 3), Québec wildlife and favourites (4 × 3)
    const [sheet, tile] = ([['world', preschoolWorldAnimals], ['extra', preschoolExtraAnimals], ['farm', preschoolAnimals]] as const)
      .map(([name, list]) => [name, list.findIndex(([animal]) => animal === value)] as const).find(([, index]) => index >= 0) ?? ['farm', 0];
    return <span className="little-animal little-animal-tile" data-sheet={sheet} data-extra={sheet === 'extra'} aria-hidden="true"
      style={{ backgroundPosition: `${tile % 4 * 100 / 3}% ${Math.floor(tile / 4) * (sheet === 'farm' ? 100 / 3 : 50)}%` }} />;
  }

  return <span className="little-quantity" aria-hidden="true" data-tray={!sample} data-scattered={!sample && level >= 3}>
    {Array.from({ length: Number(value) }, (_, index) => sample
      ? <i key={index} />
      : <img key={index} src={icon('red_apple')} alt="" />)}
  </span>;
}

const animalArticle = new Map<string, string>([...preschoolAnimals, ...preschoolExtraAnimals, ...preschoolWorldAnimals]);

/** The word of a right answer said slowly by syllables (animals, shapes, sounds); only words of two syllables or more. */
function wordPractice(spec: PreschoolSpec) {
  const article = spec.activity === 'animals' ? animalArticle.get(spec.sample)
    : spec.activity === 'shapes' ? preschoolShapes[spec.sample as keyof typeof preschoolShapes]?.the
      : spec.activity === 'sounds' ? soundSources[spec.sample]?.slice(0, -spec.sample.length) : undefined;
  const practice = article === undefined ? null : syllablePractice(spec.sample, article);
  return practice && practice.syllables.length > 1 ? practice : null;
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
  // at the game's top level no level-up is left: a perfect session there crowns the player (same dance, own title)
  const maxLevel = round?.maxLevel ?? 3;
  const champion = status === 'end' && perfectRound && level >= maxLevel;
  const endedRound = useRef<string | null>(null);
  const endTimer = useRef<number | undefined>(undefined);
  // the night sky fades out before the next round fades in (before: it vanished at once, and the round popped in)
  const [leaving, setLeaving] = useState(false);
  const leaveTimer = useRef<number | undefined>(undefined);
  useEffect(() => () => {
    window.clearTimeout(endTimer.current);
    window.clearTimeout(leaveTimer.current);
  }, []);
  const soundLabel = spec?.game === 'preschool' && spec.activity === 'sounds' ? soundSources[spec.sample] : undefined;
  const spokenAnswer = soundLabel ? soundLabel.charAt(0).toLocaleUpperCase('fr-CA') + soundLabel.slice(1) : undefined;
  const shapeName = spec?.game === 'preschool' && spec.activity === 'shapes' ? spec.sample : undefined;
  const shape = shapeName ? preschoolShapes[shapeName as keyof typeof preschoolShapes] : undefined;
  const shapePraise = shape ? `C’est ${shape.article} ${shapeName}` : undefined;
  const shapeFeedback = shape ? `${shapePraise} ! Comme ${shape.example}.` : undefined;
  const answerFeedback = numberActivity ? round?.outcome?.explanation : shapeFeedback;
  const practice = spec?.game === 'preschool' ? wordPractice(spec) : null;
  const slowWord = practice?.slow;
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
      setLeaving(true);
      leaveTimer.current = window.setTimeout(() => {
        setLeaving(false);
        next(end, { celebrate: perfectRound, quiet: true });
      }, LEAVE_MS);
    };
    const onSpeechDone = () => {
      speechFinished = true;
      advance();
    };
    const praiseTimer = window.setTimeout(() => {
      // then the word again, slowly, syllable by syllable (pronunciation: the child can say it along)
      const thenSlow = slowWord ? () => speak(slowWord, { rate: 0.62, onDone: onSpeechDone, completionTimeoutMs: 6500 }) : onSpeechDone;
      speakBravo(firstName, { answer: answerFeedback ?? spokenAnswer, roundIndex: praiseRoundIndex, onDone: thenSlow });
    }, 260);
    // a level-up shows the player's dance: the next round waits until it is over
    const advanceTimer = window.setTimeout(() => {
      minimumElapsed = true;
      advance();
    }, bigCelebration ? Math.max(2050, DANCE_MS) : 2050);
    return () => {
      active = false;
      window.clearTimeout(praiseTimer);
      window.clearTimeout(advanceTimer);
    };
  }, [celebrating, next, firstName, spokenAnswer, answerFeedback, slowWord, praiseRoundIndex, perfectRound, bigCelebration]);

  // the ending, once per session: applause when every round was right the first time, then «Bravo <name>» and the end line;
  // at the top level that perfect session is a «Champion du jeu» with the player's dance
  useEffect(() => {
    if (status !== 'end' || !round || endedRound.current === round.id) return;
    endedRound.current = round.id;
    const line = champion ? 'Tu es champion du jeu ! On rejoue ?' : 'Tu as fini ! On rejoue ?';
    if (champion) celebratePlayerChampion();
    if (!perfectRound) {
      speakBravo(firstName, { answer: line, roundIndex: 0 });
      return;
    }
    sfx.win();
    endTimer.current = window.setTimeout(() => speakBravo(firstName, { answer: line, roundIndex: 1 }), APPLAUSE_MS.win);
  }, [status, round, champion, perfectRound, firstName]);

  return <main className={`stage game little-game${animalGame || shapeGame || numberActivity ? ' little-game-fit' : ''}`} data-game={gameId} data-phase={isChoice ? 'question' : status} data-celebrating={celebrating}>
    {celebrating && <PreschoolCelebration milestone={bigCelebration} roundIndex={roundIndex} leaving={leaving} />}
    <header className="little-bar">
      <button type="button" className="little-control" aria-label="Retour à l’accueil" onClick={() => {
        window.clearTimeout(endTimer.current);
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
      }}><img src={icon(muted ? 'muted_speaker' : 'speaker_high_volume')} alt="" /> {muted ? 'Activer le son' : 'Couper le son'}</button>
    </div>
    <section className="little-board" aria-label={title} data-celebrating={celebrating} data-leaving={celebrating && leaving}>
      {isChoice && <div className="little-task" data-activity={spec.activity} data-level={level} data-guided={wrong.length > 0}>
        <h2><Pictograms text={statement} />{statement}</h2>
        {numberActivity && <NumberSample key={round?.id} activity={numberActivity} count={Number(spec.sample)} level={level} />}
        {/* a shape asked by its name shows no model; after a wrong try the model appears, to learn the word */}
        {((spec.activity === 'shapes' && (spec.variation !== 1 || wrong.length > 0)) || (spec.activity === 'baskets' && wrong.length > 0)) && <div className="little-sample" role="img" aria-label={`Modèle · ${pictureLabel(spec.activity, spec.sample)}`}>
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
      {status === 'error' && <div className="little-result"><p role="alert">{rounds.error}</p><button onClick={rounds.load}><span className="btn-glyph" aria-hidden="true">🔄</span> Réessayer</button></div>}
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
        {correct && practice && <p className="little-syllables" data-testid="syllables" aria-label={practice.word}>
          {practice.syllables.map((piece, index) => <span key={index} style={{ animationDelay: `${0.9 + index * 0.55}s` }}>{piece}</span>)}
        </p>}
        {correct && !gardenScene && <img className="little-cheering-lila" src={art('lila.happy')} alt="" />}
        {!correct && <>{spec.activity !== 'hide' && <p className="little-hint">{round?.outcome?.explanation}</p>}
          <button type="button" onClick={() => next(end, endFeedback)}>Continuer <span aria-hidden="true">→</span></button></>}
      </div>}
      {status === 'end' && <div className="little-result little-end" data-testid="little-end" data-champion={champion}>
        <TrophyPhoto fallback={spec?.game === 'preschool' && spec.activity === 'feelings'
          ? <span className="garden-lila-portrait garden-feelings-finale" data-feeling="joie" aria-hidden="true" />
          : <img className="little-animal" src={art('lila.happy')} alt="" />} />
        <h2 data-testid="little-end-title">{firstName ? `Bravo, ${firstName} !` : 'Bravo !'}</h2>
        <p className="little-end-line">Tu as fini les {total} manches.</p>
        <p className="little-end-stars" role="img" aria-label={`${firstTries} sur ${total} du premier coup`}>
          {Array.from({ length: total }, (_, index) => <EndStar key={index} earned={index < firstTries} />)}
        </p>
        {champion && <p className="little-champion" data-testid="little-champion">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0Z" /><path d="M17 6h3a3 3 0 0 1-3 4M7 6H4a3 3 0 0 0 3 4" /></svg>
          <span><strong>Champion du jeu !</strong> Tu as réussi le plus haut niveau.</span>
        </p>}
        <button type="button" onClick={() => {
          // the end line waits for the applause: a quick «Rejouer» must not hear it over the new session
          window.clearTimeout(endTimer.current);
          stopSpeaking();
          sfx.hush();
          rounds.replay();
        }}>Rejouer <span aria-hidden="true">↻</span></button>
      </div>}
    </section>
  </main>;
}
