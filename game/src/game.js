// The game itself, as pure state: no DOM, no timers, no random source of its own.
// Every move is a function that takes the state and returns what happened, so the
// screenshots can play the real game forward and the page can drive the same code.
import {
  MARKET_REFRESH_SECONDS, MARKET_SIZE, RACK_MAX, RACK_SIZE, ROUND_SECONDS, START_COINS,
  looksLikeWord, wordPayout, wordPoints,
} from './config.js';
import { createBag, dealMarket, dealPlayableRack, drawLetters, findWord } from './letters.js';
import { createRandom } from './random.js';
import { isWord } from './wordlist.js';

export const PHASE_TITLE = 'title';
export const PHASE_PLAY = 'play';
export const PHASE_PAUSED = 'paused';
export const PHASE_OVER = 'over';

export const RESULT_NONE = 'none';
export const RESULT_WORD = 'word';
export const RESULT_NOT_WORD = 'not-word';
export const RESULT_TOO_SHORT = 'too-short';
export const RESULT_BOUGHT = 'bought';
export const RESULT_NO_COINS = 'no-coins';
export const RESULT_RACK_FULL = 'rack-full';

/**
 * A fresh game, dealt from `seed`: the rack can already spell a word, the market is
 * stocked, the clock is full and the purse holds the starting coins.
 */
export function createGame(seed) {
  const next = createRandom(seed);
  const bag = createBag(next);
  return {
    seed,
    next,
    bag,
    phase: PHASE_TITLE,
    timeLeft: ROUND_SECONDS,
    marketTimer: MARKET_REFRESH_SECONDS,
    score: 0,
    coins: START_COINS,
    rack: dealPlayableRack(bag, next, RACK_SIZE),
    market: dealMarket(bag, next, MARKET_SIZE),
    picked: [],
    word: '',
    message: '',
    result: RESULT_NONE,
    lastWord: '',
    lastPoints: 0,
    words: [],
    bestWord: '',
    bestPoints: 0,
    longest: 0,
  };
}

/** Deal the round in: a fresh rack and market from `seed`, the clock reset, the purse refilled. */
export function startRound(state, seed = Math.floor(Math.random() * 4294967296)) {
  const fresh = createGame(seed);
  fresh.phase = PHASE_PLAY;
  fresh.message = 'Build a word from your rack — then sell it.';
  return fresh;
}

/** One tick of the clock: the round ends at zero, the market restocks on its timer. */
export function tick(state, seconds) {
  if (state.phase !== PHASE_PLAY) return;
  state.timeLeft = Math.max(0, state.timeLeft - seconds);
  state.marketTimer -= seconds;
  if (state.marketTimer <= 0) {
    state.market = dealMarket(state.bag, state.next, MARKET_SIZE);
    state.marketTimer = MARKET_REFRESH_SECONDS;
    if (state.result === RESULT_NONE) state.message = 'The market restocked.';
  }
  if (state.timeLeft <= 0) {
    state.phase = PHASE_OVER;
    state.message = '';
    state.word = '';
    state.picked = [];
  }
}

/** Put a rack tile into the word being built; a tile already in goes back to the rack. */
export function toggleTile(state, index) {
  if (state.phase !== PHASE_PLAY) return;
  const at = state.picked.indexOf(index);
  if (at !== -1) {
    state.picked.splice(at, 1);
  } else {
    state.picked.push(index);
  }
  state.word = state.picked.map((tile) => state.rack[tile]).join('');
  state.result = RESULT_NONE;
  state.message = '';
}

/** Type a letter: the first free rack tile with it joins the word, if there is one. */
export function typeLetter(state, letter) {
  if (state.phase !== PHASE_PLAY) return;
  const upper = letter.toUpperCase();
  for (let index = 0; index < state.rack.length; index += 1) {
    if (state.rack[index] === upper && !state.picked.includes(index)) {
      state.picked.push(index);
      state.word = state.picked.map((tile) => state.rack[tile]).join('');
      state.result = RESULT_NONE;
      state.message = '';
      return;
    }
  }
}

/** Take the last letter back out of the word being built. */
export function backspace(state) {
  if (state.phase !== PHASE_PLAY) return;
  state.picked.pop();
  state.word = state.picked.map((tile) => state.rack[tile]).join('');
  state.result = RESULT_NONE;
  state.message = '';
}

/** Empty the word being built, returning every tile to the rack. */
export function clearWord(state) {
  if (state.phase !== PHASE_PLAY) return;
  state.picked = [];
  state.word = '';
  state.result = RESULT_NONE;
  state.message = '';
}

/**
 * Sell the word being built: a word in the wordbook pays its points and half again in
 * coins, its tiles are spent and replaced; anything else is refused with a reason.
 */
export function submitWord(state) {
  if (state.phase !== PHASE_PLAY) return;
  const word = state.word;
  if (!looksLikeWord(word)) {
    state.result = RESULT_TOO_SHORT;
    state.message = word.length === 0 ? 'Build a word first.' : 'Words are 3 to 8 letters.';
    return;
  }
  if (!isWord(word)) {
    state.result = RESULT_NOT_WORD;
    state.message = `${word} is not in the wordbook.`;
    return;
  }
  const points = wordPoints(word);
  const payout = wordPayout(points);
  const spent = [...state.picked].sort((a, b) => b - a);
  for (const index of spent) state.rack.splice(index, 1);
  state.rack.push(...drawLetters(state.bag, state.next, spent.length));
  if (findWord(state.rack) === null) {
    state.rack = dealPlayableRack(state.bag, state.next, state.rack.length);
  }
  state.score += points;
  state.coins += payout;
  state.words.push({ word, points });
  if (points > state.bestPoints) {
    state.bestPoints = points;
    state.bestWord = word;
  }
  if (word.length > state.longest) state.longest = word.length;
  state.lastWord = word;
  state.lastPoints = points;
  state.picked = [];
  state.word = '';
  state.result = RESULT_WORD;
  state.message = `+${points} for ${word} — and ${payout} coins back.`;
}

/** Buy a market letter into the rack, when the purse and the rack both allow it. */
export function buyLetter(state, index) {
  if (state.phase !== PHASE_PLAY) return;
  const lot = state.market[index];
  if (!lot) return;
  if (state.rack.length >= RACK_MAX) {
    state.result = RESULT_RACK_FULL;
    state.message = 'Your rack is full — sell a word first.';
    return;
  }
  if (state.coins < lot.price) {
    state.result = RESULT_NO_COINS;
    state.message = `A ${lot.letter} costs ${lot.price} coins — sell a word first.`;
    return;
  }
  state.coins -= lot.price;
  state.rack.push(lot.letter);
  state.market[index] = null;
  state.result = RESULT_BOUGHT;
  state.message = `Bought ${lot.letter} for ${lot.price} coins.`;
  if (state.market.every((slot) => slot === null)) {
    state.market = dealMarket(state.bag, state.next, MARKET_SIZE);
    state.marketTimer = MARKET_REFRESH_SECONDS;
  }
}

/** Pause a running round, or resume it. */
export function togglePause(state) {
  if (state.phase === PHASE_PLAY) state.phase = PHASE_PAUSED;
  else if (state.phase === PHASE_PAUSED) state.phase = PHASE_PLAY;
}
