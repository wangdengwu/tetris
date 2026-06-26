const { getShape } = require('./tetromino');
const { TETROMINOS } = require('./constants');

const CELL_SIZE = 30;
const COLS = 10;
const ROWS = 20;
const BOARD_WIDTH = COLS * CELL_SIZE; // 300
const BOARD_HEIGHT = ROWS * CELL_SIZE; // 600

function drawBoard(ctx, grid) {
  // Background
  ctx.fillStyle = '#111';
  ctx.fillRect(0, 0, BOARD_WIDTH, BOARD_HEIGHT);

  // Grid lines
  ctx.strokeStyle = '#222';
  ctx.lineWidth = 1;
  for (let x = 0; x <= COLS; x++) {
    ctx.beginPath();
    ctx.moveTo(x * CELL_SIZE, 0);
    ctx.lineTo(x * CELL_SIZE, BOARD_HEIGHT);
    ctx.stroke();
  }
  for (let y = 0; y <= ROWS; y++) {
    ctx.beginPath();
    ctx.moveTo(0, y * CELL_SIZE);
    ctx.lineTo(BOARD_WIDTH, y * CELL_SIZE);
    ctx.stroke();
  }

  // Filled cells
  for (let y = 0; y < ROWS; y++) {
    for (let x = 0; x < COLS; x++) {
      if (grid[y][x] !== null) {
        const color = grid[y][x];
        drawCell(ctx, x, y, color);
      }
    }
  }
}

function drawCell(ctx, x, y, color) {
  const px = x * CELL_SIZE;
  const py = y * CELL_SIZE;

  // Main fill
  ctx.fillStyle = color;
  ctx.fillRect(px + 1, py + 1, CELL_SIZE - 2, CELL_SIZE - 2);

  // Highlight border (top + left lighter)
  ctx.fillStyle = lighten(color, 40);
  ctx.fillRect(px + 1, py + 1, CELL_SIZE - 2, 2);
  ctx.fillRect(px + 1, py + 1, 2, CELL_SIZE - 2);

  // Shadow border (bottom + right darker)
  ctx.fillStyle = darken(color, 40);
  ctx.fillRect(px + 1, py + CELL_SIZE - 3, CELL_SIZE - 2, 2);
  ctx.fillRect(px + CELL_SIZE - 3, py + 1, 2, CELL_SIZE - 2);
}

function drawPiece(ctx, piece) {
  const shape = getShape(piece.type, piece.rotation);
  const color = TETROMINOS[piece.type].color;

  for (let r = 0; r < shape.length; r++) {
    for (let c = 0; c < shape[r].length; c++) {
      if (shape[r][c] === 0) continue;
      const bx = piece.x + c;
      const by = piece.y + r;
      if (by >= 0 && by < ROWS && bx >= 0 && bx < COLS) {
        drawCell(ctx, bx, by, color);
      }
    }
  }
}

function drawNextPiece(ctx, nextType) {
  const previewSize = 20;
  const shape = getShape(nextType, 0);
  const color = TETROMINOS[nextType].color;

  // Center the preview
  const shapeWidth = shape[0].length * previewSize;
  const shapeHeight = shape.length * previewSize;
  const offsetX = (120 - shapeWidth) / 2; // Preview area is 120px wide
  const offsetY = (120 - shapeHeight) / 2;

  for (let r = 0; r < shape.length; r++) {
    for (let c = 0; c < shape[r].length; c++) {
      if (shape[r][c] === 0) continue;
      const px = offsetX + c * previewSize;
      const py = offsetY + r * previewSize;

      ctx.fillStyle = color;
      ctx.fillRect(px + 1, py + 1, previewSize - 2, previewSize - 2);

      ctx.fillStyle = lighten(color, 40);
      ctx.fillRect(px + 1, py + 1, previewSize - 2, 2);
      ctx.fillRect(px + 1, py + 1, 2, previewSize - 2);

      ctx.fillStyle = darken(color, 40);
      ctx.fillRect(px + 1, py + previewSize - 3, previewSize - 2, 2);
      ctx.fillRect(px + previewSize - 3, py + 1, 2, previewSize - 2);
    }
  }
}

function drawIdleOverlay(ctx) {
  ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
  ctx.fillRect(0, 0, BOARD_WIDTH, BOARD_HEIGHT);

  ctx.fillStyle = '#fff';
  ctx.font = 'bold 28px monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('TETRIS', BOARD_WIDTH / 2, BOARD_HEIGHT / 2 - 30);

  ctx.font = '14px monospace';
  ctx.fillText('Press ENTER to start', BOARD_WIDTH / 2, BOARD_HEIGHT / 2 + 20);
}

function drawPauseOverlay(ctx) {
  ctx.fillStyle = 'rgba(0, 0, 0, 0.6)';
  ctx.fillRect(0, 0, BOARD_WIDTH, BOARD_HEIGHT);

  ctx.fillStyle = '#fff';
  ctx.font = 'bold 24px monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('PAUSED', BOARD_WIDTH / 2, BOARD_HEIGHT / 2);
}

function drawGameOverOverlay(ctx, score) {
  ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
  ctx.fillRect(0, 0, BOARD_WIDTH, BOARD_HEIGHT);

  ctx.fillStyle = '#f00';
  ctx.font = 'bold 24px monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('GAME OVER', BOARD_WIDTH / 2, BOARD_HEIGHT / 2 - 30);

  ctx.fillStyle = '#fff';
  ctx.font = '16px monospace';
  ctx.fillText('Score: ' + score, BOARD_WIDTH / 2, BOARD_HEIGHT / 2 + 10);
  ctx.fillText('Press ENTER to restart', BOARD_WIDTH / 2, BOARD_HEIGHT / 2 + 40);
}

function updateInfoPanel(score, level, lines) {
  const scoreEl = document.getElementById('score');
  const levelEl = document.getElementById('level');
  const linesEl = document.getElementById('lines');
  if (scoreEl) scoreEl.textContent = String(score);
  if (levelEl) levelEl.textContent = String(level);
  if (linesEl) linesEl.textContent = String(lines);
}

// Color utility helpers
function lighten(hex, amount) {
  return adjustColor(hex, amount);
}

function darken(hex, amount) {
  return adjustColor(hex, -amount);
}

function adjustColor(hex, amount) {
  const num = parseInt(hex.replace('#', ''), 16);
  const r = Math.min(255, Math.max(0, (num >> 16) + amount));
  const g = Math.min(255, Math.max(0, ((num >> 8) & 0x00ff) + amount));
  const b = Math.min(255, Math.max(0, (num & 0x0000ff) + amount));
  return '#' + ((r << 16) | (g << 8) | b).toString(16).padStart(6, '0');
}

module.exports = {
  drawBoard,
  drawPiece,
  drawNextPiece,
  drawIdleOverlay,
  drawGameOverOverlay,
  drawPauseOverlay,
  updateInfoPanel,
  BOARD_WIDTH,
  BOARD_HEIGHT,
  CELL_SIZE,
};
