import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { crateRects, createRng, pileSpots, slotSpots, type AppleCratesSpec, type GridSpec, type Rect, type Spot } from '@melina/shared';
import scene from '../../../../content/scenes/apple-crates.json';
import { sfx, speak } from '../audio';
import { art, artGrid, icon, useArtCatalog } from '../stage/art';
import { Stage, at } from '../stage/Stage';
import { Confetti, EndPanel, ErrorPanel, GameHud, Guide, NumberQuestion, ResultPanel, focusedControl, useLater, useRounds } from './shell';
import { playerName } from '../player';
import { readRoundDraft, writeRoundDraft } from './roundDraft';

const ROUNDS = 3;
const END = 'Merci! Grâce à toi, Lila peut préparer une tarte aux pommes!';
const zones = scene.zones as Record<'pile' | 'crates' | 'panel' | 'endPanel', Rect>;

interface Flight {
  key: number;
  slot: number;
  from: Spot;
  to: Spot;
}

const seedOf = (id: string, spec: AppleCratesSpec) => spec.loose * 31 + spec.packed * 7 + id.charCodeAt(0) * 131 + id.charCodeAt(1);

export function AppleCrates({ onExit }: { onExit: () => void }) {
  useArtCatalog();
  const rounds = useRounds('game.apple-crates', ROUNDS, (r) => {
    const g = r.exercise.game as AppleCratesSpec;
    if (g.pallets || g.perCrate !== 10) return r.exercise.instruction;
    return g.packed > 0
      ? `Lila a déjà rempli ${g.packed} ${g.packed > 1 ? 'caisses' : 'caisse'}. Range les autres ${g.fruitLabel}! Clique sur les fruits.`
      : `Aide Lila à ranger les ${g.fruitLabel}! Clique sur les fruits. Chaque caisse contient dix ${g.fruitLabel}.`;
  });
  const { round, status } = rounds;
  const spec = round?.exercise.game as AppleCratesSpec | undefined;
  const roundId = round?.id ?? '';

  const [sent, setSent] = useState<number[]>([]); // fruits that have already left the blanket, in the order they left
  const [landed, setLanded] = useState(0); // fruits that have already reached the crates
  const [flights, setFlights] = useState<Flight[]>([]);
  const [asking, setAsking] = useState(false);
  const [exchanged, setExchanged] = useState(false);
  const [counting, setCounting] = useState(false);
  const sentRef = useRef<number[]>([]);
  const flightKey = useRef(0);
  const arrived = useRef(new Set<number>());

  // new round: restart the sorting
  useEffect(() => {
    const saved = readRoundDraft<number[]>(round, 'fruit', []);
    sentRef.current = saved;
    setSent(saved);
    setLanded(saved.length);
    setFlights([]);
    setAsking(false);
    setExchanged(readRoundDraft(round, 'pallet-exchange', false));
    setCounting((round?.tries ?? 0) > 0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [roundId]);

  const canExchange = Boolean(spec?.exchange && !exchanged && landed === spec.loose);
  const phase = status === 'playing' ? (asking ? 'question' : canExchange ? 'exchange' : 'pack') : status;
  const fruitArt = art(`fruit.${spec?.fruit ?? 'red_apple'}`);
  const perCrate = spec?.perCrate ?? 10;
  const grid = (artGrid(scene.crate.art) ?? scene.crate.grid) as GridSpec;

  // ---------------------------------------------------------------- geometry (stage points)

  const pile = useMemo(() => (spec ? pileSpots(spec.loose, zones.pile, createRng(seedOf(roundId, spec)).next) : []), [spec, roundId]);
  const openCount = spec ? Math.ceil(spec.loose / perCrate) : 0;
  const rects = useMemo(() => (spec ? crateRects(spec.packed + openCount, zones.crates, scene.crate.aspect, scene.crate.gapX, scene.crate.gapY) : []), [spec, openCount]);
  const spots = useMemo(() => rects.map((r) => slotSpots(r, grid)), [rects, grid]);
  const slotAt = useCallback((slot: number): Spot | undefined => {
    if (!spec) return undefined;
    if (spec.share) return spots[slot % openCount]?.[Math.floor(slot / openCount)];
    return spots[spec.packed + Math.floor(slot / perCrate)]?.[slot % perCrate];
  }, [spec, spots, openCount, perCrate]);

  // ---------------------------------------------------------------- sorting the fruits

  const later = useLater(); // timers cancelled when leaving the game
  const arrive = useCallback((slot: number, key: number) => {
    if (arrived.current.has(key)) return; // the animation end and the safety timer can both arrive
    arrived.current.add(key);
    setFlights((f) => f.filter((x) => x.key !== key));
    setLanded((l) => l + 1);
    sfx.pop(slot % perCrate);
    if (!spec?.share && slot % perCrate === perCrate - 1) {
      later(() => {
        sfx.crate();
        speak(`${perCrate} !`);
      }, 120);
    }
  }, [later, perCrate, spec?.share]);

  const sendFruit = useCallback(
    (index: number) => {
      if (phase !== 'pack' || !spec || sentRef.current.includes(index)) return;
      const slot = sentRef.current.length;
      const from = pile[index];
      const to = slotAt(slot);
      if (slot >= spec.loose || !from || !to) return;
      sentRef.current = [...sentRef.current, index];
      setSent(sentRef.current);
      writeRoundDraft(round, 'fruit', sentRef.current);
      sfx.tap();
      const key = ++flightKey.current;
      setFlights((f) => [...f, { key, slot, from, to }]);
      // safety: if the animation does not run (background tab), the fruit arrives anyway
      later(() => arrive(slot, key), 900);
    },
    [phase, spec, pile, slotAt, arrive, later, round],
  );

  const sendNext = useCallback(() => {
    const next = pile.findIndex((_, i) => !sentRef.current.includes(i));
    if (next >= 0) sendFruit(next);
  }, [pile, sendFruit]);

  useEffect(() => {
    if (phase !== 'pack') return;
    const onKey = (e: KeyboardEvent) => {
      if (e.code === 'Space' || e.key === 'Enter') {
        if (focusedControl(e)) return;
        e.preventDefault();
        sendNext();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [phase, sendNext]);

  // all sorted → question
  useEffect(() => {
    if (phase === 'pack' && spec && landed === spec.loose) {
      const t = window.setTimeout(() => {
        setAsking(true);
        rounds.say(round?.exercise.statement ?? '');
      }, 700);
      return () => window.clearTimeout(t);
    }
  }, [landed, phase, spec, round, rounds]);

  const outcome = round?.outcome ?? null;
  useEffect(() => {
    if (status === 'result' && outcome && outcome.result !== 'correct') setCounting(true);
  }, [status, outcome]);

  // ---------------------------------------------------------------- drawing

  const started = spec?.share ? openCount : Math.min(openCount, Math.floor(sent.length / perCrate) + 1);
  const packedInPallet = exchanged ? 10 : 0;
  const crates = spec
    ? rects.slice(0, spec.packed + started).map((rect, i) => {
        const open = i - spec.packed;
        const filled = open < 0 ? perCrate : spec.share ? Math.ceil((landed - open) / openCount) : Math.max(0, Math.min(perCrate, landed - open * perCrate));
        return { rect, filled, spots: (spots[i] ?? []).slice(0, spec.share ? 10 : perCrate), firstSlot: open < 0 ? null : open * perCrate };
      }).slice(packedInPallet)
    : [];

  let running = ((spec?.pallets ?? 0) + Number(exchanged)) * 100;
  const labels = crates.map((c, i) => {
    if (!spec) return '';
    if (spec.question === 'crates') return c.filled > 0 ? String(i + 1) : '';
    if (spec.question === 'per-crate') return String(c.filled);
    running += c.filled;
    return c.filled === perCrate ? String(running) : c.filled > 0 ? `+${c.filled}` : '';
  });

  const inPlay = spec && status !== 'loading' && status !== 'error' && status !== 'end';

  return (
    <Stage background={art(scene.background)} className="game apple-game" data-phase={phase} data-remaining={spec ? spec.loose - landed : 0}>
      <GameHud title="Les caisses de pommes" rounds={rounds} onExit={onExit} />

      {status === 'loading' && <p className="scene-note">…</p>}
      {status === 'error' && <ErrorPanel rect={zones.panel} rounds={rounds} />}

      {inPlay && (
        <>
          <img className="prop" src={art(scene.props.blanket.art)} style={at(scene.props.blanket)} alt="" draggable={false} />

          <section aria-label={`Fruits à ranger : ${spec.loose - sent.length}`}>
            {phase === 'pack' &&
              pile.map((p, i) => {
                const gone = sent.includes(i);
                return (
                  <button
                    key={i}
                    type="button"
                    className={`fruit ${gone ? 'gone' : ''}`}
                    data-fruit={i}
                    data-gone={gone ? '1' : undefined}
                    style={{ left: p.x - p.size / 2, top: p.y - p.size / 2, width: p.size, height: p.size, ['--rot' as string]: `${p.rot}deg` }}
                    onClick={() => sendFruit(i)}
                    tabIndex={-1}
                    aria-hidden={gone}
                    aria-label={`Ranger une ${spec.fruitLabel === 'poires' ? 'poire' : 'pomme'}`}
                  >
                    <img src={fruitArt} alt="" draggable={false} />
                  </button>
                );
              })}
          </section>

          {spec.pallets && <section className="orchard-pallets" aria-label={`${spec.pallets + Number(exchanged)} palettes de 100 fruits`}>
            {Array.from({ length: spec.pallets + Number(exchanged) }, (_, index) => <div className="orchard-pallet" key={index}><span>100</span></div>)}
          </section>}

          <section aria-label="Caisses">
            {crates.map((c, ci) => (
              <div key={ci + packedInPallet} className={`crate ${c.filled === perCrate && !spec.share ? 'closed' : ''} ${counting && labels[ci] ? 'counted' : ''}`} data-crate={ci} style={at(c.rect)}>
                <img className="crate-art" src={art(scene.crate.art)} alt="" draggable={false} />
                {c.spots.map((s, si) => (
                  <div
                    key={si}
                    className="slot"
                    data-slot={c.firstSlot === null ? undefined : c.firstSlot + si}
                    style={{ left: s.x - c.rect.x - s.size / 2, top: s.y - c.rect.y - s.size / 2, width: s.size, height: s.size }}
                  >
                    {si < c.filled && <img src={fruitArt} alt="" draggable={false} />}
                  </div>
                ))}
                {c.filled === perCrate && !spec.share && <span className="ten">{perCrate}</span>}
                {(spec.share || c.filled < perCrate) && c.filled > 0 && phase === 'pack' && <span className="count">{c.filled}</span>}
                {counting && labels[ci] && (
                  <span className="count-label" style={{ animationDelay: `${ci * 0.35}s` }}>
                    {labels[ci]}
                  </span>
                )}
              </div>
            ))}
          </section>

          {flights.map((f) => (
            <img
              key={f.key}
              className="fruit-fly"
              src={fruitArt}
              alt=""
              style={{
                left: f.to.x - f.to.size / 2,
                top: f.to.y - f.to.size / 2,
                width: f.to.size,
                height: f.to.size,
                ['--dx' as string]: `${f.from.x - f.to.x}px`,
                ['--dy' as string]: `${f.from.y - f.to.y}px`,
                ['--s' as string]: f.from.size / f.to.size,
              }}
              onAnimationEnd={() => arrive(f.slot, f.key)}
            />
          ))}
        </>
      )}

      {phase === 'exchange' && (
        <button className="btn orchard-exchange" type="button" onClick={() => {
          writeRoundDraft(round, 'pallet-exchange', true);
          setExchanged(true);
          sfx.crate();
          rounds.say('Dix caisses deviennent une palette de cent fruits.');
        }}>Échanger 10 caisses contre 1 palette</button>
      )}

      {phase === 'question' && <NumberQuestion rect={zones.panel} rounds={rounds} onRetry={() => setCounting(true)} />}
      {status === 'result' && <ResultPanel rect={zones.panel} rounds={rounds} endMessage={END} />}
      {status === 'end' && <EndPanel rect={zones.endPanel} rounds={rounds} image={icon('pie')} title={`Merci, ${playerName()}!`} text="Lila prépare une tarte aux pommes pour te remercier." onExit={onExit} />}
      {(status === 'result' && outcome?.result === 'correct') || status === 'end' ? <Confetti key={`${roundId}-${status}`} big={rounds.milestone !== null} small={status === 'result' && rounds.milestone === null} /> : null}

      <Guide message={rounds.message} mood={status === 'end' || (status === 'result' && outcome?.result === 'correct') ? 'happy' : phase === 'question' ? 'thinking' : 'idle'} hidden={status === 'end'} />
      {phase === 'pack' && <p className="kbd-hint">Clique sur un fruit — ou appuie sur la barre d’espace.</p>}
      <span className="sr-only" aria-live="polite">
        {phase === 'pack' ? `${landed} sur ${spec?.loose ?? 0} fruits rangés` : ''}
      </span>
    </Stage>
  );
}
