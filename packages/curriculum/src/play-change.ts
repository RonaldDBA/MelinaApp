import { changeTargets, type ChangeItem, type ChangeSpec, type Difficulty, type Rng } from '@melina/shared';
import type { PlayGrade, PlayRound } from './play';
import { puzzleAges, seekNames } from './play-find';

/**
 * «Qu’est-ce qui a changé?» (09/12/2026, guardian's request after the daycare's portrait of a 3-year-old who is «often
 * the first to notice when something is different»): look at a few friends, press «Prêt!», Lila closes her eyes, one
 * thing changes, find it. It builds on that strength and trains looking carefully and holding a picture in mind.
 * Ten levels, from 3 big friends where one becomes another animal, to 13 small ones where one only turns around.
 * Graded on finding the change with few wrong taps; never speed: the child decides when the looking is over.
 */

export const changeAges: Record<number, [number, number]> = { ...puzzleAges };
export const changeLevels: Record<string, string> = {
  1: '3 grands amis; l’un devient un autre animal.', 2: '4 amis; un change ou un nouveau arrive.', 3: '4 amis; un arrive ou un part (choisir qui est parti).',
  4: '5 amis; changer, arriver ou partir.', 5: '6 amis.', 6: '7 amis; deux peuvent aussi échanger leur place.', 7: '8 amis.',
  8: '9 amis; un ami peut aussi seulement se retourner.', 9: '11 amis.', 10: '13 petits amis; tous les changements.',
};
const TABLE: Record<number, [count: number, size: number, kinds: ChangeSpec['kind'][]]> = {
  1: [3, 170, ['swap']], 2: [4, 160, ['swap', 'add']], 3: [4, 150, ['add', 'remove']], 4: [5, 140, ['swap', 'add', 'remove']],
  5: [6, 130, ['swap', 'add', 'remove']], 6: [7, 120, ['swap', 'add', 'remove', 'move']], 7: [8, 112, ['swap', 'add', 'remove', 'move']],
  8: [9, 104, ['swap', 'add', 'remove', 'move', 'flip']], 9: [11, 96, ['swap', 'add', 'remove', 'move', 'flip']],
  10: [13, 88, ['swap', 'add', 'remove', 'move', 'flip']],
};
const GROUND: Record<ChangeSpec['place'], number> = { garden: 290, beach: 170, snow: 180 };
const BOTTOM = 588;
/** the animals only (Lila is the one who closes her eyes), without lookalikes or white animals with a damaged outline */
const FRIENDS = seekNames.map((_, i) => i).filter((i) => i > 0 && !['le hérisson', 'le harfang', 'le béluga'].includes(seekNames[i]!));

type Spot = { x: number; y: number; size: number };

/** n spots on the open ground that never overlap (one extra spot is kept free for a newcomer). */
function spots(n: number, base: number, top: number, rng: Rng): Spot[] | null {
  const out: Spot[] = [];
  for (let k = 0; k < n; k++) {
    let ok = false;
    for (let t = 0; t < 400 && !ok; t++) {
      const y = rng.int(Math.round(top + base * 0.9), BOTTOM);
      const size = Math.round(base * (0.85 + 0.25 * (y - top) / (BOTTOM - top)));
      const x = rng.int(Math.round(size / 2 + 12), Math.round(1000 - size / 2 - 12));
      ok = out.every((p) => Math.abs(p.x - x) > (p.size + size) * 0.52 || Math.abs(p.y - y) > Math.max(p.size, size) * 1.02);
      if (ok) out.push({ x, y, size });
    }
    if (!ok) return null;
  }
  return out;
}

const name = (sprite: number) => seekNames[sprite]!;
const capital = (text: string) => text.charAt(0).toLocaleUpperCase('fr-CA') + text.slice(1);

export function changeRound(level: Difficulty, rng: Rng): PlayRound {
  const [count, base, kinds] = TABLE[level] ?? TABLE[10]!;
  const kind = rng.pick(kinds);
  for (let guard = 0; guard < 200; guard++) {
    const place = rng.pick(['garden', 'beach', 'snow'] as const);
    const free = spots(count + 1, base, GROUND[place], rng);
    if (!free) continue;
    const cast = rng.shuffle(FRIENDS).slice(0, count + 4);
    const ids = rng.shuffle(Array.from({ length: count + 1 }, (_, i) => `f${i}`));
    const before: ChangeItem[] = free.slice(0, count).map((p, i) => ({ id: ids[i]!, sprite: cast[i]!, ...p, ...(rng.next() < 0.5 ? { flip: true } : {}) }));
    const after = before.map((item) => ({ ...item }));
    const who = rng.int(0, count - 1);
    let prompt = 'Qu’est-ce qui a changé? Touche-le!';
    let explanation = '';
    let choices: number[] | undefined;
    if (kind === 'swap') {
      const next = cast[count]!;
      after[who] = { ...after[who]!, id: ids[count]!, sprite: next };
      explanation = `À la place de ${name(before[who]!.sprite)}, il y a ${name(next)}!`;
    } else if (kind === 'add') {
      const spot = free[count]!;
      after.push({ id: ids[count]!, sprite: cast[count]!, ...spot });
      explanation = `Un nouvel ami est arrivé : ${name(cast[count]!)}!`;
    } else if (kind === 'remove') {
      const gone = before[who]!.sprite;
      after.splice(who, 1);
      prompt = 'Qui est parti? Touche son image!';
      const present = rng.shuffle(after.map((item) => item.sprite)).slice(0, level >= 6 ? 2 : 1);
      choices = rng.shuffle([gone, ...present, cast[count]!]);
      explanation = `${capital(name(gone))} n’est plus là!`;
    } else if (kind === 'move') {
      const other = (who + 1 + rng.int(0, count - 2)) % count;
      const a = after[who]!;
      const b = after[other]!;
      after[who] = { ...a, x: b.x, y: b.y, size: b.size };
      after[other] = { ...b, x: a.x, y: a.y, size: a.size };
      explanation = `${capital(name(a.sprite))} et ${name(b.sprite)} ont échangé leur place!`;
    } else {
      const turned: ChangeItem = { ...after[who]! };
      if (turned.flip) delete turned.flip;
      else turned.flip = true;
      after[who] = turned;
      explanation = `${capital(name(before[who]!.sprite))} regarde maintenant de l’autre côté!`;
    }
    // drawn back to front
    const byDepth = (list: ChangeItem[]) => [...list].sort((p, q) => p.y - q.y);
    return {
      spec: { game: 'change', prompt, place, kind, before: byDepth(before), after: byDepth(after), ...(choices ? { choices } : {}) },
      pass: 0.3,
      key: `change-${level}-${kind}-${place}-${before.map((item) => item.sprite).join('.')}-${who}`,
      explanation,
      hint: kind === 'remove' ? 'Compte les amis : il en manque un. Lequel ne vois-tu plus?'
        : kind === 'flip' ? 'Regarde de quel côté chacun regarde.'
          : kind === 'move' ? 'Deux amis ont bougé. Regarde où chacun était.'
            : 'Regarde chaque ami, un à la fois. Lequel n’était pas là?',
    };
  }
  throw new Error('change: no valid round');
}

export { changeTargets };

/** Taps «f3,f7» on friends (or «c12» on a choice), in order; the last one must be the change. */
export function gradeChange(spec: ChangeSpec, answer: string): PlayGrade | null {
  const pattern = spec.kind === 'remove' ? /^c\d+(,c\d+)*$/ : /^f\d+(,f\d+)*$/;
  if (!pattern.test(answer)) return null;
  const known = new Set(spec.kind === 'remove' ? (spec.choices ?? []).map((sprite) => `c${sprite}`) : spec.after.map((item) => item.id));
  const right = new Set(changeTargets(spec));
  const taps = answer.split(',');
  if (taps.some((tap) => !known.has(tap))) return null;
  const found = taps.some((tap) => right.has(tap));
  const wrong = taps.filter((tap) => !right.has(tap)).length;
  return {
    score: found ? 1 / (1 + wrong) : 0, passed: found, clean: wrong === 0,
    detail: !found ? 'Le changement est encore caché.' : wrong === 0 ? 'Trouvé du premier coup!' : `Trouvé après ${wrong} essai${wrong > 1 ? 's' : ''}.`,
  };
}
