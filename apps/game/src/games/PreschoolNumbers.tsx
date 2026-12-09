import { useState } from 'react';
import { preschoolNumberWords, preschoolQuantity, type PreschoolNumberActivity } from '@melina/shared';
import { speak } from '../audio';
import './preschool-numbers.css';

function Butterflies({ count, staggered }: { count: number; staggered: boolean }) {
  return <span className="little-butterflies" data-staggered={staggered} aria-hidden="true">
    {Array.from({ length: count }, (_, index) => <i className="little-butterfly" key={index} />)}
  </span>;
}

export function NumberSample({ activity, count, level, reveal = false }: {
  activity: PreschoolNumberActivity; count: number; level: number; reveal?: boolean;
}) {
  const [counted, setCounted] = useState<number[]>([]);
  if (activity === 'match-butterflies') return <div className="little-sample little-number-sample" role="img" aria-label={`Modèle · ${preschoolQuantity(count, 'papillon')}`}>
    <Butterflies count={count} staggered={false} />
  </div>;

  return <div className="little-sample little-number-sample little-flowers" data-staggered={level === 3 && !reveal} role="group" aria-label="Fleurs à compter">
    {Array.from({ length: count }, (_, index) => {
      const number = reveal ? index + 1 : counted.indexOf(index) + 1;
      const art = <><img src="/art/scene/sunflower.svg" alt="" />{number > 0 && <span aria-hidden="true">{number}</span>}</>;
      return reveal ? <span className="little-flower" key={index}>{art}</span>
        : <button type="button" className="little-flower" aria-label={`Fleur ${index + 1}`} aria-pressed={number > 0} key={index} onClick={() => {
          if (number > 0) return;
          setCounted([...counted, index]);
          speak(preschoolNumberWords[counted.length + 1]!);
        }}>{art}</button>;
    })}
  </div>;
}

export function NumberChoice({ activity, count, level }: { activity: PreschoolNumberActivity; count: number; level: number }) {
  if (activity === 'match-butterflies') return <Butterflies count={count} staggered={level === 3} />;
  return <span className="little-number-choice" aria-hidden="true">
    <b>{count}</b>
    {level === 1 && <span>{Array.from({ length: count }, (_, index) => <i key={index} />)}</span>}
  </span>;
}
