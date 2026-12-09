import type { LanguageGenerator } from './french';

/**
 * Original English scenes and dialogues, one stage per level (the stage titles in `index.ts`). Cycle One ESL is oral:
 * the child HEARS the English and answers a French question (listen-story) or hears and repeats a short reply (reply).
 * Each level draws from its own stage (and reviews the one before); level 5 reviews everything. Every stage has at least
 * 4 items.
 */
type Scene = readonly [say: string, question: string, answer: string, wrong1: string, wrong2: string];
const scenes: Record<1 | 2 | 3 | 4 | 5, readonly Scene[]> = {
  // 1. Objets familiers: one sentence, one object, colour or animal
  1: [
    ['Mia has a blue bag. She puts a book in her bag.', 'Quel objet Mia met-elle dans son sac ?', 'Un livre', 'Un crayon', 'Une balle'],
    ['Tom opens his lunch box. He takes out an apple.', 'Quel fruit Tom sort-il de sa boîte ?', 'Une pomme', 'Une poire', 'Une banane'],
    ['Sara has two pencils. She gives one pencil to Ben.', 'Qu’est-ce que Sara donne à Ben ?', 'Un crayon', 'Un livre', 'Un sac'],
    ['Look! A cat is on the bed.', 'Quel animal est sur le lit ?', 'Un chat', 'Un chien', 'Un lapin'],
    ['Noah has a big red ball.', 'De quelle couleur est la balle de Noah ?', 'Rouge', 'Bleue', 'Verte'],
    ['Ben has a yellow hat.', 'De quelle couleur est le chapeau de Ben ?', 'Jaune', 'Rouge', 'Noir'],
  ],
  // 2. Actions et lieux: where she is, what she does
  2: [
    ['It is raining. Liam puts on his boots.', 'Qu’est-ce que Liam met à ses pieds ?', 'Des bottes', 'Des chaussettes', 'Des sandales'],
    ['A red ball is under the chair. Ella picks it up.', 'Où se trouve la balle au début ?', 'Sous la chaise', 'Sur la chaise', 'Près de la porte'],
    ['The children are in the park. They play on the swings.', 'Où sont les enfants ?', 'Au parc', 'À l’école', 'À la maison'],
    ['Zoe is in the bathroom. She is washing her hands.', 'Que fait Zoé ?', 'Elle se lave les mains', 'Elle mange', 'Elle dessine'],
  ],
  // 3. Détails dans un récit: two or three sentences, one detail to keep
  3: [
    ['The class goes outside. Mia has a ball, but she leaves it in the classroom.', 'Où Mia laisse-t-elle sa balle ?', 'Dans la classe', 'Dans la cour', 'Dans son sac'],
    ['Leo sees two birds in the tree. One bird flies away. The other bird stays in the tree.', 'Combien d’oiseaux restent dans l’arbre ?', 'Un', 'Deux', 'Aucun'],
    ['Emma draws a green leaf. Her friend draws a yellow flower. They put both pictures on the wall.', 'Que dessine l’amie d’Emma ?', 'Une fleur jaune', 'Une feuille verte', 'Une fleur rouge'],
    ['At school, Sam cannot find his pencil. Ava gives him a pencil. Sam says thank you.', 'Qui donne un crayon à Sam ?', 'Ava', 'Sam', 'La personne qui enseigne'],
  ],
  // 4. Ordre des actions: first, then, last
  4: [
    ['The dog runs to the door. Then it sits down.', 'Que fait le chien à la fin ?', 'Il s’assoit', 'Il dort', 'Il court'],
    ['Ben has a small plant. First he puts it by the window. Then he gives it water.', 'Que fait Ben après avoir placé la plante ?', 'Il l’arrose', 'Il ouvre la fenêtre', 'Il change le pot'],
    ['First, Lily brushes her teeth. Then she puts on her pyjamas. Then she goes to bed.', 'Que fait Lily en premier ?', 'Elle se brosse les dents', 'Elle met son pyjama', 'Elle va au lit'],
    ['Max puts on his coat. Next, he takes his bag. Last, he opens the door.', 'Que fait Max en dernier ?', 'Il ouvre la porte', 'Il met son manteau', 'Il prend son sac'],
    ['First, Ana makes a snowball. Then she throws it to her dad.', 'Que fait Ana avec la boule de neige ?', 'Elle la lance à son papa', 'Elle la mange', 'Elle la met dans son sac'],
  ],
  // 5. Réécouter pour vérifier: «but», «not», a small count — the kind of detail heard wrong the first time
  5: [
    ['Nora wants to play outside. It starts to rain, so she plays with her blocks inside.', 'Pourquoi Nora joue-t-elle à l’intérieur ?', 'Il pleut', 'Elle a faim', 'Il fait nuit'],
    ['Jack has three apples. He eats one apple and gives one apple to his sister.', 'Combien de pommes reste-t-il à Jack ?', 'Une', 'Deux', 'Trois'],
    ['Mia likes cats, but she does not like dogs. Her brother likes dogs.', 'Quel animal Mia n’aime-t-elle pas ?', 'Les chiens', 'Les chats', 'Les oiseaux'],
    ['On Monday, Leo goes to the library. On Friday, he goes to the pool.', 'Où va Léo le vendredi ?', 'À la piscine', 'À la bibliothèque', 'Au parc'],
  ],
};

const stageOf = (level: number) => Math.min(5, Math.max(1, level)) as 1 | 2 | 3 | 4 | 5;
/** Level n: its own stage twice as often as the stage before (spaced review); level 5: everything. */
const poolFor = <T,>(byStage: Record<1 | 2 | 3 | 4 | 5, readonly T[]>, level: number): readonly T[] => {
  const stage = stageOf(level);
  if (stage === 5) return Object.values(byStage).flat();
  return stage === 1 ? byStage[1] : [...byStage[stage], ...byStage[stage], ...byStage[(stage - 1) as 1 | 2 | 3 | 4]];
};

export const listenStory: LanguageGenerator = (rng, level) => {
  const [say, question, answer, ...wrong] = rng.pick(poolFor(scenes, level));
  return {
    tag: 'listen-details', prompt: question, answer, wrong, say,
    hint: 'Écoute de nouveau. Cherche les mots qui répondent à la question.',
    explanation: `Réponse : ${answer}. Tu as entendu : « ${say} »`,
  };
};

type Dialogue = readonly [say: string, answer: string, wrong1: string, wrong2: string, context: string];
const dialogues: Record<1 | 2 | 3 | 4 | 5, readonly Dialogue[]> = {
  // 1. Saluer et se présenter
  1: [
    ['How are you?', 'I’m fine, thank you', 'My name is Alex', 'See you tomorrow', 'Quelqu’un te demande comment tu vas.'],
    ['What’s your name?', 'My name is Alex', 'I’m fine, thank you', 'It’s a pencil', 'Quelqu’un te demande ton prénom.'],
    ['How old are you?', 'I’m seven', 'See you tomorrow', 'My name is Alex', 'Quelqu’un te demande ton âge. Imagine que tu as sept ans.'],
    ['Good morning, class!', 'Good morning', 'Thank you for your help', 'I’m seven', 'La classe entend une salutation du matin.'],
    ['It’s time to go home. See you tomorrow!', 'See you tomorrow', 'Good morning', 'Yes, please', 'Quelqu’un te dit au revoir jusqu’à demain.'],
    ['Nice to meet you!', 'Nice to meet you too', 'I like apples', 'It’s blue', 'Un nouvel ami te dit qu’il est content de te rencontrer.'],
  ],
  // 2. Offrir et remercier
  2: [
    ['Would you like some water?', 'Yes, please', 'I’m seven', 'You’re welcome', 'On t’offre de l’eau et tu en veux.'],
    ['Thank you for your help!', 'You’re welcome', 'I’m seven', 'Yes, please', 'Quelqu’un te remercie pour ton aide.'],
    ['Can I borrow a pencil, please?', 'Here you go', 'I’m fine, thank you', 'I’m seven', 'Quelqu’un veut emprunter un crayon et tu peux le lui prêter.'],
    ['I’m sorry I dropped your book.', 'That’s okay', 'Here you go', 'I’m seven', 'Quelqu’un s’excuse d’avoir échappé ton livre.'],
  ],
  // 3. Reconnaître une question
  3: [
    ['What colour is the sky today?', 'It’s blue', 'It’s a bird', 'I like apples', 'Devant un dessin du ciel bleu, quelqu’un te demande sa couleur.'],
    ['Which fruit do you like?', 'I like apples', 'I’m seven', 'I see a dog', 'Quelqu’un veut savoir quel fruit tu aimes.'],
    ['What do you see in the picture?', 'I see a dog', 'I’m seven', 'Good morning', 'Sur l’image, il y a un chien.'],
    ['Where is your bag?', 'It’s on my chair', 'It’s blue', 'Yes, please', 'Ton sac est sur ta chaise.'],
  ],
  // 4. Répondre dans une situation familière
  4: [
    ['Do you need help with your bag?', 'Yes, please', 'My name is Alex', 'I like apples', 'On te propose de l’aide et tu veux l’accepter.'],
    ['Do you want to play with me?', 'Yes, let’s play', 'I’m fine, thank you', 'It’s a pencil', 'Un ami t’invite à jouer et tu as envie de jouer.'],
    ['Are you hungry?', 'Yes, I am', 'My name is Alex', 'See you tomorrow', 'C’est l’heure de la collation et tu as faim.'],
    ['Is this your pencil?', 'Yes, thank you', 'I’m seven', 'It’s blue', 'Quelqu’un te tend ton crayon, que tu avais perdu.'],
  ],
  // 5. Révision des échanges: everything above
  5: [],
};

export const reply: LanguageGenerator = (rng, level) => {
  const [say, answer, wrong1, wrong2, context] = rng.pick(poolFor(dialogues, level));
  return {
    tag: 'everyday-reply', prompt: 'Écoute et choisis une réponse que tu pourrais dire.',
    answer, wrong: [wrong1, wrong2], say, sayChoices: true,
    hint: `${context} Écoute les réponses, puis choisis celle qui convient.`,
    explanation: `Tu as entendu : « ${say} » ${context} À ton tour de dire « ${answer} » à voix haute.`,
  };
};
