import {
  gardenColors, gardenFeelingLabels, gardenHideouts, gardenPaintObject, gardenStoryLabels, preschoolGardenCards,
  type PreschoolSpec, type Rng,
} from '@melina/shared';

type Activity = keyof typeof preschoolGardenCards;
type Card = { answer: string; scene: string; prompt: string; explanation: string; choices?: string[] };

export function colorPrompt(color: string, scene?: string): string {
  const choice = color === 'orange' ? 'la couleur orange' : `le ${color}`;
  return `Choisis ${choice}. Touche ${gardenPaintObject(scene)}.`;
}

const storySteps: Card[] = [
  { answer: 'semer', scene: 'plant-start', prompt: 'Lila veut planter une fleur. Montre la graine.', explanation: 'Elle plante une graine.', choices: ['arroser', 'laver'] },
  { answer: 'cueillir', scene: 'snack-start', prompt: 'Lila veut une pomme. Aide-la à la cueillir.', explanation: 'Elle cueille une pomme.', choices: ['laver', 'arroser'] },
  { answer: 'bottes', scene: 'rain-start', prompt: 'Il pleut. Trouve les bottes de Lila.', explanation: 'Elle met ses bottes.', choices: ['sauter', 'manger'] },
  { answer: 'arroser', scene: 'plant-seeded', prompt: 'La graine est dans la terre. Que fait Lila ensuite ?', explanation: 'Elle arrose la terre.', choices: ['semer', 'pousser'] },
  { answer: 'laver', scene: 'snack-picked', prompt: 'Lila a cueilli une pomme. Que fait-elle avant de la manger ?', explanation: 'Elle lave la pomme.', choices: ['cueillir', 'manger'] },
  { answer: 'sauter', scene: 'rain-dressed', prompt: 'Lila a mis ses bottes. Que fait-elle dans la flaque ?', explanation: 'Elle saute dans la flaque.', choices: ['sécher', 'bottes'] },
  { answer: 'pousser', scene: 'plant-watered', prompt: 'Lila a planté et arrosé la graine. Que se passe-t-il après quelques jours ?', explanation: 'La fleur pousse.', choices: ['semer', 'arroser'] },
  { answer: 'manger', scene: 'snack-cleaned', prompt: 'Lila a cueilli et lavé la pomme. Que fait-elle au goûter ?', explanation: 'Elle mange la pomme.', choices: ['cueillir', 'laver'] },
  { answer: 'sécher', scene: 'rain-wet', prompt: 'Lila a sauté dans la flaque. Ses bottes sont mouillées. Que fait-elle en rentrant ?', explanation: 'Elle fait sécher ses bottes.', choices: ['sauter', 'bottes'] },
];

const feelings: Card[] = [
  { answer: 'joie', scene: 'gift', prompt: 'Lila retrouve son jouet préféré et sourit. Comment se sent-elle ?', explanation: 'Lila est contente.' },
  { answer: 'tristesse', scene: 'broken', prompt: 'Le jouet de Lila se casse et elle a envie de pleurer. Comment se sent-elle ?', explanation: 'Lila est triste.' },
  { answer: 'surprise', scene: 'butterfly', prompt: 'Un papillon se pose sur le nez de Lila sans prévenir. Elle ouvre grand les yeux. Comment se sent-elle ?', explanation: 'Lila est surprise.' },
  { answer: 'colère', scene: 'fallen', prompt: 'Le vent renverse la tour de Lila. Elle fronce les sourcils et serre les poings. Comment se sent-elle ?', explanation: 'Lila est fâchée.' },
  { answer: 'joie', scene: 'friend', prompt: 'Son ami arrive et Lila l’accueille avec un grand sourire. Comment se sent-elle ?', explanation: 'Lila est contente.' },
  { answer: 'tristesse', scene: 'goodbye', prompt: 'Son ami repart. Il manque à Lila et elle verse une larme. Comment se sent-elle ?', explanation: 'Lila est triste.' },
  { answer: 'surprise', scene: 'sprout', prompt: 'Lila découvre une pousse là où il n’y avait rien hier. Elle ouvre la bouche en grand. Comment se sent-elle ?', explanation: 'Lila est surprise.' },
  { answer: 'colère', scene: 'wind', prompt: 'Le vent emporte le dessin de Lila. Elle serre les poings. Comment se sent-elle ?', explanation: 'Lila est fâchée.' },
];

export const gardenLevels: Record<Activity, Record<1 | 2 | 3, string>> = {
  colors: { 1: 'Reconnaître trois couleurs de base', 2: 'Ajouter le vert et le violet', 3: 'Six couleurs sur différents objets' },
  hide: { 1: 'Sur ou sous le banc', 2: 'Ajouter dans et devant avec la caisse', 3: 'Trouver aussi derrière' },
  stories: { 1: 'Choisir une action familière', 2: 'Relier deux actions', 3: 'Anticiper la suite d’une histoire' },
  feelings: { 1: 'Reconnaître la joie et la tristesse', 2: 'Ajouter la surprise', 3: 'Quatre émotions dans des situations variées' },
};

export const gardenHints: Record<Activity, string> = {
  colors: 'Écoute la couleur, puis regarde les pastilles de peinture.',
  hide: 'Écoute le petit mot qui te dit où regarder.',
  stories: 'Écoute l’histoire et regarde ce que tu peux faire.',
  feelings: 'Pense à ce qui est arrivé et regarde les visages.',
};

function chooseCard(cards: Card[], recent: readonly string[], rng: Rng, level: number, focus: string[]) {
  const history = recent.map(key => key.split(':'));
  const practiced = new Set(history.filter(key => Number(key[5]) === level).map(key => key[2]));
  const unpracticed = cards.filter(card => focus.includes(card.answer) && !practiced.has(card.answer));
  if (unpracticed.length) return rng.pick(unpracticed);

  const last = history[0]?.[2];
  if (new Set(cards.map(card => card.answer)).size === 2 && last !== history[1]?.[2]) {
    return rng.pick(cards);
  }
  const answers = new Set(cards.map(card => card.answer)).size;
  const avoid = new Set(history.slice(0, answers >= 3 ? 2 : 1).map(key => key[2]));
  const fresh = cards.filter(card => !avoid.has(card.answer));
  const pool = fresh.length ? fresh : cards;
  const unseenScenes = pool.filter(card => !history.slice(0, 4).some(key => key[3] === card.scene));
  return rng.pick(unseenScenes.length ? unseenScenes : pool);
}

export function gardenRound(activity: Activity, level: number, rng: Rng, recent: readonly string[]) {
  let cards: Card[];
  let distractors: string[] = [];
  let focus: string[] = [];
  const count = level === 1 ? 2 : 3;
  switch (activity) {
    case 'colors': {
      distractors = Object.keys(gardenColors).slice(0, level === 1 ? 3 : level === 2 ? 5 : 6);
      focus = level === 2 ? ['vert', 'violet'] : level === 3 ? ['orange'] : [];
      cards = distractors.map(answer => {
        const scene = level === 1 ? 'flower' : rng.pick(['flower', 'kite', 'pinwheel']);
        return { answer, scene, prompt: colorPrompt(answer, scene), explanation: `C’est ${answer} !` };
      });
      break;
    }
    case 'hide': {
      const scenes = level === 1 ? ['bench'] as const : ['bench', 'box'] as const;
      focus = level === 2 ? ['dans', 'devant'] : level === 3 ? ['derrière'] : [];
      cards = scenes.flatMap(scene => {
        // level 2: three places to tell apart, «derrière» only as a wrong choice; level 3: «derrière» is asked too
        const places = Object.entries(gardenHideouts[scene]).slice(0, level === 1 ? 2 : 3);
        return places.slice(0, level === 3 ? 3 : 2).map(([answer, place]) => ({
          answer, scene, prompt: `Cherche ${place}.`, explanation: `Lila était ${place} !`,
          choices: places.map(([id]) => id).filter(id => id !== answer),
        }));
      });
      break;
    }
    case 'stories':
      cards = storySteps.slice((Math.min(level, 3) - 1) * 3, Math.min(level, 3) * 3);
      focus = cards.map(card => card.answer);
      distractors = Object.keys(gardenStoryLabels);
      break;
    case 'feelings':
      distractors = Object.keys(gardenFeelingLabels).slice(0, level === 1 ? 2 : level === 2 ? 3 : 4);
      focus = level === 2 ? ['surprise'] : level === 3 ? ['colère'] : [];
      cards = feelings.filter(card => distractors.includes(card.answer));
      break;
  }
  const card = chooseCard(cards, recent, rng, level, focus);
  const alternatives = rng.shuffle((card.choices ?? distractors).filter(id => id !== card.answer));
  const options = rng.shuffle([card.answer, ...alternatives.slice(0, count - 1)]);
  const game: PreschoolSpec = { game: 'preschool', activity, sample: card.answer, options, scene: card.scene };
  return { game, statement: card.prompt, explanation: card.explanation };
}
