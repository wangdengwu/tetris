function createBoard() {
  return Array.from({ length: 20 }, () => Array(10).fill(null));
}

function isValidPosition(grid, shape, x, y) {
  for (let r = 0; r < shape.length; r++) {
    for (let c = 0; c < shape[r].length; c++) {
      if (shape[r][c] === 0) continue;
      const bx = x + c;
      const by = y + r;
      // Check horizontal boundaries
      if (bx < 0 || bx >= 10) return false;
      // Check bottom boundary; allow above the board (by < 0) for spawning
      if (by >= 20) return false;
      // Only check collision with filled cells if within the board
      if (by >= 0 && grid[by][bx] !== null) return false;
    }
  }
  return true;
}

function lockPiece(grid, shape, x, y, color) {
  const newGrid = grid.map((row) => [...row]);
  for (let r = 0; r < shape.length; r++) {
    for (let c = 0; c < shape[r].length; c++) {
      if (shape[r][c] === 0) continue;
      const bx = x + c;
      const by = y + r;
      if (by >= 0 && by < 20 && bx >= 0 && bx < 10) {
        newGrid[by][bx] = color;
      }
    }
  }
  return newGrid;
}

function getFullRows(grid) {
  const fullRows = [];
  for (let y = 0; y < 20; y++) {
    if (grid[y].every((cell) => cell !== null)) {
      fullRows.push(y);
    }
  }
  return fullRows;
}

function clearRows(grid, rows) {
  if (rows.length === 0) {
    return grid.map((row) => [...row]);
  }
  const rowSet = new Set(rows);
  // Keep rows that are not in the removal set
  const remaining = [];
  for (let y = 0; y < 20; y++) {
    if (!rowSet.has(y)) {
      remaining.push([...grid[y]]);
    }
  }
  // Prepend empty rows to maintain 20 rows
  const emptyRows = Array.from({ length: rows.length }, () => Array(10).fill(null));
  return [...emptyRows, ...remaining];
}

function clearFullRows(grid) {
  const fullRows = getFullRows(grid);
  if (fullRows.length === 0) {
    return { grid: grid.map((row) => [...row]), linesCleared: 0 };
  }
  return { grid: clearRows(grid, fullRows), linesCleared: fullRows.length };
}

module.exports = {
  createBoard,
  isValidPosition,
  lockPiece,
  getFullRows,
  clearRows,
  clearFullRows,
};
