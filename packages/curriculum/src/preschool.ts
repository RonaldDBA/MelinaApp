import { gardenPositionExamples, isPreschoolNumberActivity, preschoolAnimalLevels, preschoolGardenCards, preschoolNumberCards, preschoolPlayCards, preschoolQuantity, preschoolShapeLevels, preschoolShapes, shapeNamingShare, type PreschoolSpec, type Rng, type SkillDefinition } from '@melina/shared';
import type { GameDefinition } from './games';
import { gardenHints, gardenLevels, gardenRound } from './preschool-garden';
import { playHints, playLevels, playRound } from './preschool-play';

type Activity = PreschoolSpec['activity'];
const activities = {
  shapes: { title: 'Les formes du jardin', description: 'Retrouve la même forme', items: preschoolShapeLevels[2], prompt: 'Touche la même forme.' },
  baskets: { title: 'Les petits paniers', description: 'Écoute et trouve le bon panier', items: ['1', '2', '3', '4'], prompt: 'Écoute et touche un panier.' },
  animals: { title: 'Les amis du jardin', description: 'Écoute et retrouve un animal', items: preschoolAnimalLevels[3].map(([name]) => name), prompt: 'Retrouve cet animal.' },
  'count-flowers': { ...preschoolNumberCards['count-flowers'], items: ['1', '2', '3', '4'], prompt: 'Compte les fleurs. Touche le bon nombre.' },
  'match-butterflies': { ...preschoolNumberCards['match-butterflies'], items: ['1', '2', '3', '4'], prompt: 'Regarde les papillons en haut. Touche le groupe qui en a autant.' },
};

type ExistingActivity = keyof typeof activities;
const additionalCards = { ...preschoolGardenCards, ...preschoolPlayCards };
const additionalLevels = { ...gardenLevels, ...playLevels };
const additionalHints = { ...gardenHints, ...playHints };
type AdditionalActivity = keyof typeof additionalCards;
const names = Object.keys(activities) as ExistingActivity[];
const newNames = Object.keys(additionalCards) as AdditionalActivity[];
const skill = (name: Activity) => `cognitive.preschool-${name}`;
const quantities = ['aucune pomme', 'une pomme', 'deux pommes', 'trois pommes', 'quatre pommes'];
export const preschoolAnimalHint = 'Écoute le nom de l’animal, puis regarde les images.';
const animalArticles = new Map<string, string>(preschoolAnimalLevels[3]);

function rotatingVisualChoices(activity: 'animals' | 'shapes', rng: Rng, available: readonly string[], count: number, recentKeys: readonly string[]) {
  const recent = recentKeys.filter(key => key.startsWith(`preschool:${activity}:`)).map(key => key.split(':'));
  const recentlyShown = new Set(recent.slice(0, 2).flatMap(([, , target, options]) => [target, ...(options?.split('.') ?? [])]));
  const targets = recent.map(([, , target]) => target);
  const fresh = available.filter(name => !targets.includes(name));
  const unseen = fresh.filter(name => !recentlyShown.has(name));
  const sample = unseen.length ? rng.pick(unseen) : fresh.length ? rng.pick(fresh)
    : available.reduce((oldest, name) => targets.indexOf(name) > targets.indexOf(oldest) ? name : oldest);
  const alternatives = rng.shuffle(available.filter(name => name !== sample))
    .sort((a, b) => Number(recentlyShown.has(a)) - Number(recentlyShown.has(b)))
    .slice(0, count - 1);
  return { sample, options: rng.shuffle([sample, ...alternatives]) };
}

function visualChoices(activity: Activity, rng: Rng, available: readonly string[], count: number, recentKeys: readonly string[]) {
  const recent = recentKeys.filter(key => key.startsWith(`preschool:${activity}:`))
    .map(key => key.split(':')[2]);
  const avoid = recent.slice(0, available.length >= 3 ? 2 : 1);
  // Allow an occasional repeat with only two quantities so the answer never alternates mechanically.
  const fresh = available.length === 2 && recent[0] !== recent[1]
    ? available : available.filter(item => !avoid.includes(item));
  const sample = rng.pick(fresh.length ? [...fresh] : available.filter(item => item !== recent[0]));
  const alternatives = rng.shuffle(available.filter(animal => animal !== sample)).slice(0, count - 1);
  return { sample, options: rng.shuffle([sample, ...alternatives]) };
}

export function basketPrompt(sample: string): string {
  return `Touche le panier avec ${quantities[Number(sample)]}.`;
}

export function preschoolHint(activity: Activity, sample?: string, scene?: string, variation?: number): string {
  // a shape asked by its name: a clue about that shape (its sides, corners or curves)
  if (activity === 'shapes' && variation === 1 && sample && sample in preschoolShapes) return preschoolShapes[sample as keyof typeof preschoolShapes].clue;
  if (activity === 'animals') return preschoolAnimalHint;
  if (activity === 'baskets') return 'Compte les pommes une à une.';
  if (activity === 'shapes') return 'Regarde les contours de la forme et compare-les.';
  if (activity === 'count-flowers') return 'Touche chaque fleur une fois pour la compter.';
  if (activity === 'match-butterflies') return 'Compte les papillons en haut, puis ceux de chaque groupe.';
  if (activity === 'hide' && sample && gardenPositionExamples[sample]) return gardenPositionExamples[sample];
  if (activity === 'stories' && scene) {
    const example = scene.startsWith('rain') ? 'Lila plante une graine, puis elle l’arrose.' : 'Lila met ses bottes, puis elle saute dans la flaque.';
    return `Par exemple, ${example} Maintenant, regarde ton histoire.`;
  }
  return additionalHints[activity];
}

export const preschoolSkills: SkillDefinition[] = names.map(name => ({
  id: skill(name), version: 1, subject: 'cognitive', cycle: 1, grade: 0,
  title: activities[name].title, titleFr: activities[name].title, description: activities[name].description,
  prerequisites: [], exerciseTypes: [],
  levels: name === 'baskets'
    ? { 1: 'Une ou deux pommes', 2: 'De une à trois pommes', 3: 'Jusqu’à quatre pommes, disposées autrement' }
    : name === 'animals' ? { 1: '12 animaux familiers', 2: '20 animaux de la ferme et du jardin', 3: '28 animaux, dont ceux des bois du Québec', 4: '40 animaux : la faune du Québec, l’éléphant, la girafe et le lion' }
      : isPreschoolNumberActivity(name) ? { 1: 'Quantités de un à deux', 2: 'Quantités de un à trois', 3: 'Quantités de un à quatre, disposées autrement' }
        : { 1: 'Rond, carré et triangle', 2: 'Ajouter le rectangle et l’ovale', 3: 'Ajouter le losange et l’étoile, varier la taille et l’orientation' },
  curriculumRef: 'Repères du développement à 3 ans · CDC et Head Start (36 à 48 mois)', reviewStatus: 'to-validate',
}));

const existingGames: GameDefinition[] = names.map(activity => {
  const { title, description, items, prompt } = activities[activity];
  return {
    id: `game.preschool-${activity}`, version: 1, title, description, collection: 'Premiers jeux',
    skills: [skill(activity)], subject: 'cognitive', responseType: 'word', roundsPerSession: 3,
    generate(skillId, difficulty, rng, seed, opts) {
      const levelIndex = difficulty === 1 ? 0 : difficulty === 2 ? 1 : 2;
      const available = activity === 'animals' ? preschoolAnimalLevels[Math.min(difficulty, 4) - 1]!.map(([name]) => name)
        : activity === 'shapes' ? preschoolShapeLevels[levelIndex]
          : isPreschoolNumberActivity(activity) || activity === 'baskets' ? items.slice(0, levelIndex + 2) : difficulty === 1 ? items.slice(0, 2) : items;
      const count = difficulty === 1 ? 2 : 3;
      const { options, sample } = activity === 'shapes' || activity === 'animals'
        ? rotatingVisualChoices(activity, rng, available, count, opts.recentKeys ?? [])
        : visualChoices(activity, rng, available, count, opts.recentKeys ?? []);
      const animalName = `${animalArticles.get(sample) ?? ''}${sample}`;
      const shape = activity === 'shapes' ? preschoolShapes[sample as keyof typeof preschoolShapes] : undefined;
      const naming = shape !== undefined && rng.next() < shapeNamingShare[levelIndex]!;
      const statement = activity === 'baskets' ? basketPrompt(sample) : activity === 'animals' ? `Touche ${animalName}.`
        : naming ? `Touche ${shape.the}${sample}.` : prompt;
      return {
        exerciseId: this.id, exerciseVersion: this.version, skillId, subject: this.subject, responseType: this.responseType, difficulty, seed,
        questionKey: `preschool:${activity}:${sample}:${options.join('.')}${naming ? ':name' : ''}`, instruction: statement, statement,
        game: { game: 'preschool', activity, sample, options, ...(naming ? { variation: 1 } : {}) },
        expected: { type: 'word', value: sample, accentsMatter: true },
        answerFormat: 'un choix', readingHint: 'le choix sélectionné', commonErrors: [],
        hint: preschoolHint(activity, sample, undefined, naming ? 1 : undefined),
        explanation: activity === 'baskets' ? `Il y a ${quantities[Number(sample)]}.`
          : activity === 'animals' ? `Tu cherchais ${animalName}.`
            : activity === 'count-flowers' ? `Il y a ${preschoolQuantity(Number(sample), 'fleur')}.`
              : activity === 'match-butterflies' ? `Chaque groupe a ${preschoolQuantity(Number(sample), 'papillon')}.` : `Tu cherchais la forme « ${sample} ».`,
        retryMessage: 'On essaie ensemble.', origin: 'Activité originale · premiers apprentissages',
      };
    },
  };
});

for (const activity of newNames) {
  const { title, description } = additionalCards[activity];
  preschoolSkills.push({
    id: skill(activity), version: 1, subject: 'cognitive', cycle: 1, grade: 0, title, titleFr: title, description,
    prerequisites: [], exerciseTypes: [], levels: additionalLevels[activity],
    curriculumRef: 'Éveil langagier et social · Premiers apprentissages', reviewStatus: 'to-validate',
  });
}

export const preschoolGames: GameDefinition[] = [...existingGames, ...newNames.map((activity): GameDefinition => {
  const { title, description } = additionalCards[activity];
  return {
    id: `game.preschool-${activity}`, version: 1, title, description, collection: 'Premiers jeux',
    skills: [skill(activity)], subject: 'cognitive', responseType: 'word', roundsPerSession: 3,
    generate(skillId, difficulty, rng, seed, opts) {
      const recent = (opts.recentKeys ?? []).filter(key => key.startsWith(`preschool:${activity}:`));
      const { game, statement, explanation } = activity === 'colors' || activity === 'hide' || activity === 'stories' || activity === 'feelings'
        ? gardenRound(activity, difficulty, rng, recent) : playRound(activity, difficulty, rng, recent);
      return {
        exerciseId: this.id, exerciseVersion: this.version, skillId, subject: this.subject, responseType: this.responseType, difficulty, seed,
        questionKey: `preschool:${activity}:${game.sample}:${game.scene}:${game.options.join('.')}:${difficulty}`,
        instruction: statement, statement, game, expected: { type: 'word', value: game.sample, accentsMatter: true },
        answerFormat: 'un choix', readingHint: 'le choix sélectionné', commonErrors: [], hint: preschoolHint(activity, game.sample, game.scene), explanation,
        retryMessage: 'On essaie ensemble.', origin: 'Activité originale · premiers apprentissages',
      };
    },
  };
})];
