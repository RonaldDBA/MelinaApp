import { cleanBirth, cleanProfileAge, createProfile, profileExists, readSchoolGrade, setBirth, setSchoolGrade, HttpError, type Ctx } from './service';
import { tx } from './db';
import { attachChild } from './family';
export type AccountRole = 'admin' | 'student' | 'family';
export type AuthUser = ReturnType<typeof authUser>;
import { createHash, randomBytes, randomUUID, scryptSync, timingSafeEqual } from "node:crypto";
const SESSION_COOKIE = "melina_session";
const SESSION_MS = 30 * 24 * 60 * 60 * 1e3;
const PASSWORD_BYTES = 64;
const SCRYPT = { N: 1 << 14, r: 8, p: 1, maxmem: 64 * 1024 * 1024 };
const failedByDb = new WeakMap<object,Map<string,{count:number;resetAt:number;lockedUntil:number}>>();
function fail(status: number, code: string, message: string): never {
  throw new HttpError(status, code, message);
}
function cleanUsername(value: unknown) {
  if (typeof value !== "string") return fail(400, "invalid-username", "Choisis un nom d’utilisateur de 3 à 24 caractères.");
  const username = value.normalize("NFKC").trim().toLowerCase();
  if (!/^[a-z0-9][a-z0-9._-]{2,23}$/.test(username)) return fail(400, "invalid-username", "Utilise 3 à 24 lettres sans accent, chiffres, point, tiret ou souligné.");
  return username;
}
function hashCredential(secret: string) {
  const salt = randomBytes(16);
  const hash = scryptSync(secret, salt, PASSWORD_BYTES, SCRYPT);
  return `scrypt$${salt.toString("base64url")}$${hash.toString("base64url")}`;
}
function verifyCredential(secret: string, stored: string) {
  const [scheme, saltText, hashText] = stored.split("$");
  if (scheme !== "scrypt" || !saltText || !hashText) return false;
  try {
    const expected = Buffer.from(hashText, "base64url");
    const actual = scryptSync(secret, Buffer.from(saltText, "base64url"), expected.length, SCRYPT);
    return expected.length === actual.length && timingSafeEqual(expected, actual);
  } catch {
    return false;
  }
}
function cleanAdminPassword(value: unknown) {
  if (typeof value !== "string" || value.length < 12 || value.length > 128) return fail(400, "weak-password", "Le mot de passe administrateur doit contenir de 12 à 128 caractères.");
  return value;
}
function cleanPin(value: unknown) {
  if (typeof value !== "string" || !/^\d{6}$/.test(value)) return fail(400, "invalid-pin", "Le NIP doit contenir 6 chiffres.");
  return value;
}
function authUser(row: Record<string,unknown>) {
  let prefs: { avatar?: string; age?: number } = {};
  try {
    prefs = JSON.parse(String(row.prefs_json ?? "{}"));
  } catch {
  }
  return {
    id: String(row.user_id),
    username: String(row.username),
    role: String(row.role) as AccountRole,
    profileId: row.profile_id == null ? null : String(row.profile_id),
    name: row.display_name == null ? null : String(row.display_name),
    avatar: row.profile_id == null ? null : prefs.avatar ?? (String(row.profile_id) === "local-profile" ? "🦔" : "🦊"),
    age: Number.isInteger(prefs.age) ? Number(prefs.age) : null
  };
}
function userRow(c: Ctx, userId: string) {
  return c.db.prepare(`
    SELECT u.id AS user_id, u.username, u.role, u.profile_id, p.display_name, p.prefs_json
    FROM app_users u LEFT JOIN profiles p ON p.id = u.profile_id WHERE u.id = ?
  `).get(userId);
}
function isSetupRequired(c: Ctx) {
  return !c.db.prepare("SELECT 1 FROM app_users WHERE role = 'admin' AND disabled_at IS NULL LIMIT 1").get();
}
function createInitialAdmin(c: Ctx, body: Record<string,unknown>) {
  if (!isSetupRequired(c)) return fail(409, "setup-complete", "Le compte administrateur est déjà créé.");
  const username = cleanUsername(body.username);
  const password = cleanAdminPassword(body.password);
  if (body.passwordConfirm !== password) return fail(400, "password-mismatch", "Les mots de passe ne correspondent pas.");
  const id = `u-${randomUUID()}`;
  const now = c.now().toISOString();
  try {
    tx(c.db, () => c.db.prepare("INSERT INTO app_users (id, username, role, credential_hash, created_at) VALUES (?, ?, 'admin', ?, ?)").run(id, username, hashCredential(password), now));
  } catch (e) {
    if ((e as {code?:string}).code === "SQLITE_CONSTRAINT_UNIQUE") return fail(409, "username-taken", "Ce nom d’utilisateur est déjà utilisé.");
    throw e;
  }
  return issueSession(c, id);
}
function throttleStore(c: Ctx) {
  let store = failedByDb.get(c.db);
  if (!store) {
    store = new Map();
    failedByDb.set(c.db, store);
  }
  return store;
}
function authenticate(c: Ctx, body: Record<string,unknown>) {
  const username = cleanUsername(body.username);
  if (body.role !== "admin" && body.role !== "student" && body.role !== "family") return fail(400, "invalid-role", "Choisis le type de compte.");
  const secret = body.role === "admin" ? body.password : body.pin;
  if (typeof secret !== "string" || secret.length > 128) return fail(401, "invalid-login", "Nom d’utilisateur ou code incorrect.");
  const now = c.now().getTime();
  const store = throttleStore(c);
  const previous = store.get(username);
  if (previous?.lockedUntil && previous.lockedUntil > now) return fail(429, "login-limited", "Trop d’essais. Attends 15 minutes avant de réessayer.");
  const row = c.db.prepare("SELECT id, username, role, credential_hash, profile_id, disabled_at FROM app_users WHERE username = ? COLLATE NOCASE").get(username);
  const matches = Boolean(row && row.role === body.role && row.disabled_at == null && verifyCredential(secret, String(row.credential_hash)));
  if (!matches || !row) {
    const active = previous && previous.resetAt > now ? previous : { count: 0, resetAt: now + 15 * 60 * 1e3, lockedUntil: 0 };
    active.count++;
    if (active.count >= 5) active.lockedUntil = now + 15 * 60 * 1e3;
    store.set(username, active);
    return fail(active.lockedUntil ? 429 : 401, active.lockedUntil ? "login-limited" : "invalid-login", active.lockedUntil ? "Trop d’essais. Attends 15 minutes avant de réessayer." : "Nom d’utilisateur ou code incorrect.");
  }
  store.delete(username);
  return String(row.id);
}
export function login(c: Ctx, body: Record<string,unknown>) {
  const id = authenticate(c,body);
  c.db.prepare('UPDATE app_users SET last_login_at=? WHERE id=?').run(c.now().toISOString(),id);
  return issueSession(c,id);
}
function issueSession(c: Ctx, userId: string) {
  const token = randomBytes(32).toString("base64url");
  const tokenHash = createHash("sha256").update(token).digest("hex");
  const now = c.now();
  c.db.prepare("DELETE FROM auth_sessions WHERE expires_at <= ?").run(now.toISOString());
  c.db.prepare("INSERT INTO auth_sessions (token_hash, user_id, created_at, expires_at) VALUES (?, ?, ?, ?)").run(tokenHash, userId, now.toISOString(), new Date(now.getTime() + SESSION_MS).toISOString());
  const row = userRow(c, userId);
  if (!row) return fail(500, "auth-failed", "Impossible de démarrer la session.");
  return { token, user: authUser(row) };
}
function cookieToken(header: string | undefined) {
  if (!header) return null;
  for (const part of header.split(";")) {
    const [name, ...value] = part.trim().split("=");
    if (name === SESSION_COOKIE) return value.join("=") || null;
  }
  return null;
}
function sessionCookie(token: string, secure = false) {
  return `${SESSION_COOKIE}=${token}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${SESSION_MS / 1e3}${secure ? "; Secure" : ""}`;
}
function clearedSessionCookie(secure = false) {
  return `${SESSION_COOKIE}=; Path=/; HttpOnly; SameSite=Strict; Max-Age=0${secure ? "; Secure" : ""}`;
}
function resolveSession(c: Ctx, header: string | undefined) {
  const token = cookieToken(header);
  if (!token || token.length > 100) return null;
  const tokenHash = createHash("sha256").update(token).digest("hex");
  const row = c.db.prepare(`
    SELECT u.id AS user_id, u.username, u.role, u.profile_id, u.disabled_at, p.display_name, p.prefs_json, s.expires_at
    FROM auth_sessions s JOIN app_users u ON u.id = s.user_id LEFT JOIN profiles p ON p.id = u.profile_id
    WHERE s.token_hash = ?
  `).get(tokenHash);
  if (!row || row.disabled_at != null || String(row.expires_at) <= c.now().toISOString()) return null;
  return authUser(row);
}
function logout(c: Ctx, header: string | undefined) {
  const token = cookieToken(header);
  if (token) c.db.prepare("DELETE FROM auth_sessions WHERE token_hash = ?").run(createHash("sha256").update(token).digest("hex"));
}
function listStudents(c: Ctx) {
  return c.db.prepare(`
    SELECT p.id AS profile_id, p.display_name, p.prefs_json, u.username, u.disabled_at, owner.username AS family_name
    FROM profiles p LEFT JOIN app_users u ON u.profile_id = p.id
    LEFT JOIN family_children f ON f.profile_id = p.id
    LEFT JOIN app_users owner ON owner.id = f.family_id
    ORDER BY p.created_at, p.id
  `).all().map((r) => {
    let prefs: { avatar?: string; age?: number } = {};
    try {
      prefs = JSON.parse(String(r.prefs_json ?? "{}"));
    } catch {
    }
    return {
      profileId: String(r.profile_id),
      grade: readSchoolGrade(r.prefs_json),
      name: String(r.display_name),
      avatar: prefs.avatar ?? (String(r.profile_id) === "local-profile" ? "🦔" : "🦊"),
      age: Number.isInteger(prefs.age) ? Number(prefs.age) : null,
      familyName: r.family_name == null ? null : String(r.family_name),
      username: r.username == null ? null : String(r.username),
      enabled: r.username != null && r.disabled_at == null
    };
  });
}
function createStudentAccess(c: Ctx, body: Record<string,unknown>) {
  const username = cleanUsername(body.username);
  const pin = cleanPin(body.pin);
  const age = cleanProfileAge(body.age);
  if (body.birth !== undefined) cleanBirth(c, body.birth);
  if (body.ageConfirmed !== true) return fail(400, "age-confirmation-required", "Un parent ou tuteur doit confirmer l’âge de l’enfant.");
  let profileId = typeof body.profileId === "string" && body.profileId ? body.profileId : null;
  const createdAt = c.now().toISOString();
  try {
    tx(c.db, () => {
      if (profileId) {
        if (!profileExists(c, profileId)) fail(404, "profile-not-found", "Profil introuvable.");
        if (c.db.prepare("SELECT 1 FROM app_users WHERE profile_id = ?").get(profileId)) fail(409, "student-account-exists", "Ce profil a déjà un accès.");
        const profile = c.db.prepare("SELECT prefs_json FROM profiles WHERE id = ?").get(profileId);
        let prefs: { avatar?: string; age?: number } = {};
        try {
          prefs = JSON.parse(String(profile?.prefs_json));
        } catch {
        }
        prefs.age = age;
        c.db.prepare("UPDATE profiles SET prefs_json = ? WHERE id = ?").run(JSON.stringify(prefs), profileId);
        setSchoolGrade(c, profileId, body.grade);
      } else {
        const profile = createProfile(c, { name: body.name, avatar: body.avatar, age: body.age, ageConfirmed: body.ageConfirmed, grade: body.grade });
        profileId = profile.id;
      }
      setBirth(c, profileId, body.birth);
      c.db.prepare("INSERT INTO app_users (id, username, role, credential_hash, profile_id, created_at) VALUES (?, ?, 'student', ?, ?, ?)").run(`u-${randomUUID()}`, username, hashCredential(pin), profileId, createdAt);
    });
  } catch (e) {
    if ((e as {code?:string}).code === "SQLITE_CONSTRAINT_UNIQUE") return fail(409, "username-taken", "Ce nom d’utilisateur est déjà utilisé.");
    throw e;
  }
  return listStudents(c).find((s) => s.profileId === profileId) ?? fail(500, "student-create-failed", "Impossible de créer l’accès.");
}
function resetStudentPin(c: Ctx, profileId: string, value: unknown) {
  const pin = cleanPin(value);
  const row = c.db.prepare("SELECT id FROM app_users WHERE profile_id = ? AND role = 'student'").get(profileId);
  if (!row) return fail(404, "student-account-not-found", "Cet élève n’a pas encore de compte.");
  tx(c.db, () => {
    c.db.prepare("UPDATE app_users SET credential_hash = ? WHERE id = ?").run(hashCredential(pin), String(row.id));
    c.db.prepare("DELETE FROM auth_sessions WHERE user_id = ?").run(String(row.id));
  });
  return { ok: true };
}
function setStudentEnabled(c: Ctx, profileId: string, enabled: unknown) {
  if (typeof enabled !== "boolean") return fail(400, "invalid-enabled", "Choisis si l’accès est activé.");
  const row = c.db.prepare("SELECT id FROM app_users WHERE profile_id = ? AND role = 'student'").get(profileId);
  if (!row) return fail(404, "student-account-not-found", "Cet élève n’a pas encore de compte.");
  tx(c.db, () => {
    c.db.prepare("UPDATE app_users SET disabled_at = ? WHERE id = ?").run(enabled ? null : c.now().toISOString(), String(row.id));
    if (!enabled) c.db.prepare("DELETE FROM auth_sessions WHERE user_id = ?").run(String(row.id));
  });
  return { ok: true, enabled };
}


export { isSetupRequired, createInitialAdmin, resolveSession, sessionCookie, clearedSessionCookie, logout, listStudents, createStudentAccess, resetStudentPin, setStudentEnabled, cookieToken, cleanUsername as usernameForPinLogin };

export function createFamilyAccess(c: Ctx, body: Record<string, unknown>) {
  const username = cleanUsername(body.username);
  const pin = cleanPin(body.pin);
  if (body.pinConfirm !== pin) fail(400, 'pin-confirm', 'Confirme le NIP du parent.');
  const profileId = typeof body.profileId === 'string' && body.profileId ? body.profileId : null;
  const result = tx(c.db, () => {
    const existing = c.db.prepare('SELECT id, role, profile_id, disabled_at FROM app_users WHERE username = ?').get(username);
    const id = existing ? String(existing.id) : randomUUID();
    if (existing) {
      if (!profileId || existing.role !== 'student' || existing.profile_id !== profileId || existing.disabled_at) {
        fail(409, 'username-taken', 'Ce nom d’utilisateur est déjà utilisé.');
      }
      c.db.prepare("UPDATE app_users SET role = 'family', profile_id = NULL, credential_hash = ? WHERE id = ?").run(hashCredential(pin), id);
      c.db.prepare('DELETE FROM auth_sessions WHERE user_id = ?').run(id);
    } else {
      c.db.prepare("INSERT INTO app_users(id, username, role, credential_hash, created_at) VALUES (?, ?, 'family', ?, ?)").run(id, username, hashCredential(pin), c.now().toISOString());
    }
    if (profileId) attachChild(c, id, profileId);
    return { id, username };
  });
  throttleStore(c).delete(username);
  return result;
}
export function familyAdult(c: Ctx, user: AuthUser, pin: unknown) {
  if (user.role !== 'family') fail(403,'family-required','Compte familial requis.');
  authenticate(c,{username:user.username,role:'family',pin});
}
