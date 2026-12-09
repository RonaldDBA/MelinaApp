import { useEffect, useRef, useState, type CSSProperties } from 'react';
import './focus-timer.css';
import { speak } from '../audio';
import { icon } from '../stage/art';

/**
 * Visual timer for the child's play time: a sun whose bright part shrinks like a kitchen timer, so a child who does not
 * read the clock can see how much time is left (the daycare uses a visual timer for the same reason). When the sun is
 * gone it suggests a movement break. It never locks the game: the parents choose the minutes, 0 hides it.
 */
const key = (playerId: string) => `melina.focus.start.${playerId}`;

export function resetFocusTimer(playerId: string) {
  try {
    sessionStorage.removeItem(key(playerId));
  } catch {
    /* storage unavailable: the timer starts again on the next render */
  }
}

function startOf(playerId: string): number {
  try {
    const saved = Number(sessionStorage.getItem(key(playerId)));
    if (saved > 0) return saved;
    const now = Date.now();
    sessionStorage.setItem(key(playerId), String(now));
    return now;
  } catch {
    return Date.now();
  }
}

export function FocusTimer({ minutes, playerId, onMove }: { minutes: number; playerId: string; onMove: () => void }) {
  const [start, setStart] = useState(() => startOf(playerId));
  const [now, setNow] = useState(Date.now());
  const [closed, setClosed] = useState(false);
  const told = useRef(false);
  useEffect(() => {
    setStart(startOf(playerId));
    setNow(Date.now());
    setClosed(false);
    told.current = false;
  }, [playerId, minutes]);
  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 5_000);
    return () => window.clearInterval(timer);
  }, []);
  const total = minutes * 60_000;
  const left = Math.min(total, Math.max(0, total - (now - start)));
  const done = left === 0;
  useEffect(() => {
    if (done && !told.current) {
      told.current = true;
      speak('Le soleil est couché. C’est le moment de bouger un peu!');
    }
  }, [done]);
  const minutesLeft = Math.ceil(left / 60_000);
  const label = done ? 'Minuterie : le temps est fini' : `Minuterie : il reste ${minutesLeft} ${minutesLeft === 1 ? 'minute' : 'minutes'}`;
  return <>
    <div className="focus-timer" role="timer" aria-label={label} data-testid="focus-timer" data-done={done}
      data-seconds-left={Math.round(left / 1000)} style={{ '--focus-left': `${(left / total) * 360}deg` } as CSSProperties}>
      <img className="focus-sun-spent" src={icon('sun')} alt="" />
      <img className="focus-sun-left" src={icon('sun')} alt="" />
    </div>
    {done && !closed && <div className="focus-done" role="status" data-testid="focus-done">
      <p>Le soleil est couché. C’est le moment de bouger un peu!</p>
      <div>
        <button type="button" className="home-action" onClick={() => { setClosed(true); onMove(); }}>🤸 Bouger</button>
        <button type="button" className="home-action" aria-label="Fermer" onClick={() => setClosed(true)}>✓</button>
      </div>
    </div>}
  </>;
}
