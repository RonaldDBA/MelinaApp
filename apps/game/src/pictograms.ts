/**
 * Pictograms beside the little ones' instructions (👂 listen, 👀 look, 👆 touch, ✋ wait): a child who does not read yet
 * sees what the sentence asks, and the same pictures can be used at home and at the daycare to recall a rule without
 * repeating it. Chosen from the instruction's verbs, in the order listen → look → touch → wait, at most three.
 */
export type Pictogram = 'listen' | 'look' | 'touch' | 'wait';

const rules: Array<[Pictogram, RegExp]> = [
  ['listen', /(?<!\p{L})(écoute|entends|répète)/iu],
  ['look', /(?<!\p{L})(regarde|trouve|retrouve|cherche|observe|vois|compte)/iu],
  ['touch', /(?<!\p{L})(touche|tape|choisis|appuie|glisse|dépose|place|mets|trace|range|pose|donne|construis|assemble)/iu],
  ['wait', /(?<!\p{L})(attends|stop|arrête|pas les|ne touche pas|seulement quand)/iu],
];

export const pictogramWords: Record<Pictogram, string> = { listen: 'J’écoute', look: 'Je regarde', touch: 'Je touche', wait: 'J’attends' };

export function pictogramsFor(text: string): Pictogram[] {
  return rules.filter(([, pattern]) => pattern.test(text)).map(([name]) => name).slice(0, 3);
}
