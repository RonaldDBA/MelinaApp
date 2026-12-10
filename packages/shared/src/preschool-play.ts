export const preschoolPlayCards = {
  sounds: { title: 'Les bruits du jardin', description: 'Écoute et retrouve le bruit', image: 'bell', tone: 'sky', art: 'cloche' },
  dance: { title: 'Bouge avec Lila', description: 'Danse, écoute et fais la statue', image: 'hedgehog', tone: 'rose', art: 'dance' },
  teamwork: { title: 'On aide le jardin ensemble', description: 'Fais pousser le jardin à deux ou avec Lila', image: 'sparkles', tone: 'leaf', art: 'graine' },
  market: { title: 'Le petit marché de Lila', description: 'Prépare et donne le panier', image: 'basket', tone: 'honey', art: 'panier' },
  sizes: { title: 'Grand ou petit ?', description: 'Compare la taille des objets', image: 'bubbles', tone: 'plum', art: 'ballon' },
} as const;

export type PreschoolPlayActivity = keyof typeof preschoolPlayCards;

export const playPropArt: Record<string, number> = {
  pluie: 0, cloche: 1, papier: 2, clés: 3, robinet: 4, bois: 5, graine: 6, arrosoir: 7,
  pot: 8, panier: 9, pomme: 10, poire: 11, carotte: 12, ballon: 13, bateau: 14, ourson: 15,
};

export const soundSources: Record<string, string> = {
  pluie: 'la pluie', cloche: 'la cloche', bois: 'le bois', papier: 'le papier',
  clés: 'les clés', robinet: 'le robinet', chien: 'le chien', pas: 'les pas', grenouille: 'la grenouille',
};
export const marketFoods = { pomme: 'une pomme', poire: 'une poire', carotte: 'une carotte', tarte: 'une tarte' } as const;
export const marketOrder = (parts: readonly string[]) => [...parts].sort().join('+');
export const movementLabels: Record<string, string> = {
  bouger: 'Danser', statue: 'Faire la statue', lent: 'Bouger lentement', vite: 'Bouger vite',
};
export const sizeLabels: Record<string, string> = { petit: 'Petit', moyen: 'Moyen', grand: 'Grand' };

/**
 * «le plus grand ourson», «le plus petit bateau», «le ballon moyen» (guardian, 09/12/2026: «grand ourson» alone sounded
 * English in the voice; «le plus…» also says what to compare). «moyen» goes after the noun in French.
 * Without the article (the choice buttons and the caption): «Le plus grand», «Le plus petit», «Le moyen».
 */
export function sizedToy(size: string, toy: string, withArticle = true): string {
  if (!withArticle) return size === 'moyen' ? 'Le moyen' : `Le plus ${size}`;
  if (size === 'moyen') return /^[aeiouéèhy]/i.test(toy) ? `l’${toy} moyen` : `le ${toy} moyen`;
  return `le plus ${size} ${toy}`;
}
