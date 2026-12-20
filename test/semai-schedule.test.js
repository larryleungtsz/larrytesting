/**
 * 狭い uses the same T1-T6 slot order and waits as 極く, with its own
 * quiz files and progress key. Entry UI shows the passage, then 極く and 狭い.
 *   node test/semai-schedule.test.js
 */
'use strict';

const assert = require('assert');
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const Schedule = require(path.join(root, 'js/schedule.js'));
const QuizRunner = require(path.join(root, 'js/quiz-runner.js'));
const Q60 = require(path.join(root, 'js/q60.js'));
const Q61 = require(path.join(root, 'js/q61.js'));

function read(rel) {
  return fs.readFileSync(path.join(root, rel), 'utf8');
}

const goku = JSON.parse(read('data/manifest.json'));
const semai = JSON.parse(read('data/manifest-semai.json'));
assert.strictEqual(goku.quizzes.length, 76);
assert.strictEqual(semai.quizzes.length, 76);
assert.ok(goku.quizzes.every(function (row) { return row.chunk_id === 1; }));
assert.ok(semai.quizzes.every(function (row) { return row.chunk_id === 2; }));
assert.deepStrictEqual(
  semai.quizzes.map(function (row) { return row.q_number; }),
  goku.quizzes.map(function (row) { return row.q_number; })
);
assert.deepStrictEqual(
  semai.quizzes.map(function (row) { return row.schedule_slot; }),
  goku.quizzes.map(function (row) { return row.schedule_slot; })
);
assert.deepStrictEqual(
  semai.quizzes.map(function (row) { return row.sequence; }),
  goku.quizzes.map(function (row) { return row.sequence; })
);

const openedAt = Date.parse('2026-12-20T08:00:00+08:00');
const start = Schedule.practiceSequenceGate(semai.quizzes, {}, openedAt);
assert.strictEqual(start.slot, 'T1');
assert.deepStrictEqual(start.steps.map(function (row) { return row.q_number; }), [
  'Q51', 'Q50', 'Q56', 'Q49', 'Q6', 'Q52', 'Q10', 'Q44', 'Q33', 'Q4', 'Q7', 'Q59', 'Q34',
]);

const q44 = JSON.parse(read('data/quizzes/q44-hear-tap-semai-v1.json'));
assert.strictEqual(q44.chunk_audio, 'https://raw.githubusercontent.com/larryleungtsz/flashcard-app/03207c8ba3aaf48c0dc161abdc69d9c595a8fae0/audio/chunk-semai.mp3');
const q44Slides = QuizRunner.hearTapSlides(q44, function () { return 0; });
assert.strictEqual(q44Slides[0].type, 'hear_tap_listen');
assert.strictEqual(q44Slides[0].audio, q44.chunk_audio);

const q51 = JSON.parse(read('data/quizzes/q51-semai-yifa-to-meaning-object-link-v1.json'));
assert.strictEqual(q51.pairs.filter(function (pair) { return pair.required; }).length, 1);
assert.strictEqual(q51.pairs.filter(function (pair) { return pair.required; })[0].chunk, '狭い');
assert.strictEqual(q51.pairs.filter(function (pair) { return pair.required; })[0].left, '窄（空間）');
for (let i = 0; i < 20; i++) {
  const linkSlides = QuizRunner.yifaMeaningLinkSlides(q51, function () { return i / 20; });
  assert.ok(linkSlides[0].left.some(function (pair) { return pair.chunk === '狭い'; }));
  assert.ok(linkSlides[0].pair_count === 2 || linkSlides[0].pair_count === 3);
}

const q52 = JSON.parse(read('data/quizzes/q52-semai-sounding-short-to-sounding-split-link-v1.json'));
assert.strictEqual(q52.chunks.filter(function (row) { return row.required; })[0].chunk, '狭い');
assert.deepStrictEqual(q52.sampling.never_draw, ['奥に', '極く']);
for (let i = 0; i < 40; i++) {
  const drawn = QuizRunner.soundingSplitLinkSlides(q52)[0];
  assert.ok(drawn.left.some(function (piece) { return piece.chunk === '狭い'; }));
  assert.ok(drawn.extra_chunks.indexOf('奥に') === -1);
  assert.ok(drawn.extra_chunks.indexOf('極く') === -1);
  assert.ok(drawn.extra_chunks.indexOf('店で') === -1);
}

const q59 = JSON.parse(read('data/quizzes/q59-semai-passage-yifa-to-yue-example-v1.json'));
assert.strictEqual(q59.pages.length, 1);
assert.strictEqual(q59.pages[0].yifa_short, '窄（空間）');
assert.strictEqual(q59.passage_yifa, '窄（空間）');

const q60 = JSON.parse(read('data/quizzes/q60-semai-yifa-to-sounding-object-v1.json'));
assert.strictEqual(q60.passage_yifa, '窄（空間）');
assert.strictEqual(q60.hotspot.left, 46.22);
assert.strictEqual(q60.hotspot.width, 44.48);

const q36 = JSON.parse(read('data/quizzes/yifa-to-yue-example-semai-v1.json'));
assert.strictEqual(QuizRunner.yifaToYueExampleSlides(q36).length, 6);

assert.ok(read('js/app.js').indexOf('極く狭い路地の奥にひっそりとある店で、少しでも気を抜くと見落としてしまう。') === -1);
assert.ok(read('js/app.js').indexOf('renderChunks') !== -1);
assert.ok(read('js/group.js').indexOf('data/manifest-semai.json?v=20261221semai') !== -1);
assert.ok(read('js/progress.js').indexOf("groupSlug + ':' + (chunkId | 0)") !== -1);
assert.strictEqual(Q60.YIFA, '極之');
assert.ok(Q61.QUIZ_ID.indexOf('goku') !== -1);

const store = {};
global.localStorage = {
  getItem: function (key) { return Object.prototype.hasOwnProperty.call(store, key) ? store[key] : null; },
  setItem: function (key, value) { store[key] = String(value); },
  removeItem: function (key) { delete store[key]; },
};
const Progress = require(path.join(root, 'js/progress.js'));
const slug = 'goku-semai-roji';
const stamp = '2026-12-20T08:00:00.000Z';
Progress.markPracticeSequenceStep(slug, 1, 'T1', [1], stamp, 1);
Progress.markPracticeSequenceStep(slug, 1, 'T1', [1], stamp, 2);
assert.deepStrictEqual(Progress.getPracticeSlot(slug, 1).completedSequences, [1]);
assert.deepStrictEqual(Progress.getPracticeSlot(slug, 2).completedSequences, [1]);
Progress.markPracticeSequenceStep(slug, 2, 'T1', [1, 2], stamp, 2);
assert.deepStrictEqual(Progress.getPracticeSlot(slug, 1).completedSequences, [1]);
assert.deepStrictEqual(Progress.getPracticeSlot(slug, 2).completedSequences, [1, 2]);
assert.strictEqual(Progress.practiceSlotKey(slug, 1), slug);
assert.strictEqual(Progress.practiceSlotKey(slug, 2), slug + ':2');
assert.strictEqual(Progress.KEY, 'website-manager-progress-v2-test');

console.log('semai schedule tests passed');
