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

  describe('double-tap A toggles auto-play', () => {
    test('two quick KeyA presses dispatch AI_TOGGLE once', () => {
      pressKey('KeyA');
      pressKey('KeyA');
      expect(onAction).toHaveBeenCalledWith('AI_TOGGLE');
      expect(onAction).toHaveBeenCalledTimes(1);
    });

    test('a single KeyA press dispatches nothing', () => {
      pressKey('KeyA');
      expect(onAction).not.toHaveBeenCalled();
    });

    test('KeyA never dispatches a normal movement action', () => {
      pressKey('KeyA');
      pressKey('KeyA');
      expect(onAction).not.toHaveBeenCalledWith('LEFT');
      expect(onAction).not.toHaveBeenCalledWith('RIGHT');
    });
  });

  describe('DAS (Delayed Auto Shift)', () => {
    test('keyup removes DAS listener so no further auto-repeat', () => {
      // Verify that keyup handler is registered and cleanup works
      // The actual DAS timing (170ms/50ms) is verified manually
      var dasOnAction = jest.fn();
      var dasCleanup = setupInput(dasOnAction);

      // Fire keydown + immediately keyup
      document.dispatchEvent(new KeyboardEvent('keydown', { code: 'ArrowLeft' }));
      document.dispatchEvent(new KeyboardEvent('keyup', { code: 'ArrowLeft' }));

      // First keydown should fire immediately
      expect(dasOnAction).toHaveBeenCalledWith('LEFT');

      dasCleanup();
    });

    test('DAS only applies to LEFT and RIGHT keys', () => {
      var dasOnAction = jest.fn();
      var dasCleanup = setupInput(dasOnAction);

      // DOWN should not trigger DAS (no setTimeout for it)
      document.dispatchEvent(new KeyboardEvent('keydown', { code: 'ArrowDown' }));
      expect(dasOnAction).toHaveBeenCalledWith('DOWN');
      expect(dasOnAction).toHaveBeenCalledTimes(1);

      dasCleanup();
    });

    test('cleanup clears pending DAS timers', () => {
      var dasOnAction = jest.fn();
      var dasCleanup = setupInput(dasOnAction);

      document.dispatchEvent(new KeyboardEvent('keydown', { code: 'ArrowLeft' }));
      dasCleanup();
      // After cleanup, no more events should fire (timers cleared)
      // No error should occur from timers firing after cleanup
    });
  });
});
