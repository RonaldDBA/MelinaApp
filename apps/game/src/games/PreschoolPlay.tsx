import { useCallback, useEffect, useRef, useState } from 'react';
import {
  marketFoods, marketOrder, movementLabels, playPropArt, preschoolAnimals, sizedToy, soundSources,
  type PreschoolSpec,
} from '@melina/shared';
import { isMuted, speak, stopSpeaking } from '../audio';
import { art, icon } from '../stage/art';
import './preschool-play.css';

const toyTiles: Record<string, string> = { ballon: '0 0', bateau: '100% 0', ourson: '0 100%', cube: '100% 100%' };

export interface PreschoolPlayProps {
  spec: PreschoolSpec;
  wrong: readonly string[];
  busy: boolean;
  choose: (value: string) => void;
  reveal?: boolean;
  correct?: boolean;
  level?: number;
  roundIndex?: number;
  muted?: boolean;
  partnerMode?: boolean;
  setPartnerMode?: (enabled: boolean) => void;
  introText?: string;
  introReplay?: number;
}

function PlayProp({ name, size }: { name: string; size?: string }) {
  if (name === 'dance') return <span className="play-dancer" aria-hidden="true" />;
  if (name === 'grenouille') return <img className="play-prop play-prop-image" src={icon('frog')} alt="" />;
  if (name === 'pas') return <span className="play-prop play-prop-steps" aria-hidden="true" />;
  if (name === 'chien') {
    const tile = preschoolAnimals.findIndex(([animal]) => animal === name);
    return <span className="play-prop play-prop-animal" aria-hidden="true"
      style={{ backgroundPosition: `${tile % 4 * 100 / 3}% ${Math.floor(tile / 4) * 100 / 3}%` }} />;
  }
  if (name === 'tarte') return <img className="play-prop play-prop-image" src={icon('pie')} alt="" />;
  if (size && toyTiles[name]) {
    return <span className="play-prop play-toy" aria-hidden="true" data-size={size} style={{ backgroundPosition: toyTiles[name] }} />;
  }
  const tile = playPropArt[name] ?? playPropArt.panier!;
  return <span className="play-prop" aria-hidden="true" data-size={size}
    style={{ backgroundPosition: `${(tile % 4) * 100 / 3}% ${Math.floor(tile / 4) * 100 / 3}%` }} />;
}

function PlayCard({ value, label, asset, choose, disabled, size }: {
  value: string; label: string; asset: string; choose: (value: string) => void; disabled: boolean; size?: string;
}) {
  return <button type="button" className="play-card" data-choice={value} disabled={disabled} onClick={() => choose(value)}>
    <PlayProp name={asset} size={size} />
    <span className={size ? 'play-readout-hidden' : undefined}>{label}</span>
  </button>;
}

function useClip(muted: boolean) {
  const current = useRef<HTMLAudioElement | null>(null);
  const [playing, setPlaying] = useState(false);
  const [failed, setFailed] = useState(false);

  const release = useCallback(() => {
    const audio = current.current;
    current.current = null;
    if (!audio) return;
    audio.pause();
    audio.onended = null;
    audio.onerror = null;
  }, []);

  useEffect(() => release, [release]);
  useEffect(() => {
    if (!muted) return;
    release();
    setPlaying(false);
  }, [muted, release]);

  const stop = useCallback(() => {
    release();
    setPlaying(false);
  }, [release]);

  const play = useCallback((clip: string, finished: () => void, interrupted?: () => void) => {
    if (isMuted()) return;
    release();
    stopSpeaking();
    setFailed(false);
    const audio = new Audio(`/audio/preschool/${encodeURIComponent(clip)}.wav`);
    current.current = audio;
    audio.volume = .7;
    setPlaying(true);
    const completed = (ok: boolean) => {
      if (current.current !== audio) return;
      release();
      setPlaying(false);
      if (ok) finished();
      else {
        setFailed(true);
        interrupted?.();
      }
    };
    audio.onended = () => completed(true);
    audio.onerror = () => completed(false);
    void audio.play().catch(() => completed(false));
  }, [release]);
  return { playing, failed, play, stop };
}

function SoundIndicator({ playing }: { playing: boolean }) {
  return <span className="play-sound-waves" data-playing={playing} aria-hidden="true"><i /><i /><i /><i /><i /></span>;
}

function Sounds({ spec, choose, wrong, busy, reveal, muted = false, introText, introReplay }: PreschoolPlayProps) {
  const { playing, failed, play, stop } = useClip(muted);
  const [heard, setHeard] = useState(false);
  const [introducing, setIntroducing] = useState(false);
  const clip = `${spec.sample}-${spec.variation ?? 0}`;
  const listen = useCallback(() => play(clip, () => setHeard(true)), [clip, play]);

  useEffect(() => {
    if (reveal || muted || !introText) {
      setIntroducing(false);
      return;
    }
    let active = true;
    stop();
    setIntroducing(true);
    speak(introText, {
      completionTimeoutMs: 8500,
      onDone: () => {
        if (!active) return;
        setIntroducing(false);
        listen();
      },
    });
    return () => {
      active = false;
      stopSpeaking();
    };
  }, [introReplay, introText, listen, muted, reveal, stop]);

  return <div className="preschool-play" data-play="sounds" data-reveal={reveal}>
    <div className="play-scene play-listening">
      {reveal ? <><PlayProp name={spec.sample} /><p>{soundSources[spec.sample]}</p></> : <>
        <SoundIndicator playing={playing} />
        <button type="button" className="play-primary" disabled={muted || introducing || playing || busy}
          onClick={listen}><img src={icon('speaker_high_volume')} alt="" /> {heard ? 'Réécouter le son' : 'Écouter le son'}</button>
        {failed && <p role="alert">Le son n’a pas démarré. Réessaie.</p>}
        {muted && <p>Active le son pour jouer.</p>}
      </>}
    </div>
    {!reveal && <div className="play-choices" role="group" aria-label="Quel bruit as-tu entendu ?">
      {spec.options.map(value => <PlayCard key={value} value={value} asset={value} label={soundSources[value]!}
        disabled={busy || muted || introducing || !heard || playing || wrong.includes(value)} choose={choose} />)}
    </div>}
  </div>;
}

function Movement({ value }: { value: string }) {
  return <div className="play-move" data-move={value}><PlayProp name="dance" /><span>{movementLabels[value]}</span></div>;
}

function Dance({ spec, choose, wrong, busy, reveal, muted = false, level = 1 }: PreschoolPlayProps) {
  const audio = useClip(muted);
  const [heard, setHeard] = useState(false);
  const [free, setFree] = useState(false);
  const [phase, setPhase] = useState('ready');
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timer.current), []);
  useEffect(() => {
    if (!muted) return;
    window.clearTimeout(timer.current);
    setPhase('ready');
  }, [muted]);

  function stopDance() {
    window.clearTimeout(timer.current);
    audio.stop();
    setPhase('ready');
  }

  function danceStep(index: number) {
    const sequence = level === 1 ? ['bouger', 'bouger', 'bouger'] : level === 2 ? ['bouger', 'lent', 'bouger'] : ['lent', 'vite', 'lent'];
    const move = sequence[index];
    if (!move) {
      setPhase('done');
      return;
    }
    setPhase(move);
    audio.play(move, () => {
      setPhase('statue');
      speak('Statue !');
      timer.current = window.setTimeout(() => danceStep(index + 1), 1900);
    }, () => setPhase('ready'));
  }

  return <div className="preschool-play" data-play="dance" data-reveal={reveal}>
    <div className="play-scene play-dance-scene">
      {reveal ? <Movement value={spec.sample} /> : free ? <>
        <Movement value={phase === 'ready' || phase === 'done' ? 'statue' : phase} />
        <p role="status">{phase === 'ready' ? 'Fais de la place autour de toi.' : phase === 'done' ? 'Bravo, la danse est finie !' : movementLabels[phase]}</p>
        {phase === 'ready' || phase === 'done'
          ? <button type="button" className="play-primary" disabled={muted} onClick={() => danceStep(0)}><span className="btn-glyph" aria-hidden="true">▶️</span> Lancer la danse</button>
          : <button type="button" className="play-secondary" onClick={stopDance}><span className="btn-glyph" aria-hidden="true">⏹️</span> Arrêter la danse</button>}
      </> : <>
        <SoundIndicator playing={audio.playing} />
        <button type="button" className="play-primary" disabled={muted || audio.playing || busy}
          onClick={() => audio.play(spec.sample, () => setHeard(true))}><img src={icon('speaker_high_volume')} alt="" /> {heard ? 'Réécouter le signal' : 'Écouter le signal'}</button>
      </>}
      {!reveal && audio.failed && <p role="alert">Le son n’a pas démarré. Réessaie.</p>}
      {!reveal && muted && <p>Active le son pour danser.</p>}
    </div>
    {!reveal && !free && <div className="play-choices" role="group" aria-label="Le mouvement à faire">
      {spec.options.map(value => <button type="button" className="play-card play-move-choice" key={value} data-choice={value}
        disabled={busy || muted || !heard || audio.playing || wrong.includes(value)} onClick={() => choose(value)}>
        <Movement value={value} />
      </button>)}
    </div>}
    {!reveal && <button type="button" className="play-secondary" disabled={busy} onClick={() => {
      stopDance();
      setFree(!free);
    }}><span className="btn-glyph" aria-hidden="true">{free ? '🎯' : '💃'}</span> {free ? 'Reprendre le défi' : 'Danser librement'}</button>}
  </div>;
}

const gardenTools: Record<string, string> = { arrosoir: 'L’arrosoir', pot: 'Le pot', graine: 'La graine' };

function Teamwork({ spec, choose, wrong, busy, reveal, correct, roundIndex = 0, partnerMode = false, setPartnerMode }: PreschoolPlayProps) {
  const [delivered, setDelivered] = useState(false);
  const parentTurn = partnerMode && !delivered && !reveal;
  const stageProp = spec.scene?.startsWith('sprout') || (reveal && spec.sample !== 'pot')
    ? 'graine' : spec.scene === 'empty' && !reveal ? 'panier' : 'pot';
  return <div className="preschool-play" data-play="teamwork" data-reveal={reveal}>
    <div className="play-scene play-team-scene" data-water={reveal && spec.sample === 'arrosoir'}>
      <span className="play-garden-stage" data-action={reveal ? spec.sample : undefined} data-prepared={!parentTurn}>
        <PlayProp name={stageProp} />
      </span>
      <div className="play-garden-progress" aria-label={`Parcelle ${roundIndex + 1} sur 3`}>
        {[0, 1, 2].map(index => <i key={index} data-grown={index === roundIndex && Boolean(correct)} data-step={index <= roundIndex} />)}
      </div>
      {parentTurn && <button type="button" className="play-primary" onClick={() => {
        setDelivered(true);
        speak(spec.scene === 'empty' ? 'La parcelle est prête. À toi !' : 'Je t’aide à préparer la parcelle. À toi !');
      }}>Au parent de préparer</button>}
      {!reveal && !parentTurn && <p role="status">À toi de choisir !</p>}
      {reveal && <p>{gardenTools[spec.sample]}</p>}
    </div>
    {!reveal && <>
      <div className="play-choices" role="group" aria-label="Ce qu’il faut au jardin">
        {spec.options.map(value => <PlayCard key={value} value={value} asset={value} label={gardenTools[value]!}
          disabled={parentTurn || busy || wrong.includes(value)} choose={choose} />)}
      </div>
      <button type="button" className="play-secondary" disabled={busy}
        onClick={() => setPartnerMode?.(!partnerMode)}>{partnerMode ? <img src={art('lila.happy')} alt="" /> : <span className="btn-glyph" aria-hidden="true">🧑‍🧒</span>} {partnerMode ? 'Jouer avec Lila' : 'Jouer avec un parent'}</button>
    </>}
  </div>;
}

function Market({ spec, choose, wrong, busy, reveal, correct }: PreschoolPlayProps) {
  const [picked, setPicked] = useState<string[]>([]);
  const [free, setFree] = useState(false);
  const [given, setGiven] = useState(false);
  const foods = Object.keys(marketFoods) as Array<keyof typeof marketFoods>;
  const available = free ? foods : foods.filter(food => spec.options.some(order => order.split('+').includes(food)));
  const order = marketOrder(picked);
  const needed = spec.sample.split('+').length;
  const contents = reveal ? spec.sample.split('+') : picked;
  return <div className="preschool-play" data-play="market" data-reveal={reveal}>
    <div className="play-scene play-market-scene" data-delivered={given || correct}>
      <PlayProp name="panier" />
      <div className="play-basket-contents" role="group" aria-label="Dans le panier">
        {contents.map(food => reveal
          ? <span key={food}><PlayProp name={food} /></span>
          : <button type="button" key={food} className="play-basket-item" aria-label={`Retirer ${marketFoods[food as keyof typeof marketFoods]}`}
            disabled={busy} onClick={() => setPicked(items => items.filter(item => item !== food))}><PlayProp name={food} /></button>)}
      </div>
      {(given || reveal) && <p>{given || correct ? 'Merci pour ton panier !' : 'Le panier de la commande'}</p>}
    </div>
    {!reveal && <>
      <div className="play-choices" role="group" aria-label="Les articles du marché">
        {available.map(food => <PlayCard key={food} value={food} asset={food} label={marketFoods[food]}
          disabled={busy || picked.includes(food) || (!free && picked.length >= needed)} choose={value => {
            setGiven(false);
            setPicked(items => [...items, value]);
            if (free) speak(marketFoods[food]);
          }} />)}
      </div>
      <div className="play-buttons">
        <button type="button" className="play-primary" disabled={busy || (free ? !picked.length : picked.length !== needed || wrong.includes(order))}
          onClick={() => {
            if (free) {
              setPicked([]);
              setGiven(true);
              speak('Merci pour ton panier !');
            } else {
              choose(order);
            }
          }}><img src={icon('basket')} alt="" /> Donner le panier</button>
        <button type="button" className="play-secondary" disabled={busy} onClick={() => {
          setFree(!free);
          setPicked([]);
          setGiven(false);
        }}>{free ? 'Reprendre la commande' : 'Jouer au marché'}</button>
      </div>
    </>}
  </div>;
}

function Sizes({ spec, choose, wrong, busy, reveal, level = 1 }: PreschoolPlayProps) {
  const toy = spec.scene ?? 'ballon';
  return <div className="preschool-play" data-play="sizes" data-level={level} data-reveal={reveal}>
    {reveal ? <div className="play-scene play-size-result"><PlayProp name={toy} size={spec.sample} /><p>{sizedToy(spec.sample, toy, false)}</p></div>
      : <div className="play-choices play-sizes" role="group" aria-label="Compare les tailles">
        {spec.options.map(value => <PlayCard key={value} value={value} asset={toy} size={value}
          label={sizedToy(value, toy, false)} disabled={busy || wrong.includes(value)} choose={choose} />)}
      </div>}
  </div>;
}

export function PreschoolPlay(props: PreschoolPlayProps) {
  switch (props.spec.activity) {
    case 'sounds': return <Sounds {...props} />;
    case 'dance': return <Dance {...props} />;
    case 'teamwork': return <Teamwork {...props} />;
    case 'market': return <Market {...props} />;
    case 'sizes': return <Sizes {...props} />;
    default: return null;
  }
}
