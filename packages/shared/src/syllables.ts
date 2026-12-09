/**
 * Spoken syllables of the little ones' vocabulary (animals, shapes, sounds), written by hand as they are SAID, not as
 * they are hyphenated in writing («gi-rafe», not «gi-ra-fe»). After a right answer the voice says the word slowly,
 * syllable by syllable, and the syllables show under the picture: the daycare works on pronunciation by stressing
 * the harder sounds, and repeating a word one hears slowly is how it is practised at home.
 */
export const spokenSyllables: Record<string, readonly string[]> = {
  // animals (Les amis du jardin, the 40 of the four levels)
  chat: ['chat'], chien: ['chien'], lapin: ['la', 'pin'], canard: ['ca', 'nard'], poule: ['poule'], vache: ['vache'],
  cochon: ['co', 'chon'], mouton: ['mou', 'ton'], poisson: ['pois', 'son'], cheval: ['che', 'val'],
  grenouille: ['gre', 'nouille'], hérisson: ['hé', 'ris', 'son'], tortue: ['tor', 'tue'], papillon: ['pa', 'pi', 'llon'],
  écureuil: ['é', 'cu', 'reuil'], abeille: ['a', 'beille'], souris: ['sou', 'ris'], chèvre: ['chè', 'vre'], âne: ['âne'],
  coccinelle: ['coc', 'ci', 'nelle'], renard: ['re', 'nard'], hibou: ['hi', 'bou'], escargot: ['es', 'car', 'got'],
  libellule: ['li', 'bel', 'lule'], 'raton laveur': ['ra', 'ton', 'la', 'veur'], castor: ['cas', 'tor'],
  orignal: ['o', 'ri', 'gnal'], mouffette: ['mou', 'ffette'], ours: ['ours'], loup: ['loup'], chevreuil: ['che', 'vreuil'],
  suisse: ['suisse'], huard: ['hu', 'ard'], bernache: ['ber', 'nache'], harfang: ['har', 'fang'], béluga: ['bé', 'lu', 'ga'],
  phoque: ['phoque'], éléphant: ['é', 'lé', 'phant'], girafe: ['gi', 'rafe'], lion: ['li', 'on'],
  // shapes
  rond: ['rond'], carré: ['ca', 'rré'], triangle: ['tri', 'angle'], rectangle: ['rec', 'tangle'], ovale: ['o', 'vale'],
  losange: ['lo', 'sange'], étoile: ['é', 'toile'],
  // sounds
  pluie: ['pluie'], cloche: ['cloche'], bois: ['bois'], papier: ['pa', 'pier'], clés: ['clés'], robinet: ['ro', 'bi', 'net'],
  pas: ['pas'],
};

/** The word to say slowly after a right answer, with its article («l’éléphant»), and its syllables; null if unknown. */
export function syllablePractice(word: string, article = ''): { word: string; syllables: readonly string[]; slow: string } | null {
  const syllables = spokenSyllables[word];
  if (!syllables) return null;
  // spoken with short pauses between the syllables, then the whole word again
  const slow = syllables.length > 1 ? `${syllables.join('… ')}… ${article}${word} !` : `${article}${word} !`;
  return { word: `${article}${word}`, syllables, slow };
}
