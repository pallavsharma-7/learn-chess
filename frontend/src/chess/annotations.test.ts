import assert from 'node:assert/strict';
import test from 'node:test';
import {
  emptyAnnotations,
  gridCoordsToSquare,
  pointToSquare,
  squareCenterPercent,
  squareToGridCoords,
  toggleArrow,
  toggleHighlight,
} from './annotations.ts';

test('maps squares to grid coordinates and back for White and Black orientations', () => {
  assert.deepEqual(squareToGridCoords('a8', 'w'), { col: 0, row: 0 });
  assert.deepEqual(squareToGridCoords('h1', 'w'), { col: 7, row: 7 });
  assert.equal(gridCoordsToSquare(4, 4, 'w'), 'e4');

  // Flipped (Black at bottom)
  assert.deepEqual(squareToGridCoords('h1', 'b'), { col: 0, row: 0 });
  assert.deepEqual(squareToGridCoords('a8', 'b'), { col: 7, row: 7 });
  assert.equal(gridCoordsToSquare(0, 0, 'b'), 'h1');
  assert.equal(gridCoordsToSquare(7, 7, 'b'), 'a8');
  assert.equal(gridCoordsToSquare(-1, 0, 'w'), null);
});

test('maps pointer coordinates to squares across board sizes and orientations', () => {
  const rect = { left: 100, top: 50, width: 400, height: 400 };
  // Top-left square
  assert.equal(pointToSquare(110, 60, rect, 'w'), 'a8');
  assert.equal(pointToSquare(110, 60, rect, 'b'), 'h1');
  // Bottom-right square
  assert.equal(pointToSquare(490, 440, rect, 'w'), 'h1');
  assert.equal(pointToSquare(490, 440, rect, 'b'), 'a8');
  // Outside bounds
  assert.equal(pointToSquare(50, 60, rect, 'w'), null);
});

test('calculates SVG center percentages for arrows on both orientations', () => {
  assert.deepEqual(squareCenterPercent('a8', 'w'), { x: 6.25, y: 6.25 });
  assert.deepEqual(squareCenterPercent('a8', 'b'), { x: 93.75, y: 93.75 });
});

test('supports multiple square highlights, color updates, and individual removal', () => {
  let state = emptyAnnotations();
  state = toggleHighlight(state, 'e4', 'green');
  state = toggleHighlight(state, 'd4', 'amber');
  assert.equal(state.highlights.length, 2);

  // Toggling same square with different color updates it
  state = toggleHighlight(state, 'd4', 'red');
  assert.equal(state.highlights.length, 2);
  assert.equal(state.highlights.find((h) => h.square === 'd4')?.color, 'red');

  // Toggling same square with same color removes it without touching others
  state = toggleHighlight(state, 'e4', 'green');
  assert.equal(state.highlights.length, 1);
  assert.equal(state.highlights[0]?.square, 'd4');
});

test('supports multiple arrows, preserves existing annotations, and clears cleanly', () => {
  let state = emptyAnnotations();
  state = toggleHighlight(state, 'e4', 'green');
  state = toggleArrow(state, 'g1', 'f3', 'green');
  state = toggleArrow(state, 'f1', 'c4', 'blue');

  assert.equal(state.highlights.length, 1);
  assert.equal(state.arrows.length, 2);

  // Same-color toggle removes that arrow only
  state = toggleArrow(state, 'g1', 'f3', 'green');
  assert.equal(state.arrows.length, 1);
  assert.equal(state.arrows[0]?.from, 'f1');
  assert.equal(state.highlights.length, 1);

  // Clear all
  state = emptyAnnotations();
  assert.equal(state.arrows.length, 0);
  assert.equal(state.highlights.length, 0);
});

