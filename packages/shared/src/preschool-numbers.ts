export const preschoolNumberCards = {
  'count-flowers': { title: 'Les fleurs à compter', description: 'Compte les fleurs et touche le nombre', image: '/art/scene/sunflower.svg', tone: 'honey' },
  'match-butterflies': { title: 'Les groupes de papillons', description: 'Trouve le groupe qui a autant de papillons', image: 'sparkles', tone: 'plum' },
} as const;

export type PreschoolNumberActivity = keyof typeof preschoolNumberCards;

export const isPreschoolNumberActivity = (activity: string): activity is PreschoolNumberActivity =>
  Object.hasOwn(preschoolNumberCards, activity);

export const preschoolNumberWords = ['', 'un', 'deux', 'trois', 'quatre'] as const;

export function preschoolQuantity(count: number, item: 'fleur' | 'papillon') {
  if (count === 1) return item === 'fleur' ? 'une fleur' : 'un papillon';
  return `${preschoolNumberWords[count]} ${item}s`;
}
