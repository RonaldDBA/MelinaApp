import type { LanguageGenerator } from './french';

const scenes = [
  ['Mia has a blue bag. She puts a book in her bag.', 'Quel objet Mia met-elle dans son sac ?', 'Un livre', 'Un crayon', 'Une balle'],
  ['Tom opens his lunch box. He takes out an apple.', 'Quel fruit Tom sort-il de sa boîte ?', 'Une pomme', 'Une poire', 'Une banane'],
  ['Sara has two pencils. She gives one pencil to Ben.', 'Qu’est-ce que Sara donne à Ben ?', 'Un crayon', 'Un livre', 'Un sac'],
  ['It is raining. Liam puts on his boots.', 'Qu’est-ce que Liam met à ses pieds ?', 'Des bottes', 'Des chaussettes', 'Des sandales'],
  ['The dog runs to the door. Then it sits down.', 'Que fait le chien à la fin ?', 'Il s’assoit', 'Il dort', 'Il court'],
  ['A red ball is under the chair. Ella picks it up.', 'Où se trouve la balle au début ?', 'Sous la chaise', 'Sur la chaise', 'Près de la porte'],
  ['Ben has a small plant. First he puts it by the window. Then he gives it water.', 'Que fait Ben après avoir placé la plante ?', 'Il l’arrose', 'Il ouvre la fenêtre', 'Il change le pot'],
  ['The class goes outside. Mia has a ball, but she leaves it in the classroom.', 'Où Mia laisse-t-elle sa balle ?', 'Dans la classe', 'Dans la cour', 'Dans son sac'],
  ['Leo sees two birds in the tree. One bird flies away. The other bird stays in the tree.', 'Combien d’oiseaux restent dans l’arbre ?', 'Un', 'Deux', 'Aucun'],
  ['Emma draws a green leaf. Her friend draws a yellow flower. They put both pictures on the wall.', 'Que dessine l’amie d’Emma ?', 'Une fleur jaune', 'Une feuille verte', 'Une fleur rouge'],
  ['Nora wants to play outside. It starts to rain, so she plays with her blocks inside.', 'Pourquoi Nora joue-t-elle à l’intérieur ?', 'Il pleut', 'Elle a faim', 'Il fait nuit'],
  ['At school, Sam cannot find his pencil. Ava gives him a pencil. Sam says thank you.', 'Qui donne un crayon à Sam ?', 'Ava', 'Sam', 'La personne qui enseigne'],
] as const;

export const listenStory: LanguageGenerator = (rng, level) => {
  const [say, question, answer, ...wrong] = rng.pick(level <= 2 ? scenes.slice(0, 7) : scenes);
  return {
    tag: 'listen-details', prompt: question, answer, wrong, say,
    hint: 'Écoute de nouveau. Cherche les mots qui répondent à la question.',
    explanation: `Réponse : ${answer}. Tu as entendu : « ${say} »`,
  };
};

const dialogues = [
  ['How are you?', 'I’m fine, thank you', 'My name is Alex', 'See you tomorrow', 'Quelqu’un te demande comment tu vas.'],
  ['What’s your name?', 'My name is Alex', 'I’m fine, thank you', 'It’s a pencil', 'Quelqu’un te demande ton prénom.'],
  ['It’s time to go home. See you tomorrow!', 'See you tomorrow', 'Good morning', 'Yes, please', 'Quelqu’un te dit au revoir jusqu’à demain.'],
  ['Would you like some water?', 'Yes, please', 'I’m seven', 'You’re welcome', 'On t’offre de l’eau et tu en veux.'],
  ['Thank you for your help!', 'You’re welcome', 'I’m seven', 'Yes, please', 'Quelqu’un te remercie pour ton aide.'],
  ['Can I borrow a pencil, please?', 'Here you go', 'I’m fine, thank you', 'I’m seven', 'Quelqu’un veut emprunter un crayon et tu peux le lui prêter.'],
  ['How old are you?', 'I’m seven', 'See you tomorrow', 'My name is Alex', 'Quelqu’un te demande ton âge. Imagine que tu as sept ans.'],
  ['What colour is the sky today?', 'It’s blue', 'It’s a bird', 'I like apples', 'Devant un dessin du ciel bleu, quelqu’un te demande sa couleur.'],
  ['Which fruit do you like?', 'I like apples', 'I’m seven', 'I see a dog', 'Quelqu’un veut savoir quel fruit tu aimes.'],
  ['Do you need help with your bag?', 'Yes, please', 'My name is Alex', 'I like apples', 'On te propose de l’aide et tu veux l’accepter.'],
  ['Good morning, class!', 'Good morning', 'Thank you for your help', 'I’m seven', 'La classe entend une salutation du matin.'],
  ['I’m sorry I dropped your book.', 'That’s okay', 'Here you go', 'I’m seven', 'Quelqu’un s’excuse d’avoir échappé ton livre.'],
] as const;

export const reply: LanguageGenerator = (rng, level) => {
  const [say, answer, wrong1, wrong2, context] = rng.pick(level <= 2 ? dialogues.slice(0, 7) : dialogues);
  return {
    tag: 'everyday-reply', prompt: 'Écoute et choisis une réponse que tu pourrais dire.',
    answer, wrong: [wrong1, wrong2], say, sayChoices: true,
    hint: `${context} Écoute les réponses, puis choisis celle qui convient.`,
    explanation: `Tu as entendu : « ${say} » ${context} À ton tour de dire « ${answer} » à voix haute.`,
  };
};
