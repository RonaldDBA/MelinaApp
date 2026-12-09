import type { Difficulty, ExerciseInstance, Rng, SkillDefinition } from '@melina/shared';
import type { GameDefinition } from '../games';
import type { ExerciseTemplate } from '../generators';
import { listenStory, reply } from './english';
import { agreement, present, reading, sentences, spellingRules, vocabulary, type LanguageGenerator } from './french';
import { tenses } from './tenses';
import { cycleTwoLevels } from '../school';

interface Topic {
  id: string;
  subject: 'french' | 'english';
  title: string;
  description: string;
  stages: [string, string, string, string, string];
  generate: LanguageGenerator;
}

const topics: Topic[] = [
  { id: 'agreement', subject: 'french', title: 'Les mots qui s’accordent', description: 'Choisis le déterminant et accorde le nom et l’adjectif.', stages: ['Un ou une', 'Féminin du nom et de l’adjectif', 'Pluriel du groupe du nom', 'Genre et nombre', 'Révision des accords'], generate: agreement },
  { id: 'present', subject: 'french', title: 'Les verbes d’aujourd’hui', description: 'Associe les pronoms aux formes fréquentes du présent.', stages: ['Je, tu, il', 'Six verbes fréquents', 'Repérer un verbe avec ne… pas', 'Pronoms du pluriel', 'Révision des formes et des indices'], generate: present },
  { id: 'spelling', subject: 'french', title: 'Les sons et leurs lettres', description: 'Choisis les lettres et les signes qui complètent les mots.', stages: ['Sons de c, g et s', 'Accents et apostrophes', 'Tréma et trait d’union', 'Indices dans une phrase', 'Révision des graphies'], generate: spellingRules },
  { id: 'vocabulary', subject: 'french', title: 'Les familles de mots', description: 'Relie les mots qui se ressemblent par leur forme et leur sens.', stages: ['Noms propres et familles', 'Relier des mots', 'Retrouver une lettre finale', 'Observer les parties communes', 'Révision du vocabulaire'], generate: vocabulary },
  { id: 'sentences', subject: 'french', title: 'Les phrases en ordre', description: 'Ordonne les mots et transforme la phrase avec ne… pas.', stages: ['Former une phrase', 'Trouver les marques de négation', 'Placer ne et pas', 'Employer n’ devant une voyelle', 'Révision de l’ordre et de la négation'], generate: sentences },
  { id: 'stories', subject: 'french', title: 'Le fil de l’histoire', description: 'Retrouve ce qui se passe au début, au milieu et à la fin.', stages: ['Début et fin', 'Milieu du récit', 'Repérer un événement', 'Relire avec un but', 'Utiliser les indices du texte'], generate: reading },
  { id: 'tenses', subject: 'french', title: 'Les temps des verbes', description: 'Choisis le temps du verbe grâce au petit mot du début de la phrase.', stages: ['Présent ou futur proche', 'Le passé composé', 'L’imparfait', 'Le futur simple', 'Choisir parmi les cinq temps'], generate: tenses },
  { id: 'listen-story', subject: 'english', title: 'Les petites histoires en anglais', description: 'Écoute une scène et retrouve le détail entendu.', stages: ['Objets familiers', 'Actions et lieux', 'Détails dans un récit', 'Ordre des actions', 'Réécouter pour vérifier'], generate: listenStory },
  { id: 'reply', subject: 'english', title: 'À toi de parler anglais', description: 'Écoute, choisis une réponse et essaie de la dire.', stages: ['Saluer et se présenter', 'Offrir et remercier', 'Reconnaître une question', 'Répondre dans une situation familière', 'Révision des échanges'], generate: reply },
];

const skillId = (topic: Topic) => `${topic.subject === 'french' ? 'fr' : 'en'}.workshop-${topic.id}`;
const gameId = (topic: Topic) => `game.language-workshop-${topic.id}`;
const paperId = (topic: Topic) => `language-workshop.${topic.id}`;

export const languageSkills: SkillDefinition[] = topics.map(topic => ({
  id: skillId(topic), version: 1, subject: topic.subject,
  ...(cycleTwoLevels[skillId(topic)] ? { cycle: 2, grade: 3 } : { cycle: 1, grade: 2 }),
  title: topic.title, titleFr: topic.title, description: topic.description, prerequisites: [],
  exerciseTypes: topic.subject === 'french' ? [paperId(topic)] : [],
  levels: { 1: topic.stages[0], 2: topic.stages[1], 3: topic.stages[2], 4: topic.stages[3], 5: topic.stages[4] },
  curriculumRef: `Progression québécoise, ${cycleTwoLevels[skillId(topic)] ? '2e cycle (3e et 4e année)' : '1er cycle'} · ${topic.subject === 'french' ? 'Français, langue d’enseignement' : 'Anglais, langue seconde'}`,
  reviewStatus: 'to-validate',
  inspiredBy: topic.subject === 'french' ? 'Notions de l’aide-mémoire de français de 2e année et progression du Québec.' : 'Compétences orales du premier cycle, Québec.',
}));

function build(topic: Topic, rng: Rng, difficulty: Difficulty, seed: number, screen: boolean): ExerciseInstance {
  const task = topic.generate(rng, difficulty);
  const options = rng.shuffle([task.answer, ...rng.shuffle([...new Set(task.wrong)]).filter(value => value !== task.answer).slice(0, 3)]);
  const expected = screen ? { type: 'word' as const, value: task.answer, accentsMatter: true }
    : { type: 'number' as const, value: options.indexOf(task.answer) + 1 };
  const choices = options.map((option, index) => `${index + 1}) ${option}`).join('   /   ');
  return {
    exerciseId: screen ? gameId(topic) : paperId(topic), exerciseVersion: 1, skillId: skillId(topic), subject: topic.subject,
    responseType: expected.type, difficulty, seed,
    questionKey: `language:${task.tag}:${task.prompt}:${task.say ?? ''}:${task.answer}:${JSON.stringify(task.visual ?? null)}`,
    instruction: screen ? (task.say ? 'Écoute en anglais, puis choisis ta réponse.' : 'Lis et choisis ta réponse.') : 'Écris le numéro de ton choix. Puis, dis pourquoi tu l’as choisi.',
    statement: screen ? task.prompt : `${task.prompt} ${choices}`,
    ...(task.visual ? { visual: task.visual } : {}),
    ...(screen ? { game: { game: 'language-workshop', options, ...(task.say ? { say: task.say } : {}), ...(task.sayChoices ? { sayChoices: true } : {}) } } : {}),
    expected, hint: task.hint, explanation: task.explanation,
    answerFormat: screen ? 'un choix' : 'le numéro du choix', readingHint: screen ? 'un choix' : 'un numéro de choix en chiffres',
    commonErrors: [], origin: 'Original — atelier de langue, 2e année.', retryMessage: 'Essaie avec cet indice.',
  };
}

export const languageGames: GameDefinition[] = topics.map(topic => ({
  id: gameId(topic), version: 1, title: topic.title, description: topic.description,
  collection: topic.subject === 'french' ? 'Français' : 'Anglais oral',
  subject: topic.subject, skills: [skillId(topic)], responseType: 'word', roundsPerSession: 3,
  generate: (_skill, difficulty, rng, seed) => build(topic, rng, difficulty, seed, true),
}));

export function storyStructureRound(rng: Rng, difficulty: Difficulty, seed: number): ExerciseInstance {
  const topic = topics.find(entry => entry.id === 'stories')!;
  return build(topic, rng, difficulty, seed, true);
}

export const languageTemplates: ExerciseTemplate[] = topics.filter(topic => topic.subject === 'french').map(topic => ({
  id: paperId(topic), version: 1, skillId: skillId(topic), description: topic.title, responseType: 'number',
  generate: (rng, difficulty, seed) => build(topic, rng, difficulty, seed, false),
}));
