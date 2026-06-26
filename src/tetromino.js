const { TETROMINOS } = require('./constants');

function rotateCW(shape) {
  const rows = shape.length;
  const cols = shape[0].length;
  const rotated = Array.from({ length: cols }, () => Array(rows).fill(0));
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      rotated[c][rows - 1 - r] = shape[r][c];
    }
  }
  return rotated;
}

function getShape(type, rotation) {
  const normalizedRotation = ((rotation % 4) + 4) % 4;
  let shape = TETROMINOS[type].shape;
  for (let i = 0; i < normalizedRotation; i++) {
    shape = rotateCW(shape);
  }
  return shape;
}

module.exports = { rotateCW, getShape };
