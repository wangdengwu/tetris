const { isValidPosition, lockPiece, getFullRows, clearRows } = require('./board');
const { getShape } = require('./tetromino');
const { getGhostY } = require('./piece');
const { TETROMINOS } = require('./constants');

const ROWS = 20;
const COLS = 10;

// El-Tetris heuristic weights (Pierre Dellacherie-style, tuned).
const W_AGG_HEIGHT = -0.510066;
const W_LINES = 0.760666;
const W_HOLES = -0.35663;
const W_BUMPINESS = -0.184483;

// Height of each column = distance from the highest filled cell to the floor.
function columnHeights(grid) {
  const heights = new Array(COLS).fill(0);
  for (let x = 0; x < COLS; x++) {
    for (let y = 0; y < ROWS; y++) {
      if (grid[y][x] !== null) {
        heights[x] = ROWS - y;
        break;
      }
    }
  }
  return heights;
}

function aggregateHeight(grid) {
  return columnHeights(grid).reduce((sum, h) => sum + h, 0);
}

// A hole is an empty cell with at least one filled cell somewhere above it in the same column.
function countHoles(grid) {
  let holes = 0;
  for (let x = 0; x < COLS; x++) {
    let seenFilled = false;
    for (let y = 0; y < ROWS; y++) {
      if (grid[y][x] !== null) {
        seenFilled = true;
      } else if (seenFilled) {
        holes++;
      }
    }
  }
  return holes;
}

// Sum of absolute height differences between adjacent columns.
function bumpiness(grid) {
  const heights = columnHeights(grid);
  let total = 0;
  for (let x = 0; x < COLS - 1; x++) {
    total += Math.abs(heights[x] - heights[x + 1]);
  }
  return total;
}

function scoreGrid(grid, lines) {
  return (
    W_AGG_HEIGHT * aggregateHeight(grid) +
    W_LINES * lines +
    W_HOLES * countHoles(grid) +
    W_BUMPINESS * bumpiness(grid)
  );
}

// Enumerate every (rotation, x) landing for `piece` on `grid`, score each resulting
// board, and return the ordered action names that reach the best one, ending in HARD_DROP.
// Actions are applied as: rotate first, then shift horizontally, then hard drop — which
// matches how main.js feeds actions back through the Game reducer.
function planMoves(grid, piece) {
  const color = TETROMINOS[piece.type].color;
  let best = null; // { score, rotation, x }

  for (let rotation = 0; rotation < 4; rotation++) {
    const shape = getShape(piece.type, rotation);

    for (let x = -2; x <= COLS; x++) {
      // The piece must be placeable at the spawn row for the rotate-then-shift plan to reach it.
      if (!isValidPosition(grid, shape, x, 0)) continue;

      const ghostY = getGhostY({ type: piece.type, rotation, x, y: 0 }, grid);
      const locked = lockPiece(grid, shape, x, ghostY, color);
      const fullRows = getFullRows(locked);
      const cleared = clearRows(locked, fullRows);
      const score = scoreGrid(cleared, fullRows.length);

      if (best === null || score > best.score) {
        best = { score, rotation, x };
      }
    }
  }

  if (best === null) {
    // No legal placement found (should not happen mid-game) — just drop in place.
    return ['HARD_DROP'];
  }

  const moves = [];
  for (let i = 0; i < best.rotation; i++) moves.push('ROTATE');
  const dx = best.x - piece.x;
  for (let i = 0; i < dx; i++) moves.push('RIGHT');
  for (let i = 0; i < -dx; i++) moves.push('LEFT');
  moves.push('HARD_DROP');
  return moves;
}

module.exports = {
  planMoves,
  columnHeights,
  aggregateHeight,
  countHoles,
  bumpiness,
};
