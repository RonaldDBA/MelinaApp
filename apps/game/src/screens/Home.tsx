import { useCallback, useEffect, useLayoutEffect, useRef, useState, type RefObject } from 'react';
import { i18n, playPropArt, preschoolGardenCards, preschoolNumberCards, preschoolPlayCards, type PreschoolPlayActivity, type Subject } from '@melina/shared';
import { api, type GameInfo } from '../api';
import { sfx, voiceInfo } from '../audio';
import { approvedArt, art, icon, loadArtCatalog, useArtCatalog } from '../stage/art';
import { currentPlayer, playerGardenTitle } from '../player';
import './home.css';

const t = i18n.child;

const catalogCards: Record<string, [description: string, illustration: string, color: string]> = {
  'game.apple-crates': ['Compte par groupes de 10', 'red_apple', 'rose'],
  'game.number-train': ['Complète la suite', 'locomotive', 'sky'],
  'game.frog-jump': ['Additionne et soustrais', 'frog', 'leaf'],
  'game.word-fishing': ['Mets les mots au pluriel', 'fish', 'aqua'],
  'game.mystery-story': ['Lis et résous le mystère', 'open_book', 'plum'],
  'game.number-path': ['Trouve les nombres manquants', '/art/scene/path-card.svg', 'peach'],
  'game.hidden-words': ['Cherche les mots, puis écris-les', 'loupe', 'honey'],
  'game.dominoes': ['Associe les nombres égaux', '/art/scene/domino-card.svg', 'plum'],
  'game.listen-garden': ['Écoute le mot en anglais', 'speaker_high_volume', 'aqua'],
  'game.garden-says': ['Suis les consignes en anglais', 'basket', 'honey'],
  'game.garden-pairs': ['Retrouve les images pareilles', 'sparkles', 'rose'],
  'game.alphabet-race': ['Suis l’ordre de l’alphabet', '/art/race/car-formula.png', 'sky'],
  'game.explore-quartier': ['Lis des cartes et découvre l’histoire', '/art/world-land.png', 'aqua'],
  'game.preschool-shapes': ['Retrouve la même forme', '🔷', 'aqua'],
  'game.preschool-baskets': ['Écoute et trouve le bon panier', 'basket', 'honey'],
  'game.preschool-animals': ['Écoute et retrouve un animal', 'hedgehog', 'leaf'],
  ...Object.fromEntries(Object.entries({ ...preschoolNumberCards, ...preschoolGardenCards, ...preschoolPlayCards }).map(([activity, card]) => [
    `game.preschool-${activity}`, [card.description, card.image, card.tone] as [string, string, string],
  ])),
  'game.language-workshop-agreement': ['Accorde le nom et l’adjectif', '🧩', 'leaf'],
  'game.language-workshop-present': ['Choisis la forme du verbe au présent', 'pencil', 'peach'],
  'game.language-workshop-spelling': ['Complète les mots et leurs accents', '🔤', 'sky'],
  'game.language-workshop-vocabulary': ['Relie les mots de la même famille', '/art/scene/sprout.svg', 'aqua'],
  'game.language-workshop-sentences': ['Place les mots dans le bon ordre', '📝', 'honey'],
  'game.language-workshop-stories': ['Repère le début, le milieu et la fin', 'books', 'plum'],
  'game.language-workshop-listen-story': ['Écoute et retrouve le détail', 'speaker_high_volume', 'sky'],
  'game.language-workshop-reply': ['Écoute une question et réponds', '💬', 'aqua'],
  'game.math-workshop-numbers': ['Compare et décompose', 'abacus', 'sky'],
  'game.math-workshop-estimation': ['Trouve une valeur proche', 'basket', 'peach'],
  'game.math-workshop-operations': ['Choisis le bon calcul', '🔢', 'leaf'],
  'game.math-workshop-patterns': ['Repère ce qui se répète', 'pear', 'rose'],
  'game.math-workshop-fractions': ['Observe les parts égales', 'pie', 'rose'],
  'game.math-workshop-sharing': ['Fais des groupes égaux', 'green_apple', 'leaf'],
  'game.math-workshop-reasoning': ['Résous une énigme', 'light_bulb', 'honey'],
  'game.math-workshop-mental': ['Essaie une stratégie de calcul', '💭', 'plum'],
  'game.math-workshop-calculator': ['Vérifie ton résultat', '🔢', 'sky'],
  'game.math-workshop-shapes': ['Reconnais les contours', '🔷', 'sky'],
  'game.math-workshop-solids': ['Associe les solides et leurs faces', '🧊', 'plum'],
  'game.math-workshop-map': ['Suis le trajet sur le plan', '🧭', 'aqua'],
  'game.math-workshop-length': ['Mesure les rubans', '📏', 'peach'],
  'game.math-workshop-clock': ['Lis l’heure sur le cadran', '🕒', 'honey'],
  'game.math-workshop-temperature': ['Lis les degrés', '🌡️', 'rose'],
  'game.math-workshop-calendar': ['Repère les dates', '📅', 'aqua'],
  'game.math-workshop-data': ['Explore les votes du jardin', '📊', 'leaf'],
  'game.math-workshop-probability': ['Prévois ce qui peut arriver', '🎲', 'plum'],
};

const gradeTwoDescriptions: Record<string, string> = {
  'game.apple-crates': 'Groupe et compte jusqu’à 1 000',
  'game.number-train': 'Complète les suites de nombres et de fruits',
  'game.frog-jump': 'Saute sur la droite numérique',
};
const catalogArt: Record<string, string> = { red_apple: 'fruit.red_apple', locomotive: 'train.locomotive', frog: 'pond.frog', fish: 'pond.fish', loupe: 'hidden.loupe' };

const illustratedGames = [
  'game.apple-crates', 'game.number-train', 'game.frog-jump', 'game.word-fishing',
  'game.mystery-story', 'game.number-path', 'game.hidden-words', 'game.dominoes',
  'game.listen-garden', 'game.garden-says', 'game.garden-pairs', 'game.alphabet-race',
];

// Each catalogue game has its own illustration. The atlases share a four-column grid.
const workshopIllustrations: Record<string, number> = {
  'game.language-workshop-agreement': 0, 'game.language-workshop-present': 1,
  'game.language-workshop-vocabulary': 2, 'game.language-workshop-reply': 3,
  'game.math-workshop-numbers': 4, 'game.math-workshop-fractions': 13,
  'game.math-workshop-reasoning': 12, 'game.math-workshop-solids': 5, 'game.math-workshop-map': 15,
  'game.math-workshop-length': 7, 'game.math-workshop-clock': 6, 'game.math-workshop-temperature': 8,
  'game.math-workshop-calendar': 9, 'game.math-workshop-data': 10, 'game.math-workshop-probability': 11,
};

const distinctIllustrations: Record<string, number> = {
  'game.language-workshop-spelling': 0, 'game.language-workshop-sentences': 1,
  'game.language-workshop-stories': 2, 'game.language-workshop-listen-story': 3,
  'game.math-workshop-estimation': 4, 'game.math-workshop-operations': 5,
  'game.math-workshop-patterns': 6, 'game.math-workshop-sharing': 7,
  'game.math-workshop-calculator': 8, 'game.math-workshop-shapes': 9, 'game.math-workshop-mental': 10,
};

const subjectLabels: Record<string, string> = {
  math: 'Mathématiques', fr: 'Français', en: 'Anglais', cognitive: 'Mémoire', social: 'Univers social',
};

function CardArt({ gameId, illustration }: { gameId: string; illustration: string }) {
  if (gameId === 'game.preschool-match-butterflies') return <span className="card-art little-butterfly" />;
  if (gameId === 'game.preschool-feelings') {
    return <span className="card-art card-art-lila garden-lila-portrait" data-feeling="joie" />;
  }
  if (gameId === 'game.preschool-stories') {
    return <span className="card-art card-art-lila-story" />;
  }
  if (gameId === 'game.preschool-hide') {
    return <span className="card-art card-art-lila-hide" />;
  }
  const play = preschoolPlayCards[gameId.slice('game.preschool-'.length) as PreschoolPlayActivity];
  if (gameId.startsWith('game.preschool-') && play) {
    const tile = playPropArt[play.art];
    return tile === undefined ? <span className="card-art card-art-lila play-dancer" />
      : <span className="card-art card-art-lila play-prop"
        style={{ width: 'clamp(60px, 7.8vw, 100px)', backgroundPosition: `${(tile % 4) * 100 / 3}% ${Math.floor(tile / 4) * 100 / 3}%` }} />;
  }
  const distinctTile = distinctIllustrations[gameId];
  const workshopTile = workshopIllustrations[gameId];
  const tile = distinctTile ?? workshopTile ?? illustratedGames.indexOf(gameId);
  const artId = catalogArt[illustration];
  if (tile >= 0 && !(artId && approvedArt(artId))) {
    const sheet = distinctTile !== undefined ? 'distinct' : workshopTile !== undefined ? 'workshops' : 'games';
    const rows = workshopTile === undefined ? 3 : 4;
    return <span className="card-art card-art-diorama" data-sheet={sheet}
      style={{ backgroundPosition: `${(tile % 4) * 100 / 3}% ${Math.floor(tile / 4) * 100 / (rows - 1)}%` }} />;
  }
  if (!/^[\x20-\x7e]+$/.test(illustration)) return <span className="card-art card-art-symbol">{illustration}</span>;
  const src = artId ? art(artId) : illustration.startsWith('/') ? illustration : icon(illustration);
  return <img className="card-art" src={src} alt="" draggable={false} loading="lazy" decoding="async" />;
}

export interface HomePosition { scrollTop: number; gameId: string | null }

export function Home({ onGame, onWorld, onPractice, onParents, role, onAccountAction, health, position }: {
  onGame: (game: GameInfo) => void;
  onWorld: () => void;
  onPractice: (subject: Subject) => void;
  onParents: () => void;
  role: 'admin' | 'student' | 'family';
  onAccountAction: () => void;
  health: { ok: boolean; schoolGrade: number | null; ai: { keyConfigured: boolean; enabled: boolean } } | null;
  position: RefObject<HomePosition>;
}) {
  useArtCatalog();
  const [games, setGames] = useState<GameInfo[] | null>(null);
  const [loadFailed, setLoadFailed] = useState(false);
  const [artRevision, setArtRevision] = useState(0);
  const [voice, setVoice] = useState(voiceInfo());
  const home = useRef<HTMLElement>(null);
  const retrying = useRef(false);

  const loadGames = useCallback(() => {
    setLoadFailed(false);
    api.games().then(items => {
      if (retrying.current) {
        retrying.current = false;
        setArtRevision(value => value + 1);
        void loadArtCatalog(true);
      }
      setGames(items);
    }).catch(() => {
      retrying.current = true;
      setLoadFailed(true);
    });
  }, []);

  useEffect(() => {
    loadGames();
    const timer = window.setTimeout(() => setVoice(voiceInfo()), 800);
    return () => window.clearTimeout(timer);
  }, [loadGames]);

  useLayoutEffect(() => {
    if (!games || !home.current) return;
    home.current.scrollTop = position.current.scrollTop;
    if (position.current.gameId) {
      home.current.querySelector<HTMLButtonElement>(`[data-game="${CSS.escape(position.current.gameId)}"]`)?.focus({ preventScroll: true });
      position.current.gameId = null;
    }
  }, [games, position]);

  const accountLabel = role === 'admin' ? 'Retour à l’administration' : role === 'family' ? 'Changer de joueur' : 'Déconnexion';
  const grade = health?.schoolGrade;
  const paperAvailable = grade !== 0;
  const gradeLabel = grade == null ? null : grade === 0 ? 'Préscolaire' : grade === 1 ? '1re année' : `${grade}e année`;
  const visibleGames = games?.filter(game => game.available !== false) ?? [];

  return (
    <main className="garden-home" ref={home} onScroll={event => {
      if (games) position.current.scrollTop = event.currentTarget.scrollTop;
    }}>
      <div className="home-content" key={artRevision}>
        <nav className="home-tools" aria-label="Navigation du jardin">
          {paperAvailable && <a className="home-action" href="#garden-paper" onClick={event => {
            event.preventDefault();
            const paper = home.current?.querySelector<HTMLElement>('#garden-paper');
            paper?.scrollIntoView({ block: 'start' });
            paper?.focus({ preventScroll: true });
          }}><img src={icon('pencil')} alt="" /> Sur papier</a>}
          <div className="home-account">
            {role === 'admin' && <button type="button" className="home-action" onClick={onParents}><img src={icon('gear')} alt="" /> {t.parentsArea}</button>}
            <button type="button" className="home-action player-switch" data-testid={role === 'admin' ? 'switch-player' : 'logout'} onClick={onAccountAction}>
              <span aria-hidden="true">{role === 'admin' ? currentPlayer()?.avatar ?? '🦔' : '👤'}</span> {accountLabel}
            </button>
          </div>
        </nav>

        <header className="home-title">
          <img className="home-scenery" src="/art/home-orchard.webp" alt="" fetchPriority="high" />
          <div className="home-title-copy">
            {gradeLabel && <span className="home-grade">{gradeLabel}</span>}
            <h1>{playerGardenTitle()}</h1>
            <p>Choisis ton jeu!</p>
          </div>
        </header>

        {loadFailed && <div className="home-offline" role="alert" data-testid="home-offline">
          <span>{t.serverDown}</span>
          <button type="button" className="home-action" onClick={loadGames}>Réessayer</button>
        </div>}
        {!games && !loadFailed && <p className="home-loading" role="status">Chargement des jeux…</p>}
        {games && visibleGames.length === 0 && <p className="home-loading">Aucun jeu pour l’instant.</p>}

        {visibleGames.length > 0 && <section className="home-catalog" aria-labelledby="home-games-title">
          <header className="home-catalog-head">
            <h2 id="home-games-title">Jeux</h2>
            <span>{visibleGames.length} {visibleGames.length === 1 ? 'jeu' : 'jeux'}</span>
          </header>
          <div className="garden-game-grid">
            {visibleGames.map(game => {
              const [description, illustration, color] = catalogCards[game.id] ?? [game.description, 'sparkles', 'leaf'];
              const subtitle = (grade === 2 && gradeTwoDescriptions[game.id]) || description;
              const subject = game.id.startsWith('game.preschool-') ? 'Préscolaire' : subjectLabels[game.skills[0]?.split('.')[0] ?? ''];
              return <button type="button" key={game.id} className={`card-game tone-${color}`} data-game={game.id}
                aria-labelledby={`${game.id}-title`} aria-describedby={`${game.id}-description ${game.id}-progress`}
                onClick={() => {
                  position.current = { scrollTop: home.current?.scrollTop ?? 0, gameId: game.id };
                  sfx.tap();
                  onGame(game);
                }}>
                <span className="card-picture" aria-hidden="true"><CardArt gameId={game.id} illustration={illustration} /></span>
                <span className="card-copy">
                  {subject && <span className="card-subject">{subject}</span>}
                  <span className="card-title" id={`${game.id}-title`}>{game.title}</span>
                  <span className="card-sub" id={`${game.id}-description`}>{subtitle}</span>
                </span>
                <span className="card-bottom" id={`${game.id}-progress`}>
                  <span className="card-badge" data-testid="card-badge">Niveau {game.level}{game.flowers > 0 && <><span aria-hidden="true"> · </span><img src={art('garden.sunflower')} alt="fleurs" /> {game.flowers}</>}</span>
                  {game.recommended && <span className="card-suggested">Conseillé</span>}
                  <span className="card-arrow" aria-hidden="true">→</span>
                </span>
              </button>;
            })}
          </div>
        </section>}

        {paperAvailable && <section className="paper" id="garden-paper" aria-labelledby="garden-paper-title" tabIndex={-1}>
          <h2 id="garden-paper-title">Sur papier</h2>
          <div className="home-paper-actions">
            <button type="button" className="home-action" onClick={onWorld}><img src={icon('house_with_garden')} alt="" /> Le jardin de Lila</button>
            <button type="button" className="home-action" onClick={() => onPractice('french')}><img src={icon('open_book')} alt="" /> Pratiquer le français</button>
            <button type="button" className="home-action" onClick={() => onPractice('mathematics')}><img src={icon('abacus')} alt="" /> Pratiquer les mathématiques</button>
          </div>
        </section>}

        <footer className="home-foot"><span className="status">
          {health && !loadFailed ? `● ${t.statusOk}` : `○ ${t.statusConnecting}`} · {t.statusAi} : {health?.ai.enabled && health.ai.keyConfigured ? t.statusAiOn : t.statusAiOff} · {t.statusVoice} :{' '}
          {voice.available ? (voice.canadian ? 'française (Canada)' : `française ${t.statusVoiceNotCanadian}`) : t.statusNoVoice}
        </span></footer>
      </div>
    </main>
  );
}
