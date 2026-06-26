const KEY_MAP = {
  ArrowLeft: 'LEFT',
  ArrowRight: 'RIGHT',
  ArrowDown: 'DOWN',
  ArrowUp: 'ROTATE',
  Space: 'HARD_DROP',
  KeyP: 'PAUSE',
  Enter: 'START',
};

const DAS_KEYS = ['LEFT', 'RIGHT'];
const DAS_DELAY = 170; // ms before auto-repeat starts
const DAS_RATE = 50; // ms between auto-repeats

function setupInput(onAction) {
  const dasState = {}; // action → { timer, interval }

  function handleKeydown(event) {
    const action = KEY_MAP[event.code];
    if (!action) return;
    event.preventDefault();

    onAction(action);

    // DAS for LEFT and RIGHT only
    if (DAS_KEYS.includes(action) && !dasState[action]) {
      const state = {};

      state.timer = setTimeout(() => {
        state.interval = setInterval(() => {
          onAction(action);
        }, DAS_RATE);
      }, DAS_DELAY);

      dasState[action] = state;
    }
  }

  function handleKeyup(event) {
    const action = KEY_MAP[event.code];
    if (!action) return;
    event.preventDefault();

    // Cancel DAS for this key
    if (dasState[action]) {
      clearTimeout(dasState[action].timer);
      clearInterval(dasState[action].interval);
      delete dasState[action];
    }
  }

  document.addEventListener('keydown', handleKeydown);
  document.addEventListener('keyup', handleKeyup);

  return function cleanup() {
    document.removeEventListener('keydown', handleKeydown);
    document.removeEventListener('keyup', handleKeyup);
    // Clean up any pending DAS timers
    Object.values(dasState).forEach((s) => {
      clearTimeout(s.timer);
      clearInterval(s.interval);
    });
  };
}

module.exports = { setupInput };
