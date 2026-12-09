import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { buildApp } from './app';
import { loadConfig } from './config';
import { openDatabase } from './db';
import { bootstrap, type Ctx } from './service';

process.env.MELINA_SKIP_ENV_FILE = '1';
const H = { 'x-melina-client': '1', host: '127.0.0.1:3011' };
let dir: string;
let ctx: Ctx;
let clock: Date;

async function makeApp() {
  const cfg = loadConfig({ dataDir: dir, apiKey: '', staticDir: null, port: 3011 });
  const db = openDatabase(join(dir, 'melina.db'));
  ctx = { db, cfg, now: () => clock };
  bootstrap(ctx);
  const app = await buildApp(ctx);
  const setup = await app.inject({ method: 'POST', url: '/api/auth/setup', headers: H, payload: { username: 'test-admin', password: 'test-admin-password-123', passwordConfirm: 'test-admin-password-123' } });
  if (setup.statusCode !== 200) throw new Error(`Test admin setup failed: ${setup.statusCode}`);
  Object.assign(H, { cookie: String(setup.headers['set-cookie']).split(';')[0] });
  return app;
}

beforeEach(() => {
  dir = mkdtempSync(join(tmpdir(), 'melina-memory-test-'));
  clock = new Date('2026-11-18T15:00:00Z');
});
afterEach(() => {
  ctx?.db.close();
  rmSync(dir, { recursive: true, force: true });
});

describe('memory game API', () => {
  it('creates a cognitive session and returns a board without the private scoring map', async () => {
    const app = await makeApp();
    const round = (await app.inject({ method: 'POST', url: '/api/game-rounds', headers: H, payload: { gameId: 'game.garden-pairs' } })).json();
    expect(round.exercise).toMatchObject({ subject: 'cognitive', skillId: 'cognitive.visual-memory', difficulty: 1 });
    expect(round.exercise.game).toMatchObject({ game: 'memory', pairCount: 2 });
    expect(round.exercise.game.cards).toHaveLength(4);
    expect(JSON.stringify(round)).not.toContain('expected');
    expect(JSON.stringify(round)).not.toContain('maxMistakes');
    expect(JSON.stringify(round)).not.toContain('"pairs"');
    expect((await app.inject({ method: 'GET', url: `/api/sessions/${round.sessionId}`, headers: H })).json().subject).toBe('cognitive');
  });

  it('accepts all pairs at level 2 after four mismatches, without counting it as independent mastery', async () => {
    const app = await makeApp();
    await app.inject({ method: 'PATCH', url: '/api/settings', headers: H, payload: { 'parent.nextChoice': { skillId: 'cognitive.visual-memory', difficulty: 2 } } });
    const round = (await app.inject({ method: 'POST', url: '/api/game-rounds', headers: H, payload: { gameId: 'game.garden-pairs' } })).json();
    expect(round.exercise.difficulty).toBe(2);
    const cards = round.exercise.game.cards as Array<{ id: string; face: string; label: string }>;
    const byFace = new Map<string, string[]>();
    for (const card of cards) {
      const key = `${card.face}|${card.label}`;
      byFace.set(key, [...(byFace.get(key) ?? []), card.id]);
    }
    const pairs = [...byFace.values()];
    const mismatch = [pairs[0]![0]!, pairs[1]![0]!];
    const answer = [...mismatch, ...mismatch, ...mismatch, ...mismatch, ...pairs.flat()].join(',');
    const done = await app.inject({ method: 'POST', url: `/api/game-rounds/${round.id}/answer`, headers: H, payload: { answer } });
    expect(done.statusCode).toBe(200);
    expect(done.json()).toMatchObject({ state: 'done', round: { tries: 1, outcome: { result: 'correct', help: 'hint' } }, feedback: null });
    expect(ctx.db.prepare('SELECT COUNT(*) AS n FROM attempts').get()).toEqual({ n: 1 });
    expect(ctx.db.prepare('SELECT normalized_answer FROM attempts').get()).toEqual({ normalized_answer: 'memory-errors:4' });
  });

  it('rejects incomplete, malformed and impossible move traces', async () => {
    const app = await makeApp();
    const round = (await app.inject({ method: 'POST', url: '/api/game-rounds', headers: H, payload: { gameId: 'game.garden-pairs' } })).json();
    for (const answer of ['card-1,card-2', 'card-1,card-1,card-2,card-3', 'not-a-card,card-1']) {
      const result = await app.inject({ method: 'POST', url: `/api/game-rounds/${round.id}/answer`, headers: H, payload: { answer } });
      expect(result.statusCode, answer).toBe(400);
    }
  });

  it('resumes the session and advances practice after five independent wins (2 pairs) despite earlier help', async () => {
    const app = await makeApp();
    const start = async () => (await app.inject({ method: 'POST', url: '/api/game-rounds', headers: H, payload: { gameId: 'game.garden-pairs' } })).json();
    async function finish(roundId: string, assisted: boolean) {
      const row = ctx.db.prepare('SELECT snapshot_json FROM assignments WHERE id = ?').get(roundId);
      const { pairs } = JSON.parse(String(row?.snapshot_json)).expected;
      const wrong = [pairs[0][0], pairs[1][0]];
      const answer = [...(assisted ? [...wrong, ...wrong] : []), ...pairs.flat()].join(',');
      const response = await app.inject({ method: 'POST', url: `/api/game-rounds/${roundId}/answer`, headers: H, payload: { answer } });
      expect(response.json()).toMatchObject({ state: 'done', round: { outcome: { result: 'correct', help: assisted ? 'hint' : 'none' } } });
    }
    for (let i = 0; i < 3; i++) await finish((await start()).id, true);
    const first = await start();
    await finish(first.id, false);
    const second = await start();
    expect(second.sessionId).toBe(first.sessionId);
    expect(second.sessionProgress).toEqual({ completed: 1, independent: 1 });
    expect(await start()).toMatchObject({ id: second.id, sessionId: first.sessionId, sessionProgress: second.sessionProgress });
    await finish(second.id, false);
    // 2 pairs: random flips often finish within budget, so the run is 5 (like 2 pictures), not 3
    for (let i = 0; i < 3; i++) await finish((await start()).id, false);
    const next = await start();
    expect(next.exercise.difficulty).toBe(2);
    expect(next.sessionId).not.toBe(first.sessionId);
    const games = (await app.inject({ method: 'GET', url: '/api/games', headers: H })).json();
    expect(games.find((game: { id: string }) => game.id === 'game.garden-pairs')).toMatchObject({ level: 2, officialLevel: 1 });
  });
});
