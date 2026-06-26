// main.js — Browser entry point (relies on globals from bundle.js)
(function () {
  const Game = window.Game;
  const Renderer = window.Renderer;
  const Input = window.Input;

  const boardCanvas = document.getElementById('board');
  const boardCtx = boardCanvas.getContext('2d');
  const nextCanvas = document.getElementById('next-piece');
  const nextCtx = nextCanvas.getContext('2d');

  let state = Game.createGame();
  let lastTime = 0;
  let dropAccumulator = 0;
  let animationId = null;
  let pendingActions = [];

  function processAction(action) {
    if (action === 'START') {
      if (state.phase === 'IDLE' || state.phase === 'GAME_OVER') {
        state = Game.startGame(state);
        dropAccumulator = 0;
      }
      return;
    }

    if (action === 'PAUSE') {
      state = Game.pauseGame(state);
      return;
    }

    if (state.phase !== 'PLAYING') return;

    switch (action) {
      case 'LEFT':
        state = Game.moveLeft(state);
        break;
      case 'RIGHT':
        state = Game.moveRight(state);
        break;
      case 'DOWN':
        state = Game.tick(state);
        dropAccumulator = 0;
        break;
      case 'ROTATE':
        state = Game.rotateCW(state);
        break;
      case 'HARD_DROP':
        state = Game.hardDrop(state);
        dropAccumulator = 0;
        break;
    }
  }

  function gameLoop(timestamp) {
    if (lastTime === 0) lastTime = timestamp;
    const delta = timestamp - lastTime;
    lastTime = timestamp;

    // Process all pending actions
    while (pendingActions.length > 0) {
      processAction(pendingActions.shift());
    }

    // Gravity
    if (state.phase === 'PLAYING') {
      dropAccumulator += delta;
      while (dropAccumulator >= state.dropInterval) {
        dropAccumulator -= state.dropInterval;
        state = Game.tick(state);
      }
    }

    // Render
    Renderer.drawBoard(boardCtx, state.grid);
    if (state.piece && state.phase === 'PLAYING') {
      Renderer.drawPiece(boardCtx, state.piece);
    }
    if (state.nextType) {
      nextCtx.clearRect(0, 0, 120, 120);
      Renderer.drawNextPiece(nextCtx, state.nextType);
    }

    if (state.phase === 'IDLE') {
      Renderer.drawIdleOverlay(boardCtx);
    } else if (state.phase === 'GAME_OVER') {
      Renderer.drawGameOverOverlay(boardCtx, state.score);
    }

    Renderer.updateInfoPanel(state.score, state.level, state.lines);

    animationId = requestAnimationFrame(gameLoop);
  }

  function onAction(action) {
    pendingActions.push(action);
  }

  // Start
  const cleanup = Input.setupInput(onAction);
  lastTime = 0;
  animationId = requestAnimationFrame(gameLoop);

  // Expose for cleanup (useful for hot reload during dev)
  window.stopTetris = function () {
    if (animationId) cancelAnimationFrame(animationId);
    cleanup();
  };
})();
