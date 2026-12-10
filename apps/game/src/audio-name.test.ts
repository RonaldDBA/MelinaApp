import { beforeAll, describe, expect, it, vi } from 'vitest';

/** A fake browser voice list (no sound): records each utterance and which voice says it. */
type Said = { text: string; lang: string; local: boolean };
const said: Said[] = [];
const voices = [
  { name: 'French local', lang: 'fr-CA', localService: true },
  { name: 'French Natural online', lang: 'fr-CA', localService: false },
  { name: 'English Natural online', lang: 'en-CA', localService: false },
  { name: 'English local', lang: 'en-CA', localService: true },
];

beforeAll(() => {
  class Utterance extends EventTarget {
    voice: { lang: string; localService: boolean } | null = null;
    lang = '';
    rate = 1;
    pitch = 1;
    onstart: (() => void) | null = null;
    onend: (() => void) | null = null;
    onerror: (() => void) | null = null;
    constructor(public text: string) {
      super();
    }
  }
  const store = new Map<string, string>();
  vi.stubGlobal('SpeechSynthesisUtterance', Utterance);
  vi.stubGlobal('window', {
    localStorage: { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => void store.set(k, v) },
    speechSynthesis: {
      speaking: false,
      getVoices: () => voices,
      cancel: () => {},
      addEventListener: () => {},
      speak: (u: Utterance) => {
        said.push({ text: u.text, lang: u.voice!.lang, local: u.voice!.localService });
        u.dispatchEvent(new Event('end'));
      },
    },
    setTimeout: (fn: () => void, ms: number) => setTimeout(fn, ms),
    clearTimeout: (id: ReturnType<typeof setTimeout>) => clearTimeout(id),
  });
});

describe('a name said the English way', () => {
  it('Ethan: «Bravo» in French, the name by the LOCAL English voice, the rest in French; never an online voice', async () => {
    const { setPlayer } = await import('./player');
    const { speakBravo } = await import('./audio');
    setPlayer({ id: 'p1', name: 'Ethan', avatar: '🦊' });
    said.length = 0;
    let done = false;
    speakBravo('Ethan', { answer: 'Le lapin', roundIndex: 0, onDone: () => (done = true) });
    expect(said).toEqual([
      { text: 'Bravo', lang: 'fr-CA', local: true },
      { text: 'Ethan', lang: 'en-CA', local: true },
      { text: 'Le lapin !', lang: 'fr-CA', local: true },
    ]);
    expect(done).toBe(true);
  });
  it('a pronunciation written by the parents keeps the French voice', async () => {
    const { setPlayer } = await import('./player');
    const { speakBravo } = await import('./audio');
    setPlayer({ id: 'p1', name: 'Ethan', avatar: '🦊', spoken: 'Étan' });
    said.length = 0;
    speakBravo('Ethan', { roundIndex: 0 });
    expect(said).toEqual([{ text: 'Bravo Étan !', lang: 'fr-CA', local: true }]);
  });
  it('other names stay in one French sentence', async () => {
    const { setPlayer } = await import('./player');
    const { speakBravo } = await import('./audio');
    setPlayer({ id: 'p2', name: 'Melina', avatar: '🦔' });
    said.length = 0;
    speakBravo('Melina', { roundIndex: 0 });
    expect(said).toEqual([{ text: 'Bravo Melina !', lang: 'fr-CA', local: true }]);
  });
});
