/** The letters of a word, accents kept as one letter («é»). Its own module: schoolwords and hiddenwords both need it,
 * and hiddenwords → tags → school-plurals → schoolwords would otherwise be a cycle at load time. */
export const letters = (w: string) => [...w.normalize('NFC')];
