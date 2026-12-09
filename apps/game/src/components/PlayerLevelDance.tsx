import { useEffect, useRef, useState } from 'react';
import { currentPlayer } from '../player';
import './player-level-dance.css';

/** How long the player's dance stays (2.93 s, 50 % longer than the first 1.95 s: guardian's request, 09/12/2026).
 * player-level-dance.css uses the same length for the fade in and out. */
export const DANCE_MS = 2925;

const levelUpEvent = 'melina:player-level-up';

/** The dance shows a short title: «Niveau N !» on a level-up, «Champion du jeu !» at the top level. */
function celebrate(title: string) {
  window.dispatchEvent(new CustomEvent<string>(levelUpEvent, { detail: title }));
}

export function celebratePlayerLevel(level: number) {
  celebrate(`Niveau ${level} !`);
}

/** A perfect session at the game's top level: no level is left to climb, so the dance crowns the player instead. */
export function celebratePlayerChampion() {
  celebrate('Champion du jeu !');
}

export function PlayerLevelDance({ scope }: { scope: string }) {
  const playerId = currentPlayer()?.id;
  const [sprite, setSprite] = useState<string>();
  const [promotion, setPromotion] = useState<{ title: string; sequence: number }>();
  const sequence = useRef(0);

  useEffect(() => {
    if (!playerId) return;
    const request = new AbortController();
    let url: string | undefined;
    void fetch('/api/player/level-celebration', {
      headers: { 'x-melina-profile': playerId }, signal: request.signal,
    }).then(async response => {
      if (response.status !== 200 || response.headers.get('content-type') !== 'image/webp') return;
      const file = await response.blob();
      if (request.signal.aborted) return;
      url = URL.createObjectURL(file);
      const image = new Image();
      image.src = url;
      await image.decode();
      if (!request.signal.aborted) setSprite(url);
    }).catch(() => { /* The game's regular celebration remains available. */ });

    const show = (event: Event) => {
      setPromotion({ title: (event as CustomEvent<string>).detail, sequence: ++sequence.current });
    };
    window.addEventListener(levelUpEvent, show);
    return () => {
      request.abort();
      if (url) URL.revokeObjectURL(url);
      window.removeEventListener(levelUpEvent, show);
    };
  }, [playerId]);

  useEffect(() => setPromotion(undefined), [scope]);
  useEffect(() => {
    if (!sprite || !promotion) return;
    const timeout = window.setTimeout(() => setPromotion(undefined), DANCE_MS);
    return () => window.clearTimeout(timeout);
  }, [sprite, promotion]);

  if (!sprite || !promotion) return null;
  return <div className="player-level-dance" aria-hidden="true" key={promotion.sequence}>
    <div className="player-level-dance-title" data-testid="player-dance-title">{promotion.title}</div>
    <div className="player-level-dance-sprite" style={{ backgroundImage: `url(${sprite})` }} />
  </div>;
}
