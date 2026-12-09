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
  ['sac', 'poche', 'vert', 'verte'], ['gilet', 'veste', 'chaud', 'chaude'],
  ['camion', 'voiture', 'bleu', 'bleue'], ['panier', 'boîte', 'joli', 'jolie'],
  ['renard', 'renarde', 'malin', 'maligne'], ['poussin', 'poule', 'jaune', 'jaune'],
  // every noun and adjective below takes a plain «s» in the plural (the generator adds it)
  ['cousin', 'cousine', 'gentil', 'gentille'], ['marchand', 'marchande', 'souriant', 'souriante'],
  ['loup', 'louve', 'fort', 'forte'], ['canard', 'cane', 'mouillé', 'mouillée'],
  ['crayon', 'efface', 'neuf', 'neuve'], ['chandail', 'tuque', 'rayé', 'rayée'],
  ['soulier', 'botte', 'noir', 'noire'], ['jardin', 'cour', 'fleuri', 'fleurie'],
  ['vélo', 'trottinette', 'léger', 'légère'], ['dessin', 'peinture', 'coloré', 'colorée'],
  ['biscuit', 'tarte', 'sucré', 'sucrée'], ['arbre', 'branche', 'haut', 'haute'],
  ['jouet', 'poupée', 'préféré', 'préférée'], ['oncle', 'tante', 'patient', 'patiente'],
  ['écureuil', 'marmotte', 'gourmand', 'gourmande'], ['lion', 'lionne', 'endormi', 'endormie'],
  ['chanteur', 'chanteuse', 'amusant', 'amusante'], ['patineur', 'patineuse', 'prudent', 'prudente'],
  ['bol', 'tasse', 'plein', 'pleine'], ['pain', 'brioche', 'doré', 'dorée'],
  ['fruit', 'pomme', 'mûr', 'mûre'], ['foulard', 'mitaine', 'tricoté', 'tricotée'],
  ['gardien', 'gardienne', 'attentif', 'attentive'], ['champion', 'championne', 'fier', 'fière'],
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
  ['soft-g', 'Le pi__on picore des graines.', 'ge', ['g', 'gu', 'j'], 'Pour garder le son de « girafe » devant a ou o, on ajoute un e après g.', 'pigeon'],
  ['soft-g', 'Nous man__ons une soupe chaude.', 'ge', ['g', 'gu', 'j'], 'Pour garder le son de « girafe » devant a ou o, on ajoute un e après g.', 'mangeons'],
  ['soft-g', 'Arthur fait un plon__on dans le lac.', 'ge', ['g', 'gu', 'j'], 'Pour garder le son de « girafe » devant a ou o, on ajoute un e après g.', 'plongeon'],
  ['hard-g', 'Une __êpe vole près des fleurs.', 'gu', ['g', 'ge', 'j'], 'Devant i ou e, « gu » garde le son de « gant ».', 'guêpe'],
  ['hard-g', 'La ba__e brille au doigt de tante Julie.', 'gu', ['g', 'ge', 'j'], 'Devant i ou e, « gu » garde le son de « gant ».', 'bague'],
  ['hard-g', 'Après la course, Théo est fati__é.', 'gu', ['g', 'ge', 'j'], 'Devant i ou e, « gu » garde le son de « gant ».', 'fatigué'],
  ['soft-c', 'Charlotte apprend sa le__on de piano.', 'ç', ['c', 's', 'z'], 'La cédille donne le son s à la lettre c devant a, o ou u.', 'leçon'],
  ['soft-c', 'Le gla__on fond dans mon verre.', 'ç', ['c', 's', 'z'], 'La cédille donne le son s à la lettre c devant a, o ou u.', 'glaçon'],
  ['soft-c', 'Nathan a re__u une carte de sa grand-mère.', 'ç', ['c', 's', 'z'], 'La cédille donne le son s à la lettre c devant a, o ou u.', 'reçu'],
  ['hard-c', 'Le __anard nage sur l’étang.', 'c', ['ç', 's', 'z'], 'Devant a, o ou u, la lettre c sans cédille garde le son de « cube ».', 'canard'],
  ['hard-c', 'La __olle tient les deux feuilles ensemble.', 'c', ['ç', 's', 'z'], 'Devant a, o ou u, la lettre c sans cédille garde le son de « cube ».', 'colle'],
  ['hard-c', 'Juliette mange un __ornet de crème glacée.', 'c', ['ç', 's', 'z'], 'Devant a, o ou u, la lettre c sans cédille garde le son de « cube ».', 'cornet'],
  ['double-s', 'Ma chau__ure est bien attachée.', 'ss', ['s', 'z', 'c'], 'Entre deux voyelles, « ss » donne le son de « soleil ».', 'chaussure'],
  ['double-s', 'Grand-papa boit une boi__on chaude.', 'ss', ['s', 'z', 'c'], 'Entre deux voyelles, « ss » donne le son de « soleil ».', 'boisson'],
  ['double-s', 'On met de la ca__onade sur le gruau.', 'ss', ['s', 'z', 'c'], 'Entre deux voyelles, « ss » donne le son de « soleil ».', 'cassonade'],
  ['single-s', 'Une ro__e pousse dans le jardin.', 's', ['ss', 'ç', 'c'], 'Entre deux voyelles, un seul s peut donner le son de « zèbre ».', 'rose'],
  ['single-s', 'Olivia cueille une ceri__e.', 's', ['ss', 'ç', 'c'], 'Entre deux voyelles, un seul s peut donner le son de « zèbre ».', 'cerise'],
  ['accent', 'La f__te de Gabriel est demain.', 'ê', ['é', 'è', 'e'], 'Dans « fête », le e prend un accent circonflexe.', 'fête'],
  ['accent', 'Mon p__re prépare le souper.', 'è', ['é', 'e', 'ê'], 'Dans « père », le e prend un accent grave.', 'père'],
  ['accent', 'Une __toile brille dans le ciel.', 'é', ['è', 'e', 'ê'], 'Dans « étoile », le e du début prend un accent aigu.', 'étoile'],
  ['accent', 'Nous allons __ la plage.', 'à', ['a', 'as'], 'Ici, on ne peut pas dire « avait » à la place : « à » prend un accent grave.', 'à la plage'],
  ['diaeresis', 'Le sapin de No__l brille dans le salon.', 'ë', ['e', 'é', 'è'], 'Le tréma signale que les deux voyelles se prononcent séparément.', 'Noël'],
  ['apostrophe', 'Je verse de __ eau dans le vase.', 'l’', ['le', 'la', 'les'], 'Devant une voyelle, « le » ou « la » devient « l’ » dans cet exemple.', 'l’eau'],
  ['apostrophe', 'Samuel __ aime pas le bruit.', 'n’', ['ne', 'n', 'ni'], 'Devant le a d’« aime », « ne » devient « n’ ».', 'n’aime'],
] as const;

export const spellingRules: LanguageGenerator = (rng, level) => {
  if (level >= 3 && rng.int(0, 3) === 0) {
    const [sentence, answer, without, double] = rng.pick([
      ['Maman me dit : « ___ un crayon. »', 'Donne-moi', 'Donne moi', 'Donnemoi'],
      ['Je dis à Jules : « ___ deux pas. »', 'Recule de', 'Recule-de', 'Reculede'],
      ['Je parle à mon ami : « ___ la boîte. »', 'Passe-moi', 'Passe moi', 'Passemoi'],
      ['La bibliothécaire dit : « ___ la page. »', 'Montre-moi', 'Montre moi', 'Montremoi'],
      ['Je demande à Laurence : « ___ à porter le sac. »', 'Aide-moi', 'Aide moi', 'Aidemoi'],
      ['Je dis à mon frère : « ___ au coin de la rue. »', 'Attends-moi', 'Attends moi', 'Attendsmoi'],
      ['Je demande à Rosalie : « ___ ton efface, s’il te plaît. »', 'Prête-moi', 'Prête moi', 'Prêtemoi'],
      ['La guide dit aux enfants : « ___ dans le sentier. »', 'Suivez-moi', 'Suivez moi', 'Suivezmoi'],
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
  // each word ends with a silent d, t or s that the family member makes heard
  ['sport', 'sportif', 'jeu', 'ballon'], ['gris', 'grise', 'rose', 'noir'],
  ['rond', 'ronde', 'carré', 'ligne'], ['froid', 'froide', 'neige', 'hiver'],
  ['chaud', 'chaude', 'soleil', 'été'], ['bavard', 'bavarde', 'calme', 'silence'],
  ['saut', 'sauter', 'course', 'marche'], ['tricot', 'tricoter', 'bouton', 'tissu'],
  ['blond', 'blonde', 'roux', 'brun'], ['lourd', 'lourde', 'léger', 'mince'],
  ['gourmand', 'gourmandise', 'repas', 'faim'], ['repos', 'reposer', 'lit', 'nuit'],
  ['regard', 'regarder', 'œil', 'lunettes'], ['début', 'débuter', 'fin', 'milieu'],
  ['art', 'artiste', 'musée', 'tableau'], ['toit', 'toiture', 'mur', 'fenêtre'],
  ['gros', 'grosse', 'mince', 'petit'], ['lent', 'lente', 'vite', 'rapide'],
  ['vent', 'venteux', 'pluie', 'nuage'], ['chocolat', 'chocolatier', 'bonbon', 'gâteau'],
] as const;
const proper = [
  ['Léa', 'fille', 'école', 'cour'], ['Montréal', 'ville', 'rue', 'pont'], ['Émile', 'garçon', 'ami', 'cahier'], ['Toronto', 'quartier', 'bâtiment', 'parc'], ['Zoé', 'enfant', 'chat', 'classe'], ['Lévis', 'route', 'autobus', 'maison'],
  ['Québec', 'ville', 'fleuve', 'château'], ['Gaspésie', 'région', 'mer', 'phare'], ['Rosalie', 'fille', 'sœur', 'pupitre'], ['Saguenay', 'rivière', 'montagne', 'bateau'],
  ['Olivier', 'garçon', 'cousin', 'vélo'], ['Sherbrooke', 'lac', 'parc', 'quartier'], ['Félix', 'frère', 'ami', 'tuque'], ['Trois-Rivières', 'pont', 'fleuve', 'quai'],
  ['Béatrice', 'voisine', 'grand-mère', 'jardin'], ['Tadoussac', 'baleine', 'village', 'dune'],
] as const;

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
  ['Le bonhomme de neige', 'Rosalie roule une grosse boule de neige dans la cour.', 'Son frère l’aide à poser une boule plus petite sur le dessus.', 'Ils ajoutent une carotte et une tuque. Le bonhomme est terminé.'],
  ['La cabane à sucre', 'Olivier arrive à la cabane à sucre avec sa famille.', 'On verse de la tire d’érable chaude sur la neige.', 'Olivier enroule la tire sur un bâton et la goûte.'],
  ['La patinoire', 'Clara attache ses patins près de la patinoire.', 'Elle avance lentement en tenant la main de sa tante.', 'Bientôt, elle fait un tour toute seule.'],
  ['Les feuilles d’automne', 'Mathis prend un râteau dans le cabanon.', 'Il ramasse les feuilles rouges et jaunes en un gros tas.', 'Il saute dans le tas en riant.'],
  ['La lettre', 'Juliette écrit une lettre à son grand-père.', 'Elle colle un timbre et dépose la lettre dans la boîte aux lettres.', 'Quelques jours plus tard, son grand-père l’appelle pour la remercier.'],
  ['Le pique-nique', 'Xavier prépare des sandwichs avec son père.', 'Ils étendent une nappe sur l’herbe du parc.', 'Ils mangent ensemble à l’ombre d’un arbre.'],
  ['Le chaton', 'Béatrice entend un petit miaulement dans le jardin.', 'Elle regarde sous la galerie et trouve le chaton de la voisine.', 'Elle rapporte le chaton à la voisine, qui la remercie.'],
  ['Le gâteau', 'Félix et sa mère sortent la farine, les œufs et le sucre.', 'Ils mélangent tout et mettent le gâteau au four.', 'Le soir, toute la famille partage le gâteau.'],
  ['Le château de sable', 'Éloïse arrive à la plage avec une pelle et un seau.', 'Elle construit un château de sable avec trois tours.', 'Elle décore son château avec des coquillages.'],
  ['Le marché', 'Raphaël va au marché avec sa grand-mère.', 'Ils choisissent des fraises et des carottes.', 'À la maison, ils lavent les fraises pour la collation.'],
  ['L’autobus', 'Charlie attend l’autobus scolaire au coin de la rue.', 'L’autobus arrive. Charlie monte et s’assoit près de son amie.', 'L’autobus s’arrête devant l’école et les enfants descendent.'],
  ['La cabane d’oiseaux', 'Gabriel et son oncle construisent une cabane d’oiseaux.', 'Ils l’accrochent à une branche du pommier.', 'Le lendemain, une mésange vient s’y poser.'],
  ['La dent', 'Maëlle sent qu’une de ses dents bouge.', 'Au souper, la dent tombe dans sa serviette.', 'Le soir, elle met la dent sous son oreiller.'],
  ['Le casse-tête', 'Samuel vide une boîte de casse-tête sur la table.', 'Il place d’abord les pièces du bord. Sa sœur l’aide pour le ciel.', 'Il pose la dernière pièce et admire l’image.'],
  ['La glissade', 'Alexis monte en haut de la côte avec son traîneau.', 'Il s’assoit sur le traîneau et glisse jusqu’en bas.', 'Il remonte la côte pour glisser encore une fois.'],
  ['La piscine', 'Léonie met son maillot pour aller à la piscine.', 'Elle nage d’un bout à l’autre avec sa planche.', 'Après la baignade, elle se sèche avec une grande serviette.'],
  ['Le spectacle', 'La classe de Florence prépare un spectacle de chansons.', 'Pendant des semaines, les élèves répètent chaque matin.', 'Le jour du spectacle, les parents applaudissent.'],
  ['La promenade du chien', 'William attache la laisse au collier de son chien.', 'Ils marchent jusqu’au parc et le chien renifle les arbres.', 'De retour à la maison, le chien boit de l’eau et se couche.'],
  ['Le parapluie', 'Il commence à pleuvoir quand Inès sort de l’école.', 'Son amie Chloé ouvre un grand parapluie et le partage avec elle.', 'Elles marchent ensemble jusqu’à la maison, bien au sec.'],
  ['Le verger', 'Antoine va au verger avec sa famille.', 'Il cueille des pommes et remplit un grand sac.', 'Le soir, son père prépare une compote avec les pommes.'],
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
