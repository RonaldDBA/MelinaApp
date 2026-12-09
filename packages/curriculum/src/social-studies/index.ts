import type { Difficulty, ExerciseInstance, ExerciseVisual, Rng, SkillDefinition, SocialStudiesSpec } from '@melina/shared';
import type { GameDefinition } from '../games';
import { chronology, dossiers } from './dossiers';
import { geography } from './geography';

type Grade = SocialStudiesSpec['grade'];
export type Task = {
  tag: string;
  question: string;
  answer: string;
  choices: readonly string[];
  hint: string;
  explanation: string;
  visual?: ExerciseVisual;
  board?: SocialStudiesSpec['board'];
};

const chapters: Record<Grade, string> = {
  1: 'Mes repères', 2: 'Notre quartier, ici et autrefois', 3: 'Territoires et sociétés vers 1500',
  4: 'La Nouvelle-France et ses voisins', 5: 'Le Canada de 1820 et le Québec de 1905', 6: 'Le Québec vers 1980 et la diversité des territoires',
};
const grades = [1, 2, 3, 4, 5, 6] as const;
const skillId = (grade: Grade) => `social.grade-${grade}`;
export const socialSkills: SkillDefinition[] = grades.map(grade => ({
  id: skillId(grade), version: 1, subject: 'social-studies', cycle: grade <= 2 ? 1 : grade <= 4 ? 2 : 3, grade,
  title: `Univers social · ${grade === 1 ? '1re' : `${grade}e`} année`, titleFr: chapters[grade], description: chapters[grade],
  prerequisites: [], exerciseTypes: [], curriculumRef: 'Québec · Progression en géographie, histoire et éducation à la citoyenneté',
  reviewStatus: 'to-validate',
  levels: grade <= 2
    ? { 1: 'Observer le quartier', 2: 'Repérer les points de référence', 3: 'Lire un trajet', 4: 'Interpréter des indices', 5: 'Comparer et se repérer' }
    : { 1: 'Lire un dossier illustré par des repères', 2: 'Mobiliser les indices', 3: 'Se repérer dans le temps', 4: 'Comparer des documents', 5: 'Situer des changements' },
}));

const places = [
  ['École', '🏫', 'suivre un cours'], ['Bibliothèque', '📚', 'rendre un livre emprunté'], ['Parc', '🛝', 'jouer dehors sur la glissade'],
  ['Épicerie', '🛒', 'acheter du pain et des pommes'], ['Arrêt d’autobus', '🚏', 'attendre l’autobus'], ['Clinique', '🩺', 'voir un médecin'],
  ['Bureau de poste', '📮', 'envoyer un colis par la poste'], ['Piscine', '🏊', 'prendre un cours de natation'],
] as const;
const cells = [0, 1, 2, 3, 5, 6, 7, 8];
const directionText = (distance: number, negative: string, positive: string) => `${Math.abs(distance)} ${Math.abs(distance) === 1 ? 'case' : 'cases'} ${distance < 0 ? negative : positive}`;

function neighbourhood(rng: Rng, grade: 1 | 2, difficulty: Difficulty): Task {
  const landmarks = rng.shuffle(places).map(([name, icon], index) => ({ name, icon, cell: cells[index]! }));
  const route = grade === 1 || difficulty >= 2 ? rng.int(0, difficulty === 1 ? 1 : 2) : 0;
  const possible = route === 2 && difficulty >= 3 ? landmarks.filter(place => place.cell % 2 === 0) : landmarks.filter(place => place.cell % 2 === 1);
  const destination = rng.pick(grade === 1 && difficulty >= 2 || route !== 0 ? possible : landmarks);
  const activity = places.find(([name]) => name === destination.name)![2];
  const board = { kind: 'neighbourhood' as const, start: 4, places: landmarks };
  const choices = landmarks.map(place => place.name);
  if (route === 0 || (grade === 1 && difficulty === 1 && route === 1)) {
    return { tag: grade === 1 ? 'local-map' : 'services', question: grade === 1 ? `Repère le lieu « ${destination.name} » sur le plan.` : `Touche le lieu où Lila doit aller pour ${activity}.`,
      answer: destination.name, choices, board, hint: 'Lis les noms et observe les dessins sur le plan.', explanation: `Le lieu à trouver est « ${destination.name} ». On peut y aller pour ${activity}.` };
  }
  const dx = destination.cell % 3 - 1;
  const dy = Math.floor(destination.cell / 3) - 1;
  const cardinal = difficulty >= 3;
  const path = [dx ? directionText(dx, cardinal ? 'vers l’ouest' : 'à gauche', cardinal ? 'vers l’est' : 'à droite') : '',
    dy ? directionText(dy, cardinal ? 'vers le nord' : 'vers le haut', cardinal ? 'vers le sud' : 'vers le bas') : ''].filter(Boolean).join(', puis ');
  return { tag: cardinal ? 'cardinal-directions' : 'local-route', question: `Pars de l’étoile. Avance de ${path}. Où arrives-tu ?`, answer: destination.name,
    choices, board, hint: cardinal ? 'Sur ce plan, le nord est en haut et l’est est à droite. Pars de l’étoile.' : 'Pars de l’étoile au milieu. Compte les cases une à une.',
    explanation: `Depuis l’étoile, le trajet « ${path} » mène à « ${destination.name} ».` };
}

const localRecords = [
  ['Des photos à ranger', 'Lila est née, puis a appris à marcher. Plus tard, elle est entrée à l’école.', 'Que fait Lila après avoir appris à marcher, dans ce récit ?', 'Elle entre à l’école', 'Elle vient au monde', 'Elle apprend à marcher', 'Place les trois événements du premier au dernier.'],
  ['Une équipe', 'Milo joue au soccer avec une équipe. Ariane entraîne le groupe et montre les exercices.', 'Qui aide l’équipe à apprendre les exercices ?', 'Ariane, l’entraîneuse', 'Milo, un joueur', 'La personne qui conduit l’autobus', 'Un groupe a des membres qui ont des rôles différents.'],
  ['Hier et aujourd’hui', 'Sur une ancienne photo du village, une famille transporte des sacs avec une voiture tirée par un cheval. Sur une photo récente, une camionnette livre des boîtes.', 'Quel aspect a changé entre les deux photos ?', 'Le moyen de transport', 'La saison indiquée', 'La forme de la rivière', 'Compare la façon de transporter les marchandises sur chaque photo.'],
  ['Deux lieux de vie', 'Lila voit des rues et de grands immeubles près de chez elle. Dans le village de son ami, elle voit surtout des champs et des fermes.', 'Qu’est-ce que Lila remarque en comparant les deux lieux ?', 'Des paysages et des activités différents', 'Le même nombre de rues', 'La même adresse', 'Les paysages et les activités varient d’un milieu à l’autre.'],
  ['Au bord de l’eau', 'Une carte du village montre une rivière. Un pont relie les maisons et l’école situées de chaque côté.', 'Quel ouvrage permet de rejoindre l’école sans entrer dans l’eau ?', 'Le pont', 'La rivière', 'La colline', 'Le pont relie les deux rives.'],
  ['Une place pour chaque personne', 'Les enfants se relaient pour parler au conseil de classe. Chaque enfant peut donner son idée quand vient son tour.', 'Quelle règle aide tout le groupe à participer ?', 'Chacun parle à son tour', 'Parler tous en même temps', 'Réserver la parole à une seule personne', 'Attendre son tour aide les autres à écouter chaque idée.'],
  ['Du champ au magasin', 'Une ferme du village produit des pommes. Une personne livre les caisses à l’épicerie, où les familles font leurs achats.', 'Où les pommes sont-elles produites ?', 'À la ferme', 'À l’épicerie', 'Au bureau de poste', 'La ferme produit les pommes. L’épicerie les vend.'],
  ['Un paysage sur une photo', 'Le village est près d’un plan d’eau. Des maisons sont au bord de l’eau et des collines entourent le lieu.', 'Quel élément fait partie du paysage naturel ?', 'Les collines', 'Les maisons', 'Les routes', 'Les collines sont une forme naturelle de relief. Les maisons et les routes sont aménagées par des personnes.'],
  ['Au fil des saisons', 'À l’automne, les enfants ramassent des feuilles. En hiver, ils glissent sur la neige. Au printemps, ils préparent le jardin.', 'Quelle activité vient après les glissades dans ce récit ?', 'Préparer le jardin', 'Ramasser les feuilles', 'Recommencer les glissades', 'Dans ce récit, on prépare le jardin au printemps, après l’hiver.'],
] as const;

function historical(rng: Rng, grade: 3 | 4 | 5 | 6, difficulty: Difficulty): Task {
  const events = chronology[grade];
  if (difficulty >= 2 && rng.int(0, difficulty >= 4 ? 1 : 3) === 0) {
    const [event, year] = rng.pick(events);
    if (difficulty >= 4) {
      const trio = [event, ...rng.shuffle(events.filter(other => other[0] !== event)).slice(0, 2).map(other => other[0])];
      const ordered = events.filter(entry => trio.includes(entry[0])).sort((a, b) => a[1] - b[1]);
      const first = rng.pick([true, false]);
      const selected = (first ? ordered[0] : ordered.at(-1))!;
      return { tag: 'chronology', question: `Sur cette frise, quel événement est ${first ? 'le plus ancien' : 'le plus récent'} ?`, answer: selected[0], choices: trio,
        visual: { kind: 'text', title: 'Carnet chronologique', paragraphs: ordered.map(([label, date]) => `${date} · ${label}`) },
        hint: 'Lis les dates de la frise et compare les années.', explanation: `Parmi ces trois événements, celui de ${selected[1]} est ${first ? 'le premier' : 'le dernier'}.` };
    }
    return { tag: 'chronology', question: 'Place l’événement sur la frise.', answer: String(year), choices: events.map(entry => String(entry[1])), board: { kind: 'timeline' },
      visual: { kind: 'text', title: 'Événement à placer', paragraphs: [`${event} · ${year}`] }, hint: 'Repère l’année dans la fiche puis trouve sa place sur la frise.', explanation: `« ${event} » se place en ${year}. Les années augmentent vers la droite.` };
  }
  const [title, evidence, question, answer, alternativeA, alternativeB, explanation] = rng.pick(dossiers[grade]);
  return { tag: 'historical-evidence', question, answer, choices: [answer, alternativeA, alternativeB], visual: { kind: 'text', title, paragraphs: [evidence] },
    hint: 'Relis le dossier. Cherche l’indice qui justifie ton choix.', explanation };
}

export const socialGame: GameDefinition = {
  id: 'game.explore-quartier', version: 1, title: 'Explore ton quartier', description: 'Lis des plans et découvre les sociétés sur leur territoire.',
  collection: 'Univers social', skills: grades.map(skillId), subject: 'social-studies', responseType: 'word', roundsPerSession: 3,
  generate(skill, difficulty, rng, seed, opts): ExerciseInstance {
    const grade = grades.find(year => skillId(year) === skill);
    if (!grade) throw new Error(`Unknown social studies route: ${skill}`);
    let task: Task;
    if (grade !== 1 && (grade !== 2 || difficulty >= 2) && rng.int(0, 2) === 0) task = geography(rng, grade, difficulty);
    else if (grade >= 3) task = historical(rng, grade as 3 | 4 | 5 | 6, difficulty);
    else if (difficulty > 1 && rng.int(0, grade === 1 ? 4 : 2) === 0) {
      const [title, evidence, question, answer, wrong1, wrong2, clue] = rng.pick(grade === 1 ? localRecords.filter((_, index) => index !== 2 && index !== 3) : localRecords);
      task = { tag: 'local-community', question, answer, choices: [answer, wrong1, wrong2], visual: { kind: 'text', title, paragraphs: [evidence] }, hint: 'Relis la fiche et repère le lieu, le groupe ou l’événement demandé.', explanation: clue };
    } else task = neighbourhood(rng, grade as 1 | 2, difficulty);
    // In the first year of each cycle, model how to use the source before the child answers.
    const guidance = grade % 2 === 0 ? undefined
      : task.board?.kind === 'neighbourhood' ? 'Observe les dessins, les noms et l’étoile avant de choisir.'
      : task.board?.kind === 'world-map' ? 'Repère d’abord les grandes terres et les étendues d’eau, puis regarde les lettres.'
      : task.tag === 'chronology' ? 'Commence par comparer les années. Une année plus petite vient avant une année plus grande.'
      : 'Lis la question, puis cherche dans le document les mots qui peuvent justifier ton choix.';
    const schoolGrade = opts?.schoolGrade;
    return {
      exerciseId: this.id, exerciseVersion: this.version, skillId: skill, subject: this.subject, responseType: 'word', difficulty, seed,
      instruction: 'Observe les repères, puis choisis ta réponse.', statement: task.question, ...(task.visual ? { visual: task.visual } : {}),
      questionKey: `social:${task.tag}:${grade}:${task.answer}:${task.question}:${JSON.stringify(task.board ?? task.visual ?? null)}`,
      game: { game: 'social-studies', grade, chapter: chapters[grade], options: rng.shuffle([...task.choices]), ...(task.board ? { board: task.board } : {}),
        ...(schoolGrade && schoolGrade > grade ? { schoolGrade } : {}), ...(guidance ? { guidance } : {}) },
      expected: { type: 'word', value: task.answer, accentsMatter: false }, answerFormat: 'un choix', readingHint: 'le choix sélectionné',
      hint: task.hint, explanation: task.explanation, commonErrors: [], origin: 'Défi original · Univers social, primaire', retryMessage: 'Regarde les indices une deuxième fois.',
    };
  },
};
