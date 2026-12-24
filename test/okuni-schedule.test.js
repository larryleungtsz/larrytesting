/**
 * 奥に uses the same T1-T6 slot order and waits as 極く, 狭い, and 路地の,
 * with its own quiz files and progress key. Entry UI shows the passage,
 * then 極く, 狭い, 路地の, and 奥に.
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
const Q60 = require(path.join(root, 'js/q60.js'));
const Q61 = require(path.join(root, 'js/q61.js'));

function read(rel) {
  return fs.readFileSync(path.join(root, rel), 'utf8');
}

const AUDIO = 'audio/chunk-okuni-start-earlier.mp3';
const AUDIO_SHA = 'a438d393dff75ea424a50676ba059c5feb7228adf633016367caa92a6e83fc73';
const UNION = { left: 50.58, top: 33.33, width: 49.13, height: 58.85, unit: 'percent' };

const goku = JSON.parse(read('data/manifest.json'));
const semai = JSON.parse(read('data/manifest-semai.json'));
const rojino = JSON.parse(read('data/manifest-rojino.json'));
const okuni = JSON.parse(read('data/manifest-okuni.json'));
assert.strictEqual(goku.quizzes.length, 61);
assert.strictEqual(semai.quizzes.length, 61);
assert.strictEqual(rojino.quizzes.length, 61);
assert.strictEqual(okuni.quizzes.length, 61);
assert.ok(okuni.quizzes.every(function (row) { return row.chunk_id === 4; }));
assert.deepStrictEqual(
  okuni.quizzes.map(function (row) { return row.q_number; }),
  rojino.quizzes.map(function (row) { return row.q_number; })
);
assert.deepStrictEqual(
  okuni.quizzes.map(function (row) { return row.schedule_slot; }),
  rojino.quizzes.map(function (row) { return row.schedule_slot; })
);
assert.deepStrictEqual(
  okuni.quizzes.map(function (row) { return row.sequence; }),
  rojino.quizzes.map(function (row) { return row.sequence; })
);
assert.deepStrictEqual(
  Array.from(new Set(okuni.quizzes.map(function (row) { return row.quiz_id; }))).sort(),
  [
    'example-listen-roji-4-v1',
    'meaning-object-roji-4-v1',
    'pronunciation-contrast-okuni-v1',
    'q39-cloze-speak-chunk-okuni-v1',
    'q44-hear-tap-okuni-v1',
    'q49-okuni-sounding-mnemonic-to-combined-image-v1',
    'q50-okuni-combined-image-to-meaning-object-v1',
    'q51-okuni-yifa-to-meaning-object-link-v1',
    'q52-okuni-sounding-short-to-sounding-split-link-v1',
    'q53-okuni-sounding-object-description-to-sounding-split-v1',
    'q54-okuni-sounding-mnemonic-to-spoken-japanese-v1',
    'q55-okuni-combined-image-to-sounding-short-bubbles-v1',
    'q56-okuni-listen-sounding-pieces-combined-image-v1',
    'q57-okuni-combined-image-to-sounding-object-v1',
    'q59-okuni-passage-yifa-to-yue-example-v1',
    'q60-okuni-yifa-to-sounding-object-v1',
    'q61-okuni-sounding-object-to-speaking-v1',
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

const openedAt = Date.parse('2026-12-20T08:00:00+08:00');
const start = Schedule.practiceSequenceGate(okuni.quizzes, {}, openedAt);
assert.strictEqual(start.slot, 'T1');
assert.deepStrictEqual(start.steps.map(function (row) { return row.q_number; }), [
  'Q51', 'Q7',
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

const q49 = JSON.parse(read('data/quizzes/q49-okuni-sounding-mnemonic-to-combined-image-v1.json'));
assert.deepStrictEqual(q49.prompts.map(function (row) { return row.prompt; }), [
  '站在走廊模型旁的鱷魚',
  '戴住拳套、握實揮出的拳頭',
  '表情暈眩、身體後傾的卡通梨',
]);
assert.strictEqual(q49.prompts[0].hotspot.left, 69.77);
assert.strictEqual(q49.prompts[1].hotspot.left, 59.88);
assert.strictEqual(q49.prompts[2].hotspot.left, 50.58);
assert.strictEqual(q49.meaning_hotspot.hotspot.left, 6.98);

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

const q55 = JSON.parse(read('data/quizzes/q55-okuni-combined-image-to-sounding-short-bubbles-v1.json'));
assert.deepStrictEqual(q55.slides[0].hotspot, UNION);
assert.deepStrictEqual(q55.slides[1].correct_texts, [
  '站在走廊模型旁的鱷魚',
  '戴住拳套、握實揮出的拳頭',
  '表情暈眩、身體後傾的卡通梨',
]);
assert.strictEqual(q55.slides[1].sampling.exclude_target_chunk, '奥に');
assert.ok(q55.slides[1].distractor_pool.every(function (row) { return row.chunk !== '奥に'; }));

const q56 = JSON.parse(read('data/quizzes/q56-okuni-listen-sounding-pieces-combined-image-v1.json'));
assert.strictEqual(q56.slides[0].audio, AUDIO);
assert.strictEqual(q56.slides[1].correct, '鱷拳梨');

const q57 = JSON.parse(read('data/quizzes/q57-okuni-combined-image-to-sounding-object-v1.json'));
assert.deepStrictEqual(q57.hotspot, UNION);

const q59 = JSON.parse(read('data/quizzes/q59-okuni-passage-yifa-to-yue-example-v1.json'));
assert.strictEqual(q59.pages.length, 1);
assert.strictEqual(q59.pages[0].yifa_short, '…最入面');
assert.strictEqual(q59.passage_yifa, '…最入面');

const q60 = JSON.parse(read('data/quizzes/q60-okuni-yifa-to-sounding-object-v1.json'));
assert.strictEqual(q60.passage_yifa, '…最入面');
assert.strictEqual(q60.slides[0].shown_text, '…最入面');
assert.strictEqual(q60.slides[0].instruction, '');
assert.strictEqual(q60.slides[0].button, '我已經記住咗');
assert.strictEqual(q60.slides[1].instruction, '喺張圖點番同發音有關既物件');
assert.deepStrictEqual(q60.hotspot, UNION);

const q61 = JSON.parse(read('data/quizzes/q61-okuni-sounding-object-to-speaking-v1.json'));
assert.deepStrictEqual(q61.slides[0].hotspot, UNION);
assert.strictEqual(q61.slides[0].instruction, '');
assert.strictEqual(q61.slides[0].button, '已記住張圖');
assert.strictEqual(q61.slides[0].show_chunk, false);
assert.strictEqual(q61.slides[1].instruction, '請錄低日文讀音');
assert.strictEqual(q61.slides[1].show_image, false);
assert.strictEqual(q61.recording_ui.skip_button_label, '暫時跳過');
assert.strictEqual(q61.recording_ui.skip_visible_when_status, '未開到咪。');
assert.strictEqual(Q61.SKIP_LABEL, '暫時跳過');
assert.strictEqual(Q61.STATUS_NO_MIC, '未開到咪。');
assert.strictEqual(Q60.YIFA, '極之');

const q36 = JSON.parse(read('data/quizzes/yifa-to-yue-example-okuni-v1.json'));
assert.strictEqual(QuizRunner.yifaToYueExampleSlides(q36).length, 7);

assert.ok(read('js/app.js').indexOf('極く狭い路地の奥にひっそりとある店で、少しでも気を抜くと見落としてしまう。') === -1);
assert.ok(read('js/app.js').indexOf('renderChunks') !== -1);
assert.ok(read('js/app.js').indexOf('PRACTICE_CHUNK_IDS') !== -1);
assert.ok(read('js/app.js').indexOf('admittedPracticeChunkIds') !== -1);
assert.ok(read('js/group.js').indexOf('data/manifest-okuni.json?v=20261223v2') !== -1);
assert.ok(read('js/group.js').indexOf('data/manifest-rojino.json?v=20261223v2') !== -1);
assert.ok(read('js/progress.js').indexOf("groupSlug + ':schedule-v2:'") !== -1);
assert.ok(read('index.html').indexOf('開始只得極く') !== -1);
assert.ok(read('js/app.js').indexOf('PRACTICE_CHUNK_IDS') !== -1);
assert.ok(read('index.html').indexOf('開始只得極く') !== -1);
assert.ok(read('index.html').indexOf('js/app.js?v=20261224aruimi') !== -1);
assert.ok(read('group.html').indexOf('js/group.js?v=20261224aruimi') !== -1);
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
assert.strictEqual(Progress.practiceSlotKey(slug, 1), slug + ':schedule-v2:1');
assert.strictEqual(Progress.practiceSlotKey(slug, 2), slug + ':schedule-v2:2');
assert.strictEqual(Progress.practiceSlotKey(slug, 3), slug + ':schedule-v2:3');
assert.strictEqual(Progress.practiceSlotKey(slug, 4), slug + ':schedule-v2:4');
assert.strictEqual(Progress.KEY, 'website-manager-progress-v2-test');

console.log('okuni schedule tests passed');
