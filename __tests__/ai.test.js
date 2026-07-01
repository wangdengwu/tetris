const { planMoves, columnHeights, aggregateHeight, countHoles, bumpiness } = require('../src/ai');
const { createBoard, lockPiece, getFullRows } = require('../src/board');
const { getShape } = require('../src/tetromino');
const { createPiece } = require('../src/piece');
const Game = require('../src/game');
const { createGame, startGame } = Game;

const VALID_ACTIONS = new Set(['LEFT', 'RIGHT', 'ROTATE', 'HARD_DROP']);

// Apply an AI action name to a game state via the Game reducer.
function applyAction(state, action) {
  switch (action) {
    case 'LEFT':
      return Game.moveLeft(state);
    case 'RIGHT':
      return Game.moveRight(state);
    case 'ROTATE':
      return Game.rotateCW(state);
    case 'HARD_DROP':
      return Game.hardDrop(state);
    default:
      throw new Error('unexpected action: ' + action);
  }
}

describe('board metrics', () => {
  test('aggregateHeight / countHoles / bumpiness on a crafted grid', () => {
    const grid = createBoard();
    grid[18][0] = '#fff'; // filled cell with an empty cell beneath it → 1 hole

    expect(columnHeights(grid)[0]).toBe(2); // top filled at row 18 → height 2
    expect(aggregateHeight(grid)).toBe(2);
    expect(countHoles(grid)).toBe(1);
    expect(bumpiness(grid)).toBe(2); // |2 - 0| between col0 and col1
  });

  test('empty board has zero everything', () => {
    const grid = createBoard();
    expect(aggregateHeight(grid)).toBe(0);
    expect(countHoles(grid)).toBe(0);
    expect(bumpiness(grid)).toBe(0);
  });
});

describe('planMoves', () => {
  test('returns a non-empty plan ending in HARD_DROP with only valid actions', () => {
    const grid = createBoard();
    const piece = createPiece('T');
    const moves = planMoves(grid, piece);

    expect(Array.isArray(moves)).toBe(true);
    expect(moves.length).toBeGreaterThan(0);
    expect(moves[moves.length - 1]).toBe('HARD_DROP');
    moves.forEach((m) => expect(VALID_ACTIONS.has(m)).toBe(true));
  });

  test('chooses the gap that completes a line', () => {
    const grid = createBoard();
    // Fill the bottom row except column 0 — dropping a DOT there clears the line.
    for (let x = 1; x < 10; x++) grid[19][x] = '#fff';

    const dot = createPiece('DOT'); // spawns at x = 4
    const moves = planMoves(grid, dot);

    // No rotation needed; slide left 4 to reach column 0, then drop.
    expect(moves).toEqual(['LEFT', 'LEFT', 'LEFT', 'LEFT', 'HARD_DROP']);

    // Sanity: replaying the chosen column really clears the row.
    const shape = getShape('DOT', 0);
    const locked = lockPiece(grid, shape, 0, 19, '#fff');
    expect(getFullRows(locked)).toContain(19);
  });
});

describe('auto-play end to end', () => {
  test('AI drives many pieces without topping out', () => {
    let state = startGame(createGame());

    for (let p = 0; p < 20 && state.phase === 'PLAYING'; p++) {
      const moves = planMoves(state.grid, state.piece);
      for (const move of moves) {
        state = applyAction(state, move);
        if (state.phase !== 'PLAYING' || !state.piece) break;
      }
    }

    expect(state.phase).toBe('PLAYING');
    expect(typeof state.lines).toBe('number');
    expect(state.score).toBeGreaterThanOrEqual(0);
  });
});
