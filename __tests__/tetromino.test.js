const { TETROMINOS, SCORE_TABLE, NES_COLORS } = require('../src/constants');
const { rotateCW, getShape } = require('../src/tetromino');

describe('TETROMINOS', () => {
  const pieceTypes = ['I', 'O', 'T', 'S', 'Z', 'J', 'L', 'DOT'];

  test('has all 8 piece types', () => {
    pieceTypes.forEach((type) => {
      expect(TETROMINOS[type]).toBeDefined();
    });
  });

  test('each piece has a shape and color', () => {
    pieceTypes.forEach((type) => {
      expect(TETROMINOS[type]).toHaveProperty('shape');
      expect(TETROMINOS[type]).toHaveProperty('color');
      expect(Array.isArray(TETROMINOS[type].shape)).toBe(true);
      expect(typeof TETROMINOS[type].color).toBe('string');
    });
  });

  test('I piece has correct spawn shape (4x4 matrix)', () => {
    const shape = TETROMINOS['I'].shape;
    expect(shape).toEqual([
      [0, 0, 0, 0],
      [1, 1, 1, 1],
      [0, 0, 0, 0],
      [0, 0, 0, 0],
    ]);
  });

  test('O piece has correct spawn shape (2x2 block)', () => {
    const shape = TETROMINOS['O'].shape;
    expect(shape).toEqual([
      [1, 1],
      [1, 1],
    ]);
  });

  test('T piece has correct spawn shape', () => {
    const shape = TETROMINOS['T'].shape;
    expect(shape).toEqual([
      [0, 1, 0],
      [1, 1, 1],
      [0, 0, 0],
    ]);
  });

  test('DOT piece is a single 1x1 cell', () => {
    const shape = TETROMINOS['DOT'].shape;
    expect(shape).toEqual([[1]]);
    expect(TETROMINOS['DOT'].color).toBe('#F0F0F0');
  });

  test('each piece has correct NES color', () => {
    expect(TETROMINOS['I'].color).toBe('#00F0F0');
    expect(TETROMINOS['O'].color).toBe('#F0F000');
    expect(TETROMINOS['T'].color).toBe('#A000F0');
    expect(TETROMINOS['S'].color).toBe('#00F000');
    expect(TETROMINOS['Z'].color).toBe('#F00000');
    expect(TETROMINOS['J'].color).toBe('#0000F0');
    expect(TETROMINOS['L'].color).toBe('#F0A000');
  });
});

describe('SCORE_TABLE', () => {
  test('has correct NES scoring values', () => {
    expect(SCORE_TABLE).toEqual([0, 40, 100, 300, 1200]);
  });
});

describe('NES_COLORS', () => {
  test('maps all 8 piece types to colors', () => {
    ['I', 'O', 'T', 'S', 'Z', 'J', 'L', 'DOT'].forEach((type) => {
      expect(NES_COLORS[type]).toBeDefined();
    });
  });
});

describe('rotateCW', () => {
  test('rotates I piece 90° clockwise', () => {
    const rotated = rotateCW(TETROMINOS['I'].shape);
    expect(rotated).toEqual([
      [0, 0, 1, 0],
      [0, 0, 1, 0],
      [0, 0, 1, 0],
      [0, 0, 1, 0],
    ]);
  });

  test('rotating 4 times returns original shape for all pieces', () => {
    ['I', 'O', 'T', 'S', 'Z', 'J', 'L', 'DOT'].forEach((type) => {
      let shape = TETROMINOS[type].shape;
      for (let i = 0; i < 4; i++) {
        shape = rotateCW(shape);
      }
      expect(shape).toEqual(TETROMINOS[type].shape);
    });
  });

  test('O piece rotation produces same shape (it is symmetric)', () => {
    const rotated = rotateCW(TETROMINOS['O'].shape);
    expect(rotated).toEqual(TETROMINOS['O'].shape);
  });

  test('T piece rotation produces expected orientations', () => {
    // Rotation 1: spawn → 90°
    let shape = rotateCW(TETROMINOS['T'].shape);
    expect(shape).toEqual([
      [0, 1, 0],
      [0, 1, 1],
      [0, 1, 0],
    ]);
    // Rotation 2: 90° → 180°
    shape = rotateCW(shape);
    expect(shape).toEqual([
      [0, 0, 0],
      [1, 1, 1],
      [0, 1, 0],
    ]);
    // Rotation 3: 180° → 270°
    shape = rotateCW(shape);
    expect(shape).toEqual([
      [0, 1, 0],
      [1, 1, 0],
      [0, 1, 0],
    ]);
  });

  test('does not mutate the input shape', () => {
    const original = TETROMINOS['T'].shape;
    const copy = original.map((row) => [...row]);
    rotateCW(original);
    expect(original).toEqual(copy);
  });
});

describe('getShape', () => {
  test('rotation 0 returns spawn shape', () => {
    expect(getShape('T', 0)).toEqual(TETROMINOS['T'].shape);
  });

  test('rotation 1 returns 90° rotated shape', () => {
    expect(getShape('T', 1)).toEqual(rotateCW(TETROMINOS['T'].shape));
  });

  test('rotation 2 returns 180° rotated shape', () => {
    expect(getShape('T', 2)).toEqual(
      rotateCW(rotateCW(TETROMINOS['T'].shape))
    );
  });

  test('rotation 3 returns 270° rotated shape', () => {
    expect(getShape('T', 3)).toEqual(
      rotateCW(rotateCW(rotateCW(TETROMINOS['T'].shape)))
    );
  });

  test('rotation 4 returns original shape (mod 4)', () => {
    expect(getShape('T', 4)).toEqual(TETROMINOS['T'].shape);
  });
});
