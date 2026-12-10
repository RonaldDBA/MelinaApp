import { randomUUID } from 'node:crypto';
import { cleanName, cleanAvatar, cleanProfileAge, profileExists, readSchoolGrade, setSchoolGrade, setBirth, setFocus, HttpError, pid, type Ctx } from './service';
import { tx } from './db';

export function ownsChild(c: Ctx, family: string, child: string) {
  return !!c.db.prepare('SELECT 1 FROM family_children WHERE family_id=? AND profile_id=?').get(family,child);
}

/** The photo the parents chose for the child playing now (stays on this computer; shown on the end screen with a trophy). */
export function childPhoto(c: Ctx): string | null {
  const row = c.db.prepare('SELECT photo FROM family_children WHERE profile_id=?').get(pid(c));
  return row && typeof row.photo === 'string' ? row.photo : null;
}

export function children(c: Ctx, family: string) {
  const rows = c.db.prepare('SELECT p.id,p.display_name,p.prefs_json,f.photo FROM family_children f JOIN profiles p ON p.id=f.profile_id WHERE family_id=? ORDER BY p.created_at,p.id').all(family);
  return rows.map(row => {
    const prefs = JSON.parse(String(row.prefs_json));
    return { id: String(row.id), name: String(row.display_name), avatar: prefs.avatar ?? '🦔', age: prefs.age ?? null, birth: prefs.birth ?? null, spoken: typeof prefs.spoken === 'string' ? prefs.spoken : null, focus: typeof prefs.focus === 'number' ? prefs.focus : null, grade: readSchoolGrade(row.prefs_json), photo: row.photo };
  });
}

export function attachChild(c: Ctx, family: string, child: string) {
  if (!profileExists(c, child)) throw new HttpError(404, 'unknown-profile', 'Profil introuvable.');
  if (ownsChild(c,family,child)) return;
  if (c.db.prepare('SELECT 1 FROM family_children WHERE profile_id=?').get(child)) throw new HttpError(409,'already-linked','Ce profil est déjà associé à une famille.');
  if (children(c,family).length >= 3) throw new HttpError(409,'family-full','Cette famille compte déjà trois enfants.');
  c.db.prepare('INSERT INTO family_children(family_id,profile_id) VALUES (?,?)').run(family,child);
}

export function saveChild(c: Ctx, family: string, body: Record<string,unknown>, existing?: string) {
  return tx(c.db, () => {
    if (existing && !ownsChild(c,family,existing)) throw new HttpError(403,'profile-forbidden','Profil inaccessible.');
    const age = cleanProfileAge(body.age);
    if (body.ageConfirmed !== true) throw new HttpError(400,'confirm-age','Confirme l’âge de l’enfant.');
    const name = cleanName(body.name);
    const avatar = cleanAvatar(body.avatar);
    const id = existing ?? randomUUID();
    if (!existing) {
      c.db.prepare('INSERT INTO profiles(id,display_name,grade,prefs_json,created_at) VALUES (?,?,2,?,?)').run(id,name,JSON.stringify({age,avatar}),c.now().toISOString());
      attachChild(c,family,id);
    } else {
      c.db.prepare("UPDATE profiles SET display_name=?,prefs_json=json_set(prefs_json,'$.age',?,'$.avatar',?) WHERE id=?").run(name,age,avatar,id);
    }
    setSchoolGrade(c, id, body.grade);
    setBirth(c, id, body.birth);
    setSpoken(c, id, body.spoken);
    setFocus(c, id, body.focus);
    if (body.photo !== undefined) {
      const photo = body.photo;
      if (photo !== null && (typeof photo !== 'string' || photo.length>120000 || !/^data:image\/jpeg;base64,\/9j\/[A-Za-z0-9+/]+={0,2}$/.test(photo))) throw new HttpError(400,'invalid-photo','Choisis une photo valide.');
      c.db.prepare('UPDATE family_children SET photo=? WHERE profile_id=?').run(photo as string|null,id);
    }
    return {ok:true};
  });
}

/** How the voice says the first name (parents' spelling, e.g. «Étan»): letters, spaces, hyphens and apostrophes. */
function setSpoken(c: Ctx, id: string, value: unknown) {
  if (value === undefined) return;
  const spoken = typeof value === 'string' ? value.trim() : '';
  if (spoken && (spoken.length > 30 || !/^[\p{L}][\p{L}\p{M} '’-]*$/u.test(spoken))) throw new HttpError(400, 'invalid-spoken-name', 'Écris la prononciation avec des lettres seulement (30 au plus).');
  if (spoken) c.db.prepare("UPDATE profiles SET prefs_json=json_set(prefs_json,'$.spoken',?) WHERE id=?").run(spoken, id);
  else c.db.prepare("UPDATE profiles SET prefs_json=json_remove(prefs_json,'$.spoken') WHERE id=?").run(id);
}

export function submitFeedback(c: Ctx, familyId: string, requestId: unknown, text: unknown) {
  const message = typeof text === 'string' ? text.trim() : '';
  if (!message || message.length > 2000) {
    throw new HttpError(400, 'invalid-feedback', 'Écrivez un message de 1 à 2 000 caractères.');
  }
  if (typeof requestId !== 'string' || !/^[\da-f]{8}(?:-[\da-f]{4}){3}-[\da-f]{12}$/i.test(requestId)) {
    throw new HttpError(400, 'invalid-feedback-id', 'L’envoi est invalide. Veuillez réessayer.');
  }
  const result = c.db.prepare(`
    INSERT INTO family_feedback (family_id, request_id, message, created_at)
    VALUES (?, ?, ?, ?) ON CONFLICT (family_id, request_id) DO NOTHING
  `).run(familyId, requestId, message, c.now().toISOString());
  if (result.changes === 0) {
    const existing = c.db.prepare('SELECT message FROM family_feedback WHERE family_id = ? AND request_id = ?').get(familyId, requestId);
    if (existing?.message !== message) throw new HttpError(409, 'feedback-already-sent', 'Un autre message a déjà été envoyé. Modifiez le texte pour réessayer.');
  }
}

export function listFeedback(c: Ctx) {
  return c.db.prepare(`
    SELECT f.id, u.username, f.message, f.created_at AS createdAt
    FROM family_feedback f JOIN app_users u ON u.id = f.family_id
    ORDER BY f.created_at DESC, f.id DESC
  `).all();
}
