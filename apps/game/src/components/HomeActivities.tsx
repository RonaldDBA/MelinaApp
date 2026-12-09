/**
 * «À la maison»: ideas for the parents, away from the screen, for what a tablet cannot teach well (the tripod pencil
 * grip, waiting one's turn, saying new words aloud). Each card names a goal in plain words and two or three quick
 * activities with everyday objects. Shown for the little ones (3 to 5 years old).
 */
const cards: Array<{ icon: string; goal: string; why: string; ideas: string[] }> = [
  {
    icon: '✏️',
    goal: 'Tenir le crayon avec trois doigts',
    why: 'La prise du pouce, de l’index et du majeur (la « pince ») se construit avec la force des petits doigts.',
    ideas: [
      'Des crayons de cire cassés en petits bouts : un bout court oblige à le tenir du bout des doigts.',
      'Pâte à modeler : rouler des petites billes entre le pouce et l’index, faire des serpents, pincer des « piquants » de hérisson.',
      'Transvaser des pompons ou des céréales avec une pince à cuisson ou une pince à linge.',
      'Coller des autocollants sur une ligne, dessiner sur une feuille scotchée au mur (le poignet se place bien).',
    ],
  },
  {
    icon: '⏳',
    goal: 'Rester un peu plus longtemps à une activité',
    why: 'Allonger peu à peu : de 5 minutes vers 10 à 15 minutes, avec un repère visible du temps qui passe.',
    ideas: [
      'Annoncer la durée avec le soleil du jeu ou un sablier, puis féliciter quand il va jusqu’au bout.',
      'Choisir un coin calme, sans télé ni bruit; des coquilles sur les oreilles peuvent aider.',
      'Allonger peu à peu la minuterie du jeu (espace parents) quand 5 minutes deviennent faciles.',
    ],
  },
  {
    icon: '✋',
    goal: 'Retenir son geste quand on le demande',
    why: 'Attendre, ne pas toucher, rester assis : un jeu court et drôle s’apprend mieux qu’un rappel répété.',
    ideas: [
      'Jouer à « Stop ou go! » dans le jeu, puis en vrai : danser, et s’arrêter quand la musique s’arrête.',
      '« Jean dit » : bouger seulement quand la phrase commence par « Jean dit ».',
      'Montrer une image (main ouverte = j’attends, oreille = j’écoute) plutôt que répéter la consigne.',
    ],
  },
  {
    icon: '🗣️',
    goal: 'Nouveaux mots et sons plus difficiles',
    why: 'Reformuler sa phrase en entier, sans lui demander de répéter, en appuyant un peu sur le son difficile.',
    ideas: [
      'Pendant le bain ou le repas, nommer ce qu’il fait avec un mot nouveau (« tu verses », « c’est tiède »).',
      'Lire une histoire courte seul à seul et laisser l’enfant finir les phrases qu’il connaît.',
      'Dans le jeu, après une bonne réponse, la voix redit le mot lentement : le redire ensemble, pour s’amuser.',
    ],
  },
  {
    icon: '👀',
    goal: 'Remarquer les changements (son point fort)',
    why: 'Un enfant qui voit tout de suite ce qui a changé aime qu’on le mette au défi.',
    ideas: [
      'Poser 3 ou 4 jouets sur la table, il ferme les yeux, on en cache un : lequel est parti?',
      'Dans le jeu : « Qu’est-ce qui a changé? » avec Lila.',
    ],
  },
];

export function HomeActivities() {
  return <div className="pa-panel mint home-activities" data-testid="home-activities">
    <h3 className="rp-h">🏡 À la maison</h3>
    <p className="pa-note">Des idées sans écran pour ce que le jeu ne peut pas bien enseigner. Quelques minutes suffisent.</p>
    <div className="home-activity-grid">
      {cards.map(card => <article key={card.goal} className="home-activity">
        <h4><span aria-hidden="true">{card.icon}</span> {card.goal}</h4>
        <p className="small muted">{card.why}</p>
        <ul>{card.ideas.map(idea => <li key={idea}>{idea}</li>)}</ul>
      </article>)}
    </div>
  </div>;
}

/** Minutes of the visual timer; 0 = no timer. The same list as the server (FOCUS_CHOICES). */
export const focusChoices = [0, 5, 8, 10, 12, 15, 20];

export function FocusSelect({ value, onChange }: { value: number; onChange: (minutes: number) => void }) {
  return <select aria-label="Minuterie visuelle" data-testid="focus-minutes" value={value} onChange={event => onChange(Number(event.target.value))}>
    {focusChoices.map(minutes => <option key={minutes} value={minutes}>{minutes === 0 ? 'Pas de minuterie' : `${minutes} minutes`}</option>)}
  </select>;
}
