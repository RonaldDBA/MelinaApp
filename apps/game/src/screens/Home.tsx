import { useCallback, useEffect, useLayoutEffect, useRef, useState, type RefObject } from 'react';
import { i18n, playPropArt, preschoolGardenCards, preschoolNumberCards, preschoolPlayCards, type PreschoolPlayActivity, type Subject } from '@melina/shared';
import { api, type GameInfo } from '../api';
import { sfx, speak, voiceInfo } from '../audio';
import { approvedArt, art, icon, loadArtCatalog, useArtCatalog } from '../stage/art';
import { currentPlayer, playerGardenTitle, setLittlePlayer } from '../player';
import './home.css';
import { LEVEL_MARKS, marksOn } from './levelMarks';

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
  'game.explore-quartier': ['Lis des cartes et découvre l’histoire', 'park', 'aqua'],
  'game.logic-patterns': ['Trouve la perle qui continue le collier', '📿', 'rose'],
  'game.logic-sorting': ['Trouve celui qui ne va pas avec les autres', '🥕', 'leaf'],
  'game.logic-matrix': ['Complète le carré magique', '🧩', 'plum'],
  'game.logic-rotate': ['Tourne les formes dans ta tête', '🔄', 'sky'],
  'game.logic-detective': ['Écoute les indices et trouve qui c’est', '🕵️', 'honey'],
  'game.logic-coding': ['Programme la coccinelle avec des flèches', '🐞', 'rose'],
  'game.motor-stop-go': ['Touche les grenouilles, pas les fleurs', '🐸', 'leaf'],
  'game.motor-trace': ['Suis le sentier sans en sortir', '🐌', 'peach'],
  'game.motor-drag': ['Glisse chaque graine dans son pot', '🪴', 'aqua'],
  'game.motor-rhythm': ['Tape le rythme avec la grenouille', '🥁', 'honey'],
  'game.logic-puzzle': ['Remets les pièces de l’image à leur place', '🧩', 'sky'],
  'game.logic-seek': ['Trouve Lila et ses amis dans la foule', '🔍', 'leaf'],
  'game.logic-change': ['Lila ferme les yeux : trouve ce qui a changé', '👀', 'honey'],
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
  // 2e cycle (3e and 4e année), open from 2e année
  'game.math-workshop-multiply': ['Les tables, de 2 à 9', '✖️', 'honey'],
  'game.math-workshop-divide': ['Partage, puis divise', '➗', 'leaf'],
  'game.math-workshop-big-numbers': ['Jusqu’à 100 000', '🏔️', 'sky'],
  'game.math-workshop-decimals': ['Dixièmes, centièmes et argent', '🪙', 'peach'],
  'game.math-workshop-equivalent-fractions': ['Des fractions qui se valent', '🍰', 'rose'],
  'game.language-workshop-tenses': ['Hier, aujourd’hui, demain', '⏳', 'plum'],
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

const cycleTwoGames = new Set(['game.math-workshop-multiply', 'game.math-workshop-divide', 'game.math-workshop-big-numbers',
  'game.math-workshop-decimals', 'game.math-workshop-equivalent-fractions', 'game.language-workshop-tenses']);

const subjectLabels: Record<string, string> = {
  math: 'Mathématiques', fr: 'Français', en: 'Anglais', cognitive: 'Mémoire', social: 'Univers social', logic: 'Logique', motor: 'Coordination',
};

const subjectOf = (game: GameInfo) => game.skills[0]?.split('.')[0] ?? '';
const pathSubjects = ['fr', 'math', 'en', 'cognitive', 'social'];

/**
 * «Ton chemin d’aujourd’hui»: one game for each of the first three subjects the player has. A game played today stays
 * on the path as done; otherwise the engine's suggestion, else the game of that subject she has played the least.
 */
function dailyPath(games: GameInfo[]) {
  const steps: GameInfo[] = [];
  for (const subject of pathSubjects) {
    if (steps.length === 3) break;
    const pool = games.filter(game => subjectOf(game) === subject);
    if (!pool.length) continue;
    steps.push(pool.find(game => game.playedToday) ?? pool.find(game => game.recommended)
      ?? pool.reduce((least, game) => game.roundsPlayed < least.roundsPlayed ? game : least));
  }
  return steps;
}

/** The level as segments toward the game's top level: how far she has come, not a score (same 5 on every card). */
function LevelBar({ level, max }: { level: number; max: number }) {
  const on = marksOn(level, max);
  return <span className="card-level-bar" aria-hidden="true">
    {Array.from({ length: LEVEL_MARKS }, (_, index) => <i key={index} data-on={index < on} />)}
  </span>;
}

/** The little ones' level as stars toward the game's top level (same 5 on every card). */
function LevelStars({ level, max }: { level: number; max: number }) {
  const on = marksOn(level, max);
  return <span className="little-tile-stars" aria-hidden="true">
    {Array.from({ length: LEVEL_MARKS }, (_, index) => <svg key={index} viewBox="0 0 24 24" data-on={index < on}>
      <path d="M12 2.5l2.9 6.3 6.9.7-5.2 4.6 1.5 6.8L12 17.4l-6.1 3.5 1.5-6.8-5.2-4.6 6.9-.7Z" />
    </svg>)}
  </span>;
}

/**
 * On the little ones' home the way out must be held for a moment: a 3-year-old's stray tap stays in the garden. A
 * keyboard press (an adult) works at once.
 */
function HoldButton({ label, testId, onOpen, children }: { label: string; testId: string; onOpen: () => void; children: React.ReactNode }) {
  const [holding, setHolding] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  const stop = () => {
    window.clearTimeout(timer.current);
    setHolding(false);
  };
  useEffect(() => () => window.clearTimeout(timer.current), []);
  return <button type="button" className="home-action home-hold" data-holding={holding} data-testid={testId} aria-label={label}
    title="Garder appuyé pour sortir"
    onPointerDown={() => {
      stop();
      setHolding(true);
      timer.current = window.setTimeout(() => {
        setHolding(false);
        onOpen();
      }, 1200);
    }}
    onPointerUp={stop} onPointerLeave={stop} onPointerCancel={stop} onContextMenu={event => event.preventDefault()}
    onClick={event => {
      if (event.detail === 0) onOpen();
    }}>
    {children}
  </button>;
}

/**
 * Cards drawn with a tile of the clay atlases the games already use (09/12/2026: the flat emoji and icon pictures did
 * not match the rest of the home). [sheet, tile]; tiles are counted left to right, top to bottom.
 */
const atlasSheets = { animals: [4, 4], woodland: [4, 3], props: [4, 4], toys: [2, 2], quartier: [4, 2], clay: [4, 3], find: [3, 1] } as const;
type AtlasSheet = keyof typeof atlasSheets;
const atlasCards: Record<string, [AtlasSheet, number]> = {
  'game.preschool-animals': ['animals', 11], // hedgehog
  'game.motor-stop-go': ['animals', 10], // frog
  'game.motor-trace': ['woodland', 6], // snail
  'game.logic-coding': ['woodland', 3], // ladybug
  'game.logic-detective': ['woodland', 5], // owl
  'game.preschool-baskets': ['props', 9], // basket
  'game.motor-drag': ['props', 8], // flower pot
  'game.motor-rhythm': ['props', 5], // wooden sticks (the bell is the sound game's card)
  'game.logic-sorting': ['props', 12], // carrot
  'game.preschool-colors': ['props', 13], // blue balloon
  'game.preschool-shapes': ['toys', 3], // wooden block
  'game.explore-quartier': ['quartier', 2], // the park
  // home-clay-extras.webp, made for these cards on 09/12/2026 (tiles 10 and 11, a sunflower and dice, are spares)
  'game.logic-patterns': ['clay', 0], // bead necklace
  'game.logic-matrix': ['clay', 1], // 3 × 3 tray with one empty slot
  'game.logic-rotate': ['clay', 2], // L block and a quarter-turn arrow
  'game.math-workshop-multiply': ['clay', 3], // 3 rows of 4 apples
  'game.math-workshop-divide': ['clay', 4], // strawberries shared in 3 bowls
  'game.math-workshop-big-numbers': ['clay', 5], // a thousand cube
  'game.math-workshop-decimals': ['clay', 6], // coins
  'game.math-workshop-equivalent-fractions': ['clay', 7], // 1/2 and 2/4 of a pie
  'game.language-workshop-tenses': ['clay', 8], // hourglass
  'game.preschool-count-flowers': ['clay', 9], // three tulips
  'game.logic-puzzle': ['find', 0], // a clay jigsaw puzzle
  'game.logic-seek': ['find', 1], // a magnifying glass over little animals
  'game.logic-change': ['find', 2], // Lila peeking between her paws at three friends
};

export function atlasTileStyle(sheet: AtlasSheet, tile: number) {
  const [columns, rows] = atlasSheets[sheet];
  return { backgroundPosition: `${(tile % columns) * 100 / (columns - 1)}% ${rows > 1 ? Math.floor(tile / columns) * 100 / (rows - 1) : 50}%` };
}

function CardArt({ gameId, illustration }: { gameId: string; illustration: string }) {
  const atlas = atlasCards[gameId];
  if (atlas) return <span className="card-art card-art-tile" data-sheet={atlas[0]} style={atlasTileStyle(...atlas)} />;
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

  const [gardenDays, setGardenDays] = useState(0);
  useEffect(() => { api.gardenDays().then(r => setGardenDays(r.days)).catch(() => undefined); }, []);
  // a gentle word after a long while at the screen (about 15 min for the little ones, 25 for the others): never a lock
  const [longPlay, setLongPlay] = useState(false);
  useEffect(() => {
    const key = 'melina.session.start';
    const start = Number(sessionStorage.getItem(key)) || Date.now();
    sessionStorage.setItem(key, String(start));
    const check = () => setLongPlay(Date.now() - start > (games?.some(game => game.id.startsWith('game.preschool-')) ? 15 : 25) * 60_000);
    check();
    const timer = window.setInterval(check, 60_000);
    return () => window.clearInterval(timer);
  }, [games]);
  const openMoveBreak = () => onGame({ id: 'game.move-break', title: 'Pause-mouvement' } as GameInfo);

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
  // the little ones' home, for players who do not read yet: the first games (3 years old) or the préscolaire year —
  // big pictures, sound on each card, no reading needed
  const little = visibleGames.length > 0 && (grade === 0 || visibleGames.every(game => game.id.startsWith('game.preschool-')));
  // instructions get pictograms for a player who does not read yet (see pictograms.ts)
  setLittlePlayer(little);
  // «Stop ou go!» first on the little ones' home: holding back a gesture is the thing to practise at 3–4 years old
  const shownGames = little ? [...visibleGames].sort((a, b) => Number(b.id === 'game.motor-stop-go') - Number(a.id === 'game.motor-stop-go')) : visibleGames;
  const path = little ? [] : dailyPath(visibleGames);
  const nextStep = path.find(game => !game.playedToday);
  const flowers = visibleGames.reduce((sum, game) => sum + game.flowers, 0);
  const openGame = (game: GameInfo) => {
    position.current = { scrollTop: home.current?.scrollTop ?? 0, gameId: game.id };
    sfx.tap();
    onGame(game);
  };
  const accountContent = <>
    <span className="account-glyph" aria-hidden="true">{role === 'admin' ? currentPlayer()?.avatar ?? '🦔' : '👤'}</span> {accountLabel}
  </>;

  return (
    <main className={`garden-home${little ? ' garden-home-little' : ''}`} ref={home} onScroll={event => {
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
            {role !== 'admin'
              ? <HoldButton label={accountLabel} testId="logout" onOpen={onAccountAction}>
                {accountContent}<span className="home-hold-hint" aria-hidden="true">garder appuyé</span>
              </HoldButton>
              : <button type="button" className="home-action player-switch" data-testid={role === 'admin' ? 'switch-player' : 'logout'} onClick={onAccountAction}>
                {accountContent}
              </button>}
          </div>
        </nav>

        <header className="home-title">
          <img className="home-scenery" src="/art/home-orchard.webp" alt="" fetchPriority="high" />
          <div className="home-title-copy">
            {gradeLabel && <span className="home-grade">{gradeLabel}</span>}
            <h1>{playerGardenTitle()}</h1>
            {little
              ? <p className="home-little-call">
                <button type="button" className="home-listen" aria-label="Écouter Lila" onClick={() => speak('Choisis un jeu ! Touche une image.')}>
                  <img src={icon('speaker_high_volume')} alt="" />
                </button>
                Choisis un jeu !
              </p>
              : <p>Choisis ton jeu!</p>}
          </div>
        </header>

        {loadFailed && <div className="home-offline" role="alert" data-testid="home-offline">
          <span>{t.serverDown}</span>
          <button type="button" className="home-action" onClick={loadGames}>Réessayer</button>
        </div>}
        {!games && !loadFailed && <p className="home-loading" role="status">Chargement des jeux…</p>}
        {games && visibleGames.length === 0 && <p className="home-loading">Aucun jeu pour l’instant.</p>}
        {longPlay && <div className="home-rest" role="status" data-testid="home-rest">
          <span>Tu joues depuis un bon moment. Ton corps aimerait bouger un peu!</span>
          <button type="button" className="home-action" onClick={openMoveBreak}>🤸 Pause-mouvement</button>
        </div>}

        {path.length >= 2 && <section className="home-today" aria-label="Aujourd’hui">
          <div className="home-path">
            <h2>Ton chemin d’aujourd’hui</h2>
            <ol className="home-path-steps">
              {path.map(game => {
                const state = game.playedToday ? 'done' : game === nextStep ? 'next' : 'later';
                return <li key={game.id}>
                  <button type="button" className="path-step" data-state={state} data-path-game={game.id} onClick={() => openGame(game)}>
                    <span className="path-state">{state === 'done' ? 'Fait' : state === 'next' ? 'À toi !' : 'Ensuite'}</span>
                    <span className="path-title">{game.title}</span>
                    <span className="path-meta">{subjectLabels[subjectOf(game)]} · Niveau {game.level}</span>
                  </button>
                </li>;
              })}
            </ol>
          </div>
          <aside className="home-garden-card" aria-labelledby="home-garden-title">
            <h2 id="home-garden-title">Mon jardin</h2>
            <p className="home-garden-count"><img src={art('garden.sunflower')} alt="" /><strong>{flowers}</strong> {flowers === 1 ? 'fleur' : 'fleurs'}</p>
            <p>Chaque fleur gagnée reste dans ton jardin. Elle ne fane jamais.</p>
            {gardenDays > 0 && <p className="home-garden-days" data-testid="garden-days">🌞 <strong>{gardenDays}</strong> {gardenDays === 1 ? 'jour' : 'jours'} au jardin</p>}
          </aside>
        </section>}

        {visibleGames.length > 0 && <section className="home-catalog" aria-labelledby="home-games-title">
          <header className="home-catalog-head">
            <h2 id="home-games-title">Jeux</h2>
            <span>{visibleGames.length} {visibleGames.length === 1 ? 'jeu' : 'jeux'}</span>
            {/* a movement break away from the screen: no points, nothing recorded */}
            <button type="button" className="home-action move-break-btn" data-testid="move-break"
              onClick={openMoveBreak}>🤸 Pause-mouvement</button>
          </header>
          <div className={`garden-game-grid${little ? ' little-game-grid' : ''}`}>
            {shownGames.map(game => {
              const [description, illustration, color] = catalogCards[game.id] ?? [game.description, 'sparkles', 'leaf'];
              const subtitle = (grade === 2 && gradeTwoDescriptions[game.id]) || description;
              const baseSubject = game.id.startsWith('game.preschool-') ? 'Préscolaire' : subjectLabels[game.skills[0]?.split('.')[0] ?? ''];
              // 2e cycle games say so while the child is in 2e année (a challenge, not an expectation)
              const subject = grade != null && grade < 3 && cycleTwoGames.has(game.id) ? `${baseSubject} · défi 3e–4e année` : baseSubject;
              const max = Math.max(game.level, game.maxLevel ?? (little ? 3 : game.level));
              const card = <button type="button" key={game.id} className={`card-game tone-${color}`} data-game={game.id}
                aria-labelledby={`${game.id}-title`} aria-describedby={`${game.id}-description ${game.id}-progress`}
                onClick={() => openGame(game)}>
                <span className="card-picture" aria-hidden="true"><CardArt gameId={game.id} illustration={illustration} /></span>
                <span className="card-copy">
                  {subject && <span className="card-subject">{subject}</span>}
                  <span className="card-title" id={`${game.id}-title`}>{game.title}</span>
                  <span className="card-sub" id={`${game.id}-description`}>{subtitle}</span>
                </span>
                <span className="card-bottom" id={`${game.id}-progress`}>
                  {little && <LevelStars level={game.level} max={max} />}
                  <span className="card-badge" data-testid="card-badge">Niveau {game.level}{game.flowers > 0 && <><span aria-hidden="true"> · </span><img src={art('garden.sunflower')} alt="fleurs" /> {game.flowers}</>}</span>
                  {!little && <LevelBar level={game.level} max={max} />}
                  {game.recommended && <span className="card-suggested">Conseillé</span>}
                  <span className="card-arrow" aria-hidden="true">→</span>
                </span>
              </button>;
              if (!little) return card;
              // a separate speaker per card (a button cannot sit inside the card's button): Lila reads the game aloud
              return <div className="little-tile" key={game.id}>
                {card}
                <button type="button" className="little-tile-listen" aria-label={`Écouter : ${game.title}`}
                  onClick={() => speak(`${game.title}. ${description}.`)}>
                  <img src={icon('speaker_high_volume')} alt="" />
                </button>
              </div>;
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
