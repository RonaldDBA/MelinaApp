/** Atlas order, from familiar animals to the expanded vocabulary. */
export const preschoolAnimals = [
  ['chat', 'le '], ['chien', 'le '], ['lapin', 'le '], ['canard', 'le '],
  ['poule', 'la '], ['vache', 'la '], ['cochon', 'le '], ['mouton', 'le '],
  ['poisson', 'le '], ['cheval', 'le '], ['grenouille', 'la '], ['hérisson', 'le '],
  ['tortue', 'la '], ['papillon', 'le '], ['écureuil', 'l’'], ['abeille', 'l’'],
] as const;

/** Order of the 4 × 3 animal atlas used by Les amis du jardin. */
export const preschoolExtraAnimals = [
  ['souris', 'la '], ['chèvre', 'la '], ['âne', 'l’'], ['coccinelle', 'la '],
  ['renard', 'le '], ['hibou', 'le '], ['escargot', 'l’'], ['libellule', 'la '],
  ['raton laveur', 'le '], ['castor', 'le '], ['orignal', 'l’'], ['mouffette', 'la '],
] as const;

/** Order of the 4 × 3 atlas preschool-animals-world.webp (level 4, 09/12/2026): Québec wildlife, then three favourites. */
export const preschoolWorldAnimals = [
  ['ours', 'l’'], ['loup', 'le '], ['chevreuil', 'le '], ['suisse', 'le '],
  ['huard', 'le '], ['bernache', 'la '], ['harfang', 'le '], ['béluga', 'le '],
  ['phoque', 'le '], ['éléphant', 'l’'], ['girafe', 'la '], ['lion', 'le '],
] as const;

export const preschoolAnimalLevels = [
  [...preschoolAnimals.slice(0, 8), ...preschoolExtraAnimals.slice(0, 4)],
  [...preschoolAnimals.slice(0, 12), ...preschoolExtraAnimals.slice(0, 8)],
  [...preschoolAnimals, ...preschoolExtraAnimals],
  [...preschoolAnimals, ...preschoolExtraAnimals, ...preschoolWorldAnimals],
] as const;
