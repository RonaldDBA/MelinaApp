import { useEffect, useRef, useState } from 'react';
import { currentPlayer } from '../player';
import './player-level-dance.css';

const levelUpEvent = 'melina:player-level-up';

export function celebratePlayerLevel(level: number) {
  window.dispatchEvent(new CustomEvent<number>(levelUpEvent, { detail: level }));
}

export function PlayerLevelDance({ scope }: { scope: string }) {
  const playerId = currentPlayer()?.id;
  const [sprite, setSprite] = useState<string>();
  const [promotion, setPromotion] = useState<{ level: number; sequence: number }>();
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
      setPromotion({ level: (event as CustomEvent<number>).detail, sequence: ++sequence.current });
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
    const timeout = window.setTimeout(() => setPromotion(undefined), 1950);
    return () => window.clearTimeout(timeout);
  }, [sprite, promotion]);

  if (!sprite || !promotion) return null;
  return <div className="player-level-dance" aria-hidden="true" key={promotion.sequence}>
    <div className="player-level-dance-title">Niveau {promotion.level} !</div>
    <div className="player-level-dance-sprite" style={{ backgroundImage: `url(${sprite})` }} />
  </div>;
}
