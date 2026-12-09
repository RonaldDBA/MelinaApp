import type { MathDiagram } from '@melina/shared';
import { item, numberChoices, pick, type ItemGenerator } from './item';

const lines = ['ligne droite', 'ligne courbe', 'ligne brisée', 'ligne mixte'] as const;
const figures = ['triangle', 'carré', 'rectangle', 'losange', 'cercle'] as const;
const solids = ['cube', 'prisme', 'pyramide', 'cylindre', 'cône', 'boule'] as const;

// Text riddles (09/12/2026): the pictures only gave 16 different rounds at the top level. Everyday objects and properties
// need no new drawing. [clue, answer]
const figureRiddles = [
  ['J’ai trois côtés droits et trois sommets. Qui suis-je ?', 'triangle'],
  ['J’ai quatre côtés de même longueur et quatre coins droits. Qui suis-je ?', 'carré'],
  ['J’ai quatre coins droits, et deux de mes côtés sont plus longs que les deux autres. Qui suis-je ?', 'rectangle'],
  ['J’ai quatre côtés de même longueur, mais aucun de mes coins n’est droit. Qui suis-je ?', 'losange'],
  ['Je n’ai aucun côté droit et aucun sommet. Qui suis-je ?', 'cercle'],
  ['Le panneau « Cédez le passage » a cette forme. Laquelle ?', 'triangle'],
  ['Une feuille de papier de ton cahier a cette forme. Laquelle ?', 'rectangle'],
  ['Une case d’un jeu de dames a cette forme. Laquelle ?', 'carré'],
  ['Une roue de vélo, vue de côté, a cette forme. Laquelle ?', 'cercle'],
  ['Si on tourne un carré pour qu’il tienne sur une pointe, puis qu’on l’aplatit un peu, on obtient quatre côtés égaux sans coin droit. Quelle figure ?', 'losange'],
  ['Le dessus d’une assiette a cette forme. Laquelle ?', 'cercle'],
  ['La porte de la classe a cette forme. Laquelle ?', 'rectangle'],
] as const;
const solidRiddles = [
  ['Un dé à jouer ressemble à quel solide ?', 'cube', 'Ses six faces sont des carrés pareils.'],
  ['Une canette de jus ressemble à quel solide ?', 'cylindre', 'Elle a deux bases rondes et une surface courbe.'],
  ['Un cornet de crème glacée ressemble à quel solide ?', 'cône', 'Il a une base ronde et une pointe.'],
  ['Un ballon de soccer ressemble à quel solide ?', 'boule', 'Sa surface est courbe partout.'],
  ['Une tente de camping avec deux murs penchés ressemble à quel solide ?', 'prisme', 'Ses deux bases triangulaires sont pareilles et des rectangles les relient.'],
  ['Une boîte à chaussures ressemble à quel solide ?', 'prisme', 'C’est un prisme à base rectangulaire : deux bases pareilles reliées par des rectangles.'],
  ['Un rouleau de papier essuie-tout ressemble à quel solide ?', 'cylindre', 'Il a deux bases rondes et une surface courbe.'],
  ['Une orange ressemble à quel solide ?', 'boule', 'Sa surface est courbe dans toutes les directions.'],
  ['Un chapeau de fête pointu ressemble à quel solide ?', 'cône', 'Il a une base ronde et une pointe.'],
  ['Les grandes pyramides d’Égypte ressemblent à quel solide ?', 'pyramide', 'Leurs faces triangulaires se rejoignent en une pointe.'],
  ['J’ai six faces, et ce sont toutes des carrés. Qui suis-je ?', 'cube', 'Le cube a six faces carrées.'],
  ['J’ai deux bases rondes et une surface courbe. Qui suis-je ?', 'cylindre', 'Le cylindre roule quand on le couche.'],
  ['J’ai une seule base ronde et une pointe. Qui suis-je ?', 'cône', 'Le cône a une base ronde et un sommet.'],
  ['Je n’ai aucune face plate et je roule dans toutes les directions. Qui suis-je ?', 'boule', 'La boule a seulement une surface courbe.'],
  ['Mes faces triangulaires se rejoignent en une pointe au-dessus de ma base. Qui suis-je ?', 'pyramide', 'La pyramide a une base et des faces triangulaires qui se rejoignent.'],
] as const;
const solidCounts = [
  ['Combien de sommets (de coins) a un cube ?', 8, [6, 12, 4], 'Le cube a 4 sommets en haut et 4 en bas : 8 sommets.'],
  ['Combien d’arêtes a un cube ?', 12, [6, 8, 10], 'Le cube a 4 arêtes en haut, 4 en bas et 4 debout : 12 arêtes.'],
  ['Combien de faces a un cube ?', 6, [4, 8, 12], 'Le cube a 6 faces carrées.'],
  ['Combien de sommets a une pyramide à base carrée ?', 5, [4, 6, 8], 'Elle a 4 sommets autour de la base et 1 pointe : 5 sommets.'],
  ['Combien d’arêtes a une pyramide à base carrée ?', 8, [4, 5, 6], 'Elle a 4 arêtes autour de la base et 4 qui montent vers la pointe : 8 arêtes.'],
  ['Combien de bases rondes a un cylindre ?', 2, [0, 1, 3], 'Le cylindre a une base ronde en haut et une en bas.'],
] as const;

export const geometry: ItemGenerator = (rng, level) => {
  if (level >= 3 && rng.int(0, 3) === 0) {
    const [clue, answer] = pick(rng, figureRiddles);
    return item('riddle', clue, answer, [...figures], 'Pense au nombre de côtés droits, à leur longueur et aux coins.', `C’est un ${answer}.`);
  }
  const form = pick(rng, level < 3 ? ['line', 'open', 'figure'] : ['line', 'open', 'figure', 'sides']);
  if (form === 'line') {
    const model = pick(rng, lines);
    const clues = ['elle va dans une seule direction', 'elle tourne sans former de coin', 'elle est formée de segments qui changent de direction', 'elle réunit des parties droites et courbes'];
    return item(form, 'De quel type de ligne s’agit-il ?', model, [...lines], 'Cherche les segments, les coins et les courbes.', `C’est une ${model} : ${clues[lines.indexOf(model)]}.`, { kind: 'math-model', model });
  }
  if (form === 'open') {
    const model = rng.int(0, 1) === 0 ? 'ouvert' : 'fermé';
    return item(form, 'Le contour est-il ouvert ou fermé ?', model, ['ouvert', 'fermé'], 'Suis le contour avec ton doigt. Les deux extrémités se touchent-elles ?', model === 'fermé' ? 'Le contour revient à son point de départ.' : 'On peut repérer deux extrémités séparées.', { kind: 'math-model', model });
  }
  const model = pick(rng, figures);
  const sides = { triangle: 3, carré: 4, rectangle: 4, losange: 4, cercle: 0 }[model];
  const properties = {
    triangle: 'Trois côtés droits se rejoignent en trois sommets.',
    carré: 'Les quatre côtés sont égaux et les coins sont droits.',
    rectangle: 'Les coins sont droits et les côtés opposés sont de même longueur.',
    losange: 'Les quatre côtés sont égaux et ses coins ne sont pas droits.',
    cercle: 'Le contour est courbe, sans côté droit ni sommet.',
  };
  const visual = { kind: 'math-model', model } as const;
  if (form === 'sides') return item(form, 'Combien de côtés droits vois-tu ?', sides, [0, 2, 3, 4], 'Compte seulement les segments droits du contour.', properties[model], visual);
  return item(form, 'Quel nom décrit le plus précisément cette figure ?', model, [...figures], 'Compte les côtés droits. Observe leur longueur et les coins.', properties[model], visual);
};

export const solidShapes: ItemGenerator = (rng, level) => {
  if (level >= 4 && rng.int(0, 4) === 0) {
    const [question, answer, wrong, explanation] = pick(rng, solidCounts);
    return item('count', question, answer, [...wrong], 'Imagine le solide dans ta main et compte une partie à la fois.', explanation);
  }
  if (rng.int(0, 3) === 0) {
    const pool = level >= 3 ? solidRiddles : solidRiddles.slice(0, 10);
    const [question, answer, explanation] = pick(rng, pool);
    return item('riddle', question, answer, [...solids], 'Pense aux faces plates, aux surfaces courbes et aux pointes.', explanation);
  }
  if (level >= 3 && rng.int(0, 3) === 0) {
    const base = pick(rng, ['carrée', 'rectangulaire', 'triangulaire'] as const);
    const sides = base === 'triangulaire' ? 3 : 4;
    const prism = rng.int(0, 1) === 0;
    const name = prism ? `Le prisme à base ${base}` : `La pyramide à base ${base}`;
    const faces = sides + (prism ? 2 : 1);
    const sidesDescription = prism ? `${sides} rectangles sur les côtés` : `${sides} triangles qui se rejoignent en une pointe`;
    const bases = prism ? 'deux bases identiques' : 'une seule base';
    if (level >= 4 && rng.int(0, 1) === 0) {
      return item('solid', `Combien de faces compte ${name.toLowerCase()} ?`, faces, [3, 4, 5, 6, 7], 'Compte les bases, puis une face latérale pour chaque côté de la base.', `${name} a ${bases} et ${sidesDescription}. Cela fait ${faces} faces.`);
    }
    const options = ['carrée', 'rectangulaire', 'triangulaire'].flatMap(shape => [`Le prisme à base ${shape}`, `La pyramide à base ${shape}`]);
    const baseDescription = prism ? `deux bases de forme ${base}` : `une base de forme ${base}`;
    return item('solid', `Quel solide possède ${baseDescription} et ${sidesDescription} ?`, name, options, 'Observe la forme de la base et vérifie si les faces latérales se rejoignent en une pointe.', `${name} a ${bases} et ${sidesDescription}.`);
  }
  if (level >= 2 && rng.int(0, 2) === 0) {
    const faces = pick(rng, [
      ['filet A', 'cube', 'Six carrés peuvent se replier pour former un cube.'],
      ['filet C', 'pyramide', 'Les triangles se referment autour de la base pour former une pyramide.'],
      ['filet D', 'prisme', 'Deux triangles forment les bases du prisme et trois rectangles les relient.'],
    ] as const);
    return item('net', 'Quel solide peut-on construire en pliant ce développement ?', faces[1], [...solids], 'Repère la forme des bases et les faces qui se replient autour.', faces[2], { kind: 'math-model', model: faces[0] });
  }
  const model = pick(rng, solids);
  const explanation = {
    cube: 'Ses six faces sont des carrés.',
    prisme: 'Il a deux bases triangulaires identiques et parallèles.',
    pyramide: 'Ses faces latérales triangulaires se rencontrent en une pointe.',
    cylindre: 'Il a deux bases circulaires et une surface courbe.',
    cône: 'Il a une base circulaire et une pointe.',
    boule: 'Sa surface est courbe dans toutes les directions.',
  }[model];
  return item('solid', 'Quel solide est représenté ?', model, [...solids], 'Observe les bases, les surfaces et les pointes.', explanation, { kind: 'math-model', model });
};

export const orientation: ItemGenerator = (rng, level) => {
  if (rng.int(0, 4) === 0) {
    const examples = [
      ['Lila glisse une graine dans un pot. Où se trouve la graine ?', 'À l’intérieur', 'La graine est dans le pot.'],
      ['Un arrosoir est posé hors de la remise. Où est l’arrosoir ?', 'À l’extérieur', 'Il se trouve hors de la remise.'],
      ['Les pots entourent un arbre. Où sont-ils par rapport à l’arbre ?', 'Autour', 'On en trouve de plusieurs côtés de l’arbre.'],
      ['Lila marche en tête du groupe sur le sentier. Où est-elle par rapport au groupe ?', 'Devant', 'Elle est à l’avant.'],
      ['Un vélo suit Lila sur le sentier. Où est le vélo par rapport à elle ?', 'Derrière', 'Le vélo vient après elle sur le chemin.'],
      ['Le manche d’une pelle est debout. Dans quel sens est-il placé ?', 'À la verticale', 'Le manche va de bas en haut.'],
      ['Une planche est posée à plat sur la table. Dans quel sens est-elle placée ?', 'À l’horizontale', 'La planche est parallèle au sol.'],
    ] as const;
    const [question, answer, explanation] = pick(rng, examples);
    const options = examples.map(example => example[1]);
    return item('position-vocabulary', question, answer, options, 'Imagine les objets dans la scène et place-les l’un par rapport à l’autre.', explanation);
  }
  const side = rng.int(0, 1) === 0 ? -1 : 1;
  const x = side === -1 ? rng.int(2, 3) : rng.int(1, 2);
  const y = rng.int(1, 3);
  const names = rng.shuffle(['Pommier', 'Étang', 'Grange', 'Rosier']);
  const landmarks = [
    { x: x + side, y: y - 1, label: names[0]! }, { x: x - side, y: y - 1, label: names[1]! },
    { x: x + side, y: y + 1, label: names[2]! }, { x: x - side, y: y + 1, label: names[3]! },
  ];
  const direction = side === -1 ? 'gauche' : 'droite';
  const visual: MathDiagram = { kind: 'math-map', start: [x, y], landmarks };
  if (level === 1) {
    return item('position', `Quel lieu est une case plus haut et une case à ${direction} du départ ?`, names[0]!, names, 'Pars de l’étoile et suis les lignes du quadrillage.', `En passant à la rangée du dessus et en allant à ${direction}, on arrive au lieu « ${names[0]} ».`, visual);
  }
  if (level >= 4 && rng.int(0, 1) === 0) {
    return item('coordinates', `Quel lieu est dans la colonne ${'ABCDE'[x + side]}, rangée ${y} ?`, names[0]!, names, 'Repère la colonne avec sa lettre et la rangée avec son numéro.', `La colonne et la rangée se croisent au lieu « ${names[0]} ».`, visual);
  }
  return item('route', `Depuis l’étoile, avance de deux cases à ${direction}, recule d’une case, puis monte d’une case. Où arrives-tu ?`, names[0]!, names, 'Fais chaque mouvement dans l’ordre. Commence sur l’étoile.', `Deux cases puis un retour font une case à ${direction}. Une case plus haut, c’est le lieu « ${names[0]} ».`, visual);
};

export const measure: ItemGenerator = (rng, level) => {
  const form = pick(rng, level === 1 ? ['measure', 'compare'] : ['measure', 'compare', 'unit', 'dimensions', 'convert']);
  const length = rng.int(3, 8);
  const nonzeroStart = Math.min(3, level - 1);
  if (form === 'unit') {
    const objects = [['la longueur d’une graine', 'centimètre'], ['la largeur d’un cahier, environ deux unités', 'décimètre'], ['la longueur d’une classe', 'mètre']];
    const [thing, unit] = pick(rng, objects) as [string, string];
    return item(form, `Quelle unité convient le mieux pour mesurer ${thing} ?`, unit, ['centimètre', 'décimètre', 'mètre'], 'Pense à une règle, à dix centimètres, puis à une très grande règle.', `Le ${unit} est le meilleur choix ici.`);
  }
  if (form === 'convert') {
    const n = rng.int(1, 8);
    const byMetre = level >= 3 && rng.int(0, 1) === 0;
    const factor = byMetre ? 100 : 10;
    const unit = byMetre ? 'm' : 'dm';
    if (level === 5 && rng.int(0, 1) === 0) {
      const cm = n * factor + rng.int(-1, 1) * 5;
      const answer = cm === n * factor ? 'Même longueur' : cm > n * factor ? 'Ruban B' : 'Ruban A';
      return item(form, `Le ruban A mesure ${n} ${unit}. Le ruban B mesure ${cm} cm. Quel ruban est le plus long ?`, answer, ['Ruban A', 'Ruban B', 'Même longueur'], 'Exprime les deux longueurs en centimètres avant de les comparer.', `Le ruban A mesure ${n * factor} cm et le ruban B mesure ${cm} cm. Réponse : ${answer}.`);
    }
    return item(form, `Combien de centimètres font ${n} ${unit} ?`, n * factor, numberChoices(n * factor, factor), 'Trouve d’abord combien de centimètres vaut une unité.', `1 ${unit} vaut ${factor} cm. ${n} ${unit} valent ${n * factor} cm.`);
  }
  if (form === 'dimensions') {
    return item(form, `La boîte mesure ${length} cm de longueur, ${length - 2} cm de largeur et ${length + 1} cm de hauteur. Quelle est sa largeur en centimètres ?`, length - 2, [length, length + 1, length + 2], 'Cherche le nombre donné pour le côté de gauche à droite sur la face avant.', `La largeur indiquée est ${length - 2} cm.`);
  }
  const segments = [{ label: 'Ruban A', from: nonzeroStart, to: length + nonzeroStart }];
  if (form === 'compare') {
    segments.push({ label: 'Ruban B', from: 1, to: length - 1 });
    return item(form, 'Quel ruban est le plus long ?', 'Ruban A', ['Ruban A', 'Ruban B', 'Même longueur'], 'Compare la distance entre le début et la fin de chaque ruban.', `Le ruban A mesure ${length} cm, contre ${length - 2} cm pour le ruban B.`, { kind: 'math-ruler', segments });
  }
  return item(form, 'Quelle est la longueur du ruban en centimètres ?', length, numberChoices(length), 'Compte les intervalles entre le début et la fin du ruban.', `${length + nonzeroStart} − ${nonzeroStart} = ${length} cm.`, { kind: 'math-ruler', segments });
};
