// The screenshot scenes behind ?shot=start|play|end. Each one plays the real game
// forward from a fresh deal, driven by the same actions a player takes — buying a
// letter, building a word, selling it — so the frame is what a short game really looks
// like, and the same seed always gives the same frame.
import { PHASE_PLAY, buyLetter, createGame, startRound, submitWord, tick, toggleTile } from './game.js';
import { findWord } from './letters.js';

/** Spend the rack's letters on the best word it can spell, then sell it. */
function sellBestWord(state) {
  const word = findWord(state.rack);
  if (word === null) return false;
  const left = state.rack.map((letter, index) => ({ letter, index }));
  for (const letter of word) {
    const at = left.findIndex((tile) => tile.letter === letter);
    if (at === -1) return false;
    toggleTile(state, left[at].index);
    left.splice(at, 1);
  }
  submitWord(state);
  return true;
}

/** Build the first two letters of the best word and leave them standing. */
function startAWord(state) {
  const word = findWord(state.rack);
  if (word === null) return;
  const left = state.rack.map((letter, index) => ({ letter, index }));
  for (const letter of word.slice(0, 2)) {
    const at = left.findIndex((tile) => tile.letter === letter);
    if (at === -1) return;
    toggleTile(state, left[at].index);
    left.splice(at, 1);
  }
}

/**
 * Set the game to the named scene (start, play or end; any other name is start) and
 * return the state to draw.
 */
export function stageShot(name, seed) {
  if (name !== 'play' && name !== 'end') return createGame(seed);
  let state = startRound(createGame(seed), seed);
  if (name === 'play') {
    tick(state, 8);
    buyLetter(state, 0);
    sellBestWord(state);
    startAWord(state);
    tick(state, 17);
    return state;
  }
  // The end scene: sell words and let the clock run out, as a real round does.
  while (state.phase === PHASE_PLAY) {
    if (!sellBestWord(state)) break;
    tick(state, 12);
  }
  while (state.phase === PHASE_PLAY) tick(state, 12);
  return state;
}
