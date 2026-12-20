import test from 'node:test';
import assert from 'node:assert/strict';
import '../public/gal-rush-quoridor-core.js';

const Rules = globalThis.GALRUSH_QUORIDOR;
const start = [{ x: 4, y: 8, walls: 10 }, { x: 4, y: 0, walls: 10 }];

test('9x9 opening gives both players an unobstructed route', () => {
  const state = Rules.inspectBoard(start, []);
  assert.equal(state.playerOneDistance, 8);
  assert.equal(state.playerTwoDistance, 8);
  assert.deepEqual(state.playerOneMoves, [{ x: 4, y: 7 }, { x: 5, y: 8 }, { x: 3, y: 8 }]);
  assert.deepEqual(state.playerTwoMoves, [{ x: 5, y: 0 }, { x: 4, y: 1 }, { x: 3, y: 0 }]);
});

test('a horizontal wall blocks exactly the two vertical edges it spans', () => {
  const wall = { x: 3, y: 7, o: 'h' };
  assert.equal(Rules.edgeBlocked({ x: 4, y: 8 }, { x: 4, y: 7 }, [wall]), true);
  assert.equal(Rules.edgeBlocked({ x: 3, y: 8 }, { x: 3, y: 7 }, [wall]), true);
  assert.equal(Rules.edgeBlocked({ x: 5, y: 8 }, { x: 5, y: 7 }, [wall]), false);
  assert.equal(Rules.canPlaceWall(start, [], 3, 7, 'h'), true);
});

test('a vertical wall blocks exactly the two horizontal edges it spans', () => {
  const wall = { x: 4, y: 2, o: 'v' };
  assert.equal(Rules.edgeBlocked({ x: 4, y: 2 }, { x: 5, y: 2 }, [wall]), true);
  assert.equal(Rules.edgeBlocked({ x: 4, y: 3 }, { x: 5, y: 3 }, [wall]), true);
  assert.equal(Rules.edgeBlocked({ x: 4, y: 4 }, { x: 5, y: 4 }, [wall]), false);
});

test('walls cannot overlap or cross at the same anchor', () => {
  const existing = [{ x: 3, y: 4, o: 'h' }];
  assert.equal(Rules.canPlaceWall(start, existing, 3, 4, 'v'), false);
  assert.equal(Rules.canPlaceWall(start, existing, 3, 4, 'h'), false);
});

test('a wall that closes the last route is rejected', () => {
  const barrier = [0, 2, 4, 6].map(x => ({ x, y: 7, o: 'h' }));
  assert.equal(Rules.distanceFrom(start[0], 0, barrier), 12);
  assert.equal(Rules.canPlaceWall(start, barrier, 7, 7, 'h'), false);
});

test('players can jump over each other when the square behind is free', () => {
  const players = [{ x: 4, y: 4 }, { x: 4, y: 3 }];
  const moves = Rules.legalMoves(players, [], 0);
  assert.deepEqual(moves, [{ x: 4, y: 2 }, { x: 5, y: 4 }, { x: 4, y: 5 }, { x: 3, y: 4 }]);
});

test('diagonal jump is available when the straight jump is blocked', () => {
  const players = [{ x: 4, y: 4 }, { x: 4, y: 3 }];
  const walls = [{ x: 3, y: 2, o: 'h' }];
  const moves = Rules.legalMoves(players, walls, 0);
  assert.ok(moves.some(p => p.x === 3 && p.y === 3));
  assert.ok(moves.some(p => p.x === 5 && p.y === 3));
  assert.ok(!moves.some(p => p.x === 4 && p.y === 2));
});

test('walls cannot partially overlap along the same line', () => {
  assert.equal(Rules.canPlaceWall(start, [{ x: 3, y: 4, o: 'h' }], 4, 4, 'h'), false);
  assert.equal(Rules.canPlaceWall(start, [{ x: 3, y: 4, o: 'v' }], 3, 5, 'v'), false);
});

test('walls may connect end-to-end without overlapping', () => {
  assert.equal(Rules.canPlaceWall(start, [{ x: 3, y: 4, o: 'h' }], 5, 4, 'h'), true);
  assert.equal(Rules.canPlaceWall(start, [{ x: 3, y: 4, o: 'v' }], 3, 6, 'v'), true);
});