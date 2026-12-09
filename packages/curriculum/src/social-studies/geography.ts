import type { Difficulty, Rng, SocialStudiesSpec } from '@melina/shared';
import type { Task } from './index';

type Place = {
  name: string;
  longitude: number;
  latitude: number;
  location: string;
};
type Grade = SocialStudiesSpec['grade'];

const canada: Place = { name: 'le Canada', longitude: -123, latitude: 61, location: 'Le Canada occupe le nord de l’Amérique du Nord.' };
const usa: Place = { name: 'les États-Unis', longitude: -91, latitude: 33, location: 'La partie principale des États-Unis se trouve entre le Canada et le Mexique.' };
const france: Place = { name: 'la France métropolitaine', longitude: 2, latitude: 47, location: 'La France métropolitaine se situe dans l’ouest de l’Europe, au bord de l’Atlantique.' };
const peru: Place = { name: 'le Pérou', longitude: -77, latitude: -8, location: 'Le Pérou se trouve dans l’ouest de l’Amérique du Sud, au bord du Pacifique.' };
const brazil: Place = { name: 'le Brésil', longitude: -40, latitude: -19, location: 'Le Brésil se trouve dans l’est de l’Amérique du Sud, au bord de l’Atlantique.' };
const japan: Place = { name: 'le Japon', longitude: 138, latitude: 36, location: 'Le Japon est un archipel à l’est de l’Asie, dans le Pacifique.' };
const australia: Place = { name: 'l’Australie', longitude: 134, latitude: -24, location: 'L’Australie se trouve au sud de l’Asie, entre les océans Indien et Pacifique.' };
const pacific: Place = { name: 'l’océan Pacifique', longitude: -143, latitude: 10, location: 'Le Pacifique est à l’ouest des Amériques et à l’est de l’Asie. Sur cette carte, on le voit aux deux bords.' };
const atlantic: Place = { name: 'l’océan Atlantique', longitude: -33, latitude: 22, location: 'L’Atlantique sépare les Amériques de l’Europe et de l’Afrique.' };
const arctic: Place = { name: 'l’océan Arctique', longitude: 20, latitude: 84, location: 'L’Arctique entoure le pôle Nord, au nord du Canada, de l’Europe et de l’Asie.' };
const indian: Place = { name: 'l’océan Indien', longitude: 75, latitude: -27, location: 'L’océan Indien se trouve entre l’Afrique, l’Asie et l’Australie.' };
const southern: Place = { name: 'l’océan Austral', longitude: 24, latitude: -63, location: 'L’océan Austral entoure l’Antarctique, près du pôle Sud.' };

function locate(rng: Rng, places: readonly Place[], tag: 'countries' | 'oceans', difficulty: Difficulty): Task {
  const candidates = rng.shuffle([...places]).slice(0, difficulty >= 4 ? 4 : 3);
  const target = candidates[0]!;
  const marked = rng.shuffle(candidates);
  const choices = marked.map((_, index) => String.fromCharCode(65 + index));
  return {
    tag, question: `Sur la carte, quel repère indique ${target.name} ?`, answer: choices[marked.indexOf(target)]!, choices,
    board: { kind: 'world-map', markers: marked.map(({ longitude, latitude }, index) => ({ label: choices[index]!, longitude, latitude })) },
    hint: target.location, explanation: target.location,
  };
}

type FieldNote = readonly [title: string, evidence: string, question: string, answer: string, alternativeA: string, alternativeB: string, explanation: string];

const local: readonly FieldNote[] = [
  ['Deux hivers', 'Dans le premier village, la neige reste au sol presque tout l’hiver. Dans le second, les hivers sont doux et il pleut souvent.', 'Où les enfants ont-ils habituellement plus d’occasions de jouer dans la neige ?', 'Dans le premier village', 'Dans le second village', 'Autant dans les deux villages', 'La neige reste au sol plus longtemps dans le premier village.'],
  ['Le temps qu’il fait', 'Aujourd’hui, il pleut dans le village. Sur les images de plusieurs années, on voit de la neige pendant presque tous les hivers.', 'Quel indice aide à connaître les hivers habituels du village ?', 'Les observations de plusieurs années', 'La pluie d’aujourd’hui', 'La couleur des maisons', 'La météo peut changer chaque jour. Pour parler du climat, on regarde ce qui est habituel pendant de nombreuses années.'],
  ['Des chemins différents', 'Le premier chemin traverse un terrain plat. Le second monte jusqu’au sommet d’une colline.', 'Sur quel chemin faut-il monter ?', 'Sur le chemin de la colline', 'Sur le chemin du terrain plat', 'Sur les deux chemins', 'Le relief décrit la forme du terrain. Une colline s’élève au-dessus du terrain qui l’entoure.'],
];

const climate: readonly FieldNote[] = [
  ['Le nord et la côte ouest', 'À Iqaluit, dans le Nunavut, les hivers sont habituellement très froids. À Vancouver, sur la côte ouest, les hivers sont plus doux et il tombe souvent de la pluie.', 'Quelle comparaison est appuyée par ces observations ?', 'Les hivers habituels sont plus froids à Iqaluit', 'Les deux villes ont les mêmes hivers', 'Les hivers sont habituellement plus froids à Vancouver', 'Le climat peut être très différent entre deux régions d’un même pays.'],
  ['De la côte aux Prairies', 'Sur la côte de la Colombie-Britannique, l’air humide du Pacifique apporte beaucoup de pluie à certains endroits. Dans le sud des Prairies, certains secteurs reçoivent moins de précipitations.', 'Quelle différence les observations décrivent-elles ?', 'La quantité habituelle de précipitations', 'La longueur des journées d’une seule semaine', 'Le nombre de pays voisins', 'Les quantités de pluie et de neige observées sur de nombreuses années aident à comparer deux climats.'],
  ['Les Andes et le Saint-Laurent', 'Un dossier montre des pentes aménagées en terrasses dans les Andes. L’autre montre des terres plus plates près du Saint-Laurent.', 'Quelle comparaison porte sur le relief ?', 'Le contraste entre les pentes et les terres plus plates', 'Le contraste entre deux températures', 'Les langues parlées dans les deux régions', 'Le relief décrit la forme du sol. Les températures et les précipitations décrivent plutôt le climat à long terme.'],
];

const mountainClimate: FieldNote = ['Deux milieux dans les Andes', 'Dans une vallée des Andes, les températures habituelles sont plus douces que sur les versants situés beaucoup plus haut. Au sommet, la neige peut rester longtemps.', 'Qu’est-ce qui contribue à cette différence de température ?', 'L’altitude', 'Le nom de la montagne', 'La forme du tracé sur la carte', 'Dans cette région, les températures baissent en général à mesure que l’altitude augmente.'];

const volcanoes: readonly FieldNote[] = [
  ['Du magma à la lave', 'De la roche fondue remonte sous la surface de la Terre. Pendant l’éruption, elle sort et s’écoule sur le sol.', 'Comment s’appelle la roche fondue qui s’écoule à la surface ?', 'La lave', 'La neige', 'Le sable', 'Sous la surface, la roche fondue s’appelle le magma. Quand elle s’écoule à la surface, on parle de lave.'],
  ['Après la coulée', 'Une coulée de lave descend une pente. Plus tard, elle se refroidit en surface, durcit et recouvre une partie du terrain.', 'Comment la coulée a-t-elle changé le paysage ?', 'Elle a ajouté une couche de roche', 'Elle a formé une couche de glace', 'Elle a effacé les pentes de toute la région', 'En refroidissant, la lave se solidifie et peut modifier le relief local.'],
  ['Des cendres dans le vent', 'Une éruption projette de minuscules fragments de roche et de verre. Le vent les pousse vers des champs et des villages voisins.', 'Qu’est-ce que le vent transporte dans ce dossier ?', 'Des cendres volcaniques', 'Une coulée de lave liquide', 'Des blocs de glace', 'Les cendres volcaniques sont assez fines pour être transportées par le vent et retomber loin du volcan.'],
];

function readFieldNote(note: FieldNote, tag: 'climate' | 'landforms' | 'volcanoes'): Task {
  const [title, evidence, question, answer, alternativeA, alternativeB, explanation] = note;
  return { tag, question, answer, choices: [answer, alternativeA, alternativeB], visual: { kind: 'text', title, paragraphs: [evidence] },
    hint: 'Relis les observations et cherche l’indice qui répond à la question.', explanation };
}

export function geography(rng: Rng, grade: Exclude<Grade, 1>, difficulty: Difficulty): Task {
  if (grade === 2) {
    const options = [readFieldNote(local[0]!, 'climate'), readFieldNote(local[1]!, 'climate'), readFieldNote(local[2]!, 'landforms')];
    return rng.pick(options);
  }
  const topic = rng.int(difficulty < 2 ? 2 : 0, grade >= 5 ? 3 : 2);
  if (topic === 0) return locate(rng, grade >= 5 ? [canada, usa, france, peru, brazil, japan, australia] : [canada, usa, france, peru], 'countries', difficulty);
  if (topic === 1) return locate(rng, grade >= 5 ? [pacific, atlantic, arctic, indian, southern] : [pacific, atlantic, arctic], 'oceans', difficulty);
  if (topic === 3) return readFieldNote(rng.pick(volcanoes), 'volcanoes');
  if (grade <= 4) return rng.pick([readFieldNote(climate[2]!, 'landforms'), readFieldNote(mountainClimate, 'climate')]);
  const comparison = rng.pick(climate);
  return readFieldNote(comparison, comparison === climate[2] ? 'landforms' : 'climate');
}
