import { useEffect, useState, type FormEvent } from 'react';
import { req, type GameInfo, type ManagedStudent, type SkillReport } from '../api';
import { SkillReportView } from '../components/SkillReport';
import { FocusSelect, HomeActivities } from '../components/HomeActivities';
import { BirthMonth } from './BirthMonth';
import { previewName, speak } from '../audio';
import { forgetPlayerPhoto } from '../components/TrophyPhoto';
import { art, icon } from '../stage/art';
import { SchoolGradeSelect, schoolGradeLabel, selectedSchoolGrade } from './SchoolGrade';
import { feedbackTitle, ParentFeedback } from './Feedback';
import { defaultSpokenName, nameSaidInEnglish } from '../spokenName';

type Child = {id:string; name:string; avatar:string; age:number|null; birth?:string|null; spoken?:string|null; focus?:number|null; grade:number|null; photo:string|null};
type Action = 'add' | 'edit' | 'report' | 'logout' | 'feedback';
const avatars = ['🦔','🦊','🐼','🐸','🦁','🐰','🐢','🦄','🐧','🐙','🦋','🐝'];

/** «3 ans · Petits jeux» (the first-games path) or the age and school year: read by the parent, shown as a tag. */
function playerTag(child: Child) {
  if (child.age === 3) return '3 ans · Petits jeux';
  const age = child.age == null ? null : child.age === 18 ? '18 ans et plus' : `${child.age} ans`;
  return [age, child.grade != null ? schoolGradeLabel(child.grade) : 'Grands jeux'].filter(Boolean).join(' · ');
}

async function portrait(file: File) {
  if (!['image/jpeg','image/png','image/webp'].includes(file.type) || file.size > 8*1024*1024) throw Error('Choisis un fichier JPG, PNG ou WebP de moins de 8 Mo.');
  const bitmap = await createImageBitmap(file);
  try {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 200;
    const side = Math.min(bitmap.width,bitmap.height);
    canvas.getContext('2d')!.drawImage(bitmap,(bitmap.width-side)/2,(bitmap.height-side)/2,side,side,0,0,200,200);
    return canvas.toDataURL('image/jpeg',.85);
  } finally { bitmap.close(); }
}

export function FamilyPicker({onPlay,onLogout}:{onPlay:(child:Child)=>void;onLogout:()=>void}) {
  const [kids,setKids]=useState<Child[]>([]);
  const [ready,setReady]=useState(false);
  const [action,setAction]=useState<Action|null>(null);
  const [id,setId]=useState('');
  const [name,setName]=useState('');
  const [avatar,setAvatar]=useState('🦊');
  const [age,setAge]=useState('');
  const [birth,setBirth]=useState('');
  const [spoken,setSpoken]=useState('');
  const [focus,setFocus]=useState<number|null>(null);
  const [reportAge,setReportAge]=useState<number|null>(null);
  const [grade,setGrade]=useState('');
  const [confirmed,setConfirmed]=useState(false);
  const [photo,setPhoto]=useState<string|null>(null);
  const [pin,setPin]=useState('');
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState('');
  const [report,setReport]=useState<GameInfo[]|null>(null);
  const [skills,setSkills]=useState<SkillReport|null>(null);
  const load=async()=>{setKids(await req<Child[]>('GET','/api/family/children'));setReady(true);};
  useEffect(()=>{void load().catch(e=>setError(e.message));},[]);
  function open(next:Action|null, child?:Child) {
    setAction(next);setId(child?.id??'');setName(child?.name??'');setAge(String(child?.age??''));setBirth(child?.birth??'');setSpoken(child?.spoken??'');setFocus(child?.focus??null);setReportAge(child?.age??null);
    setGrade(child ? String(child.grade ?? 'unspecified') : '');
    setAvatar(child?.avatar??'🦊');setPhoto(child?.photo??null);setConfirmed(false);setPin('');setError('');setReport(null);setSkills(null);
  }
  async function submit(e:FormEvent) {
    e.preventDefault();
    if (busy) return;
    setBusy(true);setError('');
    try {
      if (action==='logout') {await req('POST','/api/auth/logout',{pin});onLogout();return;}
      if (action==='report') {
        const [games,lines]=await Promise.all([req<GameInfo[]>('POST','/api/family/children/'+id+'/progress',{pin}),req<SkillReport>('POST','/api/family/children/'+id+'/skill-report',{pin})]);
        setReport(games);setSkills(lines);setPin('');return;
      }
      await req(action==='edit'?'PATCH':'POST','/api/family/children'+(action==='edit'?'/'+id:''),{name,avatar,age:Number(age),birth,spoken,focus:focus??(Number(age)===3?5:0),grade:selectedSchoolGrade(grade),ageConfirmed:confirmed,photo,pin});
      forgetPlayerPhoto(action==='edit'?id:undefined);
      await load();open(null);
    } catch(e){setError((e as Error).message);} finally{setBusy(false);}
  }
  const editing=action==='edit'||action==='add';
  return <main className="garden-entry family-entry"><section className="family-panel" data-editing={!!action}>
    <header className="family-heading">
      <img src={art('lila.happy')} alt="" />
      <div className="family-title-row"><h1>{!action?'Qui joue aujourd’hui ?':action==='add'?'Ajouter un enfant':action==='edit'?'Modifier le profil':action==='report'?'Progrès de '+name:action==='feedback'?feedbackTitle:'Changer de compte'}</h1>
        {!action&&<button type="button" className="family-listen" aria-label="Écouter la question" onClick={()=>speak('Qui joue aujourd’hui ? Touche ton animal.')}><img src={icon('speaker_high_volume')} alt=""/></button>}
      </div>
      {!action&&<p className="family-lead">Touche ton animal pour entrer dans ton jardin.</p>}
    </header>
    {error&&<p className="garden-error" role="alert">{error}</p>}
    {!action&&<>
      {!ready&&<button className="garden-button garden-button-outline" onClick={()=>void load().catch(e=>setError(e.message))}>Charger les profils</button>}
      {ready&&!kids.length&&<p>Ajoute le premier enfant pour ouvrir son jardin.</p>}
      <div className="family-cards">{kids.map((k,index)=><article key={k.id} data-tone={index%3}>
        <button className="family-player" onClick={()=>onPlay(k)}>
          {k.photo?<img src={k.photo} alt=""/>:<span className="family-avatar" aria-hidden="true">{k.avatar}</span>}
          <strong>{k.name}</strong>
          <span className="family-age-tag" data-little={k.age === 3} aria-hidden="true">{playerTag(k)}</span>
        </button>
        <div className="family-card-tools">
          <button className="garden-button garden-button-quiet" onClick={()=>open('edit',k)}>Modifier</button>
          <button className="garden-button garden-button-quiet" onClick={()=>open('report',k)}>Progrès</button>
        </div>
      </article>)}
        {ready&&kids.length<3&&<article className="family-new">
          <button type="button" aria-label="Ajouter un enfant" onClick={()=>open('add')}>
            <span className="family-new-plus" aria-hidden="true">+</span>
            <strong aria-hidden="true">Ajouter un enfant</strong>
            <span aria-hidden="true">Un parent l’ajoute avec son NIP</span>
          </button>
        </article>}
      </div>
      <footer className="family-actions">
        <button className="garden-button garden-button-quiet" onClick={()=>open('feedback')}>{feedbackTitle}</button>
        <button className="garden-button garden-button-outline" onClick={()=>open('logout')}>Changer de compte</button>
      </footer>
    </>}
    {action==='feedback'&&<ParentFeedback onBack={()=>open(null)} />}
    {action&&action!=='feedback'&&<form onSubmit={submit} className="family-form">
      {editing&&<>
        <label>Prénom <input required maxLength={20} value={name} onChange={e=>setName(e.target.value)}/></label>
        {/* how Lila's voice says the name (Ethan → «Étan»); empty = the usual way, or the app's suggestion */}
        <div className="family-spoken">
          <label>Prononciation (facultatif) <input maxLength={30} value={spoken} placeholder={defaultSpokenName(name) ?? (nameSaidInEnglish(name) ? 'Dit en anglais' : 'Comme il s’écrit')} onChange={e=>setSpoken(e.target.value)}/></label>
          <button type="button" className="garden-button garden-button-outline" disabled={!name.trim()} onClick={()=>previewName(name, spoken)}>
            <img src={icon('speaker_high_volume')} alt=""/> Écouter
          </button>
          <small>Écris le prénom comme il se dit, par exemple « Étan » pour Ethan.</small>
        </div>
        <label>Âge <select aria-label="Âge" required value={age} onChange={e=>{setAge(e.target.value);setConfirmed(false);}}><option value="">Choisir</option>{Array.from({length:16},(_,i)=><option key={i} value={i+3}>{i===15?'18 ans ou plus':(i+3)+' ans'}</option>)}</select></label>
        <BirthMonth value={birth} onChange={value => { setBirth(value); setConfirmed(false); }} />
        <SchoolGradeSelect value={grade} onChange={value => { setGrade(value); setConfirmed(false); }} />
        <label className="family-consent"><input type="checkbox" required checked={confirmed} onChange={e=>setConfirmed(e.target.checked)}/> Je confirme cet âge et l’année scolaire en tant que parent ou tuteur.</label>
        <div className="family-avatars">{avatars.map(a=><button type="button" key={a} aria-pressed={!photo&&avatar===a} onClick={()=>{setAvatar(a);setPhoto(null);}}>{a}</button>)}</div>
        <label>Photo facultative <input type="file" accept="image/jpeg,image/png,image/webp" disabled={busy} onChange={async e=>{const file=e.target.files?.[0];if(file){setBusy(true);try{setPhoto(await portrait(file));setError('');}catch(x){setError((x as Error).message);}finally{setBusy(false);}}}}/></label>
        {photo&&<img className="family-thumb" src={photo} alt="Photo choisie"/>}
        {/* a sun that empties in a corner while the child plays (a visual timer, as at the daycare); never a lock */}
        <label>Minuterie visuelle <FocusSelect value={focus??(Number(age)===3?5:0)} onChange={setFocus}/></label>
      </>}
      {report?<div className="family-report">{skills&&<SkillReportView report={skills}/>}{reportAge!==null&&reportAge<=5&&<HomeActivities/>}<details><summary>Manches par jeu</summary>{report.length?report.map(g=><p key={g.id}>{g.title} · {g.roundsPlayed} {g.roundsPlayed === 1 ? 'manche' : 'manches'} · niveau de pratique {g.level}</p>):<p>Aucune manche terminée.</p>}</details></div>:<>
        <label>NIP du parent <input type="password" autoComplete="off" required inputMode="numeric" pattern="[0-9]{6}" maxLength={6} value={pin} onChange={e=>setPin(e.target.value)}/></label>
        <button className="garden-button garden-button-primary" disabled={busy}>{editing?'Enregistrer':action==='report'?'Afficher les progrès':'Déconnexion'}</button>
      </>}
      <button type="button" className="garden-button garden-button-outline" disabled={busy} onClick={()=>open(null)}>Retour aux profils</button>
    </form>}
  </section></main>;
}

export function FamilyLink({students,onLinked}:{students:ManagedStudent[];onLinked:()=>Promise<void>}) {
  const [families,setFamilies]=useState<{id:string;username:string}[]>([]);
  const [family,setFamily]=useState('');
  const [child,setChild]=useState('');
  const [message,setMessage]=useState('');
  const [username, setUsername] = useState('');
  const [pin, setPin] = useState('');
  const [pinConfirm, setPinConfirm] = useState('');
  const [profileId, setProfileId] = useState('');
  const [creating, setCreating] = useState(false);
  const [createMessage, setCreateMessage] = useState('');
  const available = students.filter(student => !student.familyName);
  const convertsLogin = available.some(student =>
    student.profileId === profileId && student.username === username.trim().toLowerCase());
  useEffect(()=>{req<typeof families>('GET','/api/admin/families').then(setFamilies).catch(e=>setMessage(e.message));},[]);
  async function createAccess(event: FormEvent) {
    event.preventDefault();
    if (creating) return;
    setCreating(true);
    setCreateMessage('');
    try {
      const created = await req<(typeof families)[number]>('POST', '/api/admin/families', { username, pin, pinConfirm, profileId });
      setFamilies(current => [...current.filter(item => item.id !== created.id), created]);
      setCreateMessage(`Accès créé pour « ${created.username} ». La famille peut se connecter à l’accueil.`);
      setUsername('');
      setPin('');
      setPinConfirm('');
      setProfileId('');
      await onLinked();
    } catch (error) {
      setCreateMessage((error as Error).message);
    } finally {
      setCreating(false);
    }
  }

  return <>
  <details>
    <summary>Créer un accès familial</summary>
    <form className="family-form" onSubmit={createAccess}>
      <label>Profil existant (facultatif) <select value={profileId} onChange={event => {
        const id = event.target.value;
        setProfileId(id);
        const selected = available.find(student => student.profileId === id);
        if (selected?.enabled && selected.username) setUsername(selected.username);
      }}>
        <option value="">Commencer sans profil</option>
        {available.map(student => <option key={student.profileId} value={student.profileId}>{student.name}{student.username ? ` · ${student.username}` : ''}</option>)}
      </select></label>
      <label>Nom d’utilisateur de la famille <input required minLength={3} maxLength={24} autoComplete="off" value={username} onChange={event => setUsername(event.target.value)}/></label>
      <label>Nouveau NIP du parent <input required type="password" inputMode="numeric" autoComplete="new-password" pattern="[0-9]{6}" maxLength={6} value={pin} onChange={event => setPin(event.target.value)}/></label>
      <label>Confirmer le NIP du parent <input required type="password" inputMode="numeric" autoComplete="new-password" pattern="[0-9]{6}" maxLength={6} value={pinConfirm} onChange={event => setPinConfirm(event.target.value)}/></label>
      {convertsLogin && <p>Ce nom d’utilisateur servira à la famille. Le nouveau NIP remplacera le NIP de l’élève et son historique sera conservé.</p>}
      <button className="pill" disabled={creating}>{convertsLogin ? 'Convertir en accès familial' : 'Créer l’accès familial'}</button>
      {createMessage && <p role="status">{createMessage}</p>}
    </form>
  </details>
  <details><summary>Associer un profil existant à une famille</summary>
    <label>Famille <select value={family} onChange={e=>setFamily(e.target.value)}><option value="">Choisir une famille</option>{families.map(f=><option key={f.id} value={f.id}>{f.username}</option>)}</select></label>
    <label> Enfant <select value={child} onChange={e=>setChild(e.target.value)}><option value="">Choisir un profil</option>{students.filter(s=>!s.familyName).map(s=><option key={s.profileId} value={s.profileId}>{s.name} {s.username&&'· '+s.username}</option>)}</select></label>
    <button className="pill" disabled={!family||!child} onClick={()=>req('POST','/api/admin/families/'+family+'/link',{profileId:child}).then(async()=>{setChild('');await onLinked();setMessage('Profil associé.');}).catch(e=>setMessage(e.message))}>Associer</button>
    <p role="status">{message||(!families.length?'Crée d’abord un accès familial.':'')}</p>
  </details>
  </>;
}
