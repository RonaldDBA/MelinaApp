export const gardenColors: Record<string, string> = {
  rouge: '#dc4664', bleu: '#3d74d2', jaune: '#edb326', vert: '#2e9a69', violet: '#9352b8', orange: '#e47a35',
};

export function gardenPaintObject(scene?: string): string {
  if (scene === 'kite') return 'le cerf-volant';
  if (scene === 'pinwheel') return 'le moulin';
  return 'la fleur';
}

export const gardenHideouts = {
  bench: { sur: 'sur le banc', sous: 'sous le banc', derrière: 'derrière le banc' },
  box: { dans: 'dans la caisse', devant: 'devant la caisse', derrière: 'derrière la caisse' },
};

export const gardenPositionExamples: Record<string, string> = {
  sur: 'Regarde la bille sur la pierre. Elle touche le dessus.',
  sous: 'Regarde la bille sous la pierre. Elle est plus bas.',
  dans: 'Regarde la bille dans le bol. Elle est à l’intérieur.',
  devant: 'Regarde la bille devant le bol. Elle est du côté où tu regardes.',
  derrière: 'Regarde la bille derrière le bol. Le bol en cache une partie.',
};

export const gardenStoryLabels: Record<string, string> = {
  semer: 'Planter la graine', arroser: 'Arroser la terre', pousser: 'La fleur pousse',
  cueillir: 'Cueillir une pomme', laver: 'Laver la pomme', manger: 'Manger la pomme',
  bottes: 'Mettre ses bottes', sauter: 'Sauter dans la flaque', sécher: 'Sécher ses bottes',
};

export const gardenFeelingLabels: Record<string, string> = {
  joie: 'Contente', tristesse: 'Triste', surprise: 'Surprise', colère: 'Fâchée',
};

export const preschoolGardenCards = {
  colors: { title: 'Les couleurs du jardin', description: 'Choisis la bonne couleur', image: '/art/scene/sunflower.svg', tone: 'peach' },
  hide: { title: 'Où est Lila ?', description: 'Explore les cachettes de Lila', image: '/art/scene/crate.svg', tone: 'aqua' },
  stories: { title: 'Les petites histoires de Lila', description: 'Fais avancer une histoire', image: 'open_book', tone: 'honey' },
  feelings: { title: 'Les émotions de Lila', description: 'Observe et nomme les émotions', image: 'bubbles', tone: 'plum' },
} as const;
