import { item, numberChoices, pick, type ItemGenerator } from './item';

const sign = (a: number, b: number) => a === b ? '=' : a < b ? '<' : '>';
const operations = ['Addition', 'Soustraction', 'Multiplication', 'Division'];

export const numberSense: ItemGenerator = (rng, level) => {
  const form = pick(rng, level < 3 ? ['line', 'compare', 'parity', 'groups', 'band'] : ['line', 'compare', 'parity', 'groups', 'band', 'decompose']);
  const max = level < 3 ? 90 : level === 3 ? 190 : level === 4 ? 490 : 999;
  const a = rng.int(10, max - 12);
  if (form === 'compare') {
    const b = a + rng.int(-9, 9);
    return item(form, `Quel signe complète ${a} □ ${b} ?`, sign(a, b), ['<', '>', '='], 'Compare d’abord les chiffres les plus à gauche.', `${a} ${sign(a, b)} ${b}. On compare les centaines, puis les dizaines, puis les unités.`);
  }
  if (form === 'parity') {
    const n = level === 1 ? rng.int(2, 30) : a;
    const even = n % 2 === 0;
    return item(form, `${n} est-il pair ou impair ?`, even ? 'Pair' : 'Impair', ['Pair', 'Impair'], 'Essaie de faire des paires de deux. Reste-t-il un objet seul ?', `${n} est ${even ? 'pair : on peut tout mettre par deux.' : 'impair : il reste un objet sans partenaire.'}`);
  }
  if (form === 'groups') {
    const size = pick(rng, [2, 5, 10]);
    const groups = rng.int(3, level < 3 ? 6 : 9);
    const count = size * groups;
    return item(form, `Les points sont rangés par groupes de ${size}. Combien y en a-t-il en tout ?`, count, numberChoices(count, size), 'Compte par bonds de la taille d’un groupe.', `${groups} groupes de ${size} donnent ${count} points.`, { kind: 'groups', total: count, perGroup: size, item: 'points' });
  }
  if (form === 'decompose') {
    const h = rng.int(1, level >= 5 ? 10 : level === 4 ? 4 : 1);
    const d = h === 10 ? 0 : rng.int(0, 9);
    const u = h === 10 ? 0 : rng.int(0, 9);
    const n = h * 100 + d * 10 + u;
    return item(form, `Quel nombre est égal à ${h * 100} + ${d * 10} + ${u} ?`, n, [n + 10, n - 10, n + 1], 'L’addition donne la valeur des centaines, des dizaines et des unités.', `${h * 100} + ${d * 10} + ${u} = ${n}.`, { kind: 'tens-units', hundreds: h, tens: d, units: u });
  }
  if (form === 'band') {
    const first = Math.floor(a / 10) * 10;
    const index = rng.int(3, 7);
    const n = first + index;
    return item(form, 'Complète la case vide de la bande de nombres.', n, numberChoices(n), 'Chaque case avance d’une unité.', `Entre ${n - 1} et ${n + 1}, on place ${n}.`, { kind: 'math-pattern', objects: Array.from({ length: 10 }, (_, i) => i === index ? '?' : String(first + i)) });
  }
  const step = pick(rng, level < 3 ? [1, 2, 5] : [2, 5, 10]);
  const first = Math.min(a, 1000 - step * 5);
  const index = rng.int(1, 4);
  const n = first + index * step;
  return item(form, 'Quel nombre manque sur la droite ?', n, numberChoices(n, step), 'Regarde l’écart entre deux graduations voisines.', `Chaque graduation ajoute ${step}. La case vide indique ${n}.`, { kind: 'math-number-line', values: Array.from({ length: 6 }, (_, i) => i === index ? null : first + i * step) });
};

export const estimation: ItemGenerator = (rng, level) => {
  const form = pick(rng, level < 3 ? ['round', 'quantity'] : ['round', 'quantity', 'sum', 'difference']);
  if (form === 'quantity') {
    const perGroup = 5;
    const rows = rng.int(3, 8);
    const actual = rows * perGroup - rng.int(1, 3);
    const answer = Math.round(actual / 10) * 10;
    return item(form, 'À quelle dizaine le nombre de points est-il le plus proche ?', answer, [answer - 10, answer + 10, answer + 20], 'Prends une rangée comme repère, puis regarde combien de rangées sont remplies.', `On compte ${actual} points. La dizaine la plus proche est ${answer}.`, { kind: 'groups', total: actual, perGroup, item: 'points' });
  }
  const place = level >= 4 ? 100 : 10;
  const round = (n: number) => Math.round(n / place) * place;
  const a = rng.int(place + 2, place * 5 - 1);
  const b = rng.int(place, a);
  const unit = place === 10 ? 'dizaine' : 'centaine';
  if (form === 'round') {
    return item(form, `Arrondis ${a} à la ${unit} la plus proche.`, round(a), numberChoices(round(a), place), `Trouve les deux bornes entre lesquelles il se situe. À mi-chemin, arrondis vers le haut.`, `${a} s’arrondit à ${round(a)} à la ${unit} près.`);
  }
  const plus = form === 'sum';
  const approx = plus ? round(a) + round(b) : round(a) - round(b);
  return item(form, `Arrondis les deux nombres à la ${unit}, puis estime ${a} ${plus ? '+' : '−'} ${b}.`, approx, numberChoices(approx, place), 'Arrondis chaque nombre séparément avant de calculer.', `${a} devient ${round(a)} et ${b} devient ${round(b)}. L’estimation est ${approx}.`);
};

export const operationsAndParts: ItemGenerator = (rng, level) => {
  const form = pick(rng, level < 3 ? ['operation', 'missing-add', 'missing-sub', 'equal', 'compare-expressions'] : ['operation', 'missing-add', 'missing-sub', 'equal', 'compare-expressions', 'three-digits', 'two-digits']);
  const plus = rng.int(0, 1) === 0;
  if (form === 'operation') {
    return item(form, plus ? 'Lila réunit les graines de deux paniers. Quelle opération donne le total ?' : 'Lila distribue quelques graines de son panier. Quelle opération indique ce qu’il lui reste ?', plus ? operations[0]! : operations[1]!, operations, 'Demande-toi si la quantité augmente ou diminue.', plus ? 'On réunit deux quantités : c’est une addition.' : 'On enlève une partie de la quantité : c’est une soustraction.');
  }
  if (form === 'three-digits' || form === 'two-digits') {
    const high = form === 'three-digits';
    const exchange = level >= 5;
    const hundreds = high ? rng.int(3, 5) : 0;
    const units = exchange ? rng.int(2, 5) : rng.int(4, 5);
    const a = hundreds * 100 + rng.int(3, 5) * 10 + units;
    const otherUnits = exchange ? rng.int(plus ? 10 - units : units + 1, 9) : rng.int(1, 3);
    const b = (high ? rng.int(1, 2) * 100 : 0) + rng.int(1, exchange && !plus && !high ? Math.floor(a / 10) - 1 : 3) * 10 + otherUnits;
    const answer = plus ? a + b : a - b;
    return item(`${form}-${exchange ? 'exchange' : 'direct'}`, `Calcule ${a} ${plus ? '+' : '−'} ${b}.`, answer, numberChoices(answer, 10), exchange ? 'Aligne les valeurs de position. Au besoin, échange 10 unités contre une dizaine, ou une dizaine contre 10 unités.' : 'Aligne centaines avec centaines, dizaines avec dizaines et unités avec unités.', `${a} ${plus ? '+' : '−'} ${b} = ${answer}. Vérifie le résultat par l’opération inverse.`);
  }
  const a = rng.int(4, level < 3 ? 16 : 74);
  const b = rng.int(3, level < 3 ? 14 : 51);
  const total = a + b;
  if (form === 'compare-expressions') {
    const shift = rng.int(-2, 2);
    const right = total + shift;
    return item(form, `Quel signe place-t-on entre ${a} + ${b} et ${right + 3} − 3 ?`, sign(total, right), ['<', '>', '='], 'Trouve la valeur de chaque expression avant de les comparer.', `La première vaut ${total} et la seconde vaut ${right}. Le signe est ${sign(total, right)}.`);
  }
  if (form === 'equal') {
    const shift = rng.int(1, Math.min(4, b - 1));
    return item(form, `Quel nombre complète ${a} + ${b} = ${a + shift} + □ ?`, b - shift, numberChoices(b - shift), 'Les deux côtés du signe égal doivent avoir la même valeur.', `Le total reste ${total}. On ajoute ${shift} au premier nombre et on en enlève autant au deuxième.`);
  }
  if (form === 'missing-sub') {
    const findStart = level >= 3 && plus;
    return item(form, findStart ? `Complète : □ − ${a} = ${b}.` : `Complète : ${total} − □ = ${a}.`, findStart ? total : b, numberChoices(findStart ? total : b), 'Reconstitue le tout avec les deux parties.', `${a} + ${b} = ${total}, donc ${total} − ${a} = ${b} et ${total} − ${b} = ${a}.`);
  }
  return item(form, `Complète : ${a} + □ = ${total}.`, b, numberChoices(b), 'Soustrais la partie connue au total.', `${total} − ${a} = ${b}, donc ${a} + ${b} = ${total}.`);
};

export const mentalMath: ItemGenerator = (rng, level) => {
  const n = rng.int(2, level < 3 ? 9 : 39);
  const forms = ['double', 'near-double', 'make-ten', 'jump', 'compensate', 'ten-plus', 'small-move', 'ten-pair'];
  const form = pick(rng, level === 1 ? ['double', 'small-move', 'ten-pair'] : level === 2 ? forms.filter(name => name !== 'compensate') : forms);
  const move = (start: number, jump: number, op: '+' | '-', exercise: ReturnType<typeof item>, findJump = false) => (
    { ...exercise, movement: { start, jump, op, ...(findJump ? { findJump } : {}) } }
  );
  if (form === 'ten-pair') {
    const first = rng.int(1, 9);
    return move(first, 10, '+', item(form, `Quel nombre complète ${first} + □ = 10 ?`, 10 - first, numberChoices(10 - first), 'Pars du premier nombre et compte les pas jusqu’à dix.', `${first} et ${10 - first} forment une dizaine.`), true);
  }
  if (form === 'small-move') {
    const amount = rng.int(0, 2);
    const adding = rng.int(0, 1) === 0;
    const answer = adding ? n + amount : n - amount;
    return move(n, amount, adding ? '+' : '-', item(form, `Calcule ${n} ${adding ? '+' : '−'} ${amount}.`, answer, numberChoices(answer), 'Sur une droite numérique, un pas correspond à une unité.', amount === 0 ? 'Ajouter ou retirer zéro laisse le nombre inchangé.' : `On ${adding ? 'avance' : 'recule'} de ${amount} pas pour atteindre ${answer}.`));
  }
  if (form === 'double' || form === 'near-double') {
    const extra = Number(form === 'near-double');
    return move(n, n + extra, '+', item(form, `Calcule mentalement ${n} + ${n + extra}.`, 2 * n + extra, numberChoices(2 * n + extra), 'Pense d’abord au double du plus petit nombre.', `Le double de ${n} est ${2 * n}${extra ? ` et on ajoute encore 1 pour obtenir ${2 * n + 1}` : ''}.`));
  }
  if (form === 'make-ten') {
    const a = rng.int(6, 9);
    const b = rng.int(11 - a, 9);
    return move(a, b, '+', item(form, `Calcule mentalement ${a} + ${b}.`, a + b, numberChoices(a + b), 'Complète d’abord la dizaine avec une partie du deuxième nombre.', `${a} + ${10 - a} = 10, puis 10 + ${a + b - 10} = ${a + b}.`));
  }
  if (form === 'compensate') {
    const a = n + 12;
    if (rng.int(0, 1) === 0) return move(a, 9, '+', item(form, `Calcule mentalement ${a} + 9.`, a + 9, numberChoices(a + 9), 'Avance d’une dizaine, puis corrige ton déplacement.', `${a} + 10 = ${a + 10}, puis ${a + 10} − 1 = ${a + 9}.`));
    return move(a, 9, '-', item(form, `Calcule mentalement ${a} − 9.`, a - 9, numberChoices(a - 9), 'Recule d’une dizaine, puis corrige ton déplacement.', `${a} − 10 = ${a - 10}, puis ${a - 10} + 1 = ${a - 9}.`));
  }
  const by = form === 'ten-plus' ? 10 : level >= 3 ? 20 : 5;
  const start = n + by;
  if (rng.int(0, 1) === 0) return move(start, by, '-', item('ten-minus', `Calcule mentalement ${start} − ${by}.`, n, numberChoices(n, 5), 'Sur la droite numérique, recule du nombre de pas indiqué.', `${start} − ${by} = ${n}.`));
  return move(n, by, '+', item(form, `Calcule mentalement ${n} + ${by}.`, start, numberChoices(start, by === 5 ? 1 : 10), 'Imagine le déplacement sur la droite numérique.', `En partant de ${n} et en avançant de ${by}, on arrive à ${start}.`, { kind: 'math-number-line', values: [n, null] }));
};

export const groupingAndSharing: ItemGenerator = (rng, level) => {
  const perGroup = rng.int(2, level < 3 ? 5 : 6);
  const groups = rng.int(2, level < 3 ? 5 : 6);
  const total = groups * perGroup;
  const form = pick(rng, ['multiply', 'share', 'make-groups'] as const);
  const visual = level <= 2 && form === 'multiply' ? { kind: 'groups' as const, total, perGroup, item: 'points' } : undefined;
  const packing = { groups, perGroup, form } as const;
  if (form === 'multiply') return { ...item(form, `Lila prépare ${groups} pots, avec ${perGroup} graines dans chaque pot. Combien de graines en tout ?`, total, numberChoices(total, perGroup), 'Additionne une même quantité pour chaque pot.', `${groups} groupes de ${perGroup}, c’est ${groups} × ${perGroup} = ${total}.`, visual), packing };
  if (form === 'share') return { ...item(form, `Lila partage ${total} graines en parts égales entre ${groups} pots. Combien de graines y a-t-il dans chaque pot ?`, perGroup, numberChoices(perGroup), 'Distribue une graine dans chaque pot à tour de rôle.', `Chaque pot reçoit ${perGroup} graines, car ${groups} × ${perGroup} = ${total}.`), packing };
  return { ...item(form, `Avec ${total} graines, combien de pots de ${perGroup} graines peut-on remplir ?`, groups, numberChoices(groups), 'Compte combien de fois on peut prendre un groupe de cette taille.', `On remplit ${groups} pots, car ${groups} groupes de ${perGroup} font ${total}.`), packing };
};
