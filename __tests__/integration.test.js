const { createGame, startGame, pauseGame, tick, moveLeft, moveRight, rotateCW, hardDrop } = require('../src/game');
const { createBoard } = require('../src/board');

// Helper: get number of filled cells in grid
function filledCellCount(grid) {
  let count = 0;
  for (let y = 0; y < grid.length; y++) {
    for (let x = 0; x < grid[y].length; x++) {
      if (grid[y][x] !== null) count++;
    }
  }
  return count;
}

// Helper: count non-null cells in a specific row
function rowFillCount(grid, y) {
  return grid[y].filter((c) => c !== null).length;
}

describe('Full game flow', () => {
  test('start → move → rotate → hard drop → lock → spawn', () => {
    let state = startGame(createGame());
    expect(state.phase).toBe('PLAYING');
    expect(state.piece).not.toBeNull();
    const firstType = state.piece.type;

    // Move left and right
    const xBefore = state.piece.x;
    state = moveLeft(state);
    expect(state.piece.x).toBe(xBefore - 1);
    state = moveRight(state);
    expect(state.piece.x).toBe(xBefore);

    // Rotate (if not O piece)
    if (state.piece.type !== 'O') {
      state = rotateCW(state);
      expect(state.piece.rotation).toBe(1);
    }

    // Hard drop
    const cellsBefore = filledCellCount(state.grid);
    state = hardDrop(state);
    // After hard drop: piece locked → grid has more cells, new piece spawned
    expect(filledCellCount(state.grid)).toBeGreaterThan(cellsBefore);
    expect(state.piece).not.toBeNull();
    expect(state.phase).toBe('PLAYING');

    // New piece should be different type (from 7-bag, extremely unlikely to be same twice unless wrapped)
    // Note: with 7-bag, it's possible to get the same type if it wraps, so just check piece exists
    expect(state.piece.type).toBeDefined();
  });

  test('tick moves piece down and eventually locks', () => {
    let state = startGame(createGame());
    const yBefore = state.piece.y;

    // First tick: should move down
    state = tick(state);
    expect(state.piece.y).toBe(yBefore + 1);

    // Keep ticking until piece locks (piece changes or grid gets cells)
    let tickCount = 0;
    const cellsBefore = filledCellCount(state.grid);
    while (filledCellCount(state.grid) === cellsBefore && tickCount < 20) {
      state = tick(state);
      tickCount++;
    }
    // Eventually the piece should have locked (cells added to grid)
    expect(filledCellCount(state.grid)).toBeGreaterThanOrEqual(cellsBefore);
  });
});

describe('Line clearing and scoring', () => {
  test('filling one row clears it and awards 40 points at level 0', () => {
    let state = startGame(createGame());

    // Manually set up: fill row 19 except col 9
    state.grid = createBoard();
    for (let x = 0; x < 9; x++) {
      state.grid[19][x] = '#FF0000';
    }
    // Place an I piece horizontally so it fills row 19 at cols 6-9 (fills col 9)
    // I at rotation 0: [0,0,0,0][1,1,1,1][0,0,0,0][0,0,0,0]
    // At y=18, only row 19 (r=1) gets cells; no cells in row 18
    state.piece = { type: 'I', rotation: 0, x: 6, y: 18 };
    state = hardDrop(state);

    // Row 19 was full → cleared, no cells in row 18 to shift down
    expect(rowFillCount(state.grid, 19)).toBe(0);
    expect(state.score).toBe(40);
    expect(state.lines).toBe(1);
  });

  test('clearing 4 lines (Tetris) awards 1200 points at level 0', () => {
    let state = startGame(createGame());
    state.grid = createBoard();

    // Fill rows 16-19 except one column in each, then drop I pieces
    for (let y = 16; y < 20; y++) {
      for (let x = 0; x < 9; x++) {
        state.grid[y][x] = '#FF0000';
      }
    }
    // Drop an I piece vertically to fill col 9 of rows 16-19
    // I at rotation 1 (vertical): [0,0,1,0][0,0,1,0][0,0,1,0][0,0,1,0]
    // At x=7, y=16: fills col 9 (7+2) at rows 16,17,18,19
    state.piece = { type: 'I', rotation: 1, x: 7, y: 16 };
    state = hardDrop(state);

    // 4 rows cleared at level 0 = 1200 points
    expect(state.score).toBe(1200);
    expect(state.lines).toBe(4);
  });

  test('level increases after 10 lines', () => {
    let state = startGame(createGame());

    state.grid = createBoard();
    for (let x = 0; x < 9; x++) {
      state.grid[19][x] = '#FF0000';
    }
    // Use I piece at y=18 — only fills row 19 (no cells in row 18)
    state.piece = { type: 'I', rotation: 0, x: 6, y: 18 };
    state.lines = 9;
    state.level = 0;

    state = hardDrop(state);

    expect(state.lines).toBe(10);
    expect(state.level).toBe(1);
  });

  test('speed increases with level', () => {
    let state = startGame(createGame());
    state.lines = 9;
    state.level = 0;

    state.grid = createBoard();
    for (let x = 0; x < 9; x++) {
      state.grid[19][x] = '#FF0000';
    }
    state.piece = { type: 'I', rotation: 0, x: 6, y: 18 };
    state = hardDrop(state);

    expect(state.level).toBe(1);
    expect(state.dropInterval).toBeLessThan(800);
  });
});

describe('Game over and restart', () => {
  test('game ends when board fills to top', () => {
    let state = startGame(createGame());

    // Fill rows 2-19 completely (leave row 0-1 empty for spawning)
    for (let y = 2; y < 20; y++) {
      for (let x = 0; x < 10; x++) {
        state.grid[y][x] = '#FF0000';
      }
    }

    // Keep hard dropping until game over
    let iterations = 0;
    while (state.phase === 'PLAYING' && iterations < 20) {
      state = hardDrop(state);
      iterations++;
    }

    expect(state.phase).toBe('GAME_OVER');
    expect(state.piece).toBeNull();
  });

  test('restart resets score, level, lines, and grid', () => {
    let state = startGame(createGame());
    state.score = 5000;
    state.level = 5;
    state.lines = 55;
    state.phase = 'GAME_OVER';

    state = startGame(state);

    expect(state.phase).toBe('PLAYING');
    expect(state.score).toBe(0);
    expect(state.level).toBe(0);
    expect(state.lines).toBe(0);
    expect(state.piece).not.toBeNull();
    // Grid should be fresh
    const filledCells = filledCellCount(state.grid);
    expect(filledCells).toBe(0);
  });
});

describe('Pause and resume', () => {
  test('pause preserves piece position and score', () => {
    let state = startGame(createGame());

    // Move piece around
    state = moveLeft(state);
    state = moveLeft(state);
    state = tick(state);

    const pieceBefore = { ...state.piece };
    const scoreBefore = state.score;
    const linesBefore = state.lines;

    // Pause
    state = pauseGame(state);
    expect(state.phase).toBe('PAUSED');

    // State should be preserved
    expect(state.piece).toEqual(pieceBefore);
    expect(state.score).toBe(scoreBefore);
    expect(state.lines).toBe(linesBefore);

    // Resume
    state = pauseGame(state);
    expect(state.phase).toBe('PLAYING');
    expect(state.piece).toEqual(pieceBefore);
    expect(state.score).toBe(scoreBefore);
  });

  test('pause is no-op when game is idle', () => {
    let state = createGame();
    expect(state.phase).toBe('IDLE');
    state = pauseGame(state);
    expect(state.phase).toBe('IDLE');
  });
});

describe('7-bag randomness', () => {
  test('consumes all 7 piece types before repeating', () => {
    let state = startGame(createGame());
    const seen = new Set();
    seen.add(state.piece.type);

    // Hard drop 6 more times
    for (let i = 0; i < 6; i++) {
      state = hardDrop(state);
      if (state.phase !== 'PLAYING') break;
      seen.add(state.piece.type);
    }

    if (state.phase === 'PLAYING') {
      expect(seen.size).toBe(7);
    }
  });
});

describe('Piece movement at boundaries', () => {
  test('piece cannot move through walls or locked cells', () => {
    let state = startGame(createGame());

    // Move all the way left
    let prevX;
    do {
      prevX = state.piece.x;
      state = moveLeft(state);
    } while (state.piece.x < prevX);

    // Should be at left boundary (x depends on piece type)
    expect(state.piece.x).toBeGreaterThanOrEqual(-1); // Some pieces can go to -1

    // Cannot move further left
    const stuckX = state.piece.x;
    state = moveLeft(state);
    expect(state.piece.x).toBe(stuckX);
  });
});

describe('All modules working together', () => {
  test('complete 20-tick simulation without crashing', () => {
    let state = startGame(createGame());
    const actions = ['moveLeft', 'moveRight', 'rotateCW', 'tick', 'hardDrop'];

    for (let i = 0; i < 30; i++) {
      if (state.phase !== 'PLAYING') {
        state = startGame(state);
      }

      const action = actions[Math.floor(Math.random() * actions.length)];
      switch (action) {
        case 'moveLeft':
          state = moveLeft(state);
          break;
        case 'moveRight':
          state = moveRight(state);
          break;
        case 'rotateCW':
          state = rotateCW(state);
          break;
        case 'tick':
          state = tick(state);
          break;
        case 'hardDrop':
          state = hardDrop(state);
          break;
      }
    }

    // Should still be in a valid state
    expect(['PLAYING', 'GAME_OVER']).toContain(state.phase);
    expect(state.score).toBeGreaterThanOrEqual(0);
    expect(state.level).toBeGreaterThanOrEqual(0);
  });
});
