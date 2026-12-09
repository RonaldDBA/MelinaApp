import { pictogramsFor, pictogramWords } from '../pictograms';

/** The instruction's pictograms, inline before its text (the text itself stays the accessible instruction). */
export function Pictograms({ text }: { text: string }) {
  const list = pictogramsFor(text);
  if (!list.length) return null;
  return <span className="pictograms" aria-hidden="true" data-testid="pictograms" data-pictograms={list.join(' ')}>
    {list.map(name => <img key={name} src={`/art/picto-${name}.webp`} alt="" title={pictogramWords[name]} draggable={false} />)}
  </span>;
}
