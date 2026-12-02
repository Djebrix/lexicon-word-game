// The numbers that tune LETTER MARKET: one round, one rack, one market.
// Change a number here and the whole game retunes; nothing else holds a magic number.
export const ROUND_SECONDS = 120;
export const RACK_SIZE = 7;
export const RACK_MAX = 10;
export const MARKET_SIZE = 3;
export const MARKET_REFRESH_SECONDS = 20;
export const START_COINS = 24;
export const MIN_WORD = 3;
export const MAX_WORD = 8;

/** Letter values, the classic Scrabble table: rare letters pay more. */
export const LETTER_VALUES = {
  A: 1, B: 3, C: 3, D: 2, E: 1, F: 4, G: 2, H: 4, I: 1, J: 8, K: 5, L: 1, M: 3,
  N: 1, O: 1, P: 3, Q: 10, R: 1, S: 1, T: 1, U: 1, V: 4, W: 4, X: 8, Y: 4, Z: 10,
};

/** How many of each letter the bag holds, the classic Scrabble bag. */
export const LETTER_COUNTS = {
  A: 9, B: 2, C: 2, D: 4, E: 12, F: 2, G: 3, H: 2, I: 9, J: 1, K: 1, L: 4, M: 2,
  N: 6, O: 8, P: 2, Q: 1, R: 6, S: 4, T: 6, U: 4, V: 2, W: 2, X: 1, Y: 2, Z: 1,
};

/** A market letter costs twice its value plus two coins: E is cheap, Z is a luxury. */
export function marketPrice(letter) {
  return LETTER_VALUES[letter] * 2 + 2;
}

/** Word points: the letters' values, plus a bonus for reaching further. */
export function wordPoints(word) {
  let points = 0;
  for (const letter of word) points += LETTER_VALUES[letter];
  if (word.length >= 5) points += (word.length - 4) * 3;
  return points;
}

/** Coins a good word pays back: half its points, rounded down, at least one. */
export function wordPayout(points) {
  return Math.max(1, Math.floor(points / 2));
}

/** A word is worth checking: 3 to 8 letters, all A-Z. */
export function looksLikeWord(text) {
  return text.length >= MIN_WORD && text.length <= MAX_WORD && /^[A-Z]+$/.test(text);
}
