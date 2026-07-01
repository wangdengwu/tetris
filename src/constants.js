const TETROMINOS = {
  I: {
    shape: [
      [0, 0, 0, 0],
      [1, 1, 1, 1],
      [0, 0, 0, 0],
      [0, 0, 0, 0],
    ],
    color: '#00F0F0',
  },
  O: {
    shape: [
      [1, 1],
      [1, 1],
    ],
    color: '#F0F000',
  },
  T: {
    shape: [
      [0, 1, 0],
      [1, 1, 1],
      [0, 0, 0],
    ],
    color: '#A000F0',
  },
  S: {
    shape: [
      [0, 1, 1],
      [1, 1, 0],
      [0, 0, 0],
    ],
    color: '#00F000',
  },
  Z: {
    shape: [
      [1, 1, 0],
      [0, 1, 1],
      [0, 0, 0],
    ],
    color: '#F00000',
  },
  J: {
    shape: [
      [1, 0, 0],
      [1, 1, 1],
      [0, 0, 0],
    ],
    color: '#0000F0',
  },
  L: {
    shape: [
      [0, 0, 1],
      [1, 1, 1],
      [0, 0, 0],
    ],
    color: '#F0A000',
  },
  DOT: {
    shape: [[1]],
    color: '#F0F0F0',
  },
};

const SCORE_TABLE = [0, 40, 100, 300, 1200];

const SPEED_TABLE = (() => {
  const table = {};
  for (let level = 0; level <= 29; level++) {
    table[level] = Math.max(100, 800 - level * 70);
  }
  return table;
})();

const NES_COLORS = {
  I: '#00F0F0',
  O: '#F0F000',
  T: '#A000F0',
  S: '#00F000',
  Z: '#F00000',
  J: '#0000F0',
  L: '#F0A000',
  DOT: '#F0F0F0',
};

module.exports = { TETROMINOS, SCORE_TABLE, SPEED_TABLE, NES_COLORS };
