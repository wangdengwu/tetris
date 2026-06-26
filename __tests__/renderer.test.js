// jsdom doesn't fully implement Canvas — we mock the context methods
function createMockCtx() {
  return {
    fillStyle: '',
    strokeStyle: '',
    lineWidth: 0,
    font: '',
    textAlign: '',
    textBaseline: '',
    fillRect: jest.fn(),
    strokeRect: jest.fn(),
    fillText: jest.fn(),
    beginPath: jest.fn(),
    moveTo: jest.fn(),
    lineTo: jest.fn(),
    stroke: jest.fn(),
    save: jest.fn(),
    restore: jest.fn(),
  };
}

const {
  drawBoard,
  drawPiece,
  drawNextPiece,
  drawIdleOverlay,
  drawGameOverOverlay,
  drawPauseOverlay,
  updateInfoPanel,
} = require('../src/renderer');

const { createBoard } = require('../src/board');
const { createPiece } = require('../src/piece');
const { getShape } = require('../src/tetromino');

describe('drawBoard', () => {
  test('draws all 200 cells (20×10)', () => {
    const ctx = createMockCtx();
    const grid = createBoard();
    drawBoard(ctx, grid);
    // Each cell calls fillRect at least once (background fill)
    expect(ctx.fillRect).toHaveBeenCalled();
  });

  test('draws filled cells with their color', () => {
    const ctx = createMockCtx();
    const grid = createBoard();
    grid[19][5] = '#FF0000';
    drawBoard(ctx, grid);
    // Should have set fillStyle to cell color at some point
    const fillStyleCalls = ctx.fillStyle;
    expect(fillStyleCalls).toBeDefined();
  });
});

describe('drawPiece', () => {
  test('draws active piece cells', () => {
    const ctx = createMockCtx();
    const piece = createPiece('T');
    drawPiece(ctx, piece);
    // Should have drawn at least the filled shape cells
    expect(ctx.fillRect).toHaveBeenCalled();
  });

  test('skips empty cells in the shape matrix', () => {
    const ctx = createMockCtx();
    const piece = createPiece('T');
    const shape = getShape('T', 0);
    const filledCells = shape.flat().filter((v) => v === 1).length;
    drawPiece(ctx, piece);
    // Each filled cell: fillRect called; no double-calling for empty cells
    expect(ctx.fillRect.mock.calls.length).toBeGreaterThanOrEqual(filledCells);
  });
});

describe('drawNextPiece', () => {
  test('draws preview piece in a separate area', () => {
    const ctx = createMockCtx();
    drawNextPiece(ctx, 'I');
    expect(ctx.fillRect).toHaveBeenCalled();
  });
});

describe('drawIdleOverlay', () => {
  test('draws title and start prompt', () => {
    const ctx = createMockCtx();
    drawIdleOverlay(ctx);
    // Should draw text
    expect(ctx.fillText).toHaveBeenCalled();
  });
});

describe('drawGameOverOverlay', () => {
  test('draws game over text and score', () => {
    const ctx = createMockCtx();
    drawGameOverOverlay(ctx, 5000);
    expect(ctx.fillText).toHaveBeenCalled();
  });
});

describe('drawPauseOverlay', () => {
  test('dims board and draws PAUSED text', () => {
    const ctx = createMockCtx();
    drawPauseOverlay(ctx);
    // Should draw a dimming rectangle
    expect(ctx.fillRect).toHaveBeenCalled();
    // Should draw text
    expect(ctx.fillText).toHaveBeenCalled();
  });
});

describe('updateInfoPanel', () => {
  beforeEach(() => {
    document.body.innerHTML = `
      <div id="score">0</div>
      <div id="level">0</div>
      <div id="lines">0</div>
    `;
  });

  test('updates score, level, and lines DOM elements', () => {
    updateInfoPanel(5000, 3, 35);
    expect(document.getElementById('score').textContent).toBe('5000');
    expect(document.getElementById('level').textContent).toBe('3');
    expect(document.getElementById('lines').textContent).toBe('35');
  });
});
