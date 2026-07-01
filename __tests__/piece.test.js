const { createBoard } = require('../src/board');
const {
  createPiece,
  moveLeft,
  moveRight,
  moveDown,
  rotateCW,
  hardDrop,
  getGhostY,
} = require('../src/piece');

// Helper: create a piece and verify its structure
function expectValidPiece(piece, expectedType) {
  expect(piece).toHaveProperty('type', expectedType);
  expect(piece).toHaveProperty('rotation', 0);
  expect(piece).toHaveProperty('x');
  expect(piece).toHaveProperty('y');
  expect(typeof piece.x).toBe('number');
  expect(typeof piece.y).toBe('number');
}

describe('createPiece', () => {
  test('creates a T piece at spawn position', () => {
    const piece = createPiece('T');
    expectValidPiece(piece, 'T');
    expect(piece.x).toBe(3);
    expect(piece.y).toBe(0);
  });

  test('creates an I piece at spawn position', () => {
    const piece = createPiece('I');
    expectValidPiece(piece, 'I');
    expect(piece.x).toBe(3);
    expect(piece.y).toBe(0);
  });

  test('creates an O piece at spawn position', () => {
    const piece = createPiece('O');
    expectValidPiece(piece, 'O');
    expect(piece.x).toBe(4);
    expect(piece.y).toBe(0);
  });

  test('each piece type can be created', () => {
    ['I', 'O', 'T', 'S', 'Z', 'J', 'L', 'DOT'].forEach((type) => {
      const piece = createPiece(type);
      expectValidPiece(piece, type);
    });
  });
});

describe('moveLeft', () => {
  test('shifts piece left by 1 from spawn', () => {
    const grid = createBoard();
    const piece = createPiece('T');
    const moved = moveLeft(piece, grid);
    expect(moved.x).toBe(2);
    expect(moved.y).toBe(piece.y);
    expect(moved.type).toBe(piece.type);
  });

  test('stops at left boundary (x=0)', () => {
    const grid = createBoard();
    const piece = { type: 'O', rotation: 0, x: 0, y: 10 };
    const moved = moveLeft(piece, grid);
    expect(moved.x).toBe(0); // unchanged
    expect(moved).toEqual(piece);
  });

  test('stops when blocked by filled cells on the left', () => {
    const grid = createBoard();
    grid[10][2] = '#FF0000'; // cell to the left of piece
    const piece = { type: 'O', rotation: 0, x: 3, y: 10 };
    const moved = moveLeft(piece, grid);
    expect(moved.x).toBe(3); // unchanged, blocked
  });

  test('does not mutate input piece', () => {
    const grid = createBoard();
    const piece = createPiece('T');
    const original = { ...piece };
    moveLeft(piece, grid);
    expect(piece).toEqual(original);
  });
});

describe('moveRight', () => {
  test('shifts piece right by 1 from spawn', () => {
    const grid = createBoard();
    const piece = createPiece('T');
    const moved = moveRight(piece, grid);
    expect(moved.x).toBe(4);
  });

  test('stops at right boundary for 3-wide piece (x+width=10)', () => {
    const grid = createBoard();
    const piece = { type: 'T', rotation: 0, x: 7, y: 10 }; // T is 3 wide → cols 7,8,9 fits
    const moved = moveRight(piece, grid);
    expect(moved.x).toBe(7); // unchanged: 8+3=11 > 10
  });

  test('stops when blocked by filled cells on the right', () => {
    const grid = createBoard();
    grid[10][6] = '#FF0000'; // O piece at x=4 → right side at col 5, blocked cell at col 6
    const piece = { type: 'O', rotation: 0, x: 4, y: 10 };
    const moved = moveRight(piece, grid);
    expect(moved.x).toBe(4); // unchanged
  });

  test('does not mutate input piece', () => {
    const grid = createBoard();
    const piece = createPiece('T');
    const original = { ...piece };
    moveRight(piece, grid);
    expect(piece).toEqual(original);
  });
});

describe('moveDown', () => {
  test('shifts piece down by 1', () => {
    const grid = createBoard();
    const piece = createPiece('T');
    const moved = moveDown(piece, grid);
    expect(moved).not.toBeNull();
    expect(moved.y).toBe(1);
    expect(moved.x).toBe(piece.x);
  });

  test('returns null when piece hits the bottom', () => {
    const grid = createBoard();
    const piece = { type: 'O', rotation: 0, x: 4, y: 18 }; // O is 2 tall, y=18+2=20 → bottom
    const result = moveDown(piece, grid);
    expect(result).toBeNull();
  });

  test('returns null when piece lands on filled cells', () => {
    const grid = createBoard();
    grid[11][4] = '#FF0000'; // Cell directly below O piece
    grid[11][5] = '#FF0000';
    const piece = { type: 'O', rotation: 0, x: 4, y: 10 };
    const result = moveDown(piece, grid);
    expect(result).toBeNull();
  });

  test('does not mutate input piece', () => {
    const grid = createBoard();
    const piece = createPiece('T');
    const original = { ...piece };
    moveDown(piece, grid);
    expect(piece).toEqual(original);
  });
});

describe('rotateCW', () => {
  test('rotates piece clockwise (increments rotation mod 4)', () => {
    const grid = createBoard();
    const piece = createPiece('T');
    const rotated = rotateCW(piece, grid);
    expect(rotated.rotation).toBe(1);
    expect(rotated.type).toBe(piece.type);
    expect(rotated.x).toBe(piece.x);
    expect(rotated.y).toBe(piece.y);
  });

  test('rotation 3 wraps to 0', () => {
    const grid = createBoard();
    const piece = { type: 'T', rotation: 3, x: 3, y: 5 };
    const rotated = rotateCW(piece, grid);
    expect(rotated.rotation).toBe(0);
  });

  test('returns unchanged piece when rotation blocked by wall', () => {
    const grid = createBoard();
    // I piece vertical at x=7: rotation to horizontal extends to col 10 (out of bounds)
    const piece = { type: 'I', rotation: 1, x: 7, y: 5 };
    const rotated = rotateCW(piece, grid);
    expect(rotated).toEqual(piece);
  });

  test('returns unchanged piece when rotation blocked by filled cells', () => {
    const grid = createBoard();
    // Fill cells that would be occupied after rotation
    grid[4][4] = '#FF0000';
    grid[5][4] = '#FF0000';
    const piece = { type: 'T', rotation: 0, x: 3, y: 4 };
    // Rotating T would place a cell at row 4, col 4 (blocked)
    const rotated = rotateCW(piece, grid);
    expect(rotated).toEqual(piece);
  });

  test('O piece rotation returns same piece (it is symmetric)', () => {
    const grid = createBoard();
    const piece = { type: 'O', rotation: 0, x: 4, y: 5 };
    const rotated = rotateCW(piece, grid);
    expect(rotated.rotation).toBe(0); // O rotation is a no-op structurally, but we still count it? Or keep at 0.
    // Behavior decision: O piece rotation is a no-op since it's symmetric
    expect(rotated).toEqual(piece);
  });

  test('does not mutate input piece', () => {
    const grid = createBoard();
    const piece = createPiece('T');
    const original = { ...piece };
    rotateCW(piece, grid);
    expect(piece).toEqual(original);
  });
});

describe('hardDrop', () => {
  test('drops piece to bottom of empty board', () => {
    const grid = createBoard();
    const piece = createPiece('O'); // 2 tall, spawns at y=0
    const { piece: dropped, dropDistance } = hardDrop(piece, grid);
    // O at x=4, y=0 → drops to y=18 (fits 2 rows at 18,19)
    expect(dropped.y).toBe(18);
    expect(dropDistance).toBe(18);
  });

  test('drops piece onto existing stack', () => {
    const grid = createBoard();
    // Create a stack at the bottom
    for (let x = 0; x < 10; x++) {
      grid[19][x] = '#FF0000';
    }
    const piece = createPiece('O'); // 2 tall
    const { piece: dropped, dropDistance } = hardDrop(piece, grid);
    // O piece should land on top of row 19, so at y=17 (occupies rows 17,18)
    expect(dropped.y).toBe(17);
    expect(dropDistance).toBe(17);
  });

  test('returns 0 drop distance if piece is already at bottom', () => {
    const grid = createBoard();
    const piece = { type: 'O', rotation: 0, x: 4, y: 18 }; // Already at bottom
    const { piece: dropped, dropDistance } = hardDrop(piece, grid);
    expect(dropped.y).toBe(18);
    expect(dropDistance).toBe(0);
  });

  test('does not mutate input piece', () => {
    const grid = createBoard();
    const piece = createPiece('T');
    const original = { ...piece };
    hardDrop(piece, grid);
    expect(piece).toEqual(original);
  });

  test('returns new piece object', () => {
    const grid = createBoard();
    const piece = createPiece('T');
    const { piece: dropped } = hardDrop(piece, grid);
    expect(dropped).not.toBe(piece);
  });
});

describe('getGhostY', () => {
  test('returns bottom y for empty board', () => {
    const grid = createBoard();
    const piece = createPiece('O');
    const ghostY = getGhostY(piece, grid);
    expect(ghostY).toBe(18);
  });

  test('returns y above filled cells', () => {
    const grid = createBoard();
    for (let x = 0; x < 10; x++) {
      grid[19][x] = '#FF0000';
    }
    const piece = createPiece('O');
    const ghostY = getGhostY(piece, grid);
    expect(ghostY).toBe(17);
  });

  test('returns current y if piece cannot move down', () => {
    const grid = createBoard();
    const piece = { type: 'O', rotation: 0, x: 4, y: 18 };
    const ghostY = getGhostY(piece, grid);
    expect(ghostY).toBe(18);
  });
});
