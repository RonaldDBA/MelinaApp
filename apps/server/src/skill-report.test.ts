import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { buildApp } from './app';
import { loadConfig } from './config';
import { openDatabase } from './db';
import { bootstrap, type Ctx } from './service';

process.env.MELINA_SKIP_ENV_FILE = '1';
const H: Record<string, string> = { 'x-melina-client': '1', host: '127.0.0.1:3012' };
const pin = '681402';
let dir: string;
let ctx: Ctx;
let clock: Date;

async function makeApp() {
  const cfg = loadConfig({ dataDir: dir, apiKey: '', staticDir: null, port: 3012 });
  const db = openDatabase(join(dir, 'melina.db'));
  ctx = { db, cfg, now: () => clock };
  bootstrap(ctx);
  const app = await buildApp(ctx);
  const setup = await app.inject({ method: 'POST', url: '/api/auth/setup', headers: H, payload: { username: 'test-admin', password: 'test-admin-password-123', passwordConfirm: 'test-admin-password-123' } });
  if (setup.statusCode !== 200) throw new Error(`Test admin setup failed: ${setup.statusCode}`);
  return { app, admin: { ...H, cookie: String(setup.headers['set-cookie']).split(';')[0]! } };
}

beforeEach(() => {
  dir = mkdtempSync(join(tmpdir(), 'melina-skill-report-test-'));
  clock = new Date('2026-11-18T15:00:00Z');
});
afterEach(() => {
  ctx?.db.close();
  rmSync(dir, { recursive: true, force: true });
});

type Line = { skillId: string; comparison: string; reference: string; levels: { level: number; rounds: number; recentIndependent: number; recentOf: number }[] };

describe('per-skill report', () => {
  it('lists the skills played, with the evidence per level, for the administrator', async () => {
    const { app, admin } = await makeApp();
    for (let i = 0; i < 3; i++) {
      const round = (await app.inject({ method: 'POST', url: '/api/game-rounds', headers: admin, payload: { gameId: 'game.garden-pairs' } })).json();
      const row = ctx.db.prepare('SELECT snapshot_json FROM assignments WHERE id = ?').get(round.id);
      const answer = JSON.parse(String(row?.snapshot_json)).expected.pairs.flat().join(',');
      expect((await app.inject({ method: 'POST', url: `/api/game-rounds/${round.id}/answer`, headers: admin, payload: { answer } })).json()).toMatchObject({ state: 'done' });
    }
    const report = (await app.inject({ method: 'GET', url: '/api/skill-report', headers: admin })).json() as { lines: Line[]; grade: number | null };
    expect(report.lines.map((line) => line.skillId)).toEqual(['cognitive.visual-memory']);
    const [line] = report.lines;
    expect(line!.levels.reduce((n, level) => n + level.rounds, 0)).toBe(3);
    expect(line!.levels.every((level) => level.recentIndependent === level.recentOf)).toBe(true);
    // a practised habit has no school anchor: no comparison, and no score anywhere
    expect(line!.comparison).toBe('none');
    expect(JSON.stringify(report)).not.toMatch(/QI|IQ|percentile|surdou|retard/i);
  });

  it('lets a parent of the family read it with the PIN, and stores only the month of birth', async () => {
    const { app, admin } = await makeApp();
    const created = await app.inject({ method: 'POST', url: '/api/admin/families', headers: admin, payload: { username: 'famille-test', pin, pinConfirm: pin } });
    expect(created.statusCode).toBe(201);
    const login = await app.inject({ method: 'POST', url: '/api/auth/login', headers: H, payload: { username: 'famille-test', role: 'family', pin } });
    const family = { ...H, cookie: String(login.headers['set-cookie']).split(';')[0]! };
    const add = (extra: Record<string, unknown>) => app.inject({ method: 'POST', url: '/api/family/children', headers: family, payload: { name: 'Léo', age: 3, avatar: '🐼', ageConfirmed: true, pin, ...extra } });
    expect((await add({ birth: '2026-01' })).statusCode).toBe(400); // younger than 2
    expect((await add({ birth: '2023-13' })).statusCode).toBe(400);
    expect((await add({ birth: '23-05' })).statusCode).toBe(400);
    expect((await add({ birth: '2023-03' })).statusCode).toBe(200);
    const [leo] = (await app.inject({ method: 'GET', url: '/api/family/children', headers: family })).json();
    expect(leo).toMatchObject({ name: 'Léo', age: 3, birth: '2023-03' });

    const read = (payload: Record<string, unknown>) => app.inject({ method: 'POST', url: `/api/family/children/${leo.id}/skill-report`, headers: family, payload });
    expect((await read({ pin: '000000' })).statusCode).toBe(401);
    const report = (await read({ pin })).json();
    expect(report).toMatchObject({ name: 'Léo', birth: '2023-03', ageMonths: 44, grade: 0, lines: [] });
    // the plain report route stays for the administrator only
    expect((await app.inject({ method: 'GET', url: '/api/skill-report', headers: family })).statusCode).toBe(403);

    // removing the month falls back on the age confirmed at creation
    expect((await app.inject({ method: 'PATCH', url: `/api/family/children/${leo.id}`, headers: family, payload: { name: 'Léo', age: 3, avatar: '🐼', ageConfirmed: true, birth: '', pin } })).statusCode).toBe(200);
    expect((await read({ pin })).json()).toMatchObject({ birth: null, ageMonths: 42 });
  });
});
