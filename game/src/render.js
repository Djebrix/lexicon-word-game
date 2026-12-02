// The renderer: it paints the game state into the page and nothing else. It never
// changes the state, so calling it twice paints the same picture — which is what the
// screenshot scenes rely on.
import { LETTER_VALUES, ROUND_SECONDS, wordPoints } from './config.js';
import { PHASE_OVER, PHASE_PAUSED, PHASE_PLAY, PHASE_TITLE, RESULT_NOT_WORD, RESULT_TOO_SHORT, RESULT_WORD } from './game.js';
import { isWord } from './wordlist.js';

function clockText(seconds) {
  const whole = Math.ceil(seconds);
  return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, '0')}`;
}

export function createRenderer(doc) {
  const el = (id) => doc.getElementById(id);
  const screens = {
    [PHASE_TITLE]: el('screen-title'),
    [PHASE_PLAY]: el('screen-play'),
    [PHASE_PAUSED]: el('screen-paused'),
    [PHASE_OVER]: el('screen-end'),
  };

  function drawMarket(state) {
    const lots = el('market-lots');
    lots.innerHTML = '';
    state.market.forEach((lot, index) => {
      const card = doc.createElement('button');
      card.className = 'lot';
      card.dataset.action = 'market';
      card.dataset.index = String(index);
      if (lot === null) {
        card.classList.add('sold');
        card.disabled = true;
        card.innerHTML = '<span class="lot-letter">—</span><span class="lot-value">sold</span><span class="lot-price">&nbsp;</span>';
      } else {
        card.disabled = state.coins < lot.price || state.rack.length >= 10;
        card.innerHTML = `<span class="lot-letter">${lot.letter}</span>`
          + `<span class="lot-value">worth ${lot.value} pts</span>`
          + `<span class="lot-price">${lot.price} coins</span>`;
      }
      lots.appendChild(card);
    });
    el('restock').textContent = `restocks in ${Math.ceil(state.marketTimer)}s`;
  }

  function drawRack(state) {
    const rack = el('rack');
    rack.innerHTML = '';
    state.rack.forEach((letter, index) => {
      const tile = doc.createElement('button');
      tile.className = 'tile';
      tile.dataset.action = 'tile';
      tile.dataset.index = String(index);
      if (state.picked.includes(index)) tile.classList.add('picked');
      tile.innerHTML = `${letter}<span class="tile-value">${LETTER_VALUES[letter]}</span>`;
      rack.appendChild(tile);
    });
  }

  function drawWord(state) {
    const wordEl = el('word');
    wordEl.textContent = state.word;
    wordEl.classList.toggle('empty', state.word.length === 0);
    const pointsEl = el('word-points');
    if (state.word.length >= 3 && isWord(state.word)) {
      pointsEl.innerHTML = `<span class="pts">+${wordPoints(state.word)}</span>pts if sold`;
    } else if (state.word.length >= 3) {
      pointsEl.innerHTML = '<span class="pts">—</span>not in wordbook';
    } else {
      pointsEl.innerHTML = '';
    }
  }

  function drawMessage(state) {
    const message = el('message');
    message.textContent = state.message;
    message.className = 'message'
      + (state.result === RESULT_WORD ? ' good' : '')
      + ((state.result === RESULT_NOT_WORD || state.result === RESULT_TOO_SHORT) ? ' bad' : '');
  }

  function drawSold(state) {
    const list = el('sold-list');
    list.innerHTML = '';
    for (const entry of state.words.slice(-6).reverse()) {
      const item = doc.createElement('li');
      item.innerHTML = `<b>${entry.word}</b> — ${entry.points} pts`;
      list.appendChild(item);
    }
    if (state.words.length === 0) {
      const item = doc.createElement('li');
      item.textContent = 'Nothing sold yet — build a word and sell it.';
      list.appendChild(item);
    }
  }

  function drawEnd(state, best) {
    el('final-score').textContent = String(state.score);
    el('stat-words').textContent = String(state.words.length);
    el('stat-best').textContent = state.bestWord === '' ? '—' : `${state.bestWord} (${state.bestPoints} pts)`;
    el('stat-longest').textContent = state.longest === 0 ? '—' : `${state.longest} letters`;
    el('stat-coins').textContent = String(state.coins);
    el('stat-best-score').textContent = String(best);
  }

  /** Paint the whole page from `state`; `best` is the saved best score. */
  function draw(state, best) {
    for (const [phase, section] of Object.entries(screens)) {
      section.hidden = phase !== state.phase;
    }
    el('best-title').textContent = String(best);
    if (state.phase === PHASE_TITLE) return;
    if (state.phase === PHASE_OVER) {
      drawEnd(state, best);
      return;
    }
    const clock = el('screen-play').querySelector('.hud-clock');
    clock.classList.toggle('low', state.timeLeft <= 15);
    el('clock').textContent = clockText(state.timeLeft);
    el('clock-fill').style.width = `${(state.timeLeft / ROUND_SECONDS) * 100}%`;
    el('score').textContent = String(state.score);
    el('coins').textContent = String(state.coins);
    el('best-play').textContent = String(best);
    drawMarket(state);
    drawWord(state);
    drawRack(state);
    drawMessage(state);
    drawSold(state);
  }

  return { draw };
}
