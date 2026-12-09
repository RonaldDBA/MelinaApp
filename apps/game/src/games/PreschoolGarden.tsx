import { useState, type CSSProperties } from 'react';
import { gardenColors, gardenFeelingLabels, gardenHideouts, gardenPaintObject, type PreschoolSpec } from '@melina/shared';
import { speak } from '../audio';
import { icon } from '../stage/art';
import { PreschoolPlay, type PreschoolPlayProps } from './PreschoolPlay';
import { PreschoolStories, StoryHint } from './PreschoolStories';
import './preschool-garden.css';

export function GardenHintArt({ spec }: { spec: PreschoolSpec }) {
  if (spec.activity === 'hide') {
    return <span className="garden-position-example" data-relation={spec.sample} aria-hidden="true"><i /><b /></span>;
  }
  if (spec.activity === 'stories') return <StoryHint scene={spec.scene} />;
  return null;
}
function GardenSky() {
  return <div className="garden-play-sky" aria-hidden="true">
    <img src={icon('sun')} alt="" className="garden-play-sun" />
    <img src={icon('cloud')} alt="" className="garden-play-cloud" />
    <img src={icon('deciduous_tree')} alt="" className="garden-play-tree" />
  </div>;
}

function PaintObject({ motif, color }: { motif: string; color: string }) {
  return <span className="garden-paint-object" data-motif={motif} style={{ '--paint': color } as CSSProperties} aria-hidden="true">
    <i /><i /><i /><i /><b />
  </span>;
}

type Props = PreschoolPlayProps;

function PaintGarden({ spec, wrong, busy, choose, reveal }: Props) {
  const [selected, setSelected] = useState('');
  const [free, setFree] = useState(false);
  const [paint, setPaint] = useState('');
  const colors = free ? Object.keys(gardenColors) : spec.options;
  const current = reveal ? spec.sample : paint;
  const motif = spec.scene ?? 'flower';
  const objectLabel = gardenPaintObject(motif);

  return <div className="garden-play-layout">
    <div className="garden-play-stage garden-paint-stage" data-reveal={reveal}>
      <GardenSky />
      {reveal ? <PaintObject motif={motif} color={gardenColors[current]!} />
        : <button type="button" className="garden-paint-target" aria-label={`Toucher ${objectLabel}`}
          disabled={!selected || busy || (!free && wrong.includes(selected))} onClick={() => {
            if (free) setPaint(selected);
            else choose(selected);
          }}>
          <PaintObject motif={motif} color={gardenColors[current] ?? '#fff5d8'} />
        </button>}
    </div>
    {!reveal && <>
      <div className="garden-palette" role="group" aria-label="Couleurs de peinture">
        {colors.map(color => <button type="button" key={color} data-choice={color} aria-pressed={selected === color}
          aria-label={color} disabled={busy || (!free && wrong.includes(color))}
          style={{ '--paint': gardenColors[color] } as CSSProperties} onClick={() => {
            setSelected(color);
            if (free) speak(color);
          }}><span /></button>)}
      </div>
      <button type="button" className="garden-free-paint" disabled={busy} onClick={() => {
        setSelected('');
        setPaint('');
        setFree(!free);
      }}><span className="btn-glyph" aria-hidden="true">{free ? '🎯' : '🎨'}</span> {free ? 'Reprendre le défi' : 'Peinture libre'}</button>
    </>}
  </div>;
}

function HideGarden({ spec, wrong, busy, choose, reveal }: Props) {
  const scene = spec.scene === 'box' ? 'box' : 'bench';
  const places: Record<string, string> = gardenHideouts[scene];
  return <div className="garden-play-layout">
    <div className="garden-play-stage garden-hide-stage" data-hideout={scene} data-reveal={reveal} role="group" aria-label="Les cachettes">
      <div className="garden-hide-set">
        <span className="garden-hide-prop" aria-hidden="true" />
        {reveal
          ? <span role="img" aria-label={`Lila ${places[spec.sample]}`} className="garden-hide-lila" data-place={spec.sample} />
          : spec.options.map(place => <button type="button" key={place} className="garden-hide-choice" data-place={place}
            data-choice={place} aria-label={places[place]} disabled={busy || wrong.includes(place)} onClick={() => choose(place)}>
            <span aria-hidden="true">?</span>
          </button>)}
        {reveal && spec.sample === 'dans' && <span className="garden-hide-prop garden-hide-rim" aria-hidden="true" />}
      </div>
    </div>
    {reveal && <p className="garden-reveal-caption">Lila est {places[spec.sample]} !</p>}
  </div>;
}

function FeelingsGarden({ spec, wrong, busy, choose, reveal }: Props) {
  return <div className="garden-play-layout">
    <div className="garden-play-stage garden-feelings-stage" data-reveal={reveal}>
      {reveal ? <div className="garden-feelings-result">
        <span className="garden-lila-portrait" data-feeling={spec.sample} aria-hidden="true" />
        <span className="garden-feelings-label">{gardenFeelingLabels[spec.sample]}</span>
      </div> : <div className="garden-feelings-choices" role="group" aria-label="Les émotions">
        {spec.options.map(feeling => <button type="button" key={feeling} className="garden-feelings-card"
          data-choice={feeling} data-tried={wrong.includes(feeling)} disabled={busy || wrong.includes(feeling)} onClick={() => choose(feeling)}>
          <span className="garden-lila-portrait" data-feeling={feeling} aria-hidden="true" />
          <span className="garden-feelings-label">{gardenFeelingLabels[feeling]}</span>
        </button>)}
      </div>}
    </div>
  </div>;
}

export function PreschoolGarden(props: Props) {
  const { spec } = props;
  if (spec.activity === 'colors') return <PaintGarden {...props} />;
  if (spec.activity === 'hide') return <HideGarden {...props} />;
  if (spec.activity === 'feelings') return <FeelingsGarden {...props} />;
  if (spec.activity === 'stories') return <PreschoolStories {...props} />;
  return <PreschoolPlay {...props} />;
}
