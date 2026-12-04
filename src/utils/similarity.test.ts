import test from 'node:test';
import assert from 'node:assert/strict';
import {
  clamp01,
  computeLiquidTransition,
  cosineSimilarity,
  rankBySimilarity,
  validatePromptInput,
} from './similarity';
import { FLAVOURS, PRODUCT_HOTSPOTS, STORY_CHAPTERS } from '../data/flavours';

test('cosineSimilarity handles identical, orthogonal, opposite, and malformed vectors', () => {
  assert.equal(cosineSimilarity([1, 0, 0], [1, 0, 0]), 1);
  assert.equal(cosineSimilarity([1, 0], [0, 1]), 0);
  assert.equal(cosineSimilarity([1, 0], [-1, 0]), -1);
  assert.equal(cosineSimilarity([], []), 0);
  assert.equal(cosineSimilarity([1, 2], [1]), 0);
});

test('rankBySimilarity sorts candidates descending by score', () => {
  const ranked = rankBySimilarity([1, 0, 0], [
    { id: 'badam', embedding: [0, 1, 0] },
    { id: 'chocolate', embedding: [0.98, 0.2, 0] },
    { id: 'strawberry', embedding: [-0.5, 0.5, 0] },
  ]);
  assert.equal(ranked[0].id, 'chocolate');
  assert.equal(ranked[1].id, 'badam');
  assert.equal(ranked[2].id, 'strawberry');
  assert.ok(ranked[0].percentage > ranked[1].percentage);
});

test('computeLiquidTransition progresses smoothly from milk to swirl to chocolate', () => {
  const early = computeLiquidTransition(0.1);
  assert.equal(early.phase, 'milk');
  assert.ok(early.milkOpacity > early.chocolateOpacity);

  const middle = computeLiquidTransition(0.5);
  assert.equal(middle.phase, 'swirl');

  const late = computeLiquidTransition(0.95);
  assert.equal(late.phase, 'chocolate');
  assert.ok(late.chocolateOpacity > late.milkOpacity);

  // Clamping boundaries
  assert.equal(clamp01(-0.5), 0);
  assert.equal(clamp01(2.3), 1);
  assert.equal(clamp01(Number.NaN), 0);
});

test('validatePromptInput enforces minimum length and required media', () => {
  assert.equal(validatePromptInput('  ').valid, false);
  assert.equal(validatePromptInput('Rich chocolate splash').valid, true);
  assert.equal(
    validatePromptInput('Animate droplets', { requireMedia: true, hasMedia: false }).valid,
    false
  );
  assert.equal(
    validatePromptInput('Animate droplets', { requireMedia: true, hasMedia: true }).valid,
    true
  );
});

test('flavour catalog, hotspots, and story chapters are complete and well-formed', () => {
  assert.deepEqual(
    FLAVOURS.map((f) => f.id),
    ['chocolate', 'kesar', 'badam', 'strawberry']
  );
  assert.equal(PRODUCT_HOTSPOTS.length, 4);
  assert.equal(STORY_CHAPTERS.length, 3);
  for (const flavour of FLAVOURS) {
    assert.ok(flavour.ambientBackdrop.startsWith('/src/assets/images/'));
    assert.ok(flavour.floatingElements.length >= 3);
  }
});
