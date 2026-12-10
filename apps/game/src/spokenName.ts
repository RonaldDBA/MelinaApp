/**
 * How the voice says a child's first name. The local French voice reads some names in a way the family does not use.
 * The parents can write the name as it sounds in the profile («Prononciation du prénom»); a few names have a default
 * here. Some names are said the English way, by a LOCAL English voice of this computer (Ethan, guardian's request of
 * 09/12/2026: «Í-thân», not «É-tan»); a pronunciation written by the parents is French and wins over that.
 * Only a local voice ever says a name (no online voice receives it).
 */
const defaults: Record<string, string> = {};
const englishNames = new Set(['ethan']);

const key = (name: string) => name.trim().toLocaleLowerCase('fr-CA');

/** The default way to say a name, if there is one (shown to the parents as a suggestion). */
export function defaultSpokenName(name: string): string | undefined {
  return defaults[key(name)];
}

/** The name is said by the local English voice (when there is one), unless the parents wrote a pronunciation. */
export function nameSaidInEnglish(name: string, spoken?: string | null): boolean {
  return !spoken?.trim() && englishNames.has(key(name));
}

/** What the voice says for this name: the parents' spelling, else the default, else the name as written. */
export function spokenFirstName(name: string, spoken?: string | null): string {
  const own = spoken?.trim();
  if (own) return own;
  return defaultSpokenName(name) ?? name.trim();
}
