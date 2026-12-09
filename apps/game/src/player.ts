/**
 * The player in use (profile picker before the home screen). Every request to the local server carries the player id,
 * so each child has their own history, levels and rewards. Remembered on this computer (localStorage) only as a
 * convenience: the picker always shows at start, so a friend never plays in Melina's name by mistake.
 */

export interface Player {
  id: string;
  name: string;
  avatar: string;
  /** How the voice says the name, written by the parents (see spokenName.ts); empty = the default. */
  spoken?: string | null;
}

const KEY = 'melina.player';
let current: Player | null = null;
const listeners = new Set<() => void>();

export function currentPlayer(): Player | null {
  return current;
}

/** First name shown on screen. Named praise uses a local voice only. */
export function playerName(): string {
  return current?.name ?? 'Melina';
}

export function playerGardenTitle(): string {
  const name = playerName().trim();
  const initialSound = name.normalize('NFD').replace(/\p{M}/gu, '');
  // French elides before vowels and familiar names with a silent h.
  const elides = /^(?:[aeiouæœ]|yves\b|h(?:adrien|ector|elen|elois|enri|onor|ortens|ubert|ugues?|ugo))/i.test(initialSound);
  return `Le jardin ${elides ? 'd’' : 'de '}${name}`;
}

/** The little ones' home is shown (a player who does not read yet): instructions then get pictograms. */
let little = false;
export const isLittlePlayer = () => little;
export function setLittlePlayer(value: boolean) {
  little = value;
}

const SESSION = 'melina.session.player';

export function setPlayer(p: Player | null) {
  current = p;
  try {
    if (p) {
      window.localStorage.setItem(KEY, p.id);
      // the same window keeps its player after a reload (e.g. the home screen reloads when the server comes back);
      // a new start of the app shows the picker again
      window.sessionStorage.setItem(SESSION, p.id);
    } else window.sessionStorage.removeItem(SESSION);
  } catch {
    /* storage unavailable: the picker still works */
  }
  for (const f of listeners) f();
}

/** Player of this window before a reload, if any. */
export function sessionPlayerId(): string | null {
  try {
    return window.sessionStorage.getItem(SESSION);
  } catch {
    return null;
  }
}

/** Id of the player chosen last time on this computer (to highlight it in the picker). */
export function lastPlayerId(): string | null {
  try {
    return window.localStorage.getItem(KEY);
  } catch {
    return null;
  }
}

export function onPlayerChange(f: () => void): () => void {
  listeners.add(f);
  return () => listeners.delete(f);
}
