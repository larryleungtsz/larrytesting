/**
 * 奥に uses the same T1-T6 slot order and waits as 極く, 狭い, and 路地の,
 * with its own quiz files and progress key. Entry UI shows the passage,
 * then 極く, 狭い, 路地の, and 奥に.
 * Q49, Q55, Q57, Q60, and Q61 stay off this manifest: 奥に sounding
 * hotspots for 鱷, 拳, 梨, and their union box are not in this repo.
 *   node test/okuni-schedule.test.js
 */
'use strict';

const assert = require('assert');
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const Schedule = require(path.join(root, 'js/schedule.js'));
const QuizRunner = require(path.join(root, 'js/quiz-runner.js'));

function read(rel) {
  return fs.readFileSync(path.join(root, rel), 'utf8');
}

const SKIP = { Q49: true, Q55: true, Q57: true, Q60: true, Q61: true };
const AUDIO = 'audio/chunk-okuni-start-earlier.mp3';
const AUDIO_SHA = 'a438d393dff75ea424a50676ba059c5feb7228adf633016367caa92a6e83fc73';

const goku = JSON.parse(read('data/manifest.json'));
const semai = JSON.parse(read('data/manifest-semai.json'));
const rojino = JSON.parse(read('data/manifest-rojino.json'));
const okuni = JSON.parse(read('data/manifest-okuni.json'));
assert.strictEqual(goku.quizzes.length, 76);
assert.strictEqual(semai.quizzes.length, 76);
assert.strictEqual(rojino.quizzes.length, 76);
assert.strictEqual(okuni.quizzes.length, 61);
assert.ok(okuni.quizzes.every(function (row) { return row.chunk_id === 4; }));
assert.ok(okuni.quizzes.every(function (row) { return !SKIP[row.q_number]; }));

const rojinoKept = rojino.quizzes.filter(function (row) { return !SKIP[row.q_number]; });
assert.deepStrictEqual(
  okuni.quizzes.map(function (row) { return row.q_number; }),
  rojinoKept.map(function (row) { return row.q_number; })
);
assert.deepStrictEqual(
  okuni.quizzes.map(function (row) { return row.schedule_slot; }),
  rojinoKept.map(function (row) { return row.schedule_slot; })
);
assert.deepStrictEqual(
  okuni.quizzes.map(function (row) { return row.sequence; }),
  rojinoKept.map(function (row) { return row.sequence; })
);
assert.deepStrictEqual(
  Array.from(new Set(okuni.quizzes.map(function (row) { return row.quiz_id; }))).sort(),
  [
    'example-listen-roji-4-v1',
    'meaning-object-roji-4-v1',
    'pronunciation-contrast-okuni-v1',
    'q39-cloze-speak-chunk-okuni-v1',
    'q44-hear-tap-okuni-v1',
    'q50-okuni-combined-image-to-meaning-object-v1',
    'q51-okuni-yifa-to-meaning-object-link-v1',
    'q52-okuni-sounding-short-to-sounding-split-link-v1',
    'q53-okuni-sounding-object-description-to-sounding-split-v1',
    'q54-okuni-sounding-mnemonic-to-spoken-japanese-v1',
    'q56-okuni-listen-sounding-pieces-combined-image-v1',
    'q59-okuni-passage-yifa-to-yue-example-v1',
    'shadow-025-roji-4-v1',
    'shadow-05-roji-4-v1',
    'sounding-roji-4-v1',
    'yifa-to-spoken-target-okuni-v1',
    'yifa-to-yue-example-okuni-v1',
  ]
);
okuni.quizzes.forEach(function (row) {
  assert.ok(fs.existsSync(path.join(root, row.file)), row.file);
});
['Q49', 'Q55', 'Q57', 'Q60', 'Q61'].forEach(function (q) {
  assert.ok(!fs.existsSync(path.join(root, 'data/quizzes/q' + q.slice(1) + '-okuni-' + (
    q === 'Q49' ? 'sounding-mnemonic-to-combined-image-v1' :
    q === 'Q55' ? 'combined-image-to-sounding-short-bubbles-v1' :
    q === 'Q57' ? 'combined-image-to-sounding-object-v1' :
    q === 'Q60' ? 'yifa-to-sounding-object-v1' :
    'sounding-object-to-speaking-v1'
  ) + '.json')));
});

const openedAt = Date.parse('2026-12-20T08:00:00+08:00');
const start = Schedule.practiceSequenceGate(okuni.quizzes, {}, openedAt);
assert.strictEqual(start.slot, 'T1');
assert.deepStrictEqual(start.steps.map(function (row) { return row.q_number; }), [
  'Q51', 'Q50', 'Q56', 'Q6', 'Q52', 'Q10', 'Q44', 'Q33', 'Q4', 'Q7', 'Q59', 'Q34',
]);

const audioBytes = fs.readFileSync(path.join(root, AUDIO));
assert.strictEqual(crypto.createHash('sha256').update(audioBytes).digest('hex'), AUDIO_SHA);

const q4 = JSON.parse(read('data/quizzes/shadow-025-roji-4-v1.json'));
assert.strictEqual(q4.slides[0].audio, AUDIO);
const q6 = JSON.parse(read('data/quizzes/sounding-roji-4-v1.json'));
assert.strictEqual(q6.slides[0].audio, AUDIO);
const q7 = JSON.parse(read('data/quizzes/shadow-05-roji-4-v1.json'));
assert.strictEqual(q7.slides[0].audio, AUDIO);
const q39 = JSON.parse(read('data/quizzes/q39-cloze-speak-chunk-okuni-v1.json'));
assert.strictEqual(q39.chunk.audio_url, AUDIO);

const q44 = JSON.parse(read('data/quizzes/q44-hear-tap-okuni-v1.json'));
assert.strictEqual(q44.chunk_audio, AUDIO);
assert.ok(q44.items.every(function (item) { return String(item.file).indexOf('audio/q44-') === 0; }));
const q44Slides = QuizRunner.hearTapSlides(q44, function () { return 0; });
assert.strictEqual(q44Slides[0].type, 'hear_tap_listen');
assert.strictEqual(q44Slides[0].audio, AUDIO);

const q33 = JSON.parse(read('data/quizzes/pronunciation-contrast-okuni-v1.json'));
assert.ok(JSON.stringify(q33).indexOf(AUDIO) === -1);
assert.ok(JSON.stringify(q33).indexOf('chunk-okuni-start-earlier') === -1);

const q51 = JSON.parse(read('data/quizzes/q51-okuni-yifa-to-meaning-object-link-v1.json'));
assert.strictEqual(q51.pairs.filter(function (pair) { return pair.required; }).length, 1);
assert.strictEqual(q51.pairs.filter(function (pair) { return pair.required; })[0].chunk, '奥に');
assert.strictEqual(q51.pairs.filter(function (pair) { return pair.required; })[0].left, '…最入面');
assert.deepStrictEqual(q51.group_counts, [2, 3]);
q51.pairs.forEach(function (pair) {
  assert.ok(pair.right.length <= 25, pair.right);
});
for (let i = 0; i < 20; i++) {
  const linkSlides = QuizRunner.yifaMeaningLinkSlides(q51, function () { return i / 20; });
  assert.ok(linkSlides[0].left.some(function (pair) { return pair.chunk === '奥に'; }));
  assert.ok(linkSlides[0].pair_count === 2 || linkSlides[0].pair_count === 3);
}

const q52 = JSON.parse(read('data/quizzes/q52-okuni-sounding-short-to-sounding-split-link-v1.json'));
assert.strictEqual(q52.chunks.filter(function (row) { return row.required; })[0].chunk, '奥に');
assert.deepStrictEqual(q52.sampling.never_draw, ['極く']);
assert.deepStrictEqual(q52.sampling.forbid_together, [['狭い', '店で']]);
for (let i = 0; i < 40; i++) {
  const drawn = QuizRunner.soundingSplitLinkSlides(q52)[0];
  assert.ok(drawn.left.some(function (piece) { return piece.chunk === '奥に'; }));
  assert.ok(drawn.extra_chunks.indexOf('極く') === -1);
  assert.ok(!(drawn.extra_chunks.indexOf('狭い') !== -1 && drawn.extra_chunks.indexOf('店で') !== -1));
}

const q10 = JSON.parse(read('data/quizzes/example-listen-roji-4-v1.json'));
assert.strictEqual(q10.example_l1, '1. 喺巷仔嘅深處。\n2. 店靜靜地喺死巷嘅深處。\n3. 廚房再向深處伸出去。');
assert.ok(q10.example_l1.indexOf('最入面') === -1);

const q34 = JSON.parse(read('data/quizzes/yifa-to-spoken-target-okuni-v1.json'));
assert.deepStrictEqual(q34.yifa_short_name_pool, [
  '…深處（地方）', '…最入面', '…入面', '向…深處', '入去（最入面）', '…深處（心理）', '喺心底',
]);
assert.strictEqual(q34.chunk.audio_url, AUDIO);
assert.deepStrictEqual(q34.confirmed_senses.map(function (sense) { return sense.sense_id; }), ['S1', 'S2', 'S3']);

const q50 = JSON.parse(read('data/quizzes/q50-okuni-combined-image-to-meaning-object-v1.json'));
assert.strictEqual(q50.slides[0].hotspot.left, 6.98);
assert.deepStrictEqual(q50.slides[1].correct_texts, [
  '一個長長的深邃木走廊模型',
  '一顆發光的紅色目標圓點',
  '箭頭指著漆黑的最底端',
]);

const q53 = JSON.parse(read('data/quizzes/q53-okuni-sounding-object-description-to-sounding-split-v1.json'));
assert.strictEqual(q53.correct, '鱷拳梨');
assert.strictEqual(
  q53.slides[0].text,
  '正好一條鱷魚，站在走廊模型旁邊、鱷魚一隻戴住拳套、握實的拳頭，打到卡通梨，同一顆被拳頭打到的卡通梨，面部暈眩、身體後傾，腳幾乎離地'
);

const q54 = JSON.parse(read('data/quizzes/q54-okuni-sounding-mnemonic-to-spoken-japanese-v1.json'));
assert.strictEqual(q54.prompt, '鱷拳梨');
assert.strictEqual(q54.chunk.audio_url, AUDIO);

const q56 = JSON.parse(read('data/quizzes/q56-okuni-listen-sounding-pieces-combined-image-v1.json'));
assert.strictEqual(q56.slides[0].audio, AUDIO);
assert.strictEqual(q56.slides[1].correct, '鱷拳梨');

const q59 = JSON.parse(read('data/quizzes/q59-okuni-passage-yifa-to-yue-example-v1.json'));
assert.strictEqual(q59.pages.length, 1);
assert.strictEqual(q59.pages[0].yifa_short, '…最入面');
assert.strictEqual(q59.passage_yifa, '…最入面');

const q36 = JSON.parse(read('data/quizzes/yifa-to-yue-example-okuni-v1.json'));
assert.strictEqual(QuizRunner.yifaToYueExampleSlides(q36).length, 7);

assert.ok(read('js/app.js').indexOf('極く狭い路地の奥にひっそりとある店で、少しでも気を抜くと見落としてしまう。') === -1);
assert.ok(read('js/app.js').indexOf('renderChunks') !== -1);
assert.ok(read('js/app.js').indexOf('chunk.id === 4') !== -1);
assert.ok(read('js/group.js').indexOf('data/manifest-okuni.json?v=20261221okuni') !== -1);
assert.ok(read('js/group.js').indexOf('data/manifest-rojino.json?v=20261221rojino') !== -1);
assert.ok(read('js/progress.js').indexOf("groupSlug + ':' + (chunkId | 0)") !== -1);
assert.ok(read('index.html').indexOf('奥に') !== -1);
assert.ok(read('index.html').indexOf('極く、狭い、路地の 或者 奥に') !== -1);
assert.ok(read('index.html').indexOf('js/app.js?v=20261221okuni') !== -1);
assert.ok(read('group.html').indexOf('js/group.js?v=20261221okuni') !== -1);
assert.ok(read('group.html').indexOf('href="index.html"') !== -1);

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
Progress.markPracticeSequenceStep(slug, 1, 'T1', [1], stamp, 4);
assert.deepStrictEqual(Progress.getPracticeSlot(slug, 1).completedSequences, [1]);
assert.deepStrictEqual(Progress.getPracticeSlot(slug, 2).completedSequences, [1]);
assert.deepStrictEqual(Progress.getPracticeSlot(slug, 3).completedSequences, [1]);
assert.deepStrictEqual(Progress.getPracticeSlot(slug, 4).completedSequences, [1]);
Progress.markPracticeSequenceStep(slug, 2, 'T1', [1, 2], stamp, 4);
assert.deepStrictEqual(Progress.getPracticeSlot(slug, 1).completedSequences, [1]);
assert.deepStrictEqual(Progress.getPracticeSlot(slug, 2).completedSequences, [1]);
assert.deepStrictEqual(Progress.getPracticeSlot(slug, 3).completedSequences, [1]);
assert.deepStrictEqual(Progress.getPracticeSlot(slug, 4).completedSequences, [1, 2]);
assert.strictEqual(Progress.practiceSlotKey(slug, 1), slug);
assert.strictEqual(Progress.practiceSlotKey(slug, 2), slug + ':2');
assert.strictEqual(Progress.practiceSlotKey(slug, 3), slug + ':3');
assert.strictEqual(Progress.practiceSlotKey(slug, 4), slug + ':4');
assert.strictEqual(Progress.KEY, 'website-manager-progress-v2-test');

console.log('okuni schedule tests passed');
