import type { MathDiagram } from '@melina/shared';
import { item, numberChoices, pick, type ItemGenerator } from './item';

export const patternFruit: Record<string, string> = { '🍎': 'Pomme', '🍐': 'Poire', '🍓': 'Fraise', '🫐': 'Bleuet' };

export const patternsAndFractions: { patterns: ItemGenerator; fractions: ItemGenerator } = {
  patterns(rng, level) {
    const symbols = rng.shuffle(['🍎', '🍐', '🍓', '🫐']);
    const names = patternFruit;
    const motif = pick(rng, level === 1 ? [[0, 1], [0, 1, 1]] : [[0, 1, 2], [0, 0, 1, 2], [0, 1, 2, 1]]);
    const length = motif.length * 2 + 1;
    const gap = level < 3 ? length - 1 : rng.int(motif.length, length - 1);
    const answer = symbols[motif[gap % motif.length]!]!;
    const objects = Array.from({ length }, (_, i) => i === gap ? '?' : symbols[motif[i % motif.length]!]!);
    return item('object-pattern', 'Quel fruit complète la suite ?', names[answer]!, symbols.map(symbol => names[symbol]!), 'Retrouve le plus petit groupe de fruits qui se répète.', `Le motif se répète : ${motif.map(i => names[symbols[i]!]!).join(', ')}. Le fruit manquant est « ${names[answer]} ».`, { kind: 'math-pattern', objects });
  },
  fractions(rng, level) {
    const parts = pick(rng, level === 1 ? [2, 4] : level < 4 ? [2, 3, 4] : [3, 4, 6, 8]);
    const shaded = level < 3 ? 1 : rng.int(1, parts - 1);
    const representation = pick(rng, ['band', 'circle', 'collection'] as const);
    const visual: MathDiagram = { kind: 'math-fraction', parts, shaded, representation };
    if (level >= 4 && rng.int(0, 1) === 0) {
      const white = parts - shaded;
      return item('fraction-remaining', 'Quelle fraction est restée blanche ?', `${white}/${parts}`, [`${shaded}/${parts}`, `1/${parts}`, `${white}/${parts + 1}`, `${parts}/${parts}`], 'Compte les parts blanches et le nombre total de parts égales.', `Il y a ${white} ${white === 1 ? 'part blanche' : 'parts blanches'} sur ${parts}, ce qui donne ${white}/${parts}.`, visual);
    }
    if (shaded === 1 && parts <= 4 && rng.int(0, 1) === 0) {
      const names = ['La moitié', 'Un tiers', 'Un quart'];
      return item('fraction-name', 'Comment nomme-t-on la part colorée ?', names[parts - 2]!, names, 'Compte les parts égales que forme le tout.', `Une part sur ${parts} : on écrit 1/${parts} et on dit « ${names[parts - 2]} ».`, visual);
    }
    return item('fraction-shaded', 'Quelle fraction est colorée ?', `${shaded}/${parts}`, [`${parts}/${shaded}`, `${shaded + 1}/${parts}`, `${shaded}/${parts + 1}`], 'Compte le nombre total de parts égales, puis les parts colorées.', `Le nombre du haut indique la quantité colorée (${shaded}). Celui du bas indique le nombre total de parts (${parts}). On écrit ${shaded}/${parts}.`, visual);
  },
};

const time = (hours: number, minutes: number) => `${hours} h ${String(minutes).padStart(2, '0')}`;

export const clock: ItemGenerator = (rng, level) => {
  const hour = rng.int(1, 12);
  const minute = level === 1 ? 0 : pick(rng, level <= 3 ? [0, 15, 30, 45] : [5, 10, 20, 25, 35, 40, 50, 55]);
  const visual = { kind: 'math-clock', hour, minute } as const;
  if (level >= 3 && rng.int(0, 2) === 0) {
    const afternoon = rng.int(0, 1) === 1;
    const h = hour % 12 + (afternoon ? 12 : 0);
    const moment = hour === 12 ? (afternoon ? 'à partir de midi' : 'à partir de minuit') : (afternoon ? 'l’après-midi' : 'le matin');
    const rule = hour === 12 ? (afternoon ? 'À midi, on écrit 12 h.' : 'À minuit, on écrit 0 h.')
      : afternoon ? 'Après midi, on ajoute 12 aux heures.' : 'Le matin, on garde ce nombre d’heures.';
    return item('day-period', `L’horloge indique un rendez-vous ${moment}. Quelle heure écrit-on sur 24 heures ?`, time(h, minute), [time((h + 12) % 24, minute), time((h + 1) % 24, minute), time(h, (minute + 15) % 60)], 'Lis les deux aiguilles, puis pense au moment de la journée.', `L’horloge montre ${time(hour, minute)}. ${rule} On écrit ${time(h, minute)}.`, visual);
  }
  return item('clock-face', 'Quelle heure indique l’horloge ?', time(hour, minute), [time(hour % 12 + 1, minute), time(hour, (minute + 15) % 60), time(hour, (minute + 30) % 60)], 'La courte aiguille donne l’heure. Compte par cinq pour lire la longue.', `La courte aiguille se rapporte à ${hour} h et la grande indique ${minute} min. Il est ${time(hour, minute)}.`, visual);
};

export const temperature: ItemGenerator = (rng, level) => {
  const degrees = level === 1 ? rng.int(1, 5) * 5 : rng.int(3, 27);
  const visual = { kind: 'math-thermometer', degrees } as const;
  if (level >= 3 && rng.int(0, 1) === 0) {
    const later = degrees + rng.int(1, 5);
    const difference = later - degrees;
    return item('temperature-rise', `À midi, il fait ${later} °C. De combien de degrés la température a-t-elle augmenté depuis la mesure montrée ?`, difference, numberChoices(difference), 'Lis la première température à la hauteur du liquide, puis calcule la différence.', `Le thermomètre indique ${degrees} °C. L’écart est ${later} − ${degrees} = ${difference} °C.`, visual);
  }
  return item('thermometer', 'Quelle température indique le thermomètre, en degrés Celsius ?', degrees, numberChoices(degrees, level === 1 ? 5 : 1), 'Observe où la colonne colorée s’arrête.', `Le liquide atteint la graduation ${degrees}. La température est de ${degrees} °C.`, visual);
};

export const calendar: ItemGenerator = (rng, level) => {
  const months = [['mars 2026', 6, 31], ['avril 2026', 2, 30], ['septembre 2026', 1, 30], ['octobre 2026', 3, 31]] as const;
  const [month, firstWeekday, days] = pick(rng, months);
  const mark = rng.int(4, 22);
  const weekdays = ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi', 'Dimanche'];
  const column = (firstWeekday + mark - 1) % 7;
  const visual = { kind: 'math-calendar', month, firstWeekday, days, mark } as const;
  if (level >= 3 && rng.int(0, 1) === 0) {
    const offset = pick(rng, [2, 3, 7]);
    return item('calendar-count', `Quelle date du mois est ${offset} jours après le jour entouré ?`, mark + offset, numberChoices(mark + offset), 'Commence au jour entouré. Chaque nouvelle case est un jour de plus.', `On part du ${mark} et on ajoute ${offset} jours, ce qui donne le ${mark + offset}.`, visual);
  }
  return item('calendar-day', 'Quel est le jour de la semaine de la date entourée ?', weekdays[column]!, weekdays, 'Remonte de la date entourée jusqu’au titre de sa colonne.', `Le ${mark} est dans la colonne « ${weekdays[column]} ».`, visual);
};

export const data: ItemGenerator = (rng, level) => {
  const display = pick(rng, level === 1 ? ['table', 'bars', 'tallies'] as const : ['table', 'bars', 'tallies', 'pictogram'] as const);
  const perSymbol = display === 'pictogram' && level >= 3 ? 2 : 1;
  const quantities = rng.shuffle([2, 3, 4, 5, 6, 7]);
  const labels = rng.shuffle(['Pommes', 'Poires', 'Prunes']);
  const rows = labels.map((label, i) => ({ label, quantity: quantities[i]! * perSymbol }));
  const selected = rng.int(0, 2);
  const visual: MathDiagram = { kind: 'math-data', title: 'Fruits choisis par la classe', rows, display, perSymbol };
  const row = rows[selected]!;
  if (level >= 3 && rng.int(0, 2) === 0) {
    const best = rows.reduce((a, b) => a.quantity > b.quantity ? a : b);
    return item('data-compare', 'Quel fruit a reçu le plus de votes ?', best.label, labels, 'Compare les nombres qui correspondent aux trois fruits.', `« ${best.label} » a reçu le plus de votes : ${best.quantity}.`, visual);
  }
  if (level >= 4 && rng.int(0, 1) === 0) {
    const other = rows[(selected + 1) % rows.length]!;
    const delta = Math.abs(row.quantity - other.quantity);
    return item('data-difference', `Quelle est la différence de votes entre « ${row.label} » et « ${other.label} » ?`, delta, numberChoices(delta), 'Lis les deux valeurs puis soustrais la plus petite de la plus grande.', `${Math.max(row.quantity, other.quantity)} − ${Math.min(row.quantity, other.quantity)} = ${delta}.`, visual);
  }
  return item(`data-${display}`, `Combien de votes compte la catégorie « ${row.label} » ?`, row.quantity, [...rows.map(r => r.quantity), row.quantity + perSymbol], display === 'pictogram' ? 'Lis la légende pour savoir combien vaut chaque symbole.' : 'Repère le fruit et lis sa valeur sur la même rangée.', `La valeur associée à « ${row.label} » est ${row.quantity}.`, visual);
};

export const probability: ItemGenerator = (rng, level) => {
  if (level >= 3 && rng.int(0, 2) === 0) {
    const a = rng.int(2, level <= 3 ? 3 : 4);
    const b = rng.int(2, level <= 3 ? 3 : 5);
    return item('combinations', `Lila a ${a} t-shirts et ${b} pantalons. Combien de tenues différentes peut-elle faire avec un morceau de chaque sorte ?`, a * b, [a + b, a * b + a, a * b + b], 'Pour chaque t-shirt, essaie tous les pantalons. Tu peux faire un tableau.', `Chaque t-shirt donne ${b} choix. On a donc ${a} × ${b} = ${a * b} tenues.`);
  }
  const descriptors = ['Certain', 'Possible', 'Impossible'];
  const red = rng.int(2, 6);
  const yellow = rng.int(1, 5);
  const scenario = rng.int(0, level >= 2 ? 3 : 2);
  if (scenario === 0) return item('certain', 'Un sac contient seulement des jetons rouges. En prenant un jeton, obtiendras-tu du rouge ?', 'Certain', descriptors, 'Imagine chaque jeton qu’on pourrait tirer.', 'Tous les jetons sont rouges. Le résultat est certain.');
  if (scenario === 1) return item('impossible', 'Un sac contient des jetons rouges et jaunes. Est-ce possible d’en tirer un bleu ?', 'Impossible', descriptors, 'Le sac contient-il au moins un jeton de la couleur cherchée ?', 'Il n’y a aucun jeton bleu dans le sac.');
  const yellowTokens = `${yellow} ${yellow === 1 ? 'jeton jaune' : 'jetons jaunes'}`;
  if (scenario === 2) return item('possible', `Le sac contient ${red} jetons rouges et ${yellowTokens}. Tirer un jeton jaune est-il certain, possible ou impossible ?`, 'Possible', descriptors, 'Vérifie qu’il y a du jaune et qu’il y a aussi une autre couleur.', 'On peut tirer un jeton jaune, ou bien un rouge. Le jaune est possible.');
  return item('more-likely', `Le sac contient ${red + yellow} jetons rouges et ${yellowTokens}. Quelle couleur est la plus probable ?`, 'Rouge', ['Rouge', 'Jaune', 'Même chance'], 'Compare le nombre de jetons de chaque couleur.', 'Il y a plus de jetons rouges. Un jeton rouge est donc plus probable.');
};

export const reasoning: ItemGenerator = (rng, level) => {
  const plus = rng.int(0, 1) === 0;
  const a = rng.int(14, level <= 2 ? 36 : 95);
  const b = rng.int(3, 12);
  const distractor = rng.int(2, 9);
  const story = `Lila a ${a} graines. Elle ${plus ? 'en reçoit' : 'en sème'} ${b}. Il y a aussi ${distractor} pots vides.`;
  const form = pick(rng, ['goal', 'data', 'plan', 'check', 'solve']);
  const answer = plus ? a + b : a - b;
  if (form === 'goal') return item(form, `${story} Elle veut savoir combien de graines elle a maintenant. Que doit-elle trouver ?`, 'Le nombre de graines maintenant', ['Le nombre de graines maintenant', 'Le nombre de pots', 'Le nombre de graines au départ'], 'Relis la dernière phrase. Elle dit ce qu’on cherche.', 'La question porte sur les graines après le changement.');
  if (form === 'data') return item(form, `${story} Pour trouver les graines restantes dans ses mains, quel renseignement peut-on laisser de côté ?`, 'Le nombre de pots', ['Le nombre de pots', 'Les graines au départ', plus ? 'Les graines reçues' : 'Les graines semées'], 'Garde les renseignements qui changent le nombre de graines.', 'Les pots ne changent pas la quantité de graines.');
  if (form === 'plan') return item(form, `${story} Quel calcul montre combien de graines elle a maintenant ?`, `${a} ${plus ? '+' : '−'} ${b}`, [`${a} + ${b}`, `${a} − ${b}`, `${a} + ${distractor}`, `${a} − ${distractor}`], 'Choisis une opération qui décrit ce qui arrive aux graines.', `Les graines ${plus ? 'augmentent' : 'diminuent'}. On calcule ${a} ${plus ? '+' : '−'} ${b}.`);
  if (form === 'check') return item(form, `${story} Lila propose ${answer} graines. Quel calcul inverse vérifie sa réponse ?`, `${answer} ${plus ? '−' : '+'} ${b}`, [`${answer} + ${b}`, `${answer} − ${b}`, `${answer} + ${distractor}`, `${answer} − ${distractor}`], 'Pour revenir au nombre de départ, fais l’opération inverse.', `${answer} ${plus ? '−' : '+'} ${b} donne bien ${a}, le nombre initial.`);
  return item(form, `${story} Combien de graines a-t-elle maintenant ?`, answer, numberChoices(answer), 'Écris ou dessine la quantité de départ, puis montre ce qui change.', `${a} ${plus ? '+' : '−'} ${b} = ${answer}. Elle a maintenant ${answer} graines.`);
};

export const calculator: ItemGenerator = (rng, level) => {
  if (level >= 3 && rng.int(0, 1) === 0) {
    const factor = rng.int(2, 9);
    const groups = rng.int(2, 9);
    const product = factor * groups;
    const multiply = rng.int(0, 1) === 0;
    const expression = multiply ? `${factor} × ${groups}` : `${product} ÷ ${groups}`;
    const answer = multiply ? product : factor;
    return item('calculator-groups', `Vérifie ${expression} avec une calculatrice. Quel résultat s’affiche ?`, answer, numberChoices(answer), 'Saisis les deux nombres avec le bon signe entre eux.', `${expression} = ${answer}.`);
  }
  const a = rng.int(25, level < 3 ? 85 : 690);
  const b = rng.int(12, Math.min(a - 1, 1000 - a));
  const plus = rng.int(0, 1) === 0;
  const total = plus ? a + b : a - b;
  return item('calculator-check', `Vérifie ${a} ${plus ? '+' : '−'} ${b} avec une calculatrice. Quel résultat s’affiche ?`, total, numberChoices(total, 10), 'Saisis le premier nombre, le signe, le second nombre, puis le signe égal.', `${a} ${plus ? '+' : '−'} ${b} = ${total}. Relis l’opération avant de valider.`);
};
