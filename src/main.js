// main.js — Browser entry point (relies on globals from bundle.js)
(function () {
  var Game = window.Game;
  var Renderer = window.Renderer;
  var Input = window.Input;

  var boardCanvas = document.getElementById('board');
  var boardCtx = boardCanvas.getContext('2d');
  var nextCanvas = document.getElementById('next-piece');
  var nextCtx = nextCanvas.getContext('2d');

  var state = Game.createGame();
  var lastTime = 0;
  var dropAccumulator = 0;
  var animationId = null;
  var pendingActions = [];

  // Animation state
  var animatingRows = null;
  var animFlashOn = true;
  var animTimer = 0;
  var animFlashCount = 0;
  var FLASH_DURATION = 80; // ms per on/off state
  var FLASH_COUNT = 3; // number of on-off cycles

  function startLineClearAnimation(rows) {
    animatingRows = rows;
    animFlashOn = true;
    animTimer = 0;
    animFlashCount = 0;
  }

  function stopAnimation() {
    animatingRows = null;
  }

  function updateAnimation(delta) {
    animTimer += delta;
    if (animTimer >= FLASH_DURATION) {
      animTimer -= FLASH_DURATION;
      animFlashOn = !animFlashOn;
      if (!animFlashOn) {
        animFlashCount++;
      }
      if (animFlashCount >= FLASH_COUNT) {
        // Animation complete
        state = Game.clearAndSpawn(state);
        stopAnimation();
      }
    }
  }

  function processAction(action) {
    if (action === 'START') {
      if (state.phase === 'IDLE' || state.phase === 'GAME_OVER') {
        state = Game.startGame(state);
        dropAccumulator = 0;
        stopAnimation();
      }
      return;
    }

    if (action === 'PAUSE') {
      if (state.phase === 'PLAYING' || state.phase === 'PAUSED') {
        state = Game.pauseGame(state);
      }
      return;
    }

    // Block game actions during animation or non-PLAYING
    if (animatingRows || state.phase !== 'PLAYING') return;

    switch (action) {
      case 'LEFT':
        state = Game.moveLeft(state);
        break;
      case 'RIGHT':
        state = Game.moveRight(state);
        break;
      case 'DOWN':
        doGravity();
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

  // Gravity: move piece down; if blocked, lock and check for line clear
  function doGravity() {
    if (!state.piece || state.phase !== 'PLAYING') return;

    // Use the Piece module directly to check if piece can move down
    var moved = window.Piece.moveDown(state.piece, state.grid);
    if (moved !== null) {
      state = Object.assign({}, state, { piece: moved });
      return;
    }

    // Piece is blocked — lock it and check for full rows
    state = Game.lockPieceOnGrid(state);
    var fullRows = state._fullRows || [];

    if (fullRows.length > 0) {
      startLineClearAnimation(fullRows);
    } else {
      state = Game.clearAndSpawn(state);
    }
  }

  function gameLoop(timestamp) {
    if (lastTime === 0) lastTime = timestamp;
    var delta = timestamp - lastTime;
    lastTime = timestamp;

    // Cap delta to avoid spiral on tab switch
    if (delta > 200) delta = 16;

    // Process pending actions
    while (pendingActions.length > 0) {
      processAction(pendingActions.shift());
    }

    // Update line-clear animation
    if (animatingRows) {
      updateAnimation(delta);
    }

    // Gravity
    if (state.phase === 'PLAYING' && !animatingRows) {
      dropAccumulator += delta;
      while (dropAccumulator >= state.dropInterval) {
        dropAccumulator -= state.dropInterval;
        doGravity();
        if (animatingRows) break; // pause gravity during animation
      }
    }

    // Render
    boardCtx.clearRect(0, 0, Renderer.BOARD_WIDTH, Renderer.BOARD_HEIGHT);
    Renderer.drawBoard(boardCtx, state.grid);

    // Flash overlay on animating rows
    if (animatingRows && animFlashOn) {
      boardCtx.fillStyle = '#fff';
      animatingRows.forEach(function (y) {
        boardCtx.fillRect(0, y * Renderer.CELL_SIZE, Renderer.BOARD_WIDTH, Renderer.CELL_SIZE);
      });
    }

    // Active piece
    if (state.piece && state.phase === 'PLAYING' && !animatingRows) {
      Renderer.drawPiece(boardCtx, state.piece);
    }

    // Overlays
    if (state.phase === 'IDLE') {
      Renderer.drawIdleOverlay(boardCtx);
    } else if (state.phase === 'PAUSED') {
      Renderer.drawPauseOverlay(boardCtx);
    } else if (state.phase === 'GAME_OVER') {
      Renderer.drawGameOverOverlay(boardCtx, state.score);
    }

    // Next piece preview
    if (state.nextType) {
      nextCtx.clearRect(0, 0, 120, 120);
      Renderer.drawNextPiece(nextCtx, state.nextType);
    }

    Renderer.updateInfoPanel(state.score, state.level, state.lines);

    animationId = requestAnimationFrame(gameLoop);
  }

  function onAction(action) {
    pendingActions.push(action);
  }

  var cleanup = Input.setupInput(onAction);
  lastTime = 0;
  animationId = requestAnimationFrame(gameLoop);

  window.stopTetris = function () {
    if (animationId) cancelAnimationFrame(animationId);
    cleanup();
  };
})();
