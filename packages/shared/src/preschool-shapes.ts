export const preschoolShapes = {
  rond: { article: 'un', the: 'le ', example: 'une assiette vue de dessus', clue: 'Le rond est tout courbé, sans aucun coin.' },
  carré: { article: 'un', the: 'le ', example: 'un carreau de mosaïque', clue: 'Le carré a quatre côtés pareils et quatre coins.' },
  triangle: { article: 'un', the: 'le ', example: 'un fanion de fête', clue: 'Le triangle a trois côtés et trois pointes.' },
  rectangle: { article: 'un', the: 'le ', example: 'une porte', clue: 'Le rectangle a quatre coins et deux côtés plus longs.' },
  ovale: { article: 'un', the: 'l’', example: 'un ballon de rugby vu de côté', clue: 'L’ovale est courbé et allongé, comme un œuf.' },
  losange: { article: 'un', the: 'le ', example: 'un cerf-volant', clue: 'Le losange a quatre côtés pareils et il tient sur une pointe.' },
  étoile: { article: 'une', the: 'l’', example: 'une décoration en papier', clue: 'L’étoile a des pointes tout autour.' },
} as const;

/**
 * Share of the shape rounds that ask for a shape by its NAME («Touche le carré.», no model shown) instead of matching a
 * model (09/12/2026: matching alone never taught the words). More naming as the level rises.
 */
export const shapeNamingShare = [1 / 3, 1 / 2, 2 / 3] as const;

export const preschoolShapeLevels = [
  ['rond', 'carré', 'triangle'],
  ['rond', 'carré', 'triangle', 'rectangle', 'ovale'],
  ['rond', 'carré', 'triangle', 'rectangle', 'ovale', 'losange', 'étoile'],
] as const satisfies readonly (readonly (keyof typeof preschoolShapes)[])[];
