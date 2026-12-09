import { useEffect, useMemo, useState } from 'react';
import { speak } from '../audio';
import { playerName } from '../player';
import { art, useArtCatalog } from '../stage/art';
import { Stage } from '../stage/Stage';
import { Guide } from './shell';
import './play.css';

/**
 * «Pause-mouvement»: three movement cards away from the screen, then back to the garden. No points, no timer, nothing
 * sent to the server (research: movement breaks are good for the body and attention; they are not measured).
 */

const MOVES: Array<[emoji: string, text: string]> = [
  ['🐸', 'Saute comme une grenouille, 5 fois!'],
  ['🐻', 'Marche à quatre pattes comme un ours jusqu’à la porte, puis reviens.'],
  ['🌳', 'Fais l’arbre : tiens-toi sur un pied et compte jusqu’à 5.'],
  ['☀️', 'Touche tes orteils, puis le ciel. Encore 3 fois!'],
  ['🍃', 'Tourne doucement comme une feuille dans le vent.'],
  ['🐛', 'Rampe comme une chenille sur le tapis.'],
  ['🦋', 'Vole comme un papillon en battant des bras.'],
  ['🐱', 'Étire-toi comme un chat qui se réveille.'],
  ['🦩', 'Tiens-toi sur l’autre pied, comme un flamant rose.'],
  ['🐢', 'Avance très, très lentement comme une tortue.'],
  ['🥁', 'Tape dans tes mains 4 fois, puis sur tes genoux 4 fois.'],
  ['🌬️', 'Respire comme le vent : inspire par le nez, souffle doucement.'],
];

export function MoveBreak({ onExit }: { onExit: () => void }) {
  useArtCatalog();
  const cards = useMemo(() => [...MOVES].sort(() => Math.random() - 0.5).slice(0, 3), []);
  const [index, setIndex] = useState(0);
  const done = index >= cards.length;
  const card = cards[index];
  useEffect(() => {
    speak(done ? `Bravo, ${playerName()}! Ton corps a bien bougé.` : card![1]);
  }, [index, done, card]);
  return (
    <Stage background={art('garden.bg')} className="game move-break" data-phase={done ? 'end' : 'question'}>
      <div className="move-card" data-testid="move-card">
        {done ? (
          <>
            <span className="move-emoji" aria-hidden="true">🌟</span>
            <p>Bravo, {playerName()}! Ton corps a bien bougé.</p>
            <button type="button" className="play-ready" onClick={onExit} data-testid="move-home">Retour au jardin</button>
          </>
        ) : (
          <>
            <p className="move-step">Mouvement {index + 1} sur {cards.length}</p>
            <span className="move-emoji" aria-hidden="true">{card![0]}</span>
            <p>{card![1]}</p>
            <button type="button" className="play-ready" onClick={() => setIndex((i) => i + 1)} data-testid="move-done">C’est fait!</button>
          </>
        )}
      </div>
      <Guide message={done ? 'On retourne jouer?' : 'Lève-toi! Pas de points ici, juste du plaisir.'} mood="happy" />
    </Stage>
  );
}
