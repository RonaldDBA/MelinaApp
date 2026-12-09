import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { buildApp } from './app';
import { loadConfig } from './config';
import { openDatabase } from './db';
import { bootstrap, type Ctx } from './service';

process.env.MELINA_SKIP_ENV_FILE = '1';
const H: Record<string, string> = { 'x-melina-client': '1', host: '127.0.0.1:3011' };
let dir: string;
let ctx: Ctx;

async function makeApp() {
  const cfg = loadConfig({ dataDir: dir, apiKey: '', staticDir: null, port: 3011 });
  const db = openDatabase(join(dir, 'melina.db'));
  ctx = { db, cfg, now: () => new Date('2026-11-18T15:00:00Z') };
  bootstrap(ctx);
  const app = await buildApp(ctx);
  const setup = await app.inject({ method: 'POST', url: '/api/auth/setup', headers: H, payload: { username: 'test-admin', password: 'test-admin-password-123', passwordConfirm: 'test-admin-password-123' } });
  if (setup.statusCode !== 200) throw new Error(`Test admin setup failed: ${setup.statusCode}`);
  H.cookie = String(setup.headers['set-cookie']).split(';')[0]!;
  return app;
}

beforeEach(() => { dir = mkdtempSync(join(tmpdir(), 'melina-race-test-')); });
afterEach(() => { ctx?.db.close(); rmSync(dir, { recursive: true, force: true }); });

describe('alphabet race API', () => {
  it('keeps the answer key private, rejects impossible lanes, and retries a crashed run', async () => {
    const app = await makeApp();
    const started = (await app.inject({ method: 'POST', url: '/api/game-rounds', headers: H, payload: { gameId: 'game.alphabet-race' } })).json();
    expect(started.exercise).toMatchObject({ skillId: 'fr.alphabet-order', game: { game: 'alphabet-race', maxDamage: 3 } });
    expect(JSON.stringify(started)).not.toContain('correctIds');
    expect(JSON.stringify(started)).not.toContain('"expected"');
    const spec = started.exercise.game as { previousLetter: string; targetCount: number; targets: Array<{ waves: Array<Array<{ id: string; letter: string }>> }> };
    const impossible = await app.inject({ method: 'POST', url: `/api/game-rounds/${started.id}/answer`, headers: H, payload: { answer: 'not-a-lane' } });
    expect(impossible.statusCode).toBe(400);

    // The first three choices deliberately miss the next letter. A new frozen round must be returned.
    const targetLetter = String.fromCharCode(spec.previousLetter.charCodeAt(0) + 1);
    const misses = [0, 1, 2].map((wave) => spec.targets[0]!.waves[wave]!.find((choice) => choice.letter !== targetLetter)!.id).join(',');
    const crash = await app.inject({ method: 'POST', url: `/api/game-rounds/${started.id}/answer`, headers: H, payload: { answer: misses } });
    expect(crash.statusCode).toBe(200);
    expect(crash.json().state).toBe('retry');
    expect(crash.json().round.triesLeft).toBe(2);

    const retryRound = crash.json().round;
    const retrySpec = retryRound.exercise.game as typeof spec;
    const sequence = Array.from({ length: retrySpec.targetCount }, (_, i) => String.fromCharCode(retrySpec.previousLetter.charCodeAt(0) + i + 1));
    const trace = retrySpec.targets.map((target, step) => target.waves[0]!.find((choice) => choice.letter === sequence[step])!.id).join(',');
    const completed = await app.inject({ method: 'POST', url: `/api/game-rounds/${retryRound.id}/answer`, headers: H, payload: { answer: trace } });
    expect(completed.statusCode).toBe(200);
    expect(completed.json().round.outcome.result).toBe('correct');
    expect(ctx.db.prepare('SELECT normalized_answer FROM attempts ORDER BY id DESC LIMIT 1').get()).toEqual({ normalized_answer: 'alphabet-race-errors:0' });

    // a wrong lane at level 1 still finishes the race, but it is not «first try»: tapping lanes at random does not climb
    const next = (await app.inject({ method: 'POST', url: '/api/game-rounds', headers: H, payload: { gameId: 'game.alphabet-race' } })).json();
    const nextSpec = next.exercise.game as typeof spec;
    const letters = Array.from({ length: nextSpec.targetCount }, (_, i) => String.fromCharCode(nextSpec.previousLetter.charCodeAt(0) + i + 1));
    const slip = nextSpec.targets[0]!.waves[0]!.find((choice) => choice.letter !== letters[0])!.id;
    const rest = nextSpec.targets.map((target, step) => target.waves[step === 0 ? 1 : 0]!.find((choice) => choice.letter === letters[step])!.id);
    const slipped = await app.inject({ method: 'POST', url: `/api/game-rounds/${next.id}/answer`, headers: H, payload: { answer: [slip, ...rest].join(',') } });
    expect(slipped.json().round.outcome).toMatchObject({ result: 'correct', help: 'hint' });
  });

});
