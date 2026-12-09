import {
  marketFoods, marketOrder, movementLabels, sizedToy, soundSources,
  type PreschoolPlayActivity, type PreschoolSpec, type Rng,
} from '@melina/shared';

type Level = 1 | 2 | 3;
type Cue = { answer: string; scene: string; prompt: string; explanation: string };

export const playLevels: Record<PreschoolPlayActivity, Record<Level, string>> = {
  sounds: { 1: 'Quatre bruits familiers, deux choix', 2: 'Reconnaître le papier, les clés et les pas', 3: 'Neuf bruits, dont la grenouille et l’eau du robinet' },
  dance: { 1: 'Danser et faire la statue', 2: 'Reconnaître la musique lente', 3: 'Distinguer vite, lentement et arrêt' },
  teamwork: { 1: 'Préparer la terre et arroser', 2: 'Ajouter la graine', 3: 'Choisir l’aide selon l’état de la plante' },
  market: { 1: 'Préparer un article', 2: 'Rassembler deux articles', 3: 'Préparer une commande de trois articles' },
  sizes: { 1: 'Deux tailles très différentes', 2: 'Comparer trois objets', 3: 'Reconnaître aussi la taille moyenne' },
};

export const playHints: Record<PreschoolPlayActivity, string> = {
  sounds: 'Réécoute le bruit. Est-ce un son qui dure ou plusieurs petits bruits ?',
  dance: 'Écoute les battements. Quand ils s’arrêtent, fais la statue.',
  teamwork: 'Regarde ce dont la plante a besoin. Puis choisis un seul objet.',
  market: 'Écoute la commande à nouveau et vérifie les articles dans ton panier.',
  sizes: 'Regarde la place que chaque objet prend. Le petit prend moins de place.',
};

const teamworkCues: Cue[][] = [
  [
    { answer: 'arrosoir', scene: 'dry', prompt: 'La terre est sèche. Touche l’arrosoir.', explanation: 'Avec l’arrosoir, on mouille la terre.' },
    { answer: 'pot', scene: 'empty', prompt: 'Il faut un endroit pour la terre. Touche le pot.', explanation: 'Le pot garde la terre.' },
  ],
  [
    { answer: 'arrosoir', scene: 'dry', prompt: 'La plante a soif. Avec quoi peux-tu l’arroser ?', explanation: 'Tu as arrosé la plante.' },
    { answer: 'pot', scene: 'empty', prompt: 'Où peux-tu mettre la terre ?', explanation: 'Tu as mis la terre dans le pot.' },
    { answer: 'graine', scene: 'soil', prompt: 'Le pot est prêt. Que peux-tu planter dans la terre ?', explanation: 'Tu as planté une graine.' },
  ],
  [
    { answer: 'arrosoir', scene: 'sprout-dry', prompt: 'La pousse a déjà un pot. La terre est sèche. Qu’est-ce qui lui manque ?', explanation: 'La pousse avait besoin d’eau.' },
    { answer: 'pot', scene: 'sprout-large', prompt: 'La pousse a grandi. Il lui faut plus de place. Que peux-tu lui donner ?', explanation: 'La pousse a plus de place dans son nouveau pot.' },
    { answer: 'graine', scene: 'soil', prompt: 'Lila a rempli un autre pot. Que peux-tu planter pour avoir une autre pousse ?', explanation: 'Une nouvelle graine pourra pousser.' },
  ],
];

function chooseTarget(options: string[], rng: Rng, recent: readonly string[], level: Level, priority: string[] = []) {
  const keys = recent.map(key => key.split(':'));
  const practiced = new Set(keys.filter(key => Number(key[5]) === level).map(key => key[2]));
  const newTargets = options.filter(value => priority.includes(value) && !practiced.has(value));
  if (newTargets.length) return rng.pick(newTargets);
  const last = keys[0]?.[2];
  if (options.length === 2 && last !== keys[1]?.[2]) return rng.pick(options);
  // with three or more answers, none of the last two comes back (a 3-round session never asks the same thing twice)
  const avoid = new Set(keys.slice(0, options.length >= 3 ? 2 : 1).map(key => key[2]));
  const fresh = options.filter(value => !avoid.has(value));
  return rng.pick(fresh.length ? fresh : options);
}

function soundChoices(sources: string[], unlocked: string[], count: number, rng: Rng, recent: readonly string[]) {
  const rounds = recent.map(key => {
    const [, , target, clip, cards] = key.split(':');
    return { target, clip, cards: cards?.split('.') ?? [] };
  });
  const freshUnlocked = unlocked.filter(source => !rounds.some(round => round.target === source));
  const age = (source: string) => {
    const last = rounds.findIndex(round => round.target === source);
    return last === -1 ? rounds.length : last;
  };
  const answer = freshUnlocked.length ? rng.pick(freshUnlocked)
    : rng.shuffle(sources).sort((a, b) => age(b) - age(a))[0]!;
  const previousClip = rounds.find(round => round.target === answer)?.clip;
  const variation = previousClip === 'listen-0' ? 1 : previousClip === 'listen-1' ? 0 : rng.pick([0, 1]);

  const others = sources.filter(source => source !== answer);
  const groups = count === 2 ? others.map(source => [source])
    : others.flatMap((first, index) => others.slice(index + 1).map(second => [first, second]));
  const recentLineups = rounds.slice(0, 3).map(round => round.cards.sort().join('.'));
  const score = (group: string[]) => {
    const lineup = [answer, ...group].sort().join('.');
    const repeated = recentLineups.includes(lineup) ? 8 : 0;
    const overlap = group.reduce((sum, source) => sum + (rounds[0]?.cards.includes(source) ? 2 : 0)
      + (rounds[1]?.cards.includes(source) ? 1 : 0), 0);
    return repeated + overlap;
  };
  const alternatives = rng.shuffle(groups).sort((a, b) => score(a) - score(b))[0]!;
  return { answer, choices: rng.shuffle([answer, ...alternatives]), variation };
}

const listWords = (items: string[]) => new Intl.ListFormat('fr-CA').format(items);

export function playRound(activity: PreschoolPlayActivity, difficulty: number, rng: Rng, recent: readonly string[]) {
  const level = Math.min(3, difficulty) as Level;
  const count = level === 1 ? 2 : 3;
  let cue: Cue;
  let choices: string[];
  let variation: number | undefined;
  switch (activity) {
    case 'sounds': {
      const familiar = ['pluie', 'cloche', 'bois', 'chien'];
      const newSounds = ['papier', 'clés', 'pas'];
      const sources = level === 1 ? familiar : level === 2 ? [...familiar, ...newSounds] : Object.keys(soundSources);
      const unlocked = level === 2 ? newSounds : level === 3 ? ['robinet', 'grenouille'] : [];
      const { answer, choices: cards, variation: take } = soundChoices(sources, unlocked, count, rng, recent);
      choices = cards;
      variation = take;
      cue = { answer, scene: `listen-${variation}`, prompt: 'Écoute le bruit. Qu’est-ce qui fait ce bruit ?', explanation: `Tu as entendu ${soundSources[answer]}.` };
      break;
    }
    case 'dance': {
      const moves = level === 1 ? ['bouger', 'statue'] : level === 2 ? ['bouger', 'statue', 'lent'] : ['vite', 'statue', 'lent'];
      const answer = chooseTarget(moves, rng, recent, level, level === 2 ? ['lent'] : level === 3 ? ['vite', 'lent'] : []);
      choices = rng.shuffle(moves);
      cue = { answer, scene: 'rhythm', prompt: level === 1 ? 'Écoute le signal. Danse ou fais la statue !' : 'Écoute le rythme. Quel mouvement vas-tu faire ?',
        explanation: answer === 'statue' ? 'La musique s’arrête. On fait la statue !' : `On peut ${movementLabels[answer]!.toLowerCase()} !` };
      break;
    }
    case 'teamwork': {
      const available = teamworkCues[level - 1]!;
      const answer = chooseTarget(available.map(entry => entry.answer), rng, recent, level,
        level === 2 ? ['graine'] : level === 3 ? ['pot', 'arrosoir'] : []);
      cue = available.find(entry => entry.answer === answer)!;
      choices = rng.shuffle(available.map(entry => entry.answer));
      break;
    }
    case 'market': {
      const foods = Object.keys(marketFoods).slice(0, level + 1) as Array<keyof typeof marketFoods>;
      const orders = foods.map(omitted => marketOrder(foods.filter(food => food !== omitted)));
      const answer = chooseTarget(orders, rng, recent, level, orders);
      const words = listWords((answer.split('+') as Array<keyof typeof marketFoods>).map(food => marketFoods[food]));
      choices = rng.shuffle(orders);
      cue = { answer, scene: `market-${level}`, prompt: `Bonjour ! Dans mon panier, je voudrais ${words}.`, explanation: `Dans le panier, il fallait ${words}.` };
      break;
    }
    case 'sizes': {
      const toys = level === 1 ? ['ballon', 'ourson'] : level === 2 ? ['ballon', 'ourson', 'bateau'] : ['ballon', 'ourson', 'bateau', 'cube'];
      const sizes = level === 1 ? ['petit', 'grand'] : ['petit', 'moyen', 'grand'];
      const answer = chooseTarget(level === 3 ? sizes : ['petit', 'grand'], rng, recent, level, level === 3 ? ['moyen'] : []);
      const lastToys = recent.slice(0, toys.length >= 3 ? 2 : 1).map(key => key.split(':')[3]);
      const toy = rng.pick(toys.filter(item => !lastToys.includes(item)));
      choices = rng.shuffle(sizes);
      cue = { answer, scene: toy, prompt: `Montre ${sizedToy(answer, toy)}.`, explanation: `C’est ${sizedToy(answer, toy)}.` };
      break;
    }
  }
  const game: PreschoolSpec = { game: 'preschool', activity, sample: cue.answer, options: choices, scene: cue.scene, variation };
  return { game, statement: cue.prompt, explanation: cue.explanation };
}
