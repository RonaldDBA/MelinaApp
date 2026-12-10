import { useEffect, useState, type ReactNode } from 'react';
import { api } from '../api';
import { currentPlayer } from '../player';
import './trophy-photo.css';

/**
 * The end of a game: the child's own photo (chosen by the parents in the family account, kept on this computer only)
 * in a gold frame, with a clay trophy lifted up beside it. No photo: the game's usual picture (`fallback`).
 * The photo is never sent anywhere: it comes from the local server and is shown, nothing more.
 */
const cache = new Map<string, string | null>();

export function usePlayerPhoto(): string | null | undefined {
  const id = currentPlayer()?.id ?? '';
  const [photo, setPhoto] = useState<string | null | undefined>(() => (cache.has(id) ? cache.get(id) : undefined));
  useEffect(() => {
    if (cache.has(id)) {
      setPhoto(cache.get(id));
      return;
    }
    let alive = true;
    api.profilePhoto()
      .then((r) => {
        const value = typeof r.photo === 'string' && r.photo.startsWith('data:image/') ? r.photo : null;
        cache.set(id, value);
        if (alive) setPhoto(value);
      })
      .catch(() => {
        if (alive) setPhoto(null); // not cached: the next end screen tries again
      });
    return () => {
      alive = false;
    };
  }, [id]);
  return photo;
}

/** After the parents change the photo. */
export function forgetPlayerPhoto(id?: string) {
  if (id) cache.delete(id);
  else cache.clear();
}

export function TrophyPhoto({ fallback, className = '' }: { fallback: ReactNode; className?: string }) {
  const photo = usePlayerPhoto();
  if (!photo) return <>{fallback}</>;
  return (
    <div className={`trophy-photo ${className}`} data-testid="trophy-photo" aria-hidden="true">
      <span className="trophy-photo-sparkles" />
      <img className="trophy-photo-face" src={photo} alt="" draggable={false} />
      <img className="trophy-photo-cup" src="/art/trophy.webp" alt="" draggable={false} />
    </div>
  );
}
