// Boot and the one loop: actions go to the game, the clock ticks ten times a second,
// and the renderer paints what is there. The game moves between four screens: title,
// play, paused and game over.
//
// ?seed=N fixes the deal. ?shot=start|play|end (with &seed=N) stages that scene
// instead of running the loop, paints it twice and sets window.__shotReady for a screenshot.
import {
  PHASE_OVER, PHASE_PAUSED, PHASE_PLAY, backspace, buyLetter, clearWord, createGame,
  startRound, submitWord, tick, togglePause, toggleTile, typeLetter,
} from './game.js';
import { ACTION_AGAIN, ACTION_CLEAR, ACTION_MARKET, ACTION_PAUSE, ACTION_RESUME, ACTION_START, ACTION_SUBMIT, ACTION_TILE, createInput } from './input.js';
import { createRenderer } from './render.js';
import { stageShot } from './shots.js';

const BEST_KEY = 'letter-market-best';
const TICK_SECONDS = 0.1;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const status = document.getElementById('status');
const renderer = createRenderer(document);

function readBest() {
  try {
    return Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0;
  } catch {
    return 0;
  }
}

function saveBest(value) {
  try {
    window.localStorage.setItem(BEST_KEY, String(value));
  } catch {
    // Storage can be off (private windows): the best score then lasts this visit only.
  }
}

function runShot(name) {
  const state = stageShot(name, seed);
  // A finished round saves its best score, exactly as the live loop does at game over.
  if (state.phase === PHASE_OVER && state.score > readBest()) saveBest(state.score);
  let painted = 0;
  function paint() {
    renderer.draw(state, readBest());
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  let game = createGame(seed);
  let best = readBest();

  function announce(message) {
    status.textContent = message;
  }

  function handleAction(action) {
    if (action.type === ACTION_START || action.type === ACTION_AGAIN) {
      game = startRound(game);
      announce('Playing. Two minutes on the clock.');
    } else if (action.type === ACTION_RESUME) {
      if (game.phase === PHASE_PAUSED) togglePause(game);
    } else if (action.type === ACTION_PAUSE) {
      togglePause(game);
      announce(game.phase === PHASE_PAUSED ? 'Paused.' : 'Playing.');
    } else if (action.type === ACTION_SUBMIT) {
      submitWord(game);
      if (game.result === 'word') announce(game.message);
    } else if (action.type === ACTION_CLEAR) {
      clearWord(game);
    } else if (action.type === ACTION_TILE) {
      toggleTile(game, action.index);
    } else if (action.type === ACTION_MARKET) {
      buyLetter(game, action.index);
    } else if (action.type === 'backspace') {
      backspace(game);
    } else if (action.type === 'letter') {
      typeLetter(game, action.letter);
    }
    renderer.draw(game, best);
  }

  createInput(document, handleAction);

  // Leaving the tab pauses a running game rather than letting the clock run unseen.
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && game.phase === PHASE_PLAY) {
      togglePause(game);
      renderer.draw(game, best);
      announce('Paused.');
    }
  });

  setInterval(() => {
    if (game.phase !== PHASE_PLAY) return;
    tick(game, TICK_SECONDS);
    if (game.phase === PHASE_OVER) {
      if (game.score > best) {
        best = game.score;
        saveBest(best);
      }
      announce(`Time! Final score ${game.score}. Best ${best}.`);
    }
    renderer.draw(game, best);
  }, TICK_SECONDS * 1000);

  announce('Letter Market. Press Start to play a two-minute round.');
  renderer.draw(game, best);
}

if (shot) runShot(shot);
else runGame();
