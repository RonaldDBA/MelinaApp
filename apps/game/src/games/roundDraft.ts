import { useCallback, useRef, useState } from 'react';
import type { GameRound } from '../api';
import { currentPlayer } from '../player';

function draftKey(round: GameRound, field: string) {
  return `melina.round.${currentPlayer()?.id ?? 'local-profile'}.${round.gameId}.${field}`;
}

export function readRoundDraft<T>(round: GameRound | null, field: string, fallback: T): T {
  if (!round) return fallback;
  try {
    const saved = JSON.parse(localStorage.getItem(draftKey(round, field)) ?? 'null');
    if (saved?.id === round.id) return saved.value as T;
  } catch {
    // Storage can be unavailable in private or embedded browsers.
  }
  return fallback;
}

export function writeRoundDraft<T>(round: GameRound | null, field: string, value: T) {
  if (!round) return;
  try {
    localStorage.setItem(draftKey(round, field), JSON.stringify({ id: round.id, value }));
  } catch {
    // The current round still works without storage.
  }
}

export function useRoundDraft<T>(round: GameRound | null, field: string, initial: T) {
  const id = round?.id;
  const draft = useRef<{ id: string | undefined; field: string; value: T } | null>(null);
  const [, refresh] = useState(0);
  if (!draft.current || draft.current.id !== id || draft.current.field !== field) {
    draft.current = { id, field, value: readRoundDraft(round, field, initial) };
  }
  const set = useCallback((update: T | ((previous: T) => T)) => {
    const current = draft.current;
    if (!current || current.id !== id || current.field !== field) return;
    current.value = typeof update === 'function' ? (update as (previous: T) => T)(current.value) : update;
    writeRoundDraft(round, field, current.value);
    refresh(version => version + 1);
  }, [id, round, field]);
  return [draft.current.value, set] as const;
}
