/**
 * How the voice says a child's first name. The local French voice reads some names in a way the family does not use
 * (Ethan came out wrong on 09/12/2026; the guardian wants it «à la française», É-tan). The parents can write the name
 * as it sounds in the profile («Prononciation du prénom»); a few names have a default here.
 * Only the local voice ever says a name (no online voice receives it).
 */
const defaults: Record<string, string> = {
  ethan: 'Étan',
};

const key = (name: string) => name.trim().toLocaleLowerCase('fr-CA');

/** The default way to say a name, if there is one (shown to the parents as a suggestion). */
export function defaultSpokenName(name: string): string | undefined {
  return defaults[key(name)];
}

/** What the voice says for this name: the parents' spelling, else the default, else the name as written. */
export function spokenFirstName(name: string, spoken?: string | null): string {
  const own = spoken?.trim();
  if (own) return own;
  return defaultSpokenName(name) ?? name.trim();
}
