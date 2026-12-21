/**
 * 路地の uses the same T1-T6 slot order and waits as 極く and 狭い, with its
 * own quiz files and progress key. Entry UI shows the passage, then 極く,
 * 狭い, and 路地の.
 *   node test/rojino-schedule.test.js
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
const rojino = JSON.parse(read('data/manifest-rojino.json'));
assert.strictEqual(goku.quizzes.length, 76);
assert.strictEqual(semai.quizzes.length, 76);
assert.strictEqual(rojino.quizzes.length, 76);
assert.ok(goku.quizzes.every(function (row) { return row.chunk_id === 1; }));
assert.ok(semai.quizzes.every(function (row) { return row.chunk_id === 2; }));
assert.ok(rojino.quizzes.every(function (row) { return row.chunk_id === 3; }));
assert.deepStrictEqual(
  rojino.quizzes.map(function (row) { return row.q_number; }),
  goku.quizzes.map(function (row) { return row.q_number; })
);
assert.deepStrictEqual(
  rojino.quizzes.map(function (row) { return row.schedule_slot; }),
  goku.quizzes.map(function (row) { return row.schedule_slot; })
);
assert.deepStrictEqual(
  rojino.quizzes.map(function (row) { return row.sequence; }),
  goku.quizzes.map(function (row) { return row.sequence; })
);
assert.deepStrictEqual(
  Array.from(new Set(rojino.quizzes.map(function (row) { return row.quiz_id; }))).sort(),
  [
    'example-listen-roji-3-v1',
    'meaning-object-roji-3-v1',
    'pronunciation-contrast-rojino-v1',
    'q39-cloze-speak-chunk-rojino-v1',
    'q44-hear-tap-rojino-v1',
    'q49-rojino-sounding-mnemonic-to-combined-image-v1',
    'q50-rojino-combined-image-to-meaning-object-v1',
    'q51-rojino-yifa-to-meaning-object-link-v1',
    'q52-rojino-sounding-short-to-sounding-split-link-v1',
    'q53-rojino-sounding-object-description-to-sounding-split-v1',
    'q54-rojino-sounding-mnemonic-to-spoken-japanese-v1',
    'q55-rojino-combined-image-to-sounding-short-bubbles-v1',
    'q56-rojino-listen-sounding-pieces-combined-image-v1',
    'q57-rojino-combined-image-to-sounding-object-v1',
    'q59-rojino-passage-yifa-to-yue-example-v1',
    'q60-rojino-yifa-to-sounding-object-v1',
    'q61-rojino-sounding-object-to-speaking-v1',
    'shadow-025-roji-3-v1',
    'shadow-05-roji-3-v1',
    'sounding-roji-3-v1',
    'yifa-to-spoken-target-rojino-v1',
    'yifa-to-yue-example-rojino-v1',
  ]
);

const openedAt = Date.parse('2026-12-20T08:00:00+08:00');
const start = Schedule.practiceSequenceGate(rojino.quizzes, {}, openedAt);
assert.strictEqual(start.slot, 'T1');
assert.deepStrictEqual(start.steps.map(function (row) { return row.q_number; }), [
  'Q51', 'Q50', 'Q56', 'Q49', 'Q6', 'Q52', 'Q10', 'Q44', 'Q33', 'Q4', 'Q7', 'Q59', 'Q34',
]);

const q44 = JSON.parse(read('data/quizzes/q44-hear-tap-rojino-v1.json'));
assert.strictEqual(q44.chunk_audio, 'https://raw.githubusercontent.com/larryleungtsz/flashcard-app/03207c8ba3aaf48c0dc161abdc69d9c595a8fae0/audio/chunk-rojino.mp3');
const q44Slides = QuizRunner.hearTapSlides(q44, function () { return 0; });
assert.strictEqual(q44Slides[0].type, 'hear_tap_listen');
assert.strictEqual(q44Slides[0].audio, q44.chunk_audio);

const q51 = JSON.parse(read('data/quizzes/q51-rojino-yifa-to-meaning-object-link-v1.json'));
assert.strictEqual(q51.pairs.filter(function (pair) { return pair.required; }).length, 1);
assert.strictEqual(q51.pairs.filter(function (pair) { return pair.required; })[0].chunk, '路地の');
assert.strictEqual(q51.pairs.filter(function (pair) { return pair.required; })[0].left, '巷仔嘅');
assert.deepStrictEqual(q51.group_counts, [2, 3]);
for (let i = 0; i < 20; i++) {
  const linkSlides = QuizRunner.yifaMeaningLinkSlides(q51, function () { return i / 20; });
  assert.ok(linkSlides[0].left.some(function (pair) { return pair.chunk === '路地の'; }));
  assert.ok(linkSlides[0].pair_count === 2 || linkSlides[0].pair_count === 3);
}

const q52 = JSON.parse(read('data/quizzes/q52-rojino-sounding-short-to-sounding-split-link-v1.json'));
assert.strictEqual(q52.chunks.filter(function (row) { return row.required; })[0].chunk, '路地の');
assert.deepStrictEqual(q52.sampling.never_draw, ['奥に', '極く']);
assert.deepStrictEqual(q52.sampling.forbid_together, [['狭い', '店で']]);
for (let i = 0; i < 40; i++) {
  const drawn = QuizRunner.soundingSplitLinkSlides(q52)[0];
  assert.ok(drawn.left.some(function (piece) { return piece.chunk === '路地の'; }));
  assert.ok(drawn.extra_chunks.indexOf('奥に') === -1);
  assert.ok(drawn.extra_chunks.indexOf('極く') === -1);
  assert.ok(!(drawn.extra_chunks.indexOf('狭い') !== -1 && drawn.extra_chunks.indexOf('店で') !== -1));
}

const q10 = JSON.parse(read('data/quizzes/example-listen-roji-3-v1.json'));
assert.strictEqual(q10.example_l1, '1. 巷子的盡頭有間店。\n2. 我鐘意呢一帶巷子的氣氛。\n3. 窄巷子的中段見到熱氣。');
assert.ok(q10.example_l1.indexOf('巷仔嘅') === -1);

const q34 = JSON.parse(read('data/quizzes/yifa-to-spoken-target-rojino-v1.json'));
assert.deepStrictEqual(q34.yifa_short_name_pool, ['巷仔嘅', '橫巷嘅', '後巷嘅']);

const q53 = JSON.parse(read('data/quizzes/q53-rojino-sounding-object-description-to-sounding-split-v1.json'));
assert.strictEqual(q53.correct, '攞氈螺');
assert.strictEqual(
  q53.slides[0].text,
  '正好 1隻卡通螺伸手去高櫃，手碰到櫃頂向外垂下的一張有流蘇的氈（攞）、高櫃頂向外垂下的一張有流蘇的氈，同正好 1隻卡通螺，站在高櫃旁邊，面向上方'
);

const q59 = JSON.parse(read('data/quizzes/q59-rojino-passage-yifa-to-yue-example-v1.json'));
assert.strictEqual(q59.pages.length, 1);
assert.strictEqual(q59.pages[0].yifa_short, '巷仔嘅');
assert.strictEqual(q59.passage_yifa, '巷仔嘅');

const q60 = JSON.parse(read('data/quizzes/q60-rojino-yifa-to-sounding-object-v1.json'));
assert.strictEqual(q60.passage_yifa, '巷仔嘅');
assert.strictEqual(q60.hotspot.left, 6.1);
assert.strictEqual(q60.hotspot.width, 43.32);
assert.strictEqual(q60.hotspot.height, 83.86);

const q36 = JSON.parse(read('data/quizzes/yifa-to-yue-example-rojino-v1.json'));
assert.strictEqual(QuizRunner.yifaToYueExampleSlides(q36).length, 3);
assert.deepStrictEqual(q36.pages.map(function (page) { return page.yifa_short; }), ['後巷嘅', '橫巷嘅', '巷仔嘅']);

assert.ok(read('js/app.js').indexOf('極く狭い路地の奥にひっそりとある店で、少しでも気を抜くと見落としてしまう。') === -1);
assert.ok(read('js/app.js').indexOf('renderChunks') !== -1);
assert.ok(read('js/app.js').indexOf('chunk.id === 3') !== -1);
assert.ok(read('js/group.js').indexOf('data/manifest-rojino.json?v=20261221rojino') !== -1);
assert.ok(read('js/group.js').indexOf('data/manifest-semai.json?v=20261221semai') !== -1);
assert.ok(read('js/progress.js').indexOf("groupSlug + ':' + (chunkId | 0)") !== -1);
assert.ok(read('index.html').indexOf('路地の') !== -1);
assert.ok(read('index.html').indexOf('js/app.js?v=20261221rojino') !== -1);
assert.ok(read('group.html').indexOf('js/group.js?v=20261221rojino') !== -1);
assert.ok(read('group.html').indexOf('href="index.html"') !== -1);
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
Progress.markPracticeSequenceStep(slug, 1, 'T1', [1], stamp, 3);
assert.deepStrictEqual(Progress.getPracticeSlot(slug, 1).completedSequences, [1]);
assert.deepStrictEqual(Progress.getPracticeSlot(slug, 2).completedSequences, [1]);
assert.deepStrictEqual(Progress.getPracticeSlot(slug, 3).completedSequences, [1]);
Progress.markPracticeSequenceStep(slug, 2, 'T1', [1, 2], stamp, 3);
assert.deepStrictEqual(Progress.getPracticeSlot(slug, 1).completedSequences, [1]);
assert.deepStrictEqual(Progress.getPracticeSlot(slug, 2).completedSequences, [1]);
assert.deepStrictEqual(Progress.getPracticeSlot(slug, 3).completedSequences, [1, 2]);
assert.strictEqual(Progress.practiceSlotKey(slug, 1), slug);
assert.strictEqual(Progress.practiceSlotKey(slug, 2), slug + ':2');
assert.strictEqual(Progress.practiceSlotKey(slug, 3), slug + ':3');
assert.strictEqual(Progress.KEY, 'website-manager-progress-v2-test');

console.log('rojino schedule tests passed');
