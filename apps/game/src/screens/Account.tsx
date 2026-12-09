import { useEffect, useState } from 'react';
import { i18n } from '@melina/shared';
import { api, ApiError, type AuthUser, type ManagedStudent } from '../api';
import { setPlayer } from '../player';
import { art, icon } from '../stage/art';
import { Stage } from '../stage/Stage';
import { App } from '../App';
import { FamilyPicker, FamilyLink } from './Family';
import { AdminFeedback, feedbackTitle } from './Feedback';
import { BirthMonth } from './BirthMonth';
import { SchoolGradeSelect, schoolGradeLabel, selectedSchoolGrade } from './SchoolGrade';
import './account.css';

const AVATARS = ['🦔', '🦊', '🐼', '🐸', '🦁', '🐰', '🐢', '🦄', '🐧', '🐙', '🦋', '🐝'];

type View = 'checking' | 'setup' | 'unavailable' | 'login' | 'admin' | 'admin-playing' | 'student' | 'family' | 'family-playing';

function entryRole(): AuthUser['role'] {
  const path = window.location.pathname.replace(/\/$/, '');
  if (path === '/admin') return 'admin';
  if (path === '/eleve') return 'student';
  return 'family';
}

export function Root() {
  const [role] = useState(entryRole);
  const [view, setView] = useState<View>('checking');
  const [user, setUser] = useState<AuthUser | null>(null);
  const [error, setError] = useState<string | null>(null);

  const enter = (next: AuthUser) => {
    if (next.role !== role) {
      setView('login');
      return;
    }
    setUser(next);
    if (next.role === 'family') { setPlayer(null); setView('family'); return; }
    if (next.role === 'student' && next.profileId && next.name) {
      setPlayer({ id: next.profileId, name: next.name, avatar: next.avatar ?? '🦊' });
      setView('student');
    } else {
      setPlayer(null);
      setView('admin');
    }
  };

  useEffect(() => {
    let mounted = true;
    void (async () => {
      try {
        const status = await api.authStatus();
        if (!mounted) return;
        if (status.setupRequired) {
          setView(role === 'admin' ? 'setup' : 'unavailable');
          return;
        }
        // A fresh family entry always starts at the PIN prompt, even if Edge restored a cookie.
        if (role === 'family') {
          setView('login');
          return;
        }
        try {
          const current = await api.authMe();
          if (mounted) enter(current);
        } catch {
          if (mounted) setView('login');
        }
      } catch {
        if (mounted) {
          setError('Le serveur local ne répond pas. Ferme puis rouvre l’application.');
          setView('login');
        }
      }
    })();
    return () => { mounted = false; };
    // The initial check runs once; later sign-in state changes are handled by the form callbacks.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const signOut = async () => {
    try { await api.logout(); } catch { /* the server may already have expired the session */ }
    setPlayer(null);
    setUser(null);
    setView('login');
  };

  if (view === 'checking') return null;
  if (view === 'setup') return <AdminSetup onCreated={enter} />;
  if (view === 'unavailable') return (
    <Stage background={art('garden.bg')} className="account-screen">
      <section className="panel account-panel">
        <h1>{i18n.child.appTitle}</h1>
        <p>Le jardin sera disponible après sa configuration.</p>
        <button className="big-btn" onClick={() => window.location.reload()}>Réessayer</button>
      </section>
    </Stage>
  );
  if (view === 'admin' && user?.role === 'admin') {
    return <AdminDashboard onOpen={(student) => {
      if (!student.enabled && !student.familyName) return;
      setPlayer({ id: student.profileId, name: student.name, avatar: student.avatar });
      setView('admin-playing');
    }} onLogout={signOut} />;
  }
  if (view === 'family') return <FamilyPicker onPlay={child => { setPlayer(child); setView('family-playing'); }} onLogout={() => { setPlayer(null); setUser(null); setView('login'); }} />;
  if (view === 'family-playing') return <App role="family" onAccountAction={() => { setPlayer(null); setView('family'); }} />;
  if (view === 'admin-playing' && user?.role === 'admin') return <App role="admin" onAccountAction={() => { setPlayer(null); setView('admin'); }} />;
  if (view === 'student' && user?.role === 'student' && user.profileId) return <App role="student" onAccountAction={signOut} />;
  return <LoginScreen role={role} notice={error} onLogin={enter} />;
}

function AdminSetup({ onCreated }: { onCreated: (user: AuthUser) => void }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  return (
    <Stage background={art('garden.bg')} className="account-screen">
      <form className="panel account-panel" data-testid="admin-setup" onSubmit={(e) => {
        e.preventDefault(); setBusy(true); setError(null);
        api.setupAdmin({ username, password, passwordConfirm: confirm }).then(onCreated)
          .catch((x) => setError(x instanceof ApiError ? x.message : 'Impossible de créer le compte administrateur.'))
          .finally(() => setBusy(false));
      }}>
        <h1>Créer le compte administrateur</h1>
        <p className="q-text small">Ce compte gère tous les profils et les accès sur cet ordinateur.</p>
        <label>Nom d’utilisateur<input autoFocus autoComplete="username" value={username} onChange={(e) => setUsername(e.target.value)} minLength={3} maxLength={24} required /></label>
        <label>Mot de passe<input type="password" autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} minLength={12} maxLength={128} required /></label>
        <label>Confirmer le mot de passe<input type="password" autoComplete="new-password" value={confirm} onChange={(e) => setConfirm(e.target.value)} minLength={12} maxLength={128} required /></label>
        {error && <p className="error" role="alert">{error}</p>}
        <button type="submit" className="big-btn" disabled={busy || !username.trim() || password.length < 12 || !confirm}>{busy ? 'Création…' : 'Créer le compte admin'}</button>
      </form>
    </Stage>
  );
}

function LoginScreen({ role, notice, onLogin }: { role: AuthUser['role']; notice: string | null; onLogin: (user: AuthUser) => void }) {
  const [username, setUsername] = useState('');
  const [secret, setSecret] = useState('');
  const [error, setError] = useState<string | null>(notice);
  const [busy, setBusy] = useState(false);
  // the game's title screen: the orchard painting full-bleed, the name as the game's logo, a quiet sign-in panel
  const [titleTop, titleBottom] = i18n.child.appTitle.split(/ (?=du )/);
  return (
    <main className="title-screen" data-role={role}>
      <img className="title-scene" src="/art/home-orchard.webp" alt="" fetchPriority="high" />
      <div className="title-column">
        <h1 className="title-logo">
          <span>{titleTop}</span>{titleBottom && <> <span>{titleBottom}</span></>}
        </h1>
        <form className="title-panel" data-testid="login-form" onSubmit={(e) => {
          e.preventDefault();
          setBusy(true);
          setError(null);
          api.login({ username, role, ...(role === 'admin' ? { password: secret } : { pin: secret }) }).then(onLogin)
            .catch((x) => setError(x instanceof ApiError ? x.message : 'Nom d’utilisateur ou accès incorrect.'))
            .finally(() => setBusy(false));
        }}>
          <h2>{role === 'admin' ? 'Espace administrateur' : 'Entrer dans le jardin'}</h2>
          <p>{role === 'admin' ? 'Gestion des profils et des accès.' : 'Un adulte se connecte, puis chaque enfant choisit son profil.'}</p>
          <label>Nom d’utilisateur<input autoFocus autoComplete="username" value={username} onChange={(e) => setUsername(e.target.value)} required /></label>
          <label>{role === 'admin' ? 'Mot de passe' : 'NIP à 6 chiffres'}
            <input type="password" autoComplete={role === 'admin' ? 'current-password' : 'off'} inputMode={role !== 'admin' ? 'numeric' : undefined} pattern={role !== 'admin' ? '[0-9]{6}' : undefined} maxLength={role !== 'admin' ? 6 : 128} value={secret} onChange={(e) => setSecret(e.target.value)} required />
          </label>
          {(error || notice) && <p className="title-error" role="alert">{error ?? notice}</p>}
          <button type="submit" className="title-enter" disabled={busy || !username.trim() || !secret}>
            {busy ? 'Connexion…' : 'Entrer'}
          </button>
        </form>
        <p className="title-credit">Un jeu fait au Québec, pour la famille.</p>
      </div>
    </main>
  );
}

function AdminDashboard({ onOpen, onLogout }: { onOpen: (student: ManagedStudent) => void; onLogout: () => void }) {
  const [showFeedback, setShowFeedback] = useState(false);
  const [students, setStudents] = useState<ManagedStudent[]>([]);
  const [editing, setEditing] = useState<ManagedStudent | null | false>(false);
  const [resetting, setResetting] = useState<string | null>(null);
  const [pin, setPin] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const load = () => api.adminStudents().then(setStudents).catch((e) => setError((e as Error).message));
  useEffect(() => { void load(); }, []);

  const create = async (body: Parameters<typeof api.createStudentAccess>[0]) => {
    setBusy(true); setError(null);
    try {
      await api.createStudentAccess(body);
      setEditing(false);
      await load();
    } catch (e) { setError(e instanceof ApiError ? e.message : 'Impossible de créer l’accès.'); }
    finally { setBusy(false); }
  };

  return (
    <Stage background={art('orchard.bg')} className="account-screen admin-screen">
      {showFeedback ? <AdminFeedback onBack={() => setShowFeedback(false)} /> : <section className="panel admin-panel admin-dashboard" data-testid="admin-dashboard">
        <header className="admin-header">
          <div><h1>Espace administrateur</h1><p className="q-text small">Gère les profils et les accès des élèves.</p></div>
          <div className="admin-header-actions">
            <button type="button" className="pill" onClick={() => setShowFeedback(true)}>{feedbackTitle}</button>
            <button type="button" className="big-btn secondary" onClick={onLogout}>Déconnexion admin</button>
          </div>
        </header>
        {error && <p className="error" role="alert">{error}</p>}
        <div className="student-admin-list">
          {students.map((student) => (
            <article className="student-admin-card" key={student.profileId} data-profile-id={student.profileId}>
              <span className="student-admin-avatar" aria-hidden="true">{student.avatar}</span>
              <strong>{student.name}</strong>
              {student.age !== null && <span>{student.age === 18 ? '18 ans ou plus' : `${student.age} ans`}</span>}
              {student.grade !== null && <span>{schoolGradeLabel(student.grade)}</span>}
              <small>{student.username ? `${student.username} · ${student.enabled ? 'accès actif' : 'accès suspendu'}` : student.familyName ? '' : 'Aucun accès configuré'}</small>
              {student.familyName && <small>Famille · {student.familyName}</small>}
              {student.enabled || student.familyName ? <button className="pill" onClick={() => onOpen(student)}>Entrer dans son jardin</button> : null}
              {!student.username ? <button className="pill" onClick={() => setEditing(student)}>Créer son accès</button> : null}
              {student.username && <button className="pill" onClick={() => { setResetting(student.profileId); setPin(''); }}>Changer le NIP</button>}
              {student.username && <button className="pill" onClick={async () => { setError(null); try { await api.setStudentEnabled(student.profileId, !student.enabled); await load(); } catch (e) { setError((e as Error).message); } }}> {student.enabled ? 'Suspendre' : 'Réactiver'} l’accès</button>}
              {resetting === student.profileId && <div className="pin-reset"><input aria-label={`Nouveau NIP de ${student.name}`} inputMode="numeric" type="password" maxLength={6} value={pin} onChange={(e) => setPin(e.target.value)} placeholder="6 chiffres" /><button className="pill" disabled={!/^\d{6}$/.test(pin)} onClick={async () => { setError(null); try { await api.resetStudentPin(student.profileId, pin); setResetting(null); setPin(''); } catch (e) { setError((e as Error).message); } }}>Enregistrer</button><button className="pill" onClick={() => setResetting(null)}>Annuler</button></div>}
            </article>
          ))}
        </div>
        <FamilyLink students={students} onLinked={load} />
        <footer className="admin-footer"><button className="big-btn" onClick={() => setEditing(null)}>+ Nouveau profil élève</button></footer>
      </section>}
      {editing !== false && <StudentAccessForm existing={editing || null} busy={busy} error={error} onCancel={() => { setEditing(false); setError(null); }} onSubmit={create} />}
    </Stage>
  );
}

function StudentAccessForm({ existing, busy, error, onCancel, onSubmit }: {
  existing: ManagedStudent | null; busy: boolean; error: string | null; onCancel: () => void;
  onSubmit: (body: Parameters<typeof api.createStudentAccess>[0]) => void;
}) {
  const [name, setName] = useState(existing?.name ?? '');
  const [avatar, setAvatar] = useState(existing?.avatar ?? '🦊');
  const [age, setAge] = useState(existing?.age ? String(existing.age) : '');
  const [grade, setGrade] = useState(String(existing?.grade ?? 'unspecified'));
  const [confirmed, setConfirmed] = useState(false);
  const [birth, setBirth] = useState('');
  const [username, setUsername] = useState('');
  const [pin, setPin] = useState('');
  return (
    <form className="panel student-access-form" data-testid="student-access-form" onSubmit={(e) => { e.preventDefault(); onSubmit({ ...(existing ? { profileId: existing.profileId } : { name, avatar }), age: Number(age), ...(birth ? { birth } : {}), grade: selectedSchoolGrade(grade), ageConfirmed: confirmed, username, pin }); }}>
      <h2>{existing ? `Créer l’accès de ${existing.name}` : 'Nouveau profil élève'}</h2>
      {!existing && <label>Prénom<input autoFocus maxLength={20} value={name} onChange={(e) => setName(e.target.value)} required /></label>}
      {!existing && <div className="admin-avatar-grid" role="radiogroup" aria-label="Animal">{AVATARS.map((a) => <button key={a} type="button" role="radio" aria-checked={a === avatar} className={a === avatar ? 'selected' : ''} onClick={() => setAvatar(a)}>{a}</button>)}</div>}
      <label>Nom d’utilisateur<input autoComplete="off" value={username} onChange={(e) => setUsername(e.target.value)} minLength={3} maxLength={24} pattern={String.raw`[A-Za-z0-9._\-]{3,24}`} required /></label>
      <label>NIP de 6 chiffres<input type="password" inputMode="numeric" value={pin} onChange={(e) => setPin(e.target.value)} maxLength={6} pattern="[0-9]{6}" required /></label>
      <label>Âge de l’enfant<select required value={age} onChange={(e) => setAge(e.target.value)}><option value="">Choisir</option>{Array.from({ length: 16 }, (_, i) => i + 3).map((n) => <option key={n} value={n}>{n === 18 ? '18 ans ou plus' : `${n} ans`}</option>)}</select></label>
      <BirthMonth value={birth} onChange={value => { setBirth(value); setConfirmed(false); }} />
      <SchoolGradeSelect value={grade} onChange={value => { setGrade(value); setConfirmed(false); }} />
      <label className="age-confirm"><input type="checkbox" checked={confirmed} onChange={(e) => setConfirmed(e.target.checked)} /> Je confirme cet âge en tant que parent ou tuteur.</label>
      {error && <p className="error" role="alert">{error}</p>}
      <div className="admin-form-actions"><button type="button" className="big-btn secondary" onClick={onCancel}>Annuler</button><button type="submit" className="big-btn" disabled={busy || !age || !confirmed || !username.trim() || !/^\d{6}$/.test(pin) || (!existing && !name.trim())}>{busy ? 'Enregistrement…' : 'Créer l’accès'}</button></div>
    </form>
  );
}
