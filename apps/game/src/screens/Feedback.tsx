import { useEffect, useState, type FormEvent } from 'react';
import { req } from '../api';

export const feedbackTitle = 'Commentaires et suggestions';
const maxLength = 2000;

export function ParentFeedback({ onBack }: { onBack: () => void }) {
  const [message, setMessage] = useState('');
  const [requestId, setRequestId] = useState('');
  const [pin, setPin] = useState('');
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (sending) return;
    const id = requestId || crypto.randomUUID();
    setRequestId(id);
    setSending(true);
    setError('');
    try {
      await req('POST', '/api/family/feedback', { requestId: id, message, pin });
      setMessage('');
      setPin('');
      setSent(true);
    } catch (reason) {
      setError((reason as Error).message);
    } finally {
      setSending(false);
    }
  }

  if (sent) return <div className="family-form">
    <p className="feedback-confirmation" role="status">Merci pour votre message. Nous allons examiner vos commentaires et vos suggestions.</p>
    <button type="button" className="garden-button garden-button-outline" onClick={onBack}>Retour aux profils</button>
  </div>;

  return <form className="family-form" onSubmit={submit}>
    <p className="feedback-note">Votre message sera lu uniquement par l’administration.</p>
    <label>Votre message
      <textarea required rows={5} maxLength={maxLength} value={message} disabled={sending} onChange={event => {
        setMessage(event.target.value);
        setRequestId('');
      }} />
    </label>
    <small className="feedback-limit">{message.length} / {maxLength} caractères</small>
    <label>NIP du parent
      <input type="password" required autoComplete="off" inputMode="numeric" pattern="[0-9]{6}" maxLength={6}
        value={pin} onChange={event => setPin(event.target.value)} disabled={sending} />
    </label>
    {error && <p className="garden-error" role="alert">{error}</p>}
    <button type="submit" className="garden-button garden-button-primary" disabled={sending || !message.trim() || !/^\d{6}$/.test(pin)}>
      {sending ? 'Envoi…' : 'Envoyer le message'}
    </button>
    <button type="button" className="garden-button garden-button-outline" disabled={sending} onClick={onBack}>Retour aux profils</button>
  </form>;
}

interface FeedbackMessage {
  id: number;
  username: string;
  message: string;
  createdAt: string;
}

const dateFormat = new Intl.DateTimeFormat('fr-CA', { dateStyle: 'medium', timeStyle: 'short' });

export function AdminFeedback({ onBack }: { onBack: () => void }) {
  const [messages, setMessages] = useState<FeedbackMessage[] | null>(null);
  const [error, setError] = useState('');

  const load = () => {
    setError('');
    setMessages(null);
    req<FeedbackMessage[]>('GET', '/api/admin/feedback').then(setMessages).catch(reason => setError((reason as Error).message));
  };
  useEffect(load, []);

  return <section className="panel admin-panel admin-dashboard admin-feedback" aria-labelledby="admin-feedback-title">
    <header className="admin-header">
      <h1 id="admin-feedback-title">{feedbackTitle}</h1>
      <button type="button" className="big-btn secondary" onClick={onBack}>Retour à l’administration</button>
    </header>
    {error && <div>
      <p role="alert" className="error">{error}</p>
      <button type="button" className="pill" onClick={load}>Réessayer</button>
    </div>}
    {!messages && !error && <p role="status">Chargement des messages…</p>}
    {messages?.length === 0 && <p>Aucun message pour le moment.</p>}
    {messages?.length ? <ul className="feedback-messages">
      {messages.map(entry => <li key={entry.id}>
        <div><strong>{entry.username}</strong><time dateTime={entry.createdAt}>{dateFormat.format(new Date(entry.createdAt))}</time></div>
        <p>{entry.message}</p>
      </li>)}
    </ul> : null}
  </section>;
}
