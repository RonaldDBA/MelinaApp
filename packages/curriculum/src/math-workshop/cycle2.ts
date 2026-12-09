import { item, pick, type ItemGenerator } from './item';

/**
 * Cycle 2 (3e and 4e année) arithmetic from the Progression des apprentissages: multiplication and division facts,
 * numbers to 100 000, decimals to the hundredths and equivalent fractions. Original items.
 */

/** «45 300»: the French thousands separator is a space (a plain one, so the choice text stays exact). */
export const big = (n: number) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
/** «2,75»: the French decimal comma. */
export const decimal = (n: number, digits = 2) => n.toFixed(digits).replace('.', ',');

const uniq = <T>(values: T[], answer: T) => [...new Set(values)].filter(value => value !== answer);

export const multiplication: ItemGenerator = (rng, level) => {
  if (level >= 5) {
    const a = rng.int(12, 49);
    const b = rng.int(3, 9);
    const product = a * b;
    const tens = Math.floor(a / 10) * 10;
    return item('multiply-two-digits', `Combien font ${a} × ${b} ?`, product, uniq([product + b, product - b, product + 10, tens * b + (a % 10) + b], product),
      `Décompose ${a} en ${tens} + ${a % 10}, multiplie chaque partie par ${b}, puis additionne.`,
      `${tens} × ${b} = ${tens * b} et ${a % 10} × ${b} = ${(a % 10) * b}. En tout : ${product}.`);
  }
  const tables = level === 1 ? [2, 5, 10] : level === 2 ? [3, 4] : [6, 7, 8, 9];
  const table = pick(rng, level === 4 ? [3, 4, 6, 7, 8, 9] : tables);
  const other = rng.int(2, 10);
  const product = table * other;
  if (level === 4) {
    return item('missing-factor', `Quel nombre manque ? ${table} × □ = ${product}`, other, uniq([other + 1, other - 1, product - table, table], other),
      `Récite la table de ${table} jusqu’à ${product}.`, `${table} × ${other} = ${product}, donc il manque ${other}.`);
  }
  const groups = level === 1 && rng.int(0, 1) === 0;
  return item('table', groups ? `Il y a ${other} paniers de ${table} pommes. Combien de pommes en tout ?` : `Combien font ${table} × ${other} ?`,
    product, uniq([product + table, product - table, product + 1, (table + 1) * other], product),
    `Compte par bonds de ${table} : ${table}, ${table * 2}, ${table * 3}…`, `${other} groupes de ${table}, c’est ${product}.`);
};

export const division: ItemGenerator = (rng, level) => {
  if (level === 1) {
    const groups = pick(rng, [2, 3, 4, 5]);
    const each = rng.int(2, 5);
    const total = groups * each;
    return item('share', `On partage ${total} billes également entre ${groups} amis. Combien de billes chaque ami reçoit-il ?`, each,
      uniq([each + 1, each - 1, total - groups, groups], each), `Distribue une bille à chacun, puis recommence jusqu’à ce qu’il n’en reste plus.`,
      `${total} ÷ ${groups} = ${each}, car ${groups} × ${each} = ${total}.`);
  }
  if (level === 4) {
    const divisor = rng.int(3, 9);
    const quotient = rng.int(2, 9);
    const rest = rng.int(1, divisor - 1);
    const total = divisor * quotient + rest;
    const answer = `${quotient} reste ${rest}`;
    return item('remainder', `On range ${total} œufs dans des boîtes de ${divisor}. Combien de boîtes pleines, et combien d’œufs restent ?`, answer,
      uniq([`${quotient + 1} reste ${rest}`, `${quotient} reste ${rest + 1 < divisor ? rest + 1 : rest - 1}`, `${quotient - 1} reste ${rest + divisor}`], answer),
      `Cherche le plus grand multiple de ${divisor} qui ne dépasse pas ${total}.`,
      `${divisor} × ${quotient} = ${divisor * quotient}. Il reste ${total} − ${divisor * quotient} = ${rest} œuf${rest > 1 ? 's' : ''}.`);
  }
  if (level >= 5) {
    const divisor = rng.int(2, 6);
    const quotient = rng.int(11, 24);
    const total = divisor * quotient;
    return item('divide-two-digits', `Combien font ${total} ÷ ${divisor} ?`, quotient, uniq([quotient + 1, quotient - 1, quotient + 10, total - divisor], quotient),
      `Partage d’abord les dizaines, puis les unités. Vérifie avec ${divisor} × ? = ${total}.`, `${divisor} × ${quotient} = ${total}, donc ${total} ÷ ${divisor} = ${quotient}.`);
  }
  const table = pick(rng, level === 2 ? [2, 5, 10] : [3, 4, 6, 7, 8, 9]);
  const quotient = rng.int(2, 10);
  const total = table * quotient;
  return item('fact', `Combien font ${total} ÷ ${table} ?`, quotient, uniq([quotient + 1, quotient - 1, table, total - table], quotient),
    `Pense à la multiplication : ${table} × ? = ${total}.`, `${table} × ${quotient} = ${total}, donc ${total} ÷ ${table} = ${quotient}.`);
};

const placeNames = ['unités', 'dizaines', 'centaines', 'unités de mille', 'dizaines de mille'] as const;

export const bigNumbers: ItemGenerator = (rng, level) => {
  const max = level === 1 ? 999 : level === 2 ? 9_999 : 99_999;
  const n = rng.int(level === 1 ? 101 : level === 2 ? 1_001 : 10_001, max);
  if (level === 5) {
    const toThousand = rng.int(0, 1) === 0;
    const unit = toThousand ? 1000 : 100;
    const rounded = Math.round(n / unit) * unit;
    const answer = big(rounded);
    return item('round', `Arrondis ${big(n)} ${toThousand ? 'à l’unité de mille' : 'à la centaine'} près.`, answer,
      uniq([big(rounded + unit), big(rounded - unit), big(Math.floor(n / unit) * unit === rounded ? rounded + unit : Math.floor(n / unit) * unit), big(Math.round(n / (unit / 10)) * (unit / 10))], answer),
      `Regarde le chiffre juste à droite ${toThousand ? 'des unités de mille' : 'des centaines'} : 5 ou plus, on arrondit vers le haut.`,
      `${big(n)} est plus près de ${answer}.`);
  }
  if (level === 4 || (level === 2 && rng.int(0, 1) === 0)) {
    const step = level === 4 ? pick(rng, [1, 10, 100, 1000]) : pick(rng, [1, 10, 100]);
    // two digits swapped and a change at one position: the child must compare position by position
    const digits = String(n).split('');
    const at = rng.int(0, digits.length - 2);
    [digits[at], digits[at + 1]] = [digits[at + 1]!, digits[at]!];
    const swapped = Number(digits.join(''));
    const others = rng.shuffle([swapped, n + step, n - step]).filter(x => x !== n && x > 0 && String(x).length === String(n).length);
    const all = [n, ...new Set(others)].slice(0, 3);
    const answer = big(Math.max(...all));
    return item('compare-big', `Quel nombre est le plus grand : ${rng.shuffle(all.map(big)).join(', ')} ?`, answer, uniq(all.map(big), answer),
      'Compare les chiffres un à un, en commençant par la gauche.', `${answer} est le plus grand : on compare la première position où les chiffres diffèrent.`);
  }
  const digits = String(n).length;
  const place = rng.int(Math.max(0, digits - 3), digits - 1);
  const digit = Math.floor(n / 10 ** place) % 10;
  const value = digit * 10 ** place;
  const answer = big(value);
  return item('place-value', `Dans ${big(n)}, quelle est la valeur du chiffre ${digit} placé à la position des ${placeNames[place]} ?`, answer,
    uniq([String(digit), big(digit * 10 ** ((place + 1) % digits)), big(digit * 10 ** Math.max(0, place - 1)), big(n)], answer),
    'Chaque position vaut dix fois plus que celle de sa droite.', `Le ${digit} est aux ${placeNames[place]} : il vaut ${answer}.`);
};

export const decimals: ItemGenerator = (rng, level) => {
  if (level === 1) {
    const tenths = rng.int(1, 9);
    const answer = decimal(tenths / 10, 1);
    return item('tenths', `Une barre est partagée en 10 parts égales. ${tenths === 1 ? '1 part est coloriée' : `${tenths} parts sont coloriées`}. Quel nombre décimal le montre ?`, answer,
      uniq([decimal(tenths / 100), `${tenths},0`, decimal((10 - tenths) / 10, 1)], answer), 'Une part sur dix, c’est un dixième : 0,1.', `${tenths === 1 ? '1 dixième' : `${tenths} dixièmes`} s’écrit ${answer}.`);
  }
  if (level === 2) {
    const hundredths = rng.int(11, 99);
    const answer = decimal(hundredths / 100);
    return item('hundredths', `Sur une grille de 100 cases, ${hundredths} cases sont coloriées. Quel nombre décimal le montre ?`, answer,
      uniq([decimal(hundredths / 10, 1), `${hundredths},0`, decimal((100 - hundredths) / 100)], answer), 'Une case sur cent, c’est un centième : 0,01.', `${hundredths} centièmes s’écrit ${answer}.`);
  }
  if (level === 3) {
    const a = rng.int(1, 9) / 10;
    const b = rng.int(11, 99) / 100;
    const answer = a > b ? decimal(a, 1) : decimal(b);
    const values = [decimal(a, 1), decimal(b)];
    if (a === b) return decimals(rng, level);
    return item('compare-decimals', `Quel nombre est le plus grand : ${values[0]} ou ${values[1]} ?`, answer, uniq([...values, 'Ils sont égaux'], answer),
      'Compare d’abord les dixièmes. Tu peux écrire 0,5 comme 0,50.', `${answer} est le plus grand.`);
  }
  if (level === 4) {
    const cents = rng.int(105, 995);
    const answer = `${decimal(cents / 100)} $`;
    const dollars = Math.floor(cents / 100);
    const rest = cents % 100;
    return item('money', `J’ai ${dollars} dollar${dollars > 1 ? 's' : ''} et ${rest} cent${rest > 1 ? 's' : ''}. Combien d’argent ai-je ?`, answer,
      uniq([`${dollars},${rest} $`, `${rest},${dollars} $`, `${decimal(cents / 10, 1)} $`, `${dollars + rest} $`], answer),
      '100 cents valent 1 dollar. Les cents s’écrivent après la virgule, avec deux chiffres.', `${dollars} $ et ${rest} ¢ s’écrit ${answer}.`);
  }
  const a = rng.int(11, 89) / 10;
  const b = rng.int(11, 89) / 10;
  const sum = Math.round((a + b) * 10) / 10;
  const answer = decimal(sum, 1);
  return item('add-decimals', `Combien font ${decimal(a, 1)} + ${decimal(b, 1)} ?`, answer,
    uniq([decimal(sum + 1, 1), decimal(Math.max(0.1, sum - 1), 1), decimal(sum / 10), String(Math.round(a * 10 + b * 10))], answer),
    'Aligne les virgules, puis additionne les dixièmes et les unités.', `${decimal(a, 1)} + ${decimal(b, 1)} = ${answer}.`);
};

export const equivalentFractions: ItemGenerator = (rng, level) => {
  if (level === 1) {
    const d = pick(rng, [3, 4, 5, 6, 8]);
    const n = rng.int(1, d - 1);
    const answer = `${n}/${d}`;
    return item('read-fraction', `Un gâteau est coupé en ${d} parts égales. On en mange ${n}. Quelle fraction du gâteau a-t-on mangée ?`, answer,
      uniq([`${d}/${n}`, `${d - n}/${d}`, `${n}/${d + 1}`], answer), 'Le nombre du bas dit en combien de parts égales on a coupé; celui du haut, combien on en prend.', `${n} part${n > 1 ? 's' : ''} sur ${d} : ${answer}.`);
  }
  if (level === 2) {
    const [n, d] = pick(rng, [[1, 2], [1, 3], [1, 4], [2, 3], [3, 4], [1, 5]] as const);
    const k = pick(rng, [2, 3]);
    const answer = `${n * k}/${d * k}`;
    return item('equivalent', `Quelle fraction est équivalente à ${n}/${d} ?`, answer,
      uniq([`${n + k}/${d + k}`, `${n * k}/${d}`, `${n}/${d * k}`], answer), 'Coupe chaque part en parts plus petites : le haut et le bas sont multipliés par le même nombre.', `${n}/${d} = ${answer} : on a multiplié le haut et le bas par ${k}.`);
  }
  if (level === 3) {
    const d = pick(rng, [4, 5, 6, 8, 10]);
    const a = rng.int(1, d - 1);
    let b = rng.int(1, d - 1);
    if (a === b) b = a === 1 ? 2 : a - 1;
    const answer = `${Math.max(a, b)}/${d}`;
    return item('compare-same-denominator', `Quelle fraction est la plus grande : ${a}/${d} ou ${b}/${d} ?`, answer, uniq([`${a}/${d}`, `${b}/${d}`, 'Elles sont égales'], answer),
      'Les parts ont la même taille : compare le nombre de parts.', `${answer} : plus de parts de même taille.`);
  }
  if (level === 4) {
    const d = pick(rng, [2, 3, 4, 5]);
    const each = rng.int(2, 6);
    const total = d * each;
    const n = d === 2 ? 1 : rng.int(1, d - 1);
    const answer = n * each;
    return item('fraction-of-set', `Il y a ${total} fleurs, et ${n}/${d} de ces fleurs sont rouges. Combien de fleurs sont rouges ?`, answer,
      uniq([each, total - answer, answer + each, n], answer), `Fais ${d} groupes égaux avec les ${total} fleurs, puis prends-en ${n}.`, `${total} ÷ ${d} = ${each}, et ${n} × ${each} = ${answer}.`);
  }
  const n = rng.int(1, 3);
  const [d1, d2] = rng.shuffle([pick(rng, [2, 3, 4]), pick(rng, [5, 6, 8])]) as [number, number];
  const answer = `${n}/${Math.min(d1, d2)}`;
  return item('compare-same-numerator', `Quelle fraction est la plus grande : ${n}/${d1} ou ${n}/${d2} ?`, answer, uniq([`${n}/${d1}`, `${n}/${d2}`, 'Elles sont égales'], answer),
    'Même nombre de parts : plus on coupe le tout en beaucoup de parts, plus chaque part est petite.', `${answer} : ses parts sont plus grandes.`);
};

