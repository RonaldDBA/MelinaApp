import { gardenStoryLabels, type PreschoolSpec } from '@melina/shared';
import './preschool-stories.css';

const actionTiles: Record<string, number> = {
  semer: 0, arroser: 1, pousser: 2,
  cueillir: 3, laver: 4, manger: 5,
  bottes: 6, sauter: 7, sécher: 8,
};
const chapterStarts: Record<string, number> = { 'plant-start': 0, 'snack-start': 1, 'rain-start': 2 };
const chapterActions: Record<string, string> = {
  'plant-seeded': 'semer', 'plant-watered': 'arroser',
  'snack-picked': 'cueillir', 'snack-cleaned': 'laver',
  'rain-dressed': 'bottes', 'rain-wet': 'sauter',
};

function StoryArt({ atlas, tile, effect = false }: { atlas: 'opening' | 'action' | 'choice'; tile: number; effect?: boolean }) {
  const position = atlas === 'opening'
    ? `0% ${tile * 50}%`
    : `${tile % 3 * 50}% ${Math.floor(tile / 3) * 50}%`;
  return <span aria-hidden="true" className="garden-story-frame" data-atlas={atlas} data-effect={effect}
    style={{ backgroundPosition: position }} />;
}

export function StoryHint({ scene }: { scene?: string }) {
  const [start, next] = scene?.startsWith('rain') ? [0, 1] : [6, 7];
  return <span className="garden-story-example" aria-hidden="true">
    <StoryArt atlas="choice" tile={start!} /><span>→</span><StoryArt atlas="choice" tile={next!} />
  </span>;
}

export function PreschoolStories({ spec, wrong, busy, choose, reveal }: {
  spec: PreschoolSpec; wrong: readonly string[]; busy: boolean; choose: (value: string) => void; reveal?: boolean;
}) {
  const chapter = spec.scene ?? 'plant-start';
  const action = reveal ? spec.sample : chapterActions[chapter];
  const actionTile = action === undefined ? undefined : actionTiles[action];
  const theme = chapter.split('-')[0];

  return <div className="garden-story-layout" data-theme={theme} data-reveal={reveal}>
    <div className="garden-play-stage garden-story-stage" data-reveal={reveal} data-action={reveal ? action : undefined}>
      {actionTile === undefined
        ? <StoryArt atlas="opening" tile={chapterStarts[chapter] ?? 0} />
        : <StoryArt atlas="action" tile={actionTile} effect={reveal} />}
    </div>
    {reveal ? <p className="garden-story-caption">{gardenStoryLabels[spec.sample]}</p>
      : <div className="garden-action-tray" role="group" aria-label="Les actions" data-count={spec.options.length}>
        {spec.options.map(value => <button type="button" key={value} className="garden-action-card" data-choice={value}
          data-tried={wrong.includes(value)} disabled={busy || wrong.includes(value)} onClick={() => choose(value)}>
          <StoryArt atlas="choice" tile={actionTiles[value]!} />
          <span>{gardenStoryLabels[value]}</span>
        </button>)}
      </div>}
  </div>;
}
