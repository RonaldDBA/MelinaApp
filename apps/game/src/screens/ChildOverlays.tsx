import { useEffect, useRef, useState } from 'react';
import { i18n, pickLine } from '@melina/shared';
import { api, type Assignment, type Outcome } from '../api';
import { Visual } from '../components/Visual';
import { speakBravo, sfx, stopSpeaking } from '../audio';
import { currentPlayer } from '../player';
import { celebratePlayerLevel } from '../components/PlayerLevelDance';
import { hintDelayMs } from '../hints';
import { conquestPhrase, milestonePhrase, successPhrase, almostPhrase } from '../praise';
import { Confetti } from '../games/shell';
import { WorkedSteps } from '../games/shell';

const t = i18n.child;

export function Modal({ children, label, wide }: { children: React.ReactNode; label: string; wide?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const first = ref.current?.querySelector<HTMLElement>('button, input, textarea, select');
    first?.focus();
  }, []);
  return (
    <div className="overlay" role="dialog" aria-modal="true" aria-label={label}>
      <div className={`card ${wide ? 'card-wide' : ''}`} ref={ref}>
        {children}
      </div>
    </div>
  );
}

export interface DialogAction {
  label: string;
  onClick: () => void;
  primary?: boolean;
}

export function Dialog({ title, text, actions }: { title: string; text: string; actions: DialogAction[] }) {
  return (
    <Modal label={title}>
      <div className="speaker">🦔 {title}</div>
      <p className="big-text">{text}</p>
      <div className="actions">
        {actions.map((a) => (
          <button key={a.label} className={a.primary ? 'btn primary' : 'btn'} onClick={a.onClick}>
            {a.label}
          </button>
        ))}
      </div>
    </Modal>
  );
}

export function ExerciseCard({ assignment, onDone, onClose, onStopped }: { assignment: Assignment; onDone: (a: Assignment) => void; onClose: () => void; onStopped: () => void }) {
  const ex = assignment.exercise;
  const [hint, setHint] = useState<string | null>(assignment.hintUsed ? (ex.hint ?? null) : null);
  // think before asking: the hint button appears after ~20 s with the sheet (not right away)
  const [hintReady, setHintReady] = useState(false);
  useEffect(() => {
    const id = window.setTimeout(() => setHintReady(true), hintDelayMs());
    return () => window.clearTimeout(id);
  }, [assignment.id]);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [confirmStop, setConfirmStop] = useState(false);

  // Give up: the exercise is cancelled on the server (it does not count as a mistake or touch mastery);
  // in a mission, the step stays open and comes back with a new exercise.
  const stop = async () => {
    setBusy(true);
    setErr(null);
    try {
      await api.cancel(assignment.id);
      onStopped();
    } catch (e) {
      console.error('[papier]', (e as Error).message);
      setErr(t.sendError);
      setConfirmStop(false);
    } finally {
      setBusy(false);
    }
  };

  const askHint = async () => {
    setHint(ex.hint ?? 'Relis bien la question.');
    try {
      await api.hint(assignment.id);
    } catch {
      /* the hint stays visible even offline */
    }
  };
  const done = async () => {
    setBusy(true);
    setErr(null);
    try {
      onDone(await api.done(assignment.id));
    } catch (e) {
      console.error('[papier]', (e as Error).message);
      setErr(t.sendError);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal label="Exercice" wide>
      <div className="exercise">
        <p className="instruction">{ex.instruction}</p>
        {ex.visual && <Visual v={ex.visual} />}
        <p className="statement">{ex.statement}</p>
        <p className="paper-note">✏️ {t.writeOnPaper} ({ex.answerFormat})</p>
        {hint && (
          <div className="hint" role="note">
            <strong>💡 {t.hintTitle} :</strong> {hint}
          </div>
        )}
        {err && <p className="error">{err}</p>}
        {confirmStop ? (
          <div className="stop-confirm" role="alertdialog" aria-label={t.stopActivity}>
            <p className="big-text">🦔 {t.stopQuestion}</p>
            <div className="actions">
              <button className="btn" onClick={() => void stop()} disabled={busy} data-testid="stop-yes">
                {t.stopYes}
              </button>
              <button className="btn primary" onClick={() => setConfirmStop(false)} disabled={busy} autoFocus>
                {t.stopNo}
              </button>
            </div>
          </div>
        ) : (
          <div className="actions">
            <button className="btn stop-btn" onClick={() => setConfirmStop(true)} disabled={busy} data-testid="stop-activity">
              🚪 {t.stopActivity}
            </button>
            {!hint && ex.hint && hintReady && (
              <button className="btn" onClick={askHint} data-testid="paper-hint">
                💡 {t.hint}
              </button>
            )}
            <button className="btn" onClick={onClose}>
              {t.backToWorld}
            </button>
            <button className="btn primary" onClick={done} disabled={busy}>
              ✅ {t.doneOnPaper}
            </button>
          </div>
        )}
      </div>
    </Modal>
  );
}

/**
 * A sheet she finished that waits for a parent. It opens right after «J'ai terminé sur papier», or when she walks to
 * the station of that sheet — never by itself on entering the garden. No «Bravo» here: nothing has been checked yet
 * (the praise comes with the result, after a parent confirms). `onMore` offers another challenge at a practice station.
 */
export function WaitingCard({ assignment, onParents, onClose, illegibleNote, onMore, canAccessParents = true }: { assignment: Assignment; onParents: () => void; onClose: () => void; illegibleNote?: boolean; onMore?: () => void; canAccessParents?: boolean }) {
  const inReview = assignment.status === 'in_review';
  return (
    <Modal label="Ta feuille attend un parent">
      <div className="speaker">🦔 Lila</div>
      <div className="waiting-sheet" data-testid="waiting-sheet">
        <h2 className="waiting-title">✏️ Ta feuille attend un parent</h2>
        {illegibleNote && <p className="big-text">📷 {t.illegibleChild}</p>}
        <p className="big-text">{inReview ? t.waitingParent : 'Appelle un parent : il va regarder ta réponse avec toi.'}</p>
        <p className="waiting-statement">📄 « {assignment.exercise.statement} »</p>
        <p className="muted">En attendant, tu peux te promener et jouer ailleurs dans le jardin.</p>
      </div>
      <div className="actions">
        <button className="btn" onClick={onClose}>
          {t.backToWorld}
        </button>
        {onMore && (
          <button className="btn" onClick={onMore} data-testid="waiting-more">
            🌱 Un autre défi
          </button>
        )}
        {canAccessParents && <button className="btn primary" onClick={onParents}>
          👨‍👩‍👧 {t.parentsArea}
        </button>}
      </div>
    </Modal>
  );
}

export function FeedbackCard({
  outcome,
  rewards,
  onNext,
  onClose,
  nextLabel,
  retryStep = false,
}: {
  retryStep?: boolean;
  outcome: Outcome;
  rewards: Array<{ key: string; label: string }>;
  onNext: (() => void) | null;
  onClose: () => void;
  nextLabel?: string;
}) {
  const ok = outcome.result === 'correct';
  const seed = outcome.attemptId.charCodeAt(0) + outcome.attemptId.charCodeAt(1);
  const missionDone = rewards.some((r) => r.key === 'garden.bloom');
  const line = ok ? pickLine(t.correctLines, seed) : pickLine(t.tryTogetherLines, seed);
  // correct on the sheet: «ta-da» with applause; mission complete (garden in bloom): the big celebration
  const mc = outcome.masteryChange;
  const levelUp = ok && mc && mc.levelAfter > mc.levelBefore ? mc.levelAfter : null;
  const conquered = ok ? outcome.conquered : null;
  const big = missionDone || levelUp !== null || conquered !== null;
  // proportional celebration: correct = little bell; mission complete or new level = big celebration
  useEffect(() => {
    if (!ok) return;
    const p = levelUp ? milestonePhrase() : conquered ? conquestPhrase(conquered.label) : successPhrase({ strategy: outcome.praise, afterError: outcome.help !== 'none', hard: false, streak: 0 }).spoken;
    if (levelUp !== null) celebratePlayerLevel(levelUp);
    if (big) sfx.celebrate();
    else sfx.chime();
    speakBravo(currentPlayer()?.name.trim() ?? '', { answer: p, roundIndex: seed });
    return () => stopSpeaking();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ok, big]);
  return (
    <Modal label="Résultat">
      {ok && <Confetti fixed big={big} small={!big} />}
      <div className={`feedback ${ok ? 'ok' : 'retry'}`}>
        <h2>{ok ? `🌟 ${t.correctTitle}` : `🤝 ${t.tryTogetherTitle}`}</h2>
        <p className="big-text">{line}</p>
        {ok && outcome.praise && <p className="praise">🌟 {outcome.praise}</p>}
        {levelUp && <p className="reward big">🚀 Nouveau niveau {levelUp}!</p>}
        {conquered && <p className="reward big">🌟 Point fort gagné : {conquered.label}!</p>}
        {ok && !conquered && outcome.almost && <p className="reward">🌱 {almostPhrase(outcome.almost.label)}</p>}
        {!ok && outcome.errorMessage && <p className="hint">💡 {outcome.errorMessage}</p>}
        {/* paper math too: «Comment calculer», step by step, after a mistake or a success with help */}
        {outcome.worked ? <WorkedSteps w={outcome.worked} /> : <p className="explanation">{outcome.explanation}</p>}
        {!ok && (
          <p>
            {t.theAnswerWas} <strong>{outcome.correctAnswerDisplay}</strong>
          </p>
        )}
        {rewards.filter((r) => r.key.startsWith('seed.')).map((r) => (
          <p key={r.key} className="reward">
            🌱 {t.stepDone} Tu as trouvé {r.label}!
          </p>
        ))}
        {retryStep && <p className="reward">🌱 La graine t’attend : on réessaie cette étape avec une nouvelle question.</p>}
        {missionDone && <p className="reward big">🌻 {t.missionDone} Le potager fleurit!</p>}
        <div className="actions">
          <button className="btn" onClick={onClose}>
            {t.backToWorld}
          </button>
          {onNext && (
            <button className="btn primary" onClick={onNext}>
              {nextLabel ?? t.nextActivity} ➜
            </button>
          )}
        </div>
      </div>
    </Modal>
  );
}
