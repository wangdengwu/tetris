const { setupInput } = require('../src/input');

// Mock requestAnimationFrame for DAS (not needed for slice 5, but module may reference it)
global.requestAnimationFrame = jest.fn((cb) => setTimeout(cb, 16));
global.cancelAnimationFrame = jest.fn((id) => clearTimeout(id));

describe('setupInput', () => {
  let onAction;
  let cleanup;

  beforeEach(() => {
    onAction = jest.fn();
    cleanup = setupInput(onAction);
  });

  afterEach(() => {
    if (cleanup) cleanup();
  });

  function pressKey(code) {
    document.dispatchEvent(new KeyboardEvent('keydown', { code }));
  }

  test('ArrowLeft dispatches LEFT', () => {
    pressKey('ArrowLeft');
    expect(onAction).toHaveBeenCalledWith('LEFT');
  });

  test('ArrowRight dispatches RIGHT', () => {
    pressKey('ArrowRight');
    expect(onAction).toHaveBeenCalledWith('RIGHT');
  });

  test('ArrowDown dispatches DOWN', () => {
    pressKey('ArrowDown');
    expect(onAction).toHaveBeenCalledWith('DOWN');
  });

  test('ArrowUp dispatches ROTATE', () => {
    pressKey('ArrowUp');
    expect(onAction).toHaveBeenCalledWith('ROTATE');
  });

  test('Space dispatches HARD_DROP', () => {
    pressKey('Space');
    expect(onAction).toHaveBeenCalledWith('HARD_DROP');
  });

  test('KeyP dispatches PAUSE', () => {
    pressKey('KeyP');
    expect(onAction).toHaveBeenCalledWith('PAUSE');
  });

  test('Enter dispatches START', () => {
    pressKey('Enter');
    expect(onAction).toHaveBeenCalledWith('START');
  });

  test('cleanup removes event listener', () => {
    cleanup();
    onAction.mockClear();
    pressKey('ArrowLeft');
    expect(onAction).not.toHaveBeenCalled();
  });

  test('unknown keys do not dispatch', () => {
    pressKey('KeyQ');
    expect(onAction).not.toHaveBeenCalled();
  });
});
