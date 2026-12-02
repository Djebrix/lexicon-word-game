// The letter bag, the rack and the market: where every letter comes from, and what
// one costs. The bag is the classic Scrabble bag; drawing from it is the only way new
// letters appear, so the game never runs dry and no letter is invented.
import { LETTER_COUNTS, LETTER_VALUES, marketPrice } from './config.js';
import { pickInt } from './random.js';
import { WORDS } from './wordlist.js';

/** A fresh bag: one entry per letter tile, shuffled by the draw, not by the list. */
export function createBag(next) {
  const bag = [];
  for (const [letter, count] of Object.entries(LETTER_COUNTS)) {
    for (let index = 0; index < count; index += 1) bag.push(letter);
  }
  for (let index = bag.length - 1; index > 0; index -= 1) {
    const other = pickInt(next, index + 1);
    [bag[index], bag[other]] = [bag[other], bag[index]];
  }
  return bag;
}

/** Draw `count` letters from the bag; an empty bag refills itself and keeps dealing. */
export function drawLetters(bag, next, count) {
  const drawn = [];
  for (let index = 0; index < count; index += 1) {
    if (bag.length === 0) bag.push(...createBag(next));
    drawn.push(bag.pop());
  }
  return drawn;
}

/** Can the rack's letters spell `word`? Each tile is spent once. */
export function canSpell(rack, word) {
  const left = [...rack];
  for (const letter of word) {
    const at = left.indexOf(letter);
    if (at === -1) return false;
    left.splice(at, 1);
  }
  return true;
}

/** The first word in the wordbook the rack can spell, longest first; null when none. */
export function findWord(rack) {
  const sorted = [...WORDS].sort((a, b) => b.length - a.length);
  for (const word of sorted) if (canSpell(rack, word)) return word;
  return null;
}

/** A rack that can spell something: deal, and re-deal while it spells nothing. */
export function dealPlayableRack(bag, next, size) {
  for (let attempt = 0; attempt < 12; attempt += 1) {
    const rack = drawLetters(bag, next, size);
    if (findWord(rack) !== null) return rack;
    bag.push(...rack);
  }
  // A stubborn bag: seed the rack with a short word's letters, then fill it.
  const four = [...WORDS].filter((word) => word.length === 4);
  const seed = four[pickInt(next, four.length)];
  const rack = [...seed];
  rack.push(...drawLetters(bag, next, size - rack.length));
  return rack;
}

/** The market's three letters, each with its price tag. */
export function dealMarket(bag, next, size) {
  return drawLetters(bag, next, size).map((letter) => ({
    letter,
    value: LETTER_VALUES[letter],
    price: marketPrice(letter),
  }));
}
