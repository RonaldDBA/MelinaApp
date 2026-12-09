export const preschoolShapes = {
  rond: { article: 'un', example: 'une assiette vue de dessus' },
  carré: { article: 'un', example: 'un carreau de mosaïque' },
  triangle: { article: 'un', example: 'un fanion de fête' },
  rectangle: { article: 'un', example: 'une porte' },
  ovale: { article: 'un', example: 'un ballon de rugby vu de côté' },
  losange: { article: 'un', example: 'un cerf-volant' },
  étoile: { article: 'une', example: 'une décoration en papier' },
} as const;

export const preschoolShapeLevels = [
  ['rond', 'carré', 'triangle'],
  ['rond', 'carré', 'triangle', 'rectangle', 'ovale'],
  ['rond', 'carré', 'triangle', 'rectangle', 'ovale', 'losange', 'étoile'],
] as const satisfies readonly (readonly (keyof typeof preschoolShapes)[])[];
