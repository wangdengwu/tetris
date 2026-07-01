const { createBoard, lockPiece, clearFullRows, isValidPosition, getFullRows } = require('./board');
const {
  createPiece,
  moveLeft: pieceMoveLeft,
  moveRight: pieceMoveRight,
  moveDown,
  rotateCW: pieceRotateCW,
  hardDrop: pieceHardDrop,
} = require('./piece');
const { getShape } = require('./tetromino');
const { TETROMINOS } = require('./constants');

const ALL_TYPES = ['I', 'O', 'T', 'S', 'Z', 'J', 'L', 'DOT'];

function fillBag() {
  const bag = [...ALL_TYPES];
  for (let i = bag.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [bag[i], bag[j]] = [bag[j], bag[i]];
  }
  return bag;
}

function nextFromBag(state) {
  let bag = [...state.bag];
  if (bag.length === 0) {
    bag = fillBag();
  }
  const pieceType = bag[0];
  bag = bag.slice(1);
  if (bag.length === 0) {
    bag = fillBag();
  }
  return { pieceType, bag };
}

function spawnPiece(state) {
  // nextType is the piece to spawn now; bag already has nextType at front
  const pieceType = state.nextType;
  let bag = [...state.bag];
  bag = bag.slice(1); // consume nextType from bag
  if (bag.length === 0) {
    bag = fillBag();
  }
  const nextType = bag[0];

  const piece = createPiece(pieceType);
  const shape = getShape(piece.type, piece.rotation);

  if (!isValidPosition(state.grid, shape, piece.x, piece.y)) {
    return {
      ...state,
      piece: null,
      nextType,
      bag,
      phase: 'GAME_OVER',
    };
  }

  return {
    ...state,
    piece,
    nextType,
    bag,
  };
}

function scoreForLines(lines, level) {
  const base = [0, 40, 100, 300, 1200];
  return base[lines] * (level + 1);
}

function levelForLines(totalLines) {
  return Math.floor(totalLines / 10);
}

function dropIntervalForLevel(level) {
  return Math.max(100, 800 - level * 70);
}

function createGame() {
  const bag = fillBag();
  return {
    grid: createBoard(),
    piece: null,
    nextType: bag[0],
    score: 0,
    level: 0,
    lines: 0,
    phase: 'IDLE',
    bag,
    dropInterval: 800,
  };
}

function startGame(state) {
  if (state.phase === 'PLAYING') return state;

  const bag = fillBag();
  const newState = {
    ...state,
    grid: createBoard(),
    piece: null,
    nextType: bag[0],
    score: 0,
    level: 0,
    lines: 0,
    phase: 'PLAYING',
    bag,
    dropInterval: 800,
  };
  return spawnPiece(newState);
}

function pauseGame(state) {
  if (state.phase === 'PLAYING') {
    return { ...state, phase: 'PAUSED' };
  }
  if (state.phase === 'PAUSED') {
    return { ...state, phase: 'PLAYING' };
  }
  return state;
}

function lockPieceOnGrid(state) {
  const { piece } = state;
  const shape = getShape(piece.type, piece.rotation);
  const grid = lockPiece(state.grid, shape, piece.x, piece.y, TETROMINOS[piece.type].color);
  const fullRows = getFullRows(grid);
  return {
    ...state,
    grid,
    piece: null,
    _fullRows: fullRows,
  };
}

function clearAndSpawn(state) {
  const fullRows = state._fullRows || [];
  const { grid: clearedGrid, linesCleared } = clearFullRows(state.grid);

  const newLines = state.lines + linesCleared;
  const newLevel = levelForLines(newLines);
  const scoreGain = scoreForLines(linesCleared, state.level);
  const newScore = state.score + scoreGain;
  const newDropInterval = dropIntervalForLevel(newLevel);

  const baseState = {
    ...state,
    grid: clearedGrid,
    score: newScore,
    level: newLevel,
    lines: newLines,
    dropInterval: newDropInterval,
    _fullRows: undefined,
  };

  return spawnPiece(baseState);
}

function lockAndSpawn(state) {
  const { piece } = state;
  const shape = getShape(piece.type, piece.rotation);
  let grid = lockPiece(state.grid, shape, piece.x, piece.y, TETROMINOS[piece.type].color);
  const { grid: clearedGrid, linesCleared } = clearFullRows(grid);

  const newLines = state.lines + linesCleared;
  const newLevel = levelForLines(newLines);
  const scoreGain = scoreForLines(linesCleared, state.level);
  const newScore = state.score + scoreGain;
  const newDropInterval = dropIntervalForLevel(newLevel);

  const baseState = {
    ...state,
    grid: clearedGrid,
    piece: null,
    score: newScore,
    level: newLevel,
    lines: newLines,
    dropInterval: newDropInterval,
  };

  return spawnPiece(baseState);
}

function tick(state) {
  if (state.phase !== 'PLAYING' || !state.piece) return state;

  const moved = moveDown(state.piece, state.grid);
  if (moved !== null) {
    return { ...state, piece: moved };
  }

  return lockAndSpawn(state);
}

function moveLeft(state) {
  if (state.phase !== 'PLAYING' || !state.piece) return state;
  return { ...state, piece: pieceMoveLeft(state.piece, state.grid) };
}

function moveRight(state) {
  if (state.phase !== 'PLAYING' || !state.piece) return state;
  return { ...state, piece: pieceMoveRight(state.piece, state.grid) };
}

function rotateCW(state) {
  if (state.phase !== 'PLAYING' || !state.piece) return state;
  return { ...state, piece: pieceRotateCW(state.piece, state.grid) };
}

function hardDrop(state) {
  if (state.phase !== 'PLAYING' || !state.piece) return state;

  const { piece, dropDistance } = pieceHardDrop(state.piece, state.grid);
  return lockAndSpawn({ ...state, piece });
}

module.exports = {
  createGame,
  startGame,
  pauseGame,
  tick,
  moveLeft,
  moveRight,
  rotateCW,
  hardDrop,
  lockPieceOnGrid,
  clearAndSpawn,
  scoreForLines,
  levelForLines,
  dropIntervalForLevel,
  fillBag,
  nextFromBag,
};
