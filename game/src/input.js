// Input: clicks and keys, turned into actions the page hands to the game. It holds no
// game state of its own — it only reports what the player did.
export const ACTION_START = 'start';
export const ACTION_AGAIN = 'again';
export const ACTION_RESUME = 'resume';
export const ACTION_PAUSE = 'pause';
export const ACTION_SUBMIT = 'submit';
export const ACTION_CLEAR = 'clear';
export const ACTION_TILE = 'tile';
export const ACTION_MARKET = 'market';

/** Listen on the page; every action goes to `onAction` as { type, index }. */
export function createInput(doc, onAction) {
  doc.getElementById('app').addEventListener('click', (event) => {
    const target = event.target.closest('[data-action]');
    if (!target) return;
    const index = Number.parseInt(target.dataset.index ?? '', 10);
    onAction({ type: target.dataset.action, index: Number.isInteger(index) ? index : -1 });
  });

  doc.addEventListener('keydown', (event) => {
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    if (event.key === 'Enter') onAction({ type: ACTION_SUBMIT, index: -1 });
    else if (event.key === 'Backspace') {
      event.preventDefault();
      onAction({ type: 'backspace', index: -1 });
    } else if (event.key === 'p' || event.key === 'P') onAction({ type: ACTION_PAUSE, index: -1 });
    else if (/^[a-zA-Z]$/.test(event.key)) onAction({ type: 'letter', index: -1, letter: event.key });
  });
}
