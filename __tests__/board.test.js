const {
  createBoard,
  isValidPosition,
  lockPiece,
  getFullRows,
  clearRows,
  clearFullRows,
} = require('../src/board');

describe('createBoard', () => {
  test('returns a 20x10 grid filled with null', () => {
    const grid = createBoard();
    expect(grid.length).toBe(20);
    grid.forEach((row) => {
      expect(row.length).toBe(10);
      row.forEach((cell) => {
        expect(cell).toBeNull();
      });
    });
  });
});

describe('isValidPosition', () => {
  test('returns true for shape in empty grid at origin', () => {
    const grid = createBoard();
    const shape = [
      [1, 1],
      [1, 1],
    ]; // O piece
    expect(isValidPosition(grid, shape, 4, 0)).toBe(true);
  });

  test('returns false when shape exceeds left boundary', () => {
    const grid = createBoard();
    const shape = [[1, 1, 1]];
    expect(isValidPosition(grid, shape, -1, 0)).toBe(false);
  });

  test('returns false when shape exceeds right boundary', () => {
    const grid = createBoard();
    const shape = [[1, 1, 1]];
    // 3-wide shape at x=8 → columns 8,9,10; col 10 is out of bounds
    expect(isValidPosition(grid, shape, 8, 0)).toBe(false);
  });

  test('returns false when shape exceeds bottom boundary', () => {
    const grid = createBoard();
    const shape = [[1]];
    expect(isValidPosition(grid, shape, 0, 20)).toBe(false);
  });

  test('returns true when shape is at the bottom edge (y=19 for height 1)', () => {
    const grid = createBoard();
    const shape = [[1]];
    expect(isValidPosition(grid, shape, 0, 19)).toBe(true);
  });

  test('returns false when shape is partially above top but within sides', () => {
    const grid = createBoard();
    const shape = [
      [1],
      [1],
    ];
    // y=-1: row 0 is at -1 (above board), row 1 is at 0 (valid). Both should be allowed for spawning
    expect(isValidPosition(grid, shape, 0, -1)).toBe(true);
  });

  test('returns false when shape overlaps filled cells', () => {
    const grid = createBoard();
    grid[19][5] = '#FF0000'; // Fill bottom row, column 5
    const shape = [[1]];
    expect(isValidPosition(grid, shape, 5, 19)).toBe(false);
  });

  test('returns true when shape is next to filled cells but not overlapping', () => {
    const grid = createBoard();
    grid[19][4] = '#FF0000';
    const shape = [[1]];
    expect(isValidPosition(grid, shape, 5, 19)).toBe(true);
  });

  test('handles empty cells (0) in shape correctly — they do not collide', () => {
    const grid = createBoard();
    grid[19][5] = '#FF0000';
    const shape = [
      [0, 1],
      [1, 1],
    ]; // T-like shape with empty top-left
    // shape[0][0]=0 at board[18][4]=null → ok, shape[0][1]=1 at board[18][5]=null → ok
    // shape[1][0]=1 at board[19][4]=null → ok, shape[1][1]=1 at board[19][5]='#FF0000' → collision
    expect(isValidPosition(grid, shape, 4, 18)).toBe(false);
  });
});

describe('lockPiece', () => {
  test('places piece color into grid cells', () => {
    const grid = createBoard();
    const shape = [
      [1, 0],
      [1, 1],
    ];
    const result = lockPiece(grid, shape, 0, 18, '#00F0F0');
    expect(result[18][0]).toBe('#00F0F0');
    expect(result[18][1]).toBeNull(); // shape[0][1] is 0
    expect(result[19][0]).toBe('#00F0F0');
    expect(result[19][1]).toBe('#00F0F0');
  });

  test('does not mutate the input grid', () => {
    const grid = createBoard();
    const original = JSON.parse(JSON.stringify(grid));
    const shape = [[1]];
    lockPiece(grid, shape, 0, 19, '#FF0000');
    expect(grid).toEqual(original);
  });

  test('returns a new grid object (not same reference)', () => {
    const grid = createBoard();
    const shape = [[1]];
    const result = lockPiece(grid, shape, 0, 19, '#FF0000');
    expect(result).not.toBe(grid);
  });

  test('preserves previously locked cells', () => {
    const grid = createBoard();
    grid[19][0] = '#F0F000';
    const shape = [[1]];
    const result = lockPiece(grid, shape, 5, 19, '#00F0F0');
    expect(result[19][0]).toBe('#F0F000'); // unchanged
    expect(result[19][5]).toBe('#00F0F0'); // new
  });
});

describe('getFullRows', () => {
  test('returns empty array for empty grid', () => {
    const grid = createBoard();
    expect(getFullRows(grid)).toEqual([]);
  });

  test('returns empty array when no row is full (partial fill)', () => {
    const grid = createBoard();
    grid[19][0] = '#FF0000';
    expect(getFullRows(grid)).toEqual([]);
  });

  test('detects a single full row', () => {
    const grid = createBoard();
    for (let x = 0; x < 10; x++) {
      grid[19][x] = '#FF0000';
    }
    expect(getFullRows(grid)).toEqual([19]);
  });

  test('detects multiple full rows (non-adjacent)', () => {
    const grid = createBoard();
    for (let x = 0; x < 10; x++) {
      grid[18][x] = '#FF0000';
      grid[19][x] = '#00F0F0';
    }
    expect(getFullRows(grid)).toEqual([18, 19]);
  });

  test('detects full rows among partially filled rows', () => {
    const grid = createBoard();
    for (let x = 0; x < 10; x++) {
      grid[17][x] = '#FF0000'; // full
      grid[19][x] = '#00F0F0'; // full
    }
    grid[18][0] = '#FF0000'; // only one cell, not full
    expect(getFullRows(grid)).toEqual([17, 19]);
  });
});

describe('clearRows', () => {
  test('removes a single row and prepends empty row at top', () => {
    const grid = createBoard();
    for (let x = 0; x < 10; x++) {
      grid[19][x] = '#FF0000';
    }
    grid[18][0] = '#00F0F0'; // some piece above
    const result = clearRows(grid, [19]);
    // Row 19 removed, row 18 content shifts down to 19
    expect(result[19][0]).toBe('#00F0F0');
    // Row 0 is now empty (prepended)
    result[0].forEach((cell) => expect(cell).toBeNull());
  });

  test('removes multiple rows and shifts correctly', () => {
    const grid = createBoard();
    for (let x = 0; x < 10; x++) {
      grid[18][x] = '#FF0000';
      grid[19][x] = '#00F0F0';
    }
    grid[17][0] = '#A000F0'; // piece above the cleared rows
    const result = clearRows(grid, [18, 19]);
    // Row 17 content shifts down by 2 → row 19
    expect(result[19][0]).toBe('#A000F0');
    // Rows 0 and 1 are empty
    result[0].forEach((cell) => expect(cell).toBeNull());
    result[1].forEach((cell) => expect(cell).toBeNull());
  });

  test('returns new grid, does not mutate input', () => {
    const grid = createBoard();
    for (let x = 0; x < 10; x++) {
      grid[19][x] = '#FF0000';
    }
    const original = JSON.parse(JSON.stringify(grid));
    clearRows(grid, [19]);
    expect(grid).toEqual(original);
  });

  test('returns same structure for empty rows array', () => {
    const grid = createBoard();
    grid[19][0] = '#FF0000';
    const result = clearRows(grid, []);
    expect(result).toEqual(grid);
    expect(result).not.toBe(grid); // still new object
  });

  test('handles clearing all rows', () => {
    const grid = createBoard();
    for (let y = 0; y < 20; y++) {
      for (let x = 0; x < 10; x++) {
        grid[y][x] = '#FF0000';
      }
    }
    const result = clearRows(grid, Array.from({ length: 20 }, (_, i) => i));
    // All rows cleared → grid should be all null
    result.forEach((row) => row.forEach((cell) => expect(cell).toBeNull()));
  });
});

describe('clearFullRows', () => {
  test('returns new grid with 0 linesCleared for empty grid', () => {
    const grid = createBoard();
    const { grid: newGrid, linesCleared } = clearFullRows(grid);
    expect(linesCleared).toBe(0);
    expect(newGrid).toEqual(grid);
    expect(newGrid).not.toBe(grid);
  });

  test('returns 1 line cleared for a single full row', () => {
    const grid = createBoard();
    for (let x = 0; x < 10; x++) {
      grid[19][x] = '#FF0000';
    }
    grid[18][0] = '#00F0F0';
    const { grid: newGrid, linesCleared } = clearFullRows(grid);
    expect(linesCleared).toBe(1);
    expect(newGrid[19][0]).toBe('#00F0F0');
  });

  test('returns 4 lines cleared for a Tetris', () => {
    const grid = createBoard();
    for (let y = 16; y < 20; y++) {
      for (let x = 0; x < 10; x++) {
        grid[y][x] = '#FF0000';
      }
    }
    const { grid: newGrid, linesCleared } = clearFullRows(grid);
    expect(linesCleared).toBe(4);
    newGrid.forEach((row) => row.forEach((cell) => expect(cell).toBeNull()));
  });
});
