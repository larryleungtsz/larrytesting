/**
 * Q49 overlap for the five new BBQ combined images.
 * Rectangle coordinates stay as approved. Sounding-part polygons decide
 * which object a tap landed on when rectangles overlap.
 *   node test/bbq-q49-overlap.test.js
 */
'use strict';

const assert = require('assert');
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const QuizRunner = require(path.join(root, 'js/quiz-runner.js'));

function read(rel) {
  return fs.readFileSync(path.join(root, rel), 'utf8');
}

function load(name) {
  return JSON.parse(read('data/quizzes/' + name));
}

function slides(quiz) {
  return QuizRunner.soundingMnemonicCombinedSlides(quiz)[0].prompts;
}

function grade(quiz, promptIndex, point) {
  const prompts = slides(quiz);
  return QuizRunner.gradeCombinedImagePromptTap(point, prompts[promptIndex], prompts);
}

const iika = load('q49-iika-sounding-mnemonic-to-combined-image-v1.json');
const minna = load('q49-minna-sounding-mnemonic-to-combined-image-v1.json');
const kyouwa = load('q49-kyouwa-sounding-mnemonic-to-combined-image-v1.json');
const bbq = load('q49-bbq-sounding-mnemonic-to-combined-image-v1.json');
const janaizo = load('q49-janaizo-sounding-mnemonic-to-combined-image-v1.json');
const tadano = load('q49-tadano-sounding-mnemonic-to-combined-image-v1.json');

assert.strictEqual(iika.prompts[0].hotspot.left, 27.4);
assert.strictEqual(iika.prompts[1].hotspot.left, 43);
assert.strictEqual(iika.prompts[2].hotspot.left, 70.1);
assert.strictEqual(minna.prompts[0].hotspot.left, 48.3);
assert.strictEqual(minna.prompts[1].hotspot.left, 69.9);
assert.strictEqual(kyouwa.prompts[0].hotspot.left, 47.2);
assert.strictEqual(kyouwa.prompts[1].hotspot.left, 63);
assert.strictEqual(bbq.prompts[0].hotspot.left, 55.2);
assert.strictEqual(bbq.prompts[1].hotspot.left, 74.4);
assert.ok(iika.prompts.every(function (prompt) { return prompt.polygon && prompt.polygon.points.length >= 3; }));
assert.ok(!tadano.prompts[0].polygon);

assert.strictEqual(grade(minna, 0, { x: 70.3, y: 42.5 }), false);
assert.strictEqual(grade(minna, 1, { x: 70.3, y: 42.5 }), true);
assert.strictEqual(grade(minna, 0, { x: 48.8, y: 87 }), true);
assert.strictEqual(grade(minna, 0, { x: 48.3, y: 42.5 }), true);

assert.strictEqual(grade(iika, 1, { x: 70.2, y: 65.8 }), false);
assert.strictEqual(grade(iika, 2, { x: 70.2, y: 65.8 }), true);
assert.strictEqual(grade(iika, 0, { x: 43, y: 79.6 }), false);
assert.strictEqual(grade(iika, 1, { x: 43, y: 79.6 }), true);
assert.strictEqual(grade(iika, 0, { x: 27.9, y: 83 }), true);
assert.strictEqual(grade(iika, 0, { x: 27.4, y: 62 }), true);

assert.strictEqual(grade(bbq, 0, { x: 76, y: 64.2 }), false);
assert.strictEqual(grade(bbq, 1, { x: 76, y: 64.2 }), true);
assert.strictEqual(grade(bbq, 0, { x: 55.7, y: 48.5 }), true);
assert.strictEqual(grade(bbq, 2, { x: 19.7, y: 88.6 }), true);

assert.strictEqual(grade(kyouwa, 0, { x: 63.2, y: 58.1 }), false);
assert.strictEqual(grade(kyouwa, 1, { x: 63.2, y: 58.1 }), true);
assert.strictEqual(grade(kyouwa, 0, { x: 47.7, y: 79.6 }), true);
assert.strictEqual(grade(kyouwa, 0, { x: 47.2, y: 56.1 }), true);

assert.strictEqual(grade(janaizo, 0, { x: 18, y: 70 }), true);
assert.strictEqual(grade(janaizo, 1, { x: 18, y: 70 }), false);

const goku = load('q49-goku-sounding-mnemonic-to-combined-image-v1.json');
const gokuSlides = slides(goku);
assert.strictEqual(QuizRunner.gradeCombinedImagePromptTap({ x: 77.035, y: 27.605 }, gokuSlides[0], gokuSlides), true);
assert.strictEqual(QuizRunner.gradeCombinedImageTap({ x: 77.035, y: 27.605 }, gokuSlides[0].hotspot), true);

const kyouwaQ57 = load('q57-kyouwa-combined-image-to-sounding-object-v1.json');
const kyouwaBoxes = QuizRunner.copySoundingHotspots(kyouwaQ57, null);
assert.strictEqual(kyouwaBoxes.length, 2);
assert.ok(!kyouwaQ57.hotspot.polygons[0].z);
assert.ok(!kyouwaQ57.hotspot.polygons[1].z);
const overlapHit = QuizRunner.frontSoundingBoxAt({ x: 78, y: 66 }, kyouwaBoxes);
assert.ok(overlapHit);
assert.strictEqual(overlapHit.part, 'は');

console.log('bbq q49 overlap tests passed');
