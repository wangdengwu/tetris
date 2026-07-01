const { isValidPosition } = require('./board');
const { getShape } = require('./tetromino');

const SPAWN_X = {
  I: 3,
  O: 4,
  T: 3,
  S: 3,
  Z: 3,
  J: 3,
  L: 3,
  DOT: 4,
};

function createPiece(type) {
  return {
    type,
    rotation: 0,
    x: SPAWN_X[type],
    y: 0,
  };
}

function moveLeft(piece, grid) {
  const shape = getShape(piece.type, piece.rotation);
  if (isValidPosition(grid, shape, piece.x - 1, piece.y)) {
    return { ...piece, x: piece.x - 1 };
  }
  return { ...piece };
}

function moveRight(piece, grid) {
  const shape = getShape(piece.type, piece.rotation);
  if (isValidPosition(grid, shape, piece.x + 1, piece.y)) {
    return { ...piece, x: piece.x + 1 };
  }
  return { ...piece };
}

function moveDown(piece, grid) {
  const shape = getShape(piece.type, piece.rotation);
  if (isValidPosition(grid, shape, piece.x, piece.y + 1)) {
    return { ...piece, y: piece.y + 1 };
  }
  return null; // blocked — piece should lock
}

function rotateCW(piece, grid) {
  if (piece.type === 'O' || piece.type === 'DOT') {
    return { ...piece }; // symmetric — no rotation needed
  }
  const newRotation = (piece.rotation + 1) % 4;
  const shape = getShape(piece.type, newRotation);
  if (isValidPosition(grid, shape, piece.x, piece.y)) {
    return { ...piece, rotation: newRotation };
  }
  return { ...piece }; // rotation blocked
}

function hardDrop(piece, grid) {
  const shape = getShape(piece.type, piece.rotation);
  let y = piece.y;
  while (isValidPosition(grid, shape, piece.x, y + 1)) {
    y++;
  }
  const dropDistance = y - piece.y;
  return { piece: { ...piece, y }, dropDistance };
}

function getGhostY(piece, grid) {
  const shape = getShape(piece.type, piece.rotation);
  let y = piece.y;
  while (isValidPosition(grid, shape, piece.x, y + 1)) {
    y++;
  }
  return y;
}

module.exports = {
  createPiece,
  moveLeft,
  moveRight,
  moveDown,
  rotateCW,
  hardDrop,
  getGhostY,
};
