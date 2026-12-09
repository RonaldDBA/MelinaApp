import { describe, expect, it } from 'vitest';
import { preschoolAnimalLevels, preschoolShapeLevels, type ChoiceSpec, type Difficulty, type SchoolLevel, type DominoSpec, type FrogJumpSpec, type HiddenWordsSpec, type NumberPathSpec, type NumberTrainSpec, type PlaySpec } from '@melina/shared';
import { dominoFaceLabel, dominoFaceValue, evaluate, solvePlay, games, generateExercise, generateGameRound, gridForms, hasPaper, hiddenWordLevels, hiddenWordOccurrences, schoolPool, schoolWeeks, skills, tagsOf, toPublic, wordLevel } from './index';
import textsData from '../../../content/french/texts.json';

const seeds = Array.from({ length: 150 }, (_, i) => 1000 + i * 37);
const each = (gameId: string, fn: (ex: ReturnType<typeof generateGameRound>, d: Difficulty) => void) => {
  const g = games.find((x) => x.id === gameId);
  if (!g) throw new Error(gameId);
  for (const skill of g.skills.filter(id => !id.startsWith('math.workshop-'))) {
    for (const d of [1, 2, 3] as Difficulty[]) for (const s of seeds) fn(generateGameRound(gameId, skill, d, s), d);
  }
};

/** Text of the right answer of any exercise (to check grading). */
const rightAnswer = (ex: ReturnType<typeof generateGameRound>): string => {
  const e = ex.expected;
  if (e.type === 'number') return String(e.value);
  if (e.type === 'sequence') return e.values.join(',');
  if (e.type === 'word') return e.value;
  if (e.type === 'memory') return e.pairs.map((pair) => pair.join(',')).join(',');
  if (e.type === 'alphabet-race') return e.correctIds.map((ids) => ids[0]).join(',');
  if (e.type === 'play') return solvePlay(ex.game as PlaySpec);
  return e.display;
};

describe('levels 4 and 5 (every skill goes up to 5)', () => {
  it('describes all published levels, including the extension where available', () => {
    for (const s of skills) expect(Object.keys(s.levels).sort(), s.id).toEqual(s.id === 'logic.puzzle' || s.id === 'logic.seek' || s.id === 'logic.change' ? ['1','10','2','3','4','5','6','7','8','9'] : /^(logic|motor)\./.test(s.id) ? ['1','2','3','4','5','6','7','8'] : s.id === 'cognitive.preschool-animals' ? ['1','2','3','4'] : s.id.startsWith('cognitive.preschool-') ? ['1','2','3'] : s.id.includes('.workshop-') || s.subject === 'social-studies' ? ['1','2','3','4','5'] : ['1','2','3','4','5','6']);
  });

  it('offers only a few large visual choices and quantities of at most three in the first games', () => {
    for (const game of games.filter(g => g.id.startsWith('game.preschool-'))) {
      for (const difficulty of [1, 2, 3] as const) {
        for (const seed of seeds.slice(0, 20)) {
          const exercise = generateGameRound(game.id, game.skills[0]!, difficulty, seed);
          const spec = exercise.game;
          if (spec?.game !== 'preschool') throw new Error('Missing visual choices');
          const optionsCount = spec.activity === 'market' ? difficulty + 1
            : difficulty === 1 ? 2 : 3;
          expect(new Set(spec.options).size).toBe(optionsCount);
          if (spec.activity === 'market') expect(spec.options.every(order => new Set(order.split('+')).size === difficulty)).toBe(true);
          expect(spec.options.filter(option => evaluate(exercise, option).result === 'correct')).toEqual([spec.sample]);
          if (spec.activity === 'colors') {
            const object = { flower: 'la fleur', kite: 'le cerf-volant', pinwheel: 'le moulin' }[spec.scene as 'flower' | 'kite' | 'pinwheel'];
            const choice = spec.sample === 'orange' ? 'la couleur orange' : `le ${spec.sample}`;
            const statement = `Choisis ${choice}. Touche ${object}.`;
            const old = `Choisis le ${spec.sample}, puis peins.`;
            expect(exercise.statement).toBe(statement);
            expect(toPublic({ ...exercise, instruction: old, statement: old })).toMatchObject({ instruction: statement, statement });
          }
          if (spec.activity === 'baskets') {
            expect(spec.options.every(option => Number(option) <= difficulty + 1)).toBe(true);
            const quantity = { '1': 'une pomme', '2': 'deux pommes', '3': 'trois pommes', '4': 'quatre pommes' }[spec.sample];
            const prompt = `Touche le panier avec ${quantity}.`;
            expect(exercise.statement).toBe(prompt);
            const publicExercise = toPublic({ ...exercise, hint: `Il y a ${quantity}.`, statement: 'Touche le panier qui a autant de pommes.' });
            expect(publicExercise.statement).toBe(prompt);
            expect(publicExercise.hint).toBe('Compte les pommes une à une.');
          }
        }
      }
    }
  });

  it('practises new preschool content within the first three rounds at each level', () => {
    const focus = {
      colors: { 2: ['vert', 'violet'], 3: ['orange'] },
      hide: { 2: ['dans', 'devant'], 3: ['derrière'] },
      stories: { 2: ['arroser', 'laver', 'sauter'], 3: ['pousser', 'manger', 'sécher'] },
      feelings: { 2: ['surprise'], 3: ['colère'] },
      sounds: { 2: ['papier', 'clés', 'pas'], 3: ['robinet', 'grenouille'] },
      dance: { 2: ['lent'], 3: ['lent', 'vite'] },
      teamwork: { 2: ['graine'], 3: ['pot', 'arrosoir'] },
      sizes: { 2: ['grand', 'petit'], 3: ['moyen'] },
    };
    for (const [activity, levels] of Object.entries(focus)) {
      const gameId = `game.preschool-${activity}`;
      const skillId = `cognitive.preschool-${activity}`;
      for (const seed of seeds.slice(0, 35)) {
        const recentKeys: string[] = [];
        for (const level of [1, 2, 3] as const) {
          const seen: string[] = [];
          for (let index = 0; index < 3; index++) {
            const exercise = generateGameRound(gameId, skillId, level, seed + index, recentKeys, { recentKeys });
            recentKeys.unshift(exercise.questionKey);
            seen.push(rightAnswer(exercise));
          }
          if (level !== 1) expect(seen, `${activity} ${level}`).toEqual(expect.arrayContaining(levels[level]));
        }
      }
    }
  });

  it('first games at levels 2 and 3 never ask the same thing twice in a 3-round session', () => {
    // audit 08/12/2026: with only the previous round avoided, about half of the sessions went A-B-A
    for (const game of games.filter(g => g.id.startsWith('game.preschool-'))) {
      for (const level of [2, 3] as const) {
        for (const seed of seeds.slice(0, 25)) {
          const recentKeys: string[] = [];
          for (let warm = 0; warm < 4; warm++) {
            recentKeys.unshift(generateGameRound(game.id, game.skills[0]!, level, seed * 7 + warm, recentKeys, { recentKeys }).questionKey);
          }
          const asked: string[] = [];
          for (let index = 0; index < 3; index++) {
            const exercise = generateGameRound(game.id, game.skills[0]!, level, seed + 100 + index, recentKeys, { recentKeys });
            recentKeys.unshift(exercise.questionKey);
            asked.push(`${exercise.statement} → ${rightAnswer(exercise)}`);
          }
          expect(new Set(asked).size, `${game.id} level ${level}: ${asked.join(', ')}`).toBe(3);
        }
      }
    }
  });

  it('games at levels 4 and 5: varied, answerable rounds, right answer accepted and common errors rejected', () => {
    for (const g of games) {
      for (const skill of g.skills) {
        for (const d of [4, 5, 6] as Difficulty[]) {
          const keys = new Set<string>();
          for (const s of seeds.slice(0, 80)) {
            const ex = generateGameRound(g.id, skill, d, s);
            expect(ex.difficulty).toBe(d);
            keys.add(ex.questionKey);
            const right = rightAnswer(ex);
            expect(evaluate(ex, right).result, `${g.id} ${skill} n${d}: ${right}`).toBe('correct');
            for (const e of ex.commonErrors) expect(evaluate(ex, e.match).result, `${g.id} n${d} error ${e.match}`).toBe('incorrect');
            const opts = (ex.game as { options?: string[] }).options;
            if (opts && g.id !== 'game.dominoes') {
              expect(opts.length, `${g.id} n${d}: ${opts.join('|')}`).toBeGreaterThanOrEqual(g.collection ? 2 : 3);
              expect(opts.filter((o) => evaluate(ex, o).result === 'correct'), `${g.id} n${d} ${opts.join('|')}`).toHaveLength(1);
            }
            // 2e année numbers: nothing above 999 and nothing negative
            for (const n of JSON.stringify(ex.game).match(/-?\d+/g) ?? []) {
              if (g.subject === 'mathematics') expect(Number(n), `${g.id} n${d}`).toBeLessThanOrEqual(g.collection ? 1000 : d >= 6 ? 9999 : 999);
            }
            if (g.id === 'game.dominoes') {
              const dm = ex.game as DominoSpec;
              const right2 = dm.pieces.filter((p) => dominoFaceValue(p.left) === dominoFaceValue(dm.table.open));
              expect(right2).toHaveLength(1);
              expect(dominoFaceLabel(right2[0]!.left)).toBe(right);
            }
            if (g.id === 'game.number-path') {
              const np = ex.game as NumberPathSpec;
              const vals = np.cells.map((c) => c.value).filter((v): v is number => v !== null);
              expect(Math.max(...vals)).toBeGreaterThanOrEqual(90); // 3-digit numbers (or nearly)
            }
          }
          expect(keys.size, `${g.id} ${skill} n${d}: variety`).toBeGreaterThan(g.collection || g.id === 'game.alphabet-race' || g.id === 'game.mystery-story' || g.id === 'game.word-fishing' ? 5 : 25);
        }
      }
    }
  });

  it('paper exercises at levels 4 and 5: generated and graded fairly', () => {
    for (const sk of skills.filter((k) => hasPaper(k.id))) {
      for (const d of [4, 5, 6] as Difficulty[]) {
        for (const s of seeds.slice(0, 40)) {
          const ex = generateExercise(sk.id, d, s);
          expect(ex.difficulty).toBe(d);
          const right = rightAnswer(ex);
          expect(evaluate(ex, right).result, `${sk.id} n${d}: ${ex.statement} → ${right}`).toBe('correct');
          for (const e of ex.commonErrors) expect(evaluate(ex, e.match).result, `${sk.id} n${d} error ${e.match}`).toBe('incorrect');
        }
      }
    }
  });
});

describe('new mini-games: rounds always answerable and graded fairly', () => {
  it('generates answerable plans and historical dossiers for every school year', () => {
    for (const grade of [1, 2, 3, 4, 5, 6] as const) {
      const forms = new Set<string>();
      for (const level of [1, 2, 3, 4, 5] as const) for (const seed of seeds.slice(0, 40)) {
        const exercise = generateGameRound('game.explore-quartier', `social.grade-${grade}`, level, seed);
        const spec = exercise.game;
        if (spec?.game !== 'social-studies') throw new Error('Expected a social studies game');
        expect(spec.grade).toBe(grade);
        expect(spec.options.filter(option => evaluate(exercise, option).result === 'correct')).toEqual([rightAnswer(exercise)]);
        expect(toPublic(exercise)).not.toHaveProperty('expected');
        forms.add(exercise.questionKey.split(':')[1]!);
        if (spec.board?.kind === 'neighbourhood') {
          const board = spec.board;
          expect(grade).toBeLessThanOrEqual(2);
          expect(new Set(board.places.map(place => place.cell)).size).toBe(8);
          expect(board.places.every(place => place.cell >= 0 && place.cell < 9 && place.cell !== board.start)).toBe(true);
          expect(new Set(board.places.map(place => place.name))).toEqual(new Set(spec.options));
        }
        if (spec.board?.kind === 'world-map') {
          const markers = spec.board.markers;
          expect(grade).toBeGreaterThanOrEqual(3);
          expect(level).toBeGreaterThanOrEqual(2);
          expect(new Set(markers.map(marker => marker.label))).toEqual(new Set(spec.options));
          expect(markers.every(marker => Math.abs(marker.longitude) < 180 && Math.abs(marker.latitude) < 90)).toBe(true);
          expect(new Set(markers.map(marker => `${marker.longitude},${marker.latitude}`)).size).toBe(spec.options.length);
        }
      }
      expect(forms.has(grade === 1 ? 'local-map' : grade === 2 ? 'services' : 'historical-evidence')).toBe(true);
      expect(forms.has(grade <= 2 ? 'cardinal-directions' : 'chronology')).toBe(true);
      expect(forms.has('climate')).toBe(grade >= 2);
      expect(forms.has('landforms')).toBe(grade >= 2);
      expect(forms.has('countries')).toBe(grade >= 3);
      expect(forms.has('oceans')).toBe(grade >= 3);
      expect(forms.has('volcanoes')).toBe(grade >= 5);
    }
  });

  it('distinguishes the exact spelling and punctuation of second-year French choices', () => {
    let checked = 0;
    for (const seed of seeds) {
      const screen = generateGameRound('game.language-workshop-sentences', 'fr.workshop-sentences', 4, seed);
      if (!screen.questionKey.startsWith('language:sentence-revision:') || screen.game?.game !== 'language-workshop') continue;
      expect(screen.game.options).toHaveLength(4);
      expect(screen.game.options.filter(option => evaluate(screen, option).result === 'correct')).toEqual([rightAnswer(screen)]);
      expect(toPublic(screen)).not.toHaveProperty('questionKey');
      expect(toPublic(screen).hint).toBeUndefined();
      checked++;
    }
    expect(checked).toBeGreaterThan(0);
  });

  it('uses illustrated vocabulary for a configured school week in paper spelling', () => {
    const week = schoolWeeks.find(({ key }) => {
      const { pool, focus } = schoolPool(key);
      return pool.some(entry => entry.emoji && focus.has(entry.word));
    })!;
    const ex = generateExercise('fr.spelling', 2, 13, [], undefined, { schoolWeek: week.key });
    expect(ex.expected.type).toBe('word');
    expect(schoolPool(week.key).focus.has(rightAnswer(ex))).toBe(true);
    expect(ex.visual?.kind).toBe('emoji');
  });

  it('second-year games use the curriculum in the orchard, train and pond mechanics', () => {
    const options = { schoolGrade: 2 };
    const mechanics = new Set<string>();
    for (const seed of seeds) {
      const apples = generateGameRound('game.apple-crates', 'math.place-value', 5, seed, [], options);
      const crates = apples.game;
      if (crates?.game !== 'apple-crates') throw new Error('Expected crates');
      if (crates.pallets) {
        const total = crates.pallets * 100 + crates.packed * 10 + crates.loose;
        expect(total).toBeLessThanOrEqual(1000);
        expect(evaluate(apples, String(total)).result).toBe('correct');
        if (total === 1000) mechanics.add('thousand');
        if (crates.exchange) {
          expect(crates.packed + Math.floor(crates.loose / 10)).toBe(10);
          mechanics.add('exchange');
        }
      }
      const share = generateGameRound('game.apple-crates', 'math.workshop-sharing', 3, seed, [], options);
      if (share.game?.game !== 'apple-crates') throw new Error('Expected equal groups');
      const count = share.game.packed * share.game.perCrate + share.game.loose;
      const expected = share.game.question === 'total' ? count : share.game.question === 'crates' ? count / share.game.perCrate : share.game.perCrate;
      expect(evaluate(share, String(expected)).result).toBe('correct');
      mechanics.add(share.game.question);

      const numbers = generateGameRound('game.number-train', 'math.sequences', 5, seed, [], options);
      if (numbers.game?.game !== 'number-train' || !('terms' in numbers.game)) throw new Error('Expected numerical sequence');
      const terms = numbers.game.terms.map(value => value ?? Number(rightAnswer(numbers)));
      const step = terms[1]! - terms[0]!;
      expect([2, 3, 4, 5, 10, 20, 25, 50, 100]).toContain(Math.abs(step));
      expect(terms.every((term, i) => term === terms[0]! + i * step && term >= 0 && term <= 1000)).toBe(true);

      const pattern = generateGameRound('game.number-train', 'math.workshop-patterns', 3, seed, [], options);
      const workshop = generateGameRound('game.math-workshop-patterns', 'math.workshop-patterns', 3, seed);
      if (pattern.game?.game !== 'number-train' || !('pattern' in pattern.game)) throw new Error('Expected object sequence');
      expect(pattern.game.pattern.filter(symbol => symbol === '?')).toHaveLength(1);
      expect(pattern.questionKey).toBe(workshop.questionKey);
      expect(pattern.game.options.filter(option => evaluate(pattern, option).result === 'correct')).toEqual([rightAnswer(workshop)]);

      const frog = generateGameRound('game.frog-jump', 'math.workshop-mental', 3, seed, [], options);
      if (frog.game?.game !== 'frog-jump') throw new Error('Expected a calculation on the pond');
      const { jump, start, op, line, findJump } = frog.game;
      expect(line).toBe(true);
      expect(evaluate(frog, String(findJump ? jump - start : op === '+' ? start + jump : start - jump)).result).toBe('correct');
      if (findJump) mechanics.add('missing-jump');
    }
    expect(mechanics).toEqual(new Set(['thousand', 'exchange', 'total', 'crates', 'per-crate', 'missing-jump']));
  });

  it('generated French and math text round-trips in UTF-8 and uses composed characters', () => {
    const verify = (text: string) => {
      expect(text).toBe(text.normalize('NFC'));
      expect(new TextDecoder('utf-8', { fatal: true }).decode(new TextEncoder().encode(text))).toBe(text);
      expect(text).not.toMatch(/[\u0080-\u009f\ufffd]|\u00c3[\u0080-\u00bf]|\u00c2[\u00b0\u00ab\u00bb]|\u00e2\u20ac|\w\(s\)/u);
    };
    for (const game of games) for (const skill of game.skills) for (const d of [1, 2, 3, 4, 5] as const) {
      for (const seed of seeds.slice(0, 24)) {
        const ex = generateGameRound(game.id, skill, d, seed, [], { schoolGrade: 2 });
        for (const field of [ex.statement, ex.instruction, ex.hint, ex.explanation, ex.retryMessage, ...ex.commonErrors.map(error => error.message)]) {
          if (field) verify(field);
        }
        if (ex.game && 'options' in ex.game) ex.game.options.forEach(verify);
      }
    }
    for (const skill of skills.filter(({ id }) => hasPaper(id))) for (const seed of seeds.slice(0, 12)) {
      const ex = generateExercise(skill.id, 2, seed);
      for (const field of [ex.statement, ex.instruction, ex.hint, ex.explanation]) if (field) verify(field);
    }
  });

  it('rotates animal names at each level and speaks the correct French article', () => {
    const begin = (level: Difficulty, seed: number, avoid: string[] = []) =>
      generateGameRound('game.preschool-animals', 'cognitive.preschool-animals', level, seed, avoid, { recentKeys: avoid });
    for (const [index, size] of [12, 20, 28, 40].entries()) {
      const level = (index + 1) as Difficulty;
      const available = preschoolAnimalLevels[index]!;
      const recentKeys: string[] = [];
      const targets = new Set<string>();
      let recentOptions: string[][] = [];
      for (let i = 0; i < size; i++) {
        const round = begin(level, seeds[i]!, recentKeys);
        const target = rightAnswer(round);
        const animal = available.find(([name]) => name === target);
        expect(animal).toBeDefined();
        expect(round.statement).toBe(`Touche ${animal![1]}${target}.`);
        if (round.game?.game !== 'preschool') throw new Error('Expected animal cards');
        const { options } = round.game;
        expect(new Set(options).size).toBe(level === 1 ? 2 : 3);
        expect(options).toContain(target);
        expect(options.every(name => available.some(([allowed]) => name === allowed))).toBe(true);
        const shown = new Set(recentOptions.flat());
        if (available.some(([name]) => !targets.has(name) && !shown.has(name))) expect(shown.has(target)).toBe(false);
        expect(options.filter(name => name !== target && !shown.has(name))).toHaveLength(Math.min(
          options.length - 1, available.filter(([name]) => name !== target && !shown.has(name)).length,
        ));
        recentOptions = [options, ...recentOptions].slice(0, 2);
        targets.add(target);
        recentKeys.unshift(round.questionKey);
      }
      expect(targets.size).toBe(size);
      expect(rightAnswer(begin(level, 1009, recentKeys))).toBe(recentKeys.at(-1)!.split(':')[2]);
    }
  });

  it('rotates every sound across replays, changes the cards and alternates recordings', () => {
    for (const [index, size] of [4, 7, 9].entries()) {
      const level = (index + 1) as Difficulty;
      const history: string[] = [];
      const targets: string[] = [];
      const clips = new Map<string, number>();
      let lastLineup = '';
      for (let i = 0; i < size * 3; i++) {
        const round = generateGameRound('game.preschool-sounds', 'cognitive.preschool-sounds', level, seeds[i]!, history, { recentKeys: history });
        if (round.game?.game !== 'preschool') throw new Error('Expected sound cards');
        const { options, sample, variation } = round.game;
        expect(targets.slice(-size + 1)).not.toContain(sample);
        expect(variation === 0 || variation === 1).toBe(true);
        expect(variation).not.toBe(clips.get(sample));
        clips.set(sample, variation!);
        const lineup = [...options].sort().join('.');
        expect(lineup).not.toBe(lastLineup);
        lastLineup = lineup;
        targets.push(sample);
        history.unshift(round.questionKey);
        if (history.length > 18) history.pop();
      }
      expect(clips.size).toBe(size);
    }
  });

  it('covers every shape at its intended level before repeating the target', () => {
    for (const [index, allowed] of preschoolShapeLevels.entries()) {
      const level = (index + 1) as Difficulty;
      const recentKeys: string[] = [];
      const targets: string[] = [];
      const available = new Set<string>(allowed);
      for (const seed of seeds.slice(0, allowed.length)) {
        const exercise = generateGameRound('game.preschool-shapes', 'cognitive.preschool-shapes', level, seed, recentKeys, { recentKeys });
        if (exercise.game?.game !== 'preschool') throw new Error('Expected shape cards');
        expect(exercise.game.options.every(option => available.has(option))).toBe(true);
        expect(exercise.game.options.filter(option => evaluate(exercise, option).result === 'correct')).toEqual([exercise.game.sample]);
        targets.push(exercise.game.sample);
        recentKeys.unshift(exercise.questionKey);
      }
      expect(targets.sort()).toEqual([...allowed].sort());
    }
  });

  it('asks some shapes by their name, more of them as the level rises, with the right article and a clue', () => {
    const named: number[] = [];
    for (const [index, allowed] of preschoolShapeLevels.entries()) {
      let count = 0;
      for (let seed = 1; seed <= 300; seed++) {
        const exercise = generateGameRound('game.preschool-shapes', 'cognitive.preschool-shapes', (index + 1) as Difficulty, seed * 7919);
        if (exercise.game?.game !== 'preschool') throw new Error('Expected shape cards');
        const { sample, options, variation } = exercise.game;
        expect(options.filter(option => evaluate(exercise, option).result === 'correct')).toEqual([sample]);
        if (variation !== 1) continue;
        count++;
        expect(exercise.statement).toBe(`Touche ${sample === 'ovale' || sample === 'étoile' ? 'l’' : 'le '}${sample}.`);
        expect(exercise.questionKey.endsWith(':name')).toBe(true);
        expect(exercise.hint).toMatch(/côté|coin|pointe|courbé/);
        expect(allowed).toContain(sample);
      }
      named.push(count);
    }
    expect(named[0]).toBeGreaterThan(60);
    expect(named[0]).toBeLessThan(named[1]!);
    expect(named[1]).toBeLessThan(named[2]!);
  });

  it('the catalog has the games, each one linked to existing skills', () => {
    expect(games.filter(game => !game.collection).map(g => g.id)).toEqual(['game.apple-crates', 'game.number-train', 'game.frog-jump', 'game.word-fishing', 'game.mystery-story', 'game.number-path', 'game.hidden-words', 'game.dominoes', 'game.listen-garden', 'game.garden-says', 'game.garden-pairs', 'game.alphabet-race']);
    for (const g of games) for (const s of g.skills) expect(skills.some((k) => k.id === s), `${g.id} → ${s}`).toBe(true);
  });

  it('Le chemin des nombres: coherent path, limits per level, change of ten and right answer accepted', () => {
    const keys: Record<SchoolLevel, Set<string>> = { 1: new Set<string>(), 2: new Set<string>(), 3: new Set<string>(), 4: new Set<string>(), 5: new Set<string>(), 6: new Set<string>() };
    let backward = 0;
    each('game.number-path', (ex, d) => {
      keys[d as SchoolLevel].add(ex.questionKey);
      const g = ex.game as NumberPathSpec;
      const exp = ex.expected as { type: 'sequence'; values: number[] };
      const holes = g.cells.map((c, i) => (c.value === null ? i : -1)).filter((i) => i >= 0);
      expect(holes.length).toBe(exp.values.length);
      expect(g.cells[0]?.value).not.toBeNull(); // the first stone always shows
      const full = g.cells.map((c, i) => c.value ?? (exp.values[holes.indexOf(i)] as number));
      // never three empty stones in a row
      for (let k = 2; k < holes.length; k++) expect(holes[k] === (holes[k - 2] as number) + 2 && holes[k - 1] === (holes[k - 2] as number) + 1).toBe(false);
      if (d === 1 || d === 2) {
        expect(g.layout).toBe('line');
        expect(g.cells).toHaveLength(10);
        const steps = new Set(full.slice(1).map((v, i) => v - (full[i] as number)));
        expect(steps.size).toBe(1);
        const step = [...steps][0] as number;
        expect(Math.abs(step)).toBe(1);
        if (d === 1) {
          expect(step).toBe(1);
          expect(Math.max(...full)).toBeLessThanOrEqual(20);
          expect(holes).toHaveLength(3);
        } else {
          if (step < 0) backward++;
          expect(Math.min(...full)).toBeGreaterThanOrEqual(1);
          expect(Math.max(...full)).toBeLessThanOrEqual(100);
          // one empty stone exactly at the change of ten
          const change = full.findIndex((v, i) => i > 0 && Math.floor(v / 10) !== Math.floor((full[i - 1] as number) / 10));
          expect(change).toBeGreaterThanOrEqual(2);
          expect(holes).toContain(change);
        }
      } else {
        expect(g.layout).toBe('grid');
        expect(g.grid).toEqual({ rows: 4, cols: 5 });
        expect(new Set(g.cells.map((c) => `${c.row},${c.col}`)).size).toBe(g.cells.length);
        let vertHole = false;
        g.cells.forEach((c, i) => {
          expect(c.row).toBeGreaterThanOrEqual(0);
          expect(c.row).toBeLessThan(4);
          expect(c.col).toBeGreaterThanOrEqual(0);
          expect(c.col).toBeLessThan(5);
          if (i === 0) return;
          const p = g.cells[i - 1] as { row: number; col: number };
          const dr = (c.row as number) - p.row;
          const dc = (c.col as number) - p.col;
          expect(Math.abs(dr) + Math.abs(dc)).toBe(1); // neighbouring squares
          expect((full[i] as number) - (full[i - 1] as number)).toBe(dr * 10 + dc); // hundred chart
          if (dr !== 0 && c.value === null) vertHole = true;
        });
        expect(vertHole).toBe(true);
        expect(Math.max(...full)).toBeLessThanOrEqual(100);
        expect(Math.min(...full)).toBeGreaterThanOrEqual(1);
      }
      expect(evaluate(ex, exp.values.join(',')).result).toBe('correct');
      expect(evaluate(ex, exp.values.join(', ')).result).toBe('correct');
      for (const e of ex.commonErrors) expect(evaluate(ex, e.match).result).toBe('incorrect');
    });
    expect(backward).toBeGreaterThan(30); // level 2 has backward paths
    for (const d of [1, 2, 3] as const) expect(keys[d as SchoolLevel].size).toBeGreaterThan(60); // real variety
  });

  it('Les mots cachés: square grid, each word exactly once, directions per level, coherent final test', () => {
    const keys: Record<SchoolLevel, Set<string>> = { 1: new Set<string>(), 2: new Set<string>(), 3: new Set<string>(), 4: new Set<string>(), 5: new Set<string>(), 6: new Set<string>() };
    let diagonal = 0;
    each('game.hidden-words', (ex, d) => {
      keys[d as SchoolLevel].add(ex.questionKey);
      const g = ex.game as HiddenWordsSpec;
      const lv = hiddenWordLevels[d as SchoolLevel];
      expect(g.grid).toHaveLength(lv.size);
      for (const row of g.grid) {
        expect(row).toHaveLength(lv.size);
        for (const ch of row) expect(ch).toMatch(/^[a-zàâçéèêëîïôûùü]$/);
      }
      expect(g.directions).toEqual(d === 3 ? ['h', 'v', 'd'] : ['h', 'v']);
      expect(g.words).toHaveLength(lv.count);
      expect(new Set(g.words.map((w) => w.word)).size).toBe(lv.count);
      // each word appears exactly once in the allowed directions (never diagonally at levels 1 and 2)
      for (const w of g.words) {
        expect(hiddenWordOccurrences(g.grid, w.word, g.directions)).toBe(1);
        if (d < 3) expect(hiddenWordOccurrences(g.grid, w.word, ['d'])).toBe(0);
        else if (hiddenWordOccurrences(g.grid, w.word, ['d']) === 1) diagonal++;
      }
      // test: the target word is one of the found ones, with at least one gap, and the keyboard has the right letters
      const target = (g.words[g.final.index] as { word: string }).word;
      const ls = [...target];
      expect(g.final.pattern).toHaveLength(ls.length);
      const holes = g.final.pattern.map((p, i) => (p === null ? i : -1)).filter((i) => i >= 0);
      expect(holes.length).toBeGreaterThan(0);
      g.final.pattern.forEach((p, i) => p !== null && expect(p).toBe(ls[i]));
      for (const i of holes) expect(g.final.letters).toContain(ls[i]);
      expect(g.final.letters.length).toBeGreaterThanOrEqual(Math.min(8, new Set(holes.map((i) => ls[i])).size + 2));
      expect(new Set(g.final.letters).size).toBe(g.final.letters.length);
      expect(evaluate(ex, target).result).toBe('correct');
      expect(evaluate(ex, target.toUpperCase()).result).toBe('correct');
    });
    expect(diagonal).toBeGreaterThan(20); // level 3 really uses the diagonal
    for (const d of [1, 2, 3] as const) expect(keys[d as SchoolLevel].size).toBeGreaterThan(15);
  });

  it('School list: 31 weeks transcribed; only forms that fit in the grid', () => {
    expect(schoolWeeks).toHaveLength(31);
    expect(schoolWeeks.map((w) => w.key).slice(0, 6)).toEqual(['1.1', '1.2', '1.3', '1.4', '1.5', '2.1']);
    expect(gridForms('fâché / fâchée')).toEqual(['fâché', 'fâchée']);
    expect(gridForms('deuxième (2e)')).toEqual(['deuxième']);
    expect(gridForms('madame (Mme) / mesdames')).toEqual(['madame', 'mesdames']);
    for (const t of ['à côté de', 'grand-maman', 'me / m’', "aujourd'hui", 'cœur', 'y', 'ni']) expect(gridForms(t)).toEqual([]);
    expect(gridForms('que / qu\'')).toEqual(['que']);
    const all = schoolPool(null).pool;
    expect(all.length).toBeGreaterThan(250);
    expect(new Set(all.map((w) => w.word)).size).toBe(all.length); // «fais» from «je fais» and «tu fais» is included once
    for (const w of all) expect(w.word).toMatch(/^[a-zàâçéèêëîïôûùü]{3,10}$/);
  });

  it('Les mots cachés levels 4 and 5: bigger grid, more words, harder words, more demanding test', () => {
    const avgLevel: Record<number, number> = {};
    for (const d of [1, 2, 3, 4, 5] as Difficulty[]) {
      let sum = 0;
      for (const s of seeds.slice(0, 60)) {
        const ex = generateGameRound('game.hidden-words', 'fr.spelling', d, s);
        const g = ex.game as HiddenWordsSpec;
        const lv = hiddenWordLevels[d as SchoolLevel];
        expect(g.grid).toHaveLength(lv.size);
        expect(g.words).toHaveLength(lv.count);
        for (const w of g.words) expect(hiddenWordOccurrences(g.grid, w.word, ['h', 'v', 'd'])).toBe(1);
        const target = (ex.expected as { value: string }).value;
        const holes = g.final.pattern.filter((p) => p === null).length;
        if (d === 4) expect(holes).toBe([...target].length - 1); // only the 1st letter stays
        if (d === 5) expect(holes).toBe([...target].length); // dictation
        expect(evaluate(ex, target).result).toBe('correct');
        sum += wordLevel(target);
      }
      avgLevel[d] = sum / 60;
    }
    // the higher the game level, the harder the test word
    expect(avgLevel[5] as number).toBeGreaterThan((avgLevel[3] as number) + 0.5);
    expect(avgLevel[3] as number).toBeGreaterThan((avgLevel[1] as number) + 0.5);
    expect([wordLevel('ici'), wordLevel('chèvre'), wordLevel('printemps'), wordLevel('princesse')]).toEqual([1, 3, 4, 4]);
  });

  it('Les mots cachés: words from recent rounds do not come back right away', () => {
    let recent: string[] = [];
    let repeats = 0;
    let total = 0;
    for (const s of seeds.slice(0, 40)) {
      const ex = generateGameRound('game.hidden-words', 'fr.spelling', 2, s, recent, { recentKeys: recent });
      const words = (ex.game as HiddenWordsSpec).words.map((w) => w.word);
      const seen = new Set(recent.flatMap((k) => k.slice(3).split(/[.-]/)));
      repeats += words.filter((w) => seen.has(w)).length;
      total += words.length;
      recent = [ex.questionKey, ...recent].slice(0, 8);
    }
    expect(repeats / total).toBeLessThan(0.05);
  });

  it('Les mots cachés with a chosen week: only words up to that week, test preferably from that week itself', () => {
    for (const key of ['1.1', '1.2', '2.2', '3.5', '5.3', '7.4']) {
      const { pool, focus } = schoolPool(key);
      const allowed = new Set(pool.map((w) => w.word));
      for (const d of [1, 2, 3] as Difficulty[]) {
        let fromWeek = 0;
        for (const s of seeds.slice(0, 40)) {
          const ex = generateGameRound('game.hidden-words', 'fr.spelling', d, s, [], { schoolWeek: key });
          const g = ex.game as HiddenWordsSpec;
          expect(g.words).toHaveLength(hiddenWordLevels[d as SchoolLevel].count);
          for (const w of g.words) {
            expect(allowed.has(w.word)).toBe(true);
            expect(hiddenWordOccurrences(g.grid, w.word, g.directions)).toBe(1);
          }
          // no word inside another («tout» and «toute» together would make «tout» appear twice)
          for (const a of g.words) for (const b of g.words) if (a !== b) expect(b.word.includes(a.word)).toBe(false);
          if (focus.has((ex.expected as { value: string }).value)) fromWeek++;
        }
        // week 1.1 only has short words; in the others, the test almost always comes from the chosen week
        expect(fromWeek).toBeGreaterThanOrEqual(key === '1.1' ? 40 : 30);
      }
    }
  });

  it('Les dominos des nombres: only one piece shows the same number, in another representation, within the level limits', () => {
    const keys: Record<SchoolLevel, Set<string>> = { 1: new Set<string>(), 2: new Set<string>(), 3: new Set<string>(), 4: new Set<string>(), 5: new Set<string>(), 6: new Set<string>() };
    const kinds: Record<SchoolLevel, Set<string>> = { 1: new Set<string>(), 2: new Set<string>(), 3: new Set<string>(), 4: new Set<string>(), 5: new Set<string>(), 6: new Set<string>() };
    each('game.dominoes', (ex, d) => {
      keys[d as SchoolLevel].add(ex.questionKey);
      const g = ex.game as DominoSpec;
      const target = dominoFaceValue(g.table.open);
      expect(g.pieces).toHaveLength(4);
      expect(g.options).toEqual(g.pieces.map((p) => p.label));
      expect(new Set(g.options).size).toBe(4);
      expect(g.pieces.map((p) => p.label)).toEqual(g.pieces.map((p) => dominoFaceLabel(p.left)));
      const matches = g.pieces.filter((p) => dominoFaceValue(p.left) === target);
      expect(matches).toHaveLength(1);
      const right = matches[0] as DominoSpec['pieces'][number];
      // the right piece uses ANOTHER representation than the open end (it is not just copying)
      expect(right.left.kind).not.toBe(g.table.open.kind);
      for (const p of g.pieces) expect(p.left.kind).toBe(right.left.kind);
      kinds[d as SchoolLevel].add(`${g.table.open.kind}>${right.left.kind}`);
      const vals = g.pieces.map((p) => dominoFaceValue(p.left));
      if (d === 1) {
        expect(vals.every((v) => v >= 1 && v <= 9)).toBe(true);
        expect(['dots>digit', 'digit>dots']).toContain(`${g.table.open.kind}>${right.left.kind}`);
      } else if (d === 2) {
        expect(target).toBeGreaterThanOrEqual(2);
        expect(target).toBeLessThanOrEqual(18);
        expect(['expr>digit', 'digit>expr']).toContain(`${g.table.open.kind}>${right.left.kind}`);
        const expr = (g.table.open.kind === 'expr' ? g.table.open : right.left) as { text: string };
        const [a, op, b] = expr.text.split(' ');
        // the operation bridges through ten: a sum ≥ 11 or a subtraction from a number ≥ 11 with a result ≤ 9
        if (op === '+') expect(Number(a) + Number(b)).toBeGreaterThanOrEqual(11);
        else expect(Number(a)).toBeGreaterThanOrEqual(11);
        expect(Number(a)).toBeLessThanOrEqual(18);
        expect(Number(b)).toBeLessThanOrEqual(9);
      } else {
        expect(target).toBeGreaterThanOrEqual(11);
        expect(target).toBeLessThanOrEqual(99);
        expect(['tens>digit', 'digit>tens']).toContain(`${g.table.open.kind}>${right.left.kind}`);
        for (const p of g.pieces) if (p.left.kind === 'tens') expect(p.left.units).toBeGreaterThanOrEqual(1);
      }
      expect(evaluate(ex, right.label).result).toBe('correct');
      for (const p of g.pieces.filter((x) => x !== right)) expect(evaluate(ex, p.label).result).toBe('incorrect');
      for (const e of ex.commonErrors) expect(evaluate(ex, e.match).errorType).toBe(e.type);
    });
    for (const d of [1, 2, 3] as const) {
      expect(kinds[d].size).toBe(2); // both directions appear (e.g. dots→digit and digit→dots)
      expect(keys[d as SchoolLevel].size).toBeGreaterThan(d === 1 ? 15 : 60);
    }
  });

  it('Les dominos des nombres: at level 3, the tens/units inversion is a distractor with its own message', () => {
    let inv = 0;
    for (const s of seeds) {
      const ex = generateGameRound('game.dominoes', 'math.representations', 3, s);
      if (ex.commonErrors.some((e) => e.type === 'inversion-dizaines-unites')) inv++;
    }
    expect(inv).toBeGreaterThan(100);
  });

  it('Les mots cachés: a wrong accent is recognized as an accent error', () => {
    let accents = 0;
    for (const s of seeds) {
      const ex = generateGameRound('game.hidden-words', 'fr.spelling', 3, s);
      const target = (ex.expected as { value: string }).value;
      if (!/[éèêâà]/.test(target)) continue;
      const r = evaluate(ex, target.normalize('NFD').replace(/[̀-ͯ]/g, ''));
      expect(r.result).toBe('incorrect');
      expect(r.errorType).toBe('accent');
      accents++;
    }
    expect(accents).toBeGreaterThan(10);
  });

  it('Le chemin des nombres: common errors recognized (backward read as forward; +1 instead of +10 on the grid)', () => {
    let sens = 0;
    let col = 0;
    for (const s of seeds) {
      for (const d of [2, 3] as Difficulty[]) {
        const ex = generateGameRound('game.number-path', 'math.counting', d, s);
        for (const e of ex.commonErrors) {
          const r = evaluate(ex, e.match);
          expect(r.errorType).toBe(e.type);
          if (e.type === 'sens-inverse') sens++;
          if (e.type === 'grille-colonne-plus-un') col++;
        }
      }
    }
    expect(sens).toBeGreaterThan(20);
    expect(col).toBeGreaterThan(20);
  });

  it('no public round reveals the answer or the error sentence', () => {
    for (const g of games) {
      const pub = toPublic(generateGameRound(g.id, g.skills[0] as string, 2, 99)) as unknown as Record<string, unknown>;
      expect(Object.keys(pub)).not.toEqual(expect.arrayContaining(['expected']));
      expect(pub.retryMessage).toBeUndefined();
      expect(pub.explanation).toBeUndefined();
    }
  });

  it('Le train des nombres: a single empty wagon, constant rule, right answer accepted', () => {
    each('game.number-train', (ex) => {
      const train = ex.game as NumberTrainSpec;
      if (!('terms' in train)) throw new Error('Expected a numeric train');
      const terms = train.terms;
      expect(terms).toHaveLength(6);
      expect(terms.filter((t) => t === null)).toHaveLength(1);
      const hole = terms.indexOf(null);
      const value = (ex.expected as { value: number }).value;
      const full = terms.map((t) => (t === null ? value : t));
      const steps = full.slice(1).map((t, i) => t - (full[i] as number));
      expect(new Set(steps).size).toBe(1);
      expect(full.every((t) => t >= 0 && t <= 150)).toBe(true);
      expect(hole).toBeGreaterThanOrEqual(1); // there is always a neighbour before it to work out the rule
      expect(evaluate(ex, String(value)).result).toBe('correct');
      for (const e of ex.commonErrors) expect(evaluate(ex, e.match).result).toBe('incorrect');
    });
  });

  it('Saute-grenouille: landing never negative and exactly one right option', () => {
    each('game.frog-jump', (ex) => {
      const g = ex.game as FrogJumpSpec;
      const target = g.op === '+' ? g.start + g.jump : g.start - g.jump;
      expect(target).toBeGreaterThanOrEqual(0);
      expect(target).toBeLessThanOrEqual(100);
      expect(new Set(g.options).size).toBe(g.options.length);
      expect(g.options.length).toBe(4);
      expect(g.options.filter((o) => evaluate(ex, o).result === 'correct')).toEqual([String(target)]);
      expect(g.options).not.toContain(String(g.start));
    });
  });

  it('La pêche aux mots: three different spellings, only one right', () => {
    each('game.word-fishing', (ex) => {
      const g = ex.game as ChoiceSpec;
      expect(g.options).toHaveLength(3);
      expect(new Set(g.options).size).toBe(3);
      expect(g.options.filter((o) => evaluate(ex, o).result === 'correct')).toHaveLength(1);
      expect(g.options.every((o) => /^[a-zàâçéèêëîïôûùüÿœ-]+$/.test(o))).toBe(true);
    });
  });

  it('prioritizes the school week for second-year plural practice and reviews earlier endings', () => {
    const exercise = (level: Difficulty, seed: number, schoolWeek: string, recentKeys: string[] = []) =>
      generateGameRound('game.word-fishing', 'fr.plural', level, seed, recentKeys, { schoolGrade: 2, schoolWeek, recentKeys });
    const regular = new Set(['ans', 'campagnes', 'chambres', 'dimanches', 'fantômes', 'pandas']);
    const basic = seeds.slice(0, 40).map(seed => exercise(1, seed, '2.4'));
    expect(new Set(basic.map(rightAnswer))).toEqual(regular);
    expect(basic.every(round => tagsOf(round).includes('pluriel-s'))).toBe(true);
    expect(exercise(1, seeds[0]!, '2.4', [basic[0]!.questionKey]).questionKey).not.toBe(basic[0]!.questionKey);
    expect(new Set(seeds.slice(0, 40).map(seed => rightAnswer(exercise(3, seed, '2.4'))))).toEqual(new Set([...regular, 'nez']));
    expect(new Set(seeds.slice(0, 40).map(seed => rightAnswer(exercise(5, seed, '2.4'))))).toEqual(new Set(['chambres blanches', 'pandas blancs']));
    expect(new Set(seeds.slice(0, 40).map(seed => rightAnswer(exercise(3, seed, '3.2'))))).toEqual(new Set(['chameaux', 'peaux', 'tableaux', 'traîneaux']));
    expect(exercise(1, 1000, '1.1').origin).not.toContain('Vocabulaire');
    // level 4 has a single school word all year («un bisou»): the general -ou / -eu list fills in
    const level4 = new Set(seeds.slice(0, 40).map(seed => rightAnswer(exercise(4, seed, schoolWeeks.at(-1)!.key))));
    expect(level4.has('bisous')).toBe(true);
    expect(level4.size).toBeGreaterThan(5);
  });

  it('generates three distinct spellings with one accepted answer across the school year', () => {
    for (const { key: schoolWeek } of schoolWeeks) {
      for (const level of [1, 2, 3, 4, 5, 6] as const) {
        for (const seed of seeds.slice(0, 10)) {
          const round = generateGameRound('game.word-fishing', 'fr.plural', level, seed, [], { schoolGrade: 2, schoolWeek });
          const { options } = round.game as ChoiceSpec;
          expect(new Set(options).size, `${schoolWeek} / ${level} / ${round.statement}`).toBe(3);
          expect(options.filter(option => evaluate(round, option).result === 'correct')).toEqual([rightAnswer(round)]);
        }
      }
    }
  });

  it('L’histoire mystère: original text, three answers, only one right', () => {
    each('game.mystery-story', (ex) => {
      const g = ex.game as ChoiceSpec;
      expect(ex.visual?.kind).toBe('text');
      expect(g.options).toHaveLength(3);
      expect(new Set(g.options).size).toBe(3);
      expect(g.options.filter((o) => evaluate(ex, o).result === 'correct')).toHaveLength(1);
      // the wrong answers are the question's own (same kind of answer), not answers to other questions
      const own = textsData.texts.flatMap((t) => t.questions).find((q) => q.q === ex.statement);
      if (ex.skillId === 'fr.comprehension') expect(g.options.filter((o) => o !== own!.display).every((o) => own!.distractors.includes(o))).toBe(true);
    });
    for (const q of textsData.texts.flatMap((t) => t.questions)) expect(q.distractors.length, q.q).toBeGreaterThanOrEqual(3);
  });

  it('keeps the promise of the level text: frog jump level 2 without regrouping, varied apple crates at level 1', () => {
    for (const seed of seeds) {
      const g = generateGameRound('game.frog-jump', skills.find((s) => games.find((x) => x.id === 'game.frog-jump')!.skills[0] === s.id)!.id, 2, seed).game as FrogJumpSpec;
      if (g.jump % 10 !== 0) {
        const units = g.start % 10;
        expect(g.op === '+' ? units + g.jump : units - g.jump, `${g.start} ${g.op} ${g.jump}`).toBeGreaterThanOrEqual(0);
        expect(g.op === '+' ? units + g.jump : units - g.jump, `${g.start} ${g.op} ${g.jump}`).toBeLessThanOrEqual(9);
      }
    }
    const crates = new Set(seeds.map((seed) => generateGameRound('game.apple-crates', 'math.grouping-tens', 1, seed).questionKey));
    expect(crates.size).toBeGreaterThanOrEqual(5);
    // the English workshops follow their stages: level 1 (familiar objects) and level 4 (order of actions) share nothing
    for (const [game, skill] of [['game.language-workshop-listen-story', 'en.workshop-listen-story'], ['game.language-workshop-reply', 'en.workshop-reply']] as const) {
      const at = (level: Difficulty) => new Set(seeds.slice(0, 80).map((seed) => JSON.stringify((generateGameRound(game, skill, level, seed).game as ChoiceSpec).options.slice().sort())));
      const one = at(1);
      expect([...at(4)].filter((key) => one.has(key)), game).toEqual([]);
    }
  });
});
