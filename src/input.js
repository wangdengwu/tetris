const KEY_MAP = {
  ArrowLeft: 'LEFT',
  ArrowRight: 'RIGHT',
  ArrowDown: 'DOWN',
  ArrowUp: 'ROTATE',
  Space: 'HARD_DROP',
  KeyP: 'PAUSE',
  Enter: 'START',
};

function setupInput(onAction) {
  function handleKeydown(event) {
    const action = KEY_MAP[event.code];
    if (action) {
      event.preventDefault();
      onAction(action);
    }
  }

  document.addEventListener('keydown', handleKeydown);

  return function cleanup() {
    document.removeEventListener('keydown', handleKeydown);
  };
}

module.exports = { setupInput };
