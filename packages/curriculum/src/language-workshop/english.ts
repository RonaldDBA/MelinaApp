import type { LanguageGenerator } from './french';

/**
 * Original English scenes and dialogues, one stage per level (the stage titles in `index.ts`). Cycle One ESL is oral:
 * the child HEARS the English and answers a French question (listen-story) or hears and repeats a short reply (reply).
 * Each level draws from its own stage (and reviews the one before); level 5 reviews everything. Every stage has at least
 * 12 items.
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
    ['Look! A duck is in the water.', 'Quel animal est dans l’eau ?', 'Un canard', 'Un cochon', 'Un lapin'],
    ['Clara has a purple dress.', 'De quelle couleur est la robe de Clara ?', 'Violette', 'Verte', 'Brune'],
    ['Adam has four books on his desk.', 'Combien de livres Adam a-t-il ?', 'Quatre', 'Trois', 'Cinq'],
    ['Maya eats a yellow banana.', 'Quel fruit Maya mange-t-elle ?', 'Une banane', 'Une pomme', 'Une fraise'],
    ['Lucas has a little white rabbit.', 'De quelle couleur est le lapin de Lucas ?', 'Blanc', 'Noir', 'Brun'],
    ['Olivia drinks a glass of milk.', 'Que boit Olivia ?', 'Du lait', 'Du jus', 'De l’eau'],
    ['Nina has an orange fish.', 'De quelle couleur est le poisson de Nina ?', 'Orange', 'Rouge', 'Vert'],
    ['Hugo has a teddy bear. He hugs it at bedtime.', 'Quel jouet Hugo a-t-il ?', 'Un ourson en peluche', 'Un robot', 'Un ballon'],
  ],
  // 2. Actions et lieux: where she is, what she does
  2: [
    ['It is raining. Liam puts on his boots.', 'Qu’est-ce que Liam met à ses pieds ?', 'Des bottes', 'Des chaussettes', 'Des sandales'],
    ['A red ball is under the chair. Ella picks it up.', 'Où se trouve la balle au début ?', 'Sous la chaise', 'Sur la chaise', 'Près de la porte'],
    ['The children are in the park. They play on the swings.', 'Où sont les enfants ?', 'Au parc', 'À l’école', 'À la maison'],
    ['Zoe is in the bathroom. She is washing her hands.', 'Que fait Zoé ?', 'Elle se lave les mains', 'Elle mange', 'Elle dessine'],
    ['Omar is in the kitchen. He is making a sandwich.', 'Où est Omar ?', 'Dans la cuisine', 'Dans la chambre', 'Dans le jardin'],
    ['Jade is at the pool. She is swimming.', 'Que fait Jade ?', 'Elle nage', 'Elle court', 'Elle dort'],
    ['The cat is sleeping on the couch.', 'Où dort le chat ?', 'Sur le divan', 'Sous la table', 'Dans la boîte'],
    ['It is snowing. Kim and her dad are building a snowman.', 'Que construisent Kim et son papa ?', 'Un bonhomme de neige', 'Un château de sable', 'Une tour de blocs'],
    ['Simon is at the library. He is reading a book about whales.', 'Où est Simon ?', 'À la bibliothèque', 'À la piscine', 'Au magasin'],
    ['Grandma is in the garden. She is watering the flowers.', 'Que fait grand-maman ?', 'Elle arrose les fleurs', 'Elle lit un livre', 'Elle fait un gâteau'],
    ['Isaac is at the park. He is riding his bike.', 'Que fait Isaac au parc ?', 'Il fait du vélo', 'Il nage', 'Il patine'],
    ['The children are on the school bus. They are singing a song.', 'Où sont les enfants ?', 'Dans l’autobus scolaire', 'Dans la classe', 'Au parc'],
  ],
  // 3. Détails dans un récit: two or three sentences, one detail to keep
  3: [
    ['The class goes outside. Mia has a ball, but she leaves it in the classroom.', 'Où Mia laisse-t-elle sa balle ?', 'Dans la classe', 'Dans la cour', 'Dans son sac'],
    ['Leo sees two birds in the tree. One bird flies away. The other bird stays in the tree.', 'Combien d’oiseaux restent dans l’arbre ?', 'Un', 'Deux', 'Aucun'],
    ['Emma draws a green leaf. Her friend draws a yellow flower. They put both pictures on the wall.', 'Que dessine l’amie d’Emma ?', 'Une fleur jaune', 'Une feuille verte', 'Une fleur rouge'],
    ['At school, Sam cannot find his pencil. Ava gives him a pencil. Sam says thank you.', 'Qui donne un crayon à Sam ?', 'Ava', 'Sam', 'La personne qui enseigne'],
    ['Victor goes to the store with his mom. They buy bread, milk and eggs. Victor holds the eggs.', 'Qu’est-ce que Victor tient dans ses mains ?', 'Les œufs', 'Le pain', 'Le lait'],
    ['It is Lucy’s birthday. Her grandpa gives her a kite. It is red and yellow.', 'Quel cadeau Lucy reçoit-elle ?', 'Un cerf-volant', 'Un ballon', 'Un livre'],
    ['Oscar has a little dog. The dog’s name is Pepper. Pepper likes to run in the snow.', 'Où Pepper aime-t-il courir ?', 'Dans la neige', 'Dans l’eau', 'Dans la maison'],
    ['Yara and Amir go to the beach. Yara makes a sand castle. Amir swims in the water.', 'Que fait Amir ?', 'Il nage', 'Il fait un château de sable', 'Il dort'],
    ['In the morning, it is cold. Hana puts on her scarf and her mittens. Her mittens are blue.', 'De quelle couleur sont les mitaines de Hana ?', 'Bleues', 'Rouges', 'Vertes'],
    ['The teacher reads a story about a bear. The bear is tired. He sleeps all winter.', 'Quand l’ours dort-il ?', 'Tout l’hiver', 'Tout l’été', 'Tout l’automne'],
    ['Daniel has a fish tank. There are four orange fish in it. Every morning, Daniel gives them food.', 'Combien de poissons y a-t-il dans l’aquarium ?', 'Quatre', 'Deux', 'Six'],
    ['Sofia looks for her cat. She finds it in a big box. The cat is sleeping.', 'Où Sofia trouve-t-elle son chat ?', 'Dans une boîte', 'Sous le lit', 'Sur le divan'],
  ],
  // 4. Ordre des actions: first, then, last
  4: [
    ['The dog runs to the door. Then it sits down.', 'Que fait le chien à la fin ?', 'Il s’assoit', 'Il dort', 'Il court'],
    ['Ben has a small plant. First he puts it by the window. Then he gives it water.', 'Que fait Ben après avoir placé la plante ?', 'Il l’arrose', 'Il ouvre la fenêtre', 'Il change le pot'],
    ['First, Lily brushes her teeth. Then she puts on her pyjamas. Then she goes to bed.', 'Que fait Lily en premier ?', 'Elle se brosse les dents', 'Elle met son pyjama', 'Elle va au lit'],
    ['Max puts on his coat. Next, he takes his bag. Last, he opens the door.', 'Que fait Max en dernier ?', 'Il ouvre la porte', 'Il met son manteau', 'Il prend son sac'],
    ['First, Ana makes a snowball. Then she throws it to her dad.', 'Que fait Ana avec la boule de neige ?', 'Elle la lance à son papa', 'Elle la mange', 'Elle la met dans son sac'],
    ['First, Jacob washes his hands. Then he eats his lunch.', 'Que fait Jacob en premier ?', 'Il se lave les mains', 'Il mange son dîner', 'Il joue dehors'],
    ['First, Alice puts on her boots. Then she puts on her coat. Last, she puts on her hat.', 'Que met Alice en dernier ?', 'Son chapeau', 'Ses bottes', 'Son manteau'],
    ['First, Grace cuts the paper. Then she glues it. Last, she shows her picture to her dad.', 'Que fait Grace en dernier ?', 'Elle montre son image à son papa', 'Elle découpe le papier', 'Elle colle le papier'],
    ['The bus stops. First, the children get off. Then they walk into the school.', 'Que font les enfants après être descendus de l’autobus ?', 'Ils entrent dans l’école', 'Ils mangent une collation', 'Ils remontent dans l’autobus'],
    ['First, Ivy opens her book. Next, she reads a page. Last, she closes the book and goes to sleep.', 'Que fait Ivy en premier ?', 'Elle ouvre son livre', 'Elle lit une page', 'Elle s’endort'],
    ['It is Halloween. First, Rosa puts on her costume. Then she takes her bag. Last, she rings the doorbell.', 'Que fait Rosa juste après avoir mis son costume ?', 'Elle prend son sac', 'Elle sonne à la porte', 'Elle mange des bonbons'],
    ['Eli gets up. First, he eats his breakfast. Then he brushes his teeth.', 'Que fait Eli après avoir mangé ?', 'Il se brosse les dents', 'Il se lève', 'Il va au lit'],
    ['First, the snow falls. Then Leah and her brother go outside. Last, they make a snow angel.', 'Que font Leah et son frère à la fin ?', 'Ils font un ange dans la neige', 'Ils sortent', 'Ils regardent la neige tomber'],
  ],
  // 5. Réécouter pour vérifier: «but», «not», a small count — the kind of detail heard wrong the first time
  5: [
    ['Nora wants to play outside. It starts to rain, so she plays with her blocks inside.', 'Pourquoi Nora joue-t-elle à l’intérieur ?', 'Il pleut', 'Elle a faim', 'Il fait nuit'],
    ['Jack has three apples. He eats one apple and gives one apple to his sister.', 'Combien de pommes reste-t-il à Jack ?', 'Une', 'Deux', 'Trois'],
    ['Mia likes cats, but she does not like dogs. Her brother likes dogs.', 'Quel animal Mia n’aime-t-elle pas ?', 'Les chiens', 'Les chats', 'Les oiseaux'],
    ['On Monday, Leo goes to the library. On Friday, he goes to the pool.', 'Où va Léo le vendredi ?', 'À la piscine', 'À la bibliothèque', 'Au parc'],
    ['Jonah has five cookies. He eats two cookies.', 'Combien de biscuits reste-t-il à Jonah ?', 'Trois', 'Deux', 'Cinq'],
    ['Lina likes milk, but she does not like juice.', 'Qu’est-ce que Lina n’aime pas ?', 'Le jus', 'Le lait', 'L’eau'],
    ['On Saturday, Molly and her mom go skating. On Sunday, they bake a cake.', 'Que font Molly et sa maman le dimanche ?', 'Elles font un gâteau', 'Elles patinent', 'Elles vont à la piscine'],
    ['The dog is not in the garden. It is under the table.', 'Où est le chien ?', 'Sous la table', 'Dans le jardin', 'Sur le lit'],
    ['There are six ducks on the pond. Two ducks fly away.', 'Combien de canards restent sur l’étang ?', 'Quatre', 'Six', 'Deux'],
    ['Owen wants his red cap, but he cannot find it. So he wears his green cap.', 'De quelle couleur est la casquette qu’Owen porte ?', 'Verte', 'Rouge', 'Bleue'],
    ['On Tuesday, Mila has music class. On Thursday, she has gym class.', 'Quel jour Mila a-t-elle son cours de musique ?', 'Le mardi', 'Le jeudi', 'Le lundi'],
    ['It is sunny, but it is very cold. Rami puts on his mittens.', 'Pourquoi Rami met-il ses mitaines ?', 'Il fait très froid', 'Il fait chaud', 'Il pleut'],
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
    ['Hi! I’m Lucy.', 'Hi, Lucy', 'Good night', 'I’m seven', 'Une nouvelle amie te dit bonjour et son prénom.'],
    ['Good night!', 'Good night', 'Good morning', 'Nice to meet you too', 'C’est l’heure de dormir. Quelqu’un te dit bonne nuit.'],
    ['Goodbye!', 'Bye! See you soon', 'Hello', 'I’m fine, thank you', 'Ton amie part et te dit au revoir.'],
    ['What grade are you in?', 'I’m in grade two', 'I’m fine, thank you', 'Good night', 'Quelqu’un te demande en quelle année tu es. Tu es en 2e année.'],
    ['I’m happy today. And you?', 'I’m happy too', 'My name is Alex', 'Good night', 'Une amie te dit qu’elle est contente et te demande comment tu te sens. Toi aussi, tu te sens bien.'],
    ['This is my brother, Sam.', 'Hello, Sam', 'Good night', 'I’m seven', 'Une amie te présente son frère Sam.'],
    ['Good afternoon!', 'Good afternoon', 'Good night', 'See you tomorrow', 'Quelqu’un te salue l’après-midi.'],
    ['Who is this in the picture?', 'It’s my grandma', 'I’m seven', 'Good morning', 'Tu montres une photo de ta grand-maman.'],
  ],
  // 2. Offrir et remercier
  2: [
    ['Would you like some water?', 'Yes, please', 'I’m seven', 'You’re welcome', 'On t’offre de l’eau et tu en veux.'],
    ['Thank you for your help!', 'You’re welcome', 'I’m seven', 'Yes, please', 'Quelqu’un te remercie pour ton aide.'],
    ['Can I borrow a pencil, please?', 'Here you go', 'I’m fine, thank you', 'I’m seven', 'Quelqu’un veut emprunter un crayon et tu peux le lui prêter.'],
    ['I’m sorry I dropped your book.', 'That’s okay', 'Here you go', 'I’m seven', 'Quelqu’un s’excuse d’avoir échappé ton livre.'],
    ['Here is a cookie for you.', 'Thank you', 'Good night', 'I’m seven', 'Une amie t’offre un biscuit.'],
    ['Would you like some juice?', 'No, thank you', 'Nice to meet you', 'I’m seven', 'On t’offre du jus, mais tu n’as pas soif.'],
    ['Can you pass the crayons, please?', 'Sure, here you go', 'Good morning', 'I’m fine, thank you', 'Une amie te demande les crayons de cire et tu les lui donnes.'],
    ['Happy birthday!', 'Thank you', 'You’re welcome', 'Good morning', 'C’est ta fête et une amie te souhaite bonne fête.'],
    ['Thank you for the present!', 'You’re welcome', 'Yes, please', 'Good night', 'Tu as donné un cadeau à ton ami et il te remercie.'],
    ['Excuse me, can I sit here?', 'Yes, sure', 'Happy birthday', 'I’m seven', 'Quelqu’un veut s’asseoir à côté de toi et la place est libre.'],
    ['Do you want more soup?', 'Yes, please', 'You’re welcome', 'Good night', 'Au souper, on t’offre encore de la soupe et tu en veux encore.'],
    ['Do you want an apple or a banana?', 'A banana, please', 'Yes, I am', 'You’re welcome', 'On t’offre un fruit. Tu choisis la banane.'],
  ],
  // 3. Reconnaître une question
  3: [
    ['What colour is the sky today?', 'It’s blue', 'It’s a bird', 'I like apples', 'Devant un dessin du ciel bleu, quelqu’un te demande sa couleur.'],
    ['Which fruit do you like?', 'I like apples', 'I’m seven', 'I see a dog', 'Quelqu’un veut savoir quel fruit tu aimes.'],
    ['What do you see in the picture?', 'I see a dog', 'I’m seven', 'Good morning', 'Sur l’image, il y a un chien.'],
    ['Where is your bag?', 'It’s on my chair', 'It’s blue', 'Yes, please', 'Ton sac est sur ta chaise.'],
    ['How many cats do you see?', 'I see two cats', 'I see a dog', 'It’s blue', 'Sur l’image, il y a deux chats.'],
    ['What’s the weather like today?', 'It’s sunny', 'It’s on my chair', 'I’m seven', 'Tu regardes par la fenêtre : il fait soleil.'],
    ['What colour is your coat?', 'It’s red', 'It’s sunny', 'I like apples', 'Ton manteau est rouge.'],
    ['What is your favourite animal?', 'I like cats', 'It’s red', 'I’m seven', 'Ton animal préféré est le chat.'],
    ['Where is the cat?', 'It’s under the table', 'It’s blue', 'I like apples', 'Sur l’image, le chat est sous la table.'],
    ['What day is it today?', 'It’s Monday', 'It’s sunny', 'I see a dog', 'Aujourd’hui, c’est lundi.'],
    ['What is in your lunch box?', 'A sandwich and an apple', 'It’s Monday', 'I see two cats', 'Dans ta boîte à lunch, il y a un sandwich et une pomme.'],
    ['Can you count to five?', 'One, two, three, four, five', 'It’s red', 'It’s Monday', 'On te demande de compter jusqu’à cinq.'],
  ],
  // 4. Répondre dans une situation familière
  4: [
    ['Do you need help with your bag?', 'Yes, please', 'My name is Alex', 'I like apples', 'On te propose de l’aide et tu veux l’accepter.'],
    ['Do you want to play with me?', 'Yes, let’s play', 'I’m fine, thank you', 'It’s a pencil', 'Un ami t’invite à jouer et tu as envie de jouer.'],
    ['Are you hungry?', 'Yes, I am', 'My name is Alex', 'See you tomorrow', 'C’est l’heure de la collation et tu as faim.'],
    ['Is this your pencil?', 'Yes, thank you', 'I’m seven', 'It’s blue', 'Quelqu’un te tend ton crayon, que tu avais perdu.'],
    ['Are you tired?', 'No, I’m not', 'Yes, please', 'My name is Alex', 'C’est le matin et tu te sens plein d’énergie.'],
    ['Can you help me, please?', 'Yes, of course', 'No, thank you', 'It’s Monday', 'Un ami a besoin d’aide pour ramasser ses crayons et tu veux l’aider.'],
    ['Let’s build a snowman!', 'Good idea!', 'Good night', 'It’s blue', 'Il a neigé et ton ami propose de faire un bonhomme de neige. Tu es d’accord.'],
    ['Trick or treat!', 'Here’s a candy', 'Happy birthday', 'Good morning', 'C’est l’Halloween. Des enfants costumés sonnent à ta porte et tu leur donnes un bonbon.'],
    ['Is it your turn?', 'Yes, it’s my turn', 'No, thank you', 'I’m seven', 'Vous jouez à un jeu et c’est à toi de jouer.'],
    ['You fell! Are you okay?', 'Yes, I’m okay', 'Happy birthday', 'Here you go', 'Tu as glissé dans la cour, mais tu n’as pas mal.'],
    ['Put your coat on, please. It’s cold!', 'Okay, Dad', 'Good night', 'I like apples', 'Ton papa te demande de mettre ton manteau avant de sortir.'],
    ['Do you like pizza?', 'Yes, I love pizza', 'No, I’m not', 'It’s Monday', 'On mange de la pizza et c’est ton repas préféré.'],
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
