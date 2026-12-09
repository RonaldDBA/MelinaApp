import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { buildApp } from './app';
import { loadConfig } from './config';
import { openDatabase } from './db';
import { bootstrap, type Ctx } from './service';

process.env.MELINA_SKIP_ENV_FILE = '1';
const H = { 'x-melina-client': '1', host: '127.0.0.1:3012' };
let dir: string;
let ctx: Ctx;
let app: Awaited<ReturnType<typeof buildApp>>;

beforeEach(async () => {
  dir = mkdtempSync(join(tmpdir(), 'melina-auth-test-'));
  const cfg = loadConfig({ dataDir: dir, apiKey: '', staticDir: null, port: 3012 });
  ctx = { db: openDatabase(join(dir, 'melina.db')), cfg, now: () => new Date('2026-11-18T15:00:00Z') };
  bootstrap(ctx);
  app = await buildApp(ctx);
});
afterEach(async () => {
  await app.close();
  ctx.db.close();
  rmSync(dir, { recursive: true, force: true });
});

const setup = (username = 'owner') => app.inject({ method: 'POST', url: '/api/auth/setup', headers: H, payload: { username, password: 'test-correct-horse-battery', passwordConfirm: 'test-correct-horse-battery' } });

it('accepts private feedback with the family PIN and lets only the administrator read it', async () => {
  const admin = await setup();
  const headers = (session: typeof admin) => ({ ...H, cookie: String(session.headers['set-cookie']).split(';')[0]! });
  const owner = headers(admin);
  const pin = '681402';
  const openFamily = async (username: string) => {
    const created = await app.inject({ method: 'POST', url: '/api/admin/families', headers: owner, payload: { username, pin, pinConfirm: pin } });
    expect(created.statusCode).toBe(201);
    const session = await app.inject({ method: 'POST', url: '/api/auth/login', headers: H, payload: { username, pin, role: 'family' } });
    expect(session.statusCode).toBe(200);
    return headers(session);
  };
  const sender = await openFamily('famille-a');
  const other = await openFamily('famille-b');
  const payload = { pin, requestId: '588cd41c-2d8d-4a15-9c26-844cb0d15273', message: '  Ajouter un jeu sur les oiseaux.  ' };
  const send = (access: typeof H & { cookie?: string } = sender, body = payload) => app.inject({ method: 'POST', url: '/api/family/feedback', headers: access, payload: body });
  const read = (access: typeof H & { cookie?: string } = owner) => app.inject({ method: 'GET', url: '/api/admin/feedback', headers: access });
  expect((await send(H)).statusCode).toBe(401);
  expect((await send(owner)).statusCode).toBe(403);
  expect((await send(sender, { ...payload, pin: '000000' })).statusCode).toBe(401);
  expect((await send(sender, { ...payload, message: '      ' })).statusCode).toBe(400);
  expect((await send(sender, { ...payload, message: '⚠'.repeat(2001) })).statusCode).toBe(400);
  expect((await read()).json()).toEqual([]);
  const submitted = await send();
  expect(submitted.statusCode).toBe(201);
  expect(submitted.json()).toEqual({ ok: true });
  expect((await send()).statusCode).toBe(201);
  expect((await send(sender, { ...payload, message: 'Autre idée' })).statusCode).toBe(409);
  expect((await read(H)).statusCode).toBe(401);
  expect((await read(sender)).statusCode).toBe(403);
  expect((await read(other)).statusCode).toBe(403);
  const studentPin = '842761';
  expect((await app.inject({ method: 'POST', url: '/api/admin/students', headers: owner,
    payload: { profileId: 'local-profile', username: 'eleve', age: 7, ageConfirmed: true, pin: studentPin } })).statusCode).toBe(200);
  const login = await app.inject({ method: 'POST', url: '/api/auth/login', headers: H, payload: { role: 'student', username: 'eleve', pin: studentPin } });
  expect(login.statusCode).toBe(200);
  expect((await read(headers(login))).statusCode).toBe(403);
  expect((await send(headers(login))).statusCode).toBe(403);
  await app.close();
  ctx.db.close();
  ctx = { ...ctx, db: openDatabase(join(dir, 'melina.db')) };
  app = await buildApp(ctx);
  const inbox = await read();
  expect(inbox.headers['cache-control']).toBe('no-store');
  expect(inbox.json()).toEqual([{ id: expect.any(Number), username: 'famille-a', message: payload.message.trim(), createdAt: '2026-11-18T15:00:00.000Z' }]);
});

it('keeps play and history with each child and limits each family to three profiles', async () => {
  const pin = '681402';
  const createFamily = (username: string, headers = H) => app.inject({ method: 'POST', url: '/api/admin/families', headers, payload: { username, pin, pinConfirm: pin } });
  expect((await createFamily('premiere')).statusCode).toBe(401);
  const admin = await setup();
  const headers = (result: typeof admin) => ({ ...H, cookie: String(result.headers['set-cookie']).split(';')[0]! });
  const provision = async (username: string) => {
    const created = await createFamily(username, headers(admin));
    expect(created.statusCode).toBe(201);
    expect(created.headers['set-cookie']).toBeUndefined();
    return app.inject({ method: 'POST', url: '/api/auth/login', headers: H, payload: { username, role: 'family', pin } });
  };
  const account = await provision('premiere');
  const other = await provision('seconde');
  expect((await createFamily('troisieme', headers(account))).statusCode).toBe(403);
  const path = '/api/family/children';
  const list = () => app.inject({ method: 'GET', url: path, headers: headers(account) });
  const add = (name: string, extra = {}) => app.inject({ method: 'POST', url: path, headers: headers(account), payload: { name, age: 3, avatar: '🐼', ageConfirmed: true, pin, ...extra } });
  expect(account.json().role).toBe('family');
  expect((await add('Léo', { ageConfirmed: false })).statusCode).toBe(400);
  expect((await add('Léo', { pin: '000000' })).statusCode).toBe(401);
  const portrait = `data:image/jpeg;base64,${readFileSync(join(__dirname, '../../../tests/fixtures/synthetic-47-gps.jpg')).toString('base64')}`;
  expect((await add('Léo', { photo: portrait })).statusCode).toBe(200);
  const leo = (await list()).json()[0].id;
  expect((await list()).json()[0].photo).toBe(portrait);
  expect((await app.inject({ method: 'GET', url: path, headers: headers(other) })).json()).toEqual([]);
  expect((await app.inject({ method: 'POST', url: path, headers: headers(other), payload: { name: 'Zoé', age: 7, avatar: '🐼', ageConfirmed: true, grade: 2, pin } })).statusCode).toBe(200);
  const otherChildren = await app.inject({ method: 'GET', url: path, headers: headers(other) });
  expect(otherChildren.json()).toEqual([expect.objectContaining({ name: 'Zoé', photo: null })]);
  const foreign = { ...headers(other), 'x-melina-profile': leo };
  expect((await app.inject({ method: 'PATCH', url: path + '/' + leo, headers: foreign, payload: { pin, name: 'Autre nom', age: 3, ageConfirmed: true, photo: null } })).statusCode).toBe(403);
  expect((await list()).json()[0]).toMatchObject({ name: 'Léo', photo: portrait, spoken: null });
  // how the voice says the name: saved with the profile, cleared when empty, letters only
  const edit = (extra: object) => app.inject({ method: 'PATCH', url: path + '/' + leo, headers: headers(account), payload: { pin, name: 'Léo', age: 3, avatar: '🐼', ageConfirmed: true, ...extra } });
  expect((await edit({ spoken: ' Léyo ' })).statusCode).toBe(200);
  expect((await list()).json()[0]).toMatchObject({ name: 'Léo', spoken: 'Léyo', photo: portrait });
  expect((await edit({ spoken: '<b>Léo</b>' })).statusCode).toBe(400);
  expect((await edit({ spoken: 'x'.repeat(31) })).statusCode).toBe(400);
  expect((await list()).json()[0].spoken).toBe('Léyo');
  expect((await edit({})).statusCode).toBe(200); // not sent: unchanged
  expect((await list()).json()[0].spoken).toBe('Léyo');
  expect((await edit({ spoken: '' })).statusCode).toBe(200);
  expect((await list()).json()[0].spoken).toBeNull();
  // the visual timer: 5 minutes by default on the first games (3 years old), the parents' choice otherwise
  const health = async () => (await app.inject({ method: 'GET', url: '/api/health', headers: { ...headers(account), 'x-melina-profile': leo } })).json();
  expect((await list()).json()[0].focus).toBeNull();
  expect((await health()).focusMinutes).toBe(5);
  expect((await edit({ focus: 10 })).statusCode).toBe(200);
  expect((await list()).json()[0].focus).toBe(10);
  expect((await health()).focusMinutes).toBe(10);
  expect((await edit({ focus: 7 })).statusCode).toBe(400);
  expect((await edit({ focus: '10' })).statusCode).toBe(400);
  expect((await edit({ focus: 0 })).statusCode).toBe(200);
  expect((await health()).focusMinutes).toBe(0);
  const round = await app.inject({ method: 'POST', url: '/api/game-rounds', headers: headers(admin), payload: { gameId: 'game.apple-crates' } });
  const assignment = round.json().id;
  const snapshot = ctx.db.prepare('SELECT snapshot_json FROM assignments WHERE id=?').get(assignment);
  const answer = String(JSON.parse(String(snapshot?.snapshot_json)).expected.value);
  expect((await app.inject({ method: 'POST', url: '/api/game-rounds/' + assignment + '/answer', headers: headers(admin), payload: { answer } })).json().state).toBe('done');
  const link = (familyId: string) => app.inject({ method: 'POST', url: '/api/admin/families/' + familyId + '/link', headers: headers(admin), payload: { profileId: 'local-profile' } });
  expect((await link(account.json().id)).statusCode).toBe(200);
  expect((await link(other.json().id)).statusCode).toBe(409);
  const report = (id: string, session = account) => app.inject({ method: 'POST', url: path + '/' + id + '/progress', headers: headers(session), payload: { pin } });
  expect((await report('local-profile')).json()).toEqual([expect.objectContaining({ id: 'game.apple-crates', roundsPlayed: 1 })]);
  expect((await report(leo)).json()).toEqual([]);
  expect((await report(leo, other)).statusCode).toBe(403);
  expect((await app.inject({ method: 'GET', url: '/api/assignments/' + assignment, headers: { ...headers(other), 'x-melina-profile': 'local-profile' } })).statusCode).toBe(403);
  expect((await app.inject({ method: 'GET', url: '/api/games', headers: headers(account) })).statusCode).toBe(403);
  expect((await app.inject({ method: 'GET', url: '/api/games', headers: { ...headers(other), 'x-melina-profile': leo } })).statusCode).toBe(403);
  expect((await app.inject({ method: 'GET', url: '/api/admin/families', headers: headers(account) })).statusCode).toBe(403);
  expect((await add('Lila', { age: 7 })).statusCode).toBe(200);
  expect((await add('Milo')).statusCode).toBe(409);
  expect((await list()).json()).toHaveLength(3);
  expect(ctx.db.prepare('SELECT id FROM profiles WHERE display_name=?').get('Milo')).toBeUndefined();
  expect((await app.inject({ method: 'POST', url: '/api/auth/logout', headers: headers(account), payload: { pin: '000000' } })).statusCode).toBe(401);
  expect((await list()).statusCode).toBe(200);
  expect((await app.inject({ method: 'POST', url: '/api/auth/logout', headers: headers(account), payload: { pin } })).statusCode).toBe(200);
  expect((await list()).statusCode).toBe(401);
  expect((await app.inject({ method: 'POST', url: '/api/auth/login', headers: H, payload: { username: 'premiere', role: 'family', pin } })).json().id).toBe(account.json().id);
});

it('limits paper photos to the selected authorized profile', async () => {
  const admin = await setup();
  const owner = { ...H, cookie: String(admin.headers['set-cookie']).split(';')[0]! };
  const child = await app.inject({ method: 'POST', url: '/api/profiles', headers: owner, payload: { name: 'Second profil', age: 7, ageConfirmed: true } });
  expect(child.statusCode).toBe(200);
  const secondProfile = child.json().id;
  const session = await app.inject({ method: 'POST', url: '/api/sessions', headers: owner, payload: { mode: 'mission', missionId: 'garden-seeds' } });
  const assignment = await app.inject({ method: 'POST', url: '/api/assignments', headers: owner, payload: { sessionId: session.json().id, missionStep: 0 } });
  expect(assignment.statusCode).toBe(200);
  const jpg = readFileSync(join(__dirname, '../../../tests/fixtures/synthetic-47-gps.jpg'));
  const boundary = 'PhotoRoleTest';
  const upload = await app.inject({
    method: 'POST', url: `/api/assignments/${assignment.json().id}/photo`,
    headers: { ...owner, 'content-type': `multipart/form-data; boundary=${boundary}` },
    payload: Buffer.concat([Buffer.from(`--${boundary}\r\nContent-Disposition: form-data; name="photo"; filename="paper.jpg"\r\nContent-Type: image/jpeg\r\n\r\n`), jpg, Buffer.from(`\r\n--${boundary}--\r\n`)]),
  });
  expect(upload.statusCode).toBe(200);
  const photoUrl = `/api/photos/${upload.json().review.photoId}`;
  expect((await app.inject({ method: 'GET', url: photoUrl, headers: owner })).statusCode).toBe(200);
  expect((await app.inject({ method: 'GET', url: photoUrl, headers: { ...owner, 'x-melina-profile': secondProfile } })).statusCode).toBe(404);
  expect((await app.inject({ method: 'GET', url: photoUrl, headers: H })).statusCode).toBe(401);
  const pin = '681402';
  expect((await app.inject({ method: 'POST', url: '/api/admin/families', headers: owner, payload: { username: 'famille', pin, pinConfirm: pin } })).statusCode).toBe(201);
  const family = await app.inject({ method: 'POST', url: '/api/auth/login', headers: H, payload: { role: 'family', username: 'famille', pin } });
  const familyHeaders = { ...H, cookie: String(family.headers['set-cookie']).split(';')[0]!, 'x-melina-profile': 'local-profile' };
  expect((await app.inject({ method: 'GET', url: photoUrl, headers: familyHeaders })).statusCode).toBe(403);
  const studentPin = '842761';
  expect((await app.inject({ method: 'POST', url: '/api/admin/students', headers: owner, payload: { profileId: secondProfile, username: 'eleve', age: 7, ageConfirmed: true, pin: studentPin } })).statusCode).toBe(200);
  const student = await app.inject({ method: 'POST', url: '/api/auth/login', headers: H, payload: { role: 'student', username: 'eleve', pin: studentPin } });
  const studentHeaders = { ...H, cookie: String(student.headers['set-cookie']).split(';')[0]! };
  expect((await app.inject({ method: 'GET', url: photoUrl, headers: studentHeaders })).statusCode).toBe(403);
});

it('lets the administrator reuse an existing student username and keep the original profile', async () => {
  const admin = await setup();
  const cookie = (response: typeof admin) => String(response.headers['set-cookie']).split(';')[0]!;
  const headers = { ...H, cookie: cookie(admin) };
  const username = 'melina';
  const profileId = 'local-profile';
  const studentPin = '842761';
  const pin = '681402';
  const login = (role: string, secret: string) => app.inject({ method: 'POST', url: '/api/auth/login', headers: H, payload: { username, role, pin: secret } });
  expect((await app.inject({ method: 'POST', url: '/api/admin/students', headers, payload: { username, profileId, pin: studentPin, age: 7, ageConfirmed: true } })).statusCode).toBe(200);
  const oldSession = await login('student', studentPin);
  expect(oldSession.statusCode).toBe(200);
  const convert = (includeProfile: boolean) => app.inject({ method: 'POST', url: '/api/admin/families', headers, payload: { username, pin, pinConfirm: pin, ...(includeProfile ? { profileId } : {}) } });
  expect((await convert(false)).statusCode).toBe(409);
  expect((await convert(true)).statusCode).toBe(201);
  expect((await app.inject({ method: 'GET', url: '/api/auth/me', headers: { ...H, cookie: cookie(oldSession) } })).statusCode).toBe(401);
  expect((await login('family', studentPin)).statusCode).toBe(401);
  const family = await login('family', pin);
  expect(family.json()).toMatchObject({ username, role: 'family' });
  const children = await app.inject({ method: 'GET', url: '/api/family/children', headers: { ...H, cookie: cookie(family) } });
  expect(children.json()).toEqual([expect.objectContaining({ id: profileId, age: 7 })]);
});

describe('local account authentication and roles', () => {
  it('requires one administrator setup before the API becomes available', async () => {
    expect((await app.inject({ method: 'GET', url: '/api/auth/status' })).json()).toEqual({ app: 'melina', setupRequired: true });
    expect((await app.inject({ method: 'GET', url: '/api/games', headers: H })).statusCode).toBe(401);
    const created = await setup();
    expect(created.statusCode).toBe(200);
    expect(created.json()).toMatchObject({ username: 'owner', role: 'admin', profileId: null });
    expect(String(created.headers['set-cookie'])).toContain('HttpOnly');
    expect((await app.inject({ method: 'GET', url: '/api/auth/status' })).json()).toEqual({ app: 'melina', setupRequired: false });
    expect((await setup('another-owner')).statusCode).toBe(409);
  });

  it('gives each student a login bound to one profile, and blocks parent and admin routes', async () => {
    const owner = await setup();
    const ownerHeaders = { ...H, cookie: String(owner.headers['set-cookie']).split(';')[0] as string };
    const created = await app.inject({ method: 'POST', url: '/api/admin/students', headers: ownerHeaders, payload: { name: 'Léo', avatar: '🐼', age: 8, ageConfirmed: true, username: 'leo', pin: '842761' } });
    expect(created.statusCode).toBe(200);
    expect(created.json()).toMatchObject({ name: 'Léo', age: 8, username: 'leo', enabled: true });
    const login = await app.inject({ method: 'POST', url: '/api/auth/login', headers: H, payload: { username: 'leo', pin: '842761', role: 'student' } });
    expect(login.statusCode).toBe(200);
    const studentHeaders = { ...H, cookie: String(login.headers['set-cookie']).split(';')[0] as string };
    expect(login.json()).toMatchObject({ role: 'student', profileId: created.json().profileId, name: 'Léo' });
    expect((await app.inject({ method: 'GET', url: '/api/games', headers: studentHeaders })).statusCode).toBe(200);
    expect((await app.inject({ method: 'GET', url: '/api/admin/students', headers: studentHeaders })).statusCode).toBe(403);
    expect((await app.inject({ method: 'GET', url: '/api/settings', headers: studentHeaders })).statusCode).toBe(403);
    expect((await app.inject({ method: 'GET', url: '/api/profiles', headers: studentHeaders })).statusCode).toBe(403);
    expect((await app.inject({ method: 'PATCH', url: '/api/art/assets/example/grid', headers: studentHeaders, payload: {} })).statusCode).toBe(403);
    expect((await app.inject({ method: 'GET', url: '/api/games', headers: { ...studentHeaders, 'x-melina-profile': 'local-profile' } })).statusCode).toBe(403);
    expect((await app.inject({ method: 'GET', url: '/api/admin/students', headers: ownerHeaders })).json()).toHaveLength(2);
    await app.inject({ method: 'POST', url: '/api/auth/logout', headers: studentHeaders });
    expect((await app.inject({ method: 'GET', url: '/api/games', headers: studentHeaders })).statusCode).toBe(401);
  });

  it('lets the administrator reset a PIN or suspend access, revoking the student session', async () => {
    const owner = await setup();
    const ownerHeaders = { ...H, cookie: String(owner.headers['set-cookie']).split(';')[0] as string };
    const created = await app.inject({ method: 'POST', url: '/api/admin/students', headers: ownerHeaders, payload: { profileId: 'local-profile', age: 8, ageConfirmed: true, username: 'melina', pin: '842761' } });
    expect(created.statusCode).toBe(200);
    const student = await app.inject({ method: 'POST', url: '/api/auth/login', headers: H, payload: { username: 'melina', pin: '842761', role: 'student' } });
    const studentHeaders = { ...H, cookie: String(student.headers['set-cookie']).split(';')[0] as string };
    expect((await app.inject({ method: 'GET', url: '/api/games', headers: studentHeaders })).statusCode).toBe(200);
    expect((await app.inject({ method: 'POST', url: `/api/admin/students/${created.json().profileId}/pin`, headers: ownerHeaders, payload: { pin: '192837' } })).statusCode).toBe(200);
    expect((await app.inject({ method: 'GET', url: '/api/games', headers: studentHeaders })).statusCode).toBe(401);
    const relogin = await app.inject({ method: 'POST', url: '/api/auth/login', headers: H, payload: { username: 'melina', pin: '192837', role: 'student' } });
    expect(relogin.statusCode).toBe(200);
    const newHeaders = { ...H, cookie: String(relogin.headers['set-cookie']).split(';')[0] as string };
    expect((await app.inject({ method: 'PATCH', url: `/api/admin/students/${created.json().profileId}/enabled`, headers: ownerHeaders, payload: { enabled: false } })).json().enabled).toBe(false);
    expect((await app.inject({ method: 'GET', url: '/api/games', headers: newHeaders })).statusCode).toBe(401);
  });

  it('rejects weak admin passwords, wrong credentials, short PINs and excess login attempts', async () => {
    const weak = await app.inject({ method: 'POST', url: '/api/auth/setup', headers: H, payload: { username: 'owner', password: 'short', passwordConfirm: 'short' } });
    expect(weak.statusCode).toBe(400);
    const owner = await setup();
    const ownerHeaders = { ...H, cookie: String(owner.headers['set-cookie']).split(';')[0] as string };
    const badStudent = await app.inject({ method: 'POST', url: '/api/admin/students', headers: ownerHeaders, payload: { name: 'Milo', age: 6, ageConfirmed: true, username: 'milo', pin: '123' } });
    expect(badStudent.statusCode).toBe(400);
    for (let i = 0; i < 4; i++) {
      const wrong = await app.inject({ method: 'POST', url: '/api/auth/login', headers: H, payload: { username: 'owner', password: 'test-wrong-password', role: 'admin' } });
      expect(wrong.statusCode).toBe(401);
    }
    const limited = await app.inject({ method: 'POST', url: '/api/auth/login', headers: H, payload: { username: 'owner', password: 'test-wrong-password', role: 'admin' } });
    expect(limited.statusCode).toBe(429);
  });
});
