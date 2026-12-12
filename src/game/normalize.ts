/**
 * Met un mot sous la forme utilisée dans la grille : majuscules A-Z,
 * sans accents (É → E, Ç → C), ligatures développées (Œ → OE, Æ → AE).
 */
export function normalizeWord(word: string): string {
  return word
    .trim()
    .toUpperCase()
    .replace(/Œ/g, 'OE')
    .replace(/Æ/g, 'AE')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
}

/** Vrai si le mot (déjà normalisé) ne contient que les lettres A à Z. */
export function isPlainWord(word: string): boolean {
  return /^[A-Z]+$/.test(word)
}
