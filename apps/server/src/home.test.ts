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
let clock: Date;

async function makeApp() {
  const cfg = loadConfig({ dataDir: dir, apiKey: '', staticDir: null, port: 3011 });
  const db = openDatabase(join(dir, 'melina.db'));
  ctx = { db, cfg, now: () => clock };
  bootstrap(ctx);
  const app = await buildApp(ctx);
  const setup = await app.inject({ method: 'POST', url: '/api/auth/setup', headers: H, payload: { username: 'test-admin', password: 'test-admin-password-123', passwordConfirm: 'test-admin-password-123' } });
  if (setup.statusCode !== 200) throw new Error(`Test admin setup failed: ${setup.statusCode}`);
  H.cookie = String(setup.headers['set-cookie']).split(';')[0]!;
  return app;
}

beforeEach(() => {
  dir = mkdtempSync(join(tmpdir(), 'melina-home-test-'));
  clock = new Date('2026-11-18T15:00:00Z');
});
afterEach(() => {
  ctx?.db.close();
  rmSync(dir, { recursive: true, force: true });
});

type Game = { id: string; level: number; maxLevel: number; playedToday: boolean };

describe('home and end-screen data', () => {
  it('gives each game its top level and marks the games played today, until the next day', async () => {
    const app = await makeApp();
    const list = async () => (await app.inject({ method: 'GET', url: '/api/games', headers: H })).json() as Game[];
    const before = await list();
    expect(before.length).toBeGreaterThan(5);
    for (const game of before) {
      expect(game.maxLevel, game.id).toBeGreaterThanOrEqual(game.level);
      expect(game.playedToday, game.id).toBe(false);
    }

    const round = (await app.inject({ method: 'POST', url: '/api/game-rounds', headers: H, payload: { gameId: 'game.garden-pairs' } })).json();
    // the round carries the skill's top level, the same one the home shows for that game
    expect(round.maxLevel).toBe(before.find((game) => game.id === 'game.garden-pairs')!.maxLevel);
    const row = ctx.db.prepare('SELECT snapshot_json FROM assignments WHERE id = ?').get(round.id);
    const answer = JSON.parse(String(row?.snapshot_json)).expected.pairs.flat().join(',');
    const done = await app.inject({ method: 'POST', url: `/api/game-rounds/${round.id}/answer`, headers: H, payload: { answer } });
    expect(done.json()).toMatchObject({ state: 'done' });

    const after = await list();
    expect(after.filter((game) => game.playedToday).map((game) => game.id)).toEqual(['game.garden-pairs']);
    clock = new Date('2026-11-19T15:00:00Z');
    expect((await list()).some((game) => game.playedToday)).toBe(false);
  });
});
