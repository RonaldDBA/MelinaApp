import type { Difficulty, ExerciseVisual, Rng } from '@melina/shared';

export interface LanguageTask {
  tag: string;
  prompt: string;
  answer: string;
  wrong: readonly string[];
  hint: string;
  explanation: string;
  visual?: ExerciseVisual;
  say?: string;
  sayChoices?: boolean;
}

export type LanguageGenerator = (rng: Rng, level: Difficulty) => LanguageTask;

const nouns = [
  ['chat', 'chatte', 'petit', 'petite'], ['chien', 'chienne', 'brun', 'brune'],
  ['lapin', 'lapine', 'blanc', 'blanche'], ['ami', 'amie', 'favori', 'favorite'],
  ['voisin', 'voisine', 'content', 'contente'], ['ruban', 'corde', 'long', 'longue'],
  ['sac', 'poche', 'vert', 'verte'], ['gilet', 'veste', 'doux', 'douce'],
  ['camion', 'voiture', 'bleu', 'bleue'], ['panier', 'boîte', 'joli', 'jolie'],
  ['renard', 'renarde', 'malin', 'maligne'], ['poussin', 'poule', 'jaune', 'jaune'],
] as const;

export const agreement: LanguageGenerator = (rng, level) => {
  const [masc, fem, adjective, feminine] = rng.pick(nouns);
  if (level === 1) {
    const female = rng.pick([true, false]);
    const noun = female ? fem : masc;
    const answer = female ? 'une' : 'un';
    return { tag: 'determinant', prompt: `Quel déterminant complète « ___ ${noun} » ?`, answer, wrong: [female ? 'un' : 'une', 'des'], hint: 'Le nom est au singulier. Essaie de dire le petit groupe à voix haute.', explanation: `On dit « ${answer} ${noun} ». Ici, « ${noun} » est ${female ? 'féminin' : 'masculin'}.` };
  }
  if (level === 2 || (level >= 4 && rng.int(0, 2) === 0)) {
    const answer = `${fem} ${feminine}`;
    return { tag: 'feminine', prompt: `Quel groupe peut suivre le déterminant « une » ?`, answer, wrong: [`${masc} ${adjective}`, `${fem}s ${feminine}s`, ...(adjective === feminine ? [] : [`${fem} ${adjective}`])], hint: '« Une » annonce un nom féminin singulier. Accorde le mot qui décrit le nom.', explanation: `On écrit « une ${answer} ». Avec « ${fem} », l’adjectif prend la forme « ${feminine} ».`, visual: { kind: 'text', title: 'Au féminin singulier', paragraphs: [`un ${masc} ${adjective}`] } };
  }
  const female = rng.pick([true, false]);
  const noun = female ? fem : masc;
  const adj = female ? feminine : adjective;
  const answer = `${noun}s ${adj}s`;
  return { tag: 'group-agreement', prompt: `Mets au pluriel « ${female ? 'une' : 'un'} ${noun} ${adj} ». Quel groupe peut suivre « des » ?`, answer, wrong: [`${noun} ${adj}`, `${noun}s ${adj}`, `${noun} ${adj}s`], hint: 'Avec « des », vérifie les marques du pluriel sur le nom et sur l’adjectif.', explanation: `On écrit « des ${answer} ». Le nom et l’adjectif prennent tous les deux la marque du pluriel.` };
};

const verbs = [
  ['aimer', ['aime', 'aimes', 'aime', 'aimons', 'aimez', 'aiment'], 'les histoires'],
  ['aller', ['vais', 'vas', 'va', 'allons', 'allez', 'vont'], 'au jardin'],
  ['avoir', ['ai', 'as', 'a', 'avons', 'avez', 'ont'], 'un panier'],
  ['dire', ['dis', 'dis', 'dit', 'disons', 'dites', 'disent'], 'merci'],
  ['être', ['suis', 'es', 'est', 'sommes', 'êtes', 'sont'], 'dans la cour'],
  ['faire', ['fais', 'fais', 'fait', 'faisons', 'faites', 'font'], 'un dessin'],
] as const;
const pronouns = ['je', 'tu', 'il', 'nous', 'vous', 'ils'] as const;

export const present: LanguageGenerator = (rng, level) => {
  const [verb, forms, tail] = rng.pick(level === 1 ? [verbs[0], verbs[2], verbs[4]] : verbs);
  const index = rng.int(0, level === 1 ? 2 : 5);
  const pronoun = pronouns[index]!;
  const answer = forms[index]!;
  const lead = index === 0 && /^[aeiouê]/.test(answer) ? 'J’' : `${pronoun[0]!.toUpperCase()}${pronoun.slice(1)} `;
  if (level >= 3 && rng.int(0, 2) === 0) {
    const marked = lead.startsWith('J’') ? `Je n’${answer}` : `${lead}${/^[aeiouê]/.test(answer) ? 'n’' : 'ne '}${answer}`;
    return { tag: 'find-verb', prompt: 'Quel mot est le verbe dans cette phrase ?', answer, wrong: ['pas', ...tail.split(' ').filter(word => word.length >= 3)], hint: 'Regarde quel mot est encadré par « ne » ou « n’ » et « pas ».', explanation: `« ${answer} » est le verbe. Il est placé entre les deux marques de négation.`, visual: { kind: 'text', title: 'La phrase', paragraphs: [`${marked} pas ${tail}.`] } };
  }
  if (level >= 4 && rng.int(0, 2) === 0) {
    const phrases = ['Moi', 'Toi', 'Milo', 'Lila et moi', 'Léa et toi', 'Milo et Jules'];
    const subject = phrases[index]!;
    return { tag: `present-${verb}`, prompt: `Quel petit mot peut reprendre « ${subject} » dans une phrase avec le verbe « ${verb} » ?`,
      answer: pronoun, wrong: pronouns.filter(option => option !== pronoun), hint: 'Demande-toi qui parle et combien de personnes sont désignées.',
      explanation: `On reprend « ${subject} » avec « ${pronoun} ». On peut dire « ${lead}${answer} ${tail}. »` };
  }
  return { tag: `present-${verb}`, prompt: `Complète la phrase avec le verbe « ${verb} » au présent.`, answer, wrong: forms.filter(form => form !== answer), hint: `Repère le pronom « ${pronoun} » et relis la phrase en essayant chaque forme.`, explanation: `Avec « ${pronoun} », on écrit « ${lead}${answer} ${tail}. »`, visual: { kind: 'text', title: 'Aujourd’hui', paragraphs: [`${lead}___ ${tail}.`] } };
};

const spellings = [
  ['soft-g', 'On boit de l’oran__ade.', 'ge', ['g', 'gu', 'j'], 'Pour garder le son de « girafe » devant a ou o, on ajoute un e après g.', 'orangeade'],
  ['hard-g', 'La __itare est dans son étui.', 'gu', ['g', 'ge', 'j'], 'Devant i ou e, « gu » garde le son de « gant ».', 'guitare'],
  ['hard-g', 'Les enfants font une __irlande.', 'gu', ['g', 'ge', 'j'], 'Devant i ou e, « gu » garde le son de « gant ».', 'guirlande'],
  ['soft-c', 'Le gar__on lance le ballon.', 'ç', ['c', 's', 'z'], 'La cédille donne le son s à la lettre c devant a, o ou u.', 'garçon'],
  ['soft-c', 'Nous tra__ons une ligne.', 'ç', ['c', 's', 'z'], 'La cédille donne le son s à la lettre c devant a, o ou u.', 'traçons'],
  ['hard-c', 'On range les livres dans un sa__.', 'c', ['ç', 's', 'z'], 'Le dernier son de « sac » se prononce comme le premier de « cube ».', 'sac'],
  ['double-s', 'Un poi__on nage dans l’étang.', 'ss', ['s', 'z', 'c'], 'Entre deux voyelles, « ss » donne le son de « soleil ».', 'poisson'],
  ['single-s', 'La mai__on a une porte bleue.', 's', ['ss', 'ç', 'c'], 'Entre deux voyelles, un seul s peut donner le son de « zèbre ».', 'maison'],
  ['accent', 'Le b__b__ dort.', 'é · é', ['e · e', 'è · è', 'é · è'], 'Le son « é » de « été » s’écrit avec deux accents aigus dans ce mot.', 'bébé'],
  ['accent', 'Je prête ma r__gle à Léa.', 'è', ['é', 'e', 'à'], 'Dans « règle », le e prend un accent grave.', 'règle'],
  ['diaeresis', 'Elle mange un fruit appelé ma__s.', 'ï', ['i', 'î', 'é'], 'Le tréma signale que les deux voyelles se prononcent séparément.', 'maïs'],
  ['apostrophe', 'Nous regardons __ arbre.', 'l’', ['le', 'la', 'les'], 'Devant une voyelle, « le » ou « la » devient « l’ » dans cet exemple.', 'l’arbre'],
  ['apostrophe', '__ écoute les oiseaux.', 'J’', ['Je', 'Tu', 'Ils'], 'Devant le e d’« écoute », « je » devient « j’ ».', 'J’écoute'],
] as const;

export const spellingRules: LanguageGenerator = (rng, level) => {
  if (level >= 3 && rng.int(0, 3) === 0) {
    const [sentence, answer, without, double] = rng.pick([
      ['Maman me dit : « ___ un crayon. »', 'Donne-moi', 'Donne moi', 'Donnemoi'],
      ['Je dis à Jules : « ___ deux pas. »', 'Recule de', 'Recule-de', 'Reculede'],
      ['Je parle à mon ami : « ___ la boîte. »', 'Passe-moi', 'Passe moi', 'Passemoi'],
      ['La bibliothécaire dit : « ___ la page. »', 'Montre-moi', 'Montre moi', 'Montremoi'],
    ] as const);
    return { tag: 'hyphen', prompt: `Choisis la bonne écriture. ${sentence}`, answer, wrong: [without, double], hint: 'Vérifie si « moi » est placé juste après un verbe qui donne un ordre.', explanation: `On écrit « ${answer} ». Après ce type de verbe, on relie « moi » au verbe par un trait d’union. Dans « recule de », « de » reste séparé.` };
  }
  const [tag, sentence, answer, wrong, hint, word] = rng.pick(level <= 2 ? spellings.filter(([type]) => type !== 'diaeresis') : spellings);
  return { tag, prompt: `Choisis ce qui complète la phrase. ${sentence}`, answer, wrong, hint, explanation: `On écrit « ${word} ». ${hint}` };
};

const lexiconRows = [
  ['chat', 'chaton', 'chien', 'poisson'], ['petit', 'petite', 'grand', 'court'],
  ['lait', 'laitier', 'sucre', 'jus'], ['grand', 'grande', 'petit', 'court'],
  ['dent', 'dentiste', 'doigt', 'main'], ['vert', 'verte', 'jaune', 'brun'],
  ['bois', 'boisé', 'herbe', 'terre'], ['chant', 'chanter', 'danse', 'musique'],
  ['renard', 'renarde', 'hibou', 'souris'], ['bord', 'bordure', 'coin', 'ligne'],
] as const;
const proper = [['Léa', 'fille', 'école', 'cour'], ['Montréal', 'ville', 'rue', 'pont'], ['Émile', 'garçon', 'ami', 'cahier'], ['Toronto', 'quartier', 'bâtiment', 'parc'], ['Zoé', 'enfant', 'chat', 'classe'], ['Lévis', 'route', 'autobus', 'maison']] as const;

export const vocabulary: LanguageGenerator = (rng, level) => {
  const mode = rng.int(0, level === 1 ? 1 : 2);
  if (mode === 0) {
    const [answer, ...wrong] = rng.pick(proper);
    return { tag: 'proper-name', prompt: 'Quel nom désigne une personne ou un lieu précis et prend une majuscule ?', answer, wrong, hint: 'Un prénom ou le nom d’une ville désigne quelqu’un ou un endroit précis.', explanation: `« ${answer} » est un nom propre. Il commence par une majuscule.` };
  }
  const [word, family, noun1, noun2] = rng.pick(lexiconRows);
  if (mode === 2) {
    const last = Array.from(word).at(-1)!;
    return { tag: 'silent-letter', prompt: `Dans « ${word} », quelle lettre finale est muette ? Le mot « ${family} » peut t’aider.`, answer: last, wrong: ['d', 't', 's', 'n'].filter(letter => letter !== last), hint: 'Prononce le mot de la famille et compare sa partie commune avec le premier mot.', explanation: `Le mot « ${family} » aide à retrouver le « ${last} » final de « ${word} ».` };
  }
  return { tag: 'word-family', prompt: `Quel mot est de la même famille que « ${word} » ?`, answer: family, wrong: [noun1, noun2], hint: 'Cherche une partie commune et un lien de sens.', explanation: `« ${word} » et « ${family} » ont une partie commune et un sens lié.` };
};

const scenes = [
  ['Lila', 'arrose les fleurs'], ['Milo', 'ouvre la porte'], ['Émile', 'range le livre'], ['Léa', 'dessine un bateau'],
  ['Zoé', 'cherche son chapeau'], ['Hugo', 'écoute la pluie'], ['Noé', 'attrape une balle'], ['Maya', 'lave les raisins'],
  ['Sara', 'plante une graine'], ['Jules', 'apporte son crayon'], ['Amir', 'aime les pommes'], ['Alice', 'observe les oiseaux'],
] as const;

export const sentences: LanguageGenerator = (rng, level) => {
  const [who, action] = rng.pick(scenes);
  const [verb, ...rest] = action.split(' ');
  const tail = rest.join(' ');
  const affirmative = `${who} ${action}.`;
  if (level >= 4 && rng.int(0, 3) === 0) {
    const group = `${who === 'Amir' || who === 'Émile' || who === 'Hugo' || who === 'Jules' || who === 'Milo' || who === 'Noé' ? 'Il' : 'Elle'} ${action}`;
    return { tag: 'sentence-revision', prompt: 'Relis les phrases. Laquelle commence par une majuscule et se termine par un point ?', answer: `${group}.`,
      wrong: [group, `${group[0]!.toLowerCase()}${group.slice(1)}.`, `${group[0]!.toLowerCase()}${group.slice(1)}`],
      hint: 'Vérifie la première lettre et regarde juste après le dernier mot.', explanation: 'Une phrase qui raconte quelque chose commence par une majuscule et peut se terminer par un point.' };
  }
  if (level === 1 || rng.int(0, 2) === 0) {
    return { tag: 'word-order', prompt: 'Mets les mots dans l’ordre pour former une phrase.', answer: affirmative, wrong: [`${who} ${tail} ${verb}.`, `${tail} ${verb} ${who}.`, `${verb} ${who} ${tail}.`], hint: 'Commence par dire de qui on parle, puis ce que cette personne fait.', explanation: `La phrase commence par « ${who} ». Ensuite, on dit ce qu’elle ou il fait.`, visual: { kind: 'text', title: 'Les groupes de mots', paragraphs: [rng.shuffle([who, verb!, tail]).join('  /  ')] } };
  }
  const negative = /^[aeiou]/.test(verb!) ? 'n’' : 'ne ';
  const answer = `${who} ${negative}${verb} pas ${tail}.`;
  return { tag: 'negative-sentence', prompt: 'Quelle est la forme négative de cette phrase ?', answer, wrong: [affirmative, `${who} ${verb} pas ${tail}.`, `${who} ${negative}${verb} ${tail}.`], hint: 'Place « ne » ou « n’ » avant le verbe et « pas » juste après.', explanation: `Les marques de négation entourent le verbe « ${verb} » dans la phrase « ${answer} »`, visual: { kind: 'text', title: 'La phrase de départ', paragraphs: [affirmative] } };
};

const stories = [
  ['La mitaine', 'Léa part jouer dans la neige.', 'Elle voit qu’il lui manque une mitaine. Elle cherche près du banc.', 'Elle retrouve sa mitaine sous le banc.'],
  ['La plante', 'Noé dépose une graine dans un pot.', 'Chaque matin, il verse un peu d’eau sur la terre.', 'Une petite feuille apparaît dans le pot.'],
  ['Le ballon', 'Maya apporte un ballon dans la cour.', 'Le ballon roule derrière une boîte. Son ami déplace la boîte.', 'Ils reprennent leur jeu avec le ballon.'],
  ['Le dessin', 'Hugo prépare un dessin pour sa sœur.', 'Il manque de bleu. Zoé lui prête un crayon.', 'Hugo offre le dessin terminé à sa sœur.'],
  ['La flaque', 'Jules sort après la pluie.', 'Il veut traverser une flaque et pose un pied sur une pierre.', 'Il arrive de l’autre côté avec les pieds secs.'],
  ['Le panier', 'Milo prépare un panier de fruits.', 'Une pomme tombe. Il la ramasse et lave la pomme.', 'Il partage les fruits avec ses amis.'],
  ['Le cerf-volant', 'Sara apporte un cerf-volant au parc.', 'Le vent tombe. Sara attend avec son père.', 'Le vent revient et le cerf-volant monte.'],
  ['Les livres', 'Amir emprunte deux livres.', 'Il en ouvre un à la maison et le lit avec sa mère.', 'Le lendemain, il raconte son passage préféré.'],
  ['Le bateau', 'Alice plie un bateau en papier.', 'Elle le pose dans l’eau. Il penche d’un côté.', 'Elle déplace le bateau et il flotte bien.'],
  ['La cloche', 'Émile joue dans la cour.', 'La cloche sonne. Il range le ballon avec son ami.', 'La classe commence.'],
] as const;

export const reading: LanguageGenerator = (rng, level) => {
  const [title, first, middle, last] = rng.pick(stories);
  const paragraphs = [first, middle, last];
  if (level >= 4 && rng.int(0, 2) === 0) {
    return { tag: 'reading-clues', prompt: 'Quel titre correspond le mieux à ce récit ?', answer: title,
      wrong: rng.shuffle(stories.map(([other]) => other).filter(other => other !== title)).slice(0, 2), hint: 'Relis le récit et repère l’objet ou l’événement qui relie plusieurs passages.',
      explanation: `« ${title} » annonce le sujet du récit. Relis le début et la fin pour retrouver les indices.`, visual: { kind: 'text', title: 'Le récit', paragraphs } };
  }
  const part = level === 1 ? rng.pick([0, 2]) : rng.int(0, 2);
  const positions = ['au début', 'au milieu', 'à la fin'];
  return { tag: 'story-order', prompt: `Quel événement se passe ${positions[part]} de l’histoire ?`, answer: paragraphs[part]!, wrong: paragraphs.filter((_, index) => index !== part), hint: 'Relis le passage demandé. Cherche ce qui lance l’action, ce qui arrive ensuite ou comment elle se termine.', explanation: `C’est ${positions[part]} du récit : « ${paragraphs[part]} »`, visual: { kind: 'text', title, paragraphs } };
};
