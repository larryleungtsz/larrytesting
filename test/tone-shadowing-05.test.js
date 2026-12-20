/**
 * Q7 tone_shadowing_05 stays on disk and off goku-semai-roji.
 * Nine roji files plus the official shared ある row. No shadow-05-roji-6.
 * Quiz JSON is the official sentence-group file, byte for byte.
 * The Q4 stepwise flow and the Q7 runner stay. Those rows are not in the
 * manifest. pronunciation-contrast-aru-v1 stays. Q1–Q6 and Q39–Q46 stay off.
 * The screen is the Q4 stepwise flow at the JSON 0.5× rate: 播放, then
 * 重播 and red 開始錄音, then 重聽自己, 重新錄, and 提交. No 完成跟讀.
 * 提交 emails Q7, not Q4. The question does not show the chunk writing.
 *   node test/tone-shadowing-05.test.js
 */
'use strict';

const assert = require('assert');
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const QuizRunner = require(path.join(root, 'js/quiz-runner.js'));
const Schedule = require(path.join(root, 'js/schedule.js'));

const CACHE = '20261216q7step';
const SENTENCE = '極く狭い路地の奥にひっそりとある店で、少しでも気を抜くと見落としてしまう。';
const CHASHU_SENTENCE = '叉焼はめっちゃしっとりしてて、味も濃厚。ちょっと焦げ目もある。';
const INSTRUCTION = '請聽 0.5× 詞塊示範，然後開始錄音跟讀。';
const STATUS_IDLE = '錄音將會分析你嘅語言能力';
const CHUNKS = ['極く', '狭い', '路地の', '奥に', 'ひっそりと', 'ある', '店で', '少しでも', '気を抜くと', '見落としてしまう'];
const SHARED_ID = 'shadow-05-chashu-shittori-8-v1';
const SCHEDULE_SHA256 = '30458b8d76a6bc4fed6f6dfce9c2bf1237d8588068bf093826e608354081ae84';
const NOW = Date.parse('2026-12-16T12:00:00+08:00');
const LIVE = [
  'shadow-05-roji-1-v1',
  'shadow-05-roji-2-v1',
  'shadow-05-roji-3-v1',
  'shadow-05-roji-4-v1',
  'shadow-05-roji-5-v1',
  'q59-goku-passage-yifa-to-yue-example-v1',
  SHARED_ID,
  'shadow-05-roji-7-v1',
  'shadow-05-roji-8-v1',
  'shadow-05-roji-9-v1',
  'shadow-05-roji-10-v1',
];
const SHA256 = {
  1: '4cda5e5ca1bbcaa8c023cab13a8674ceaf9c1ae0425a1e4547201a9738d57083',
  2: '898b85dbf470aafbe4f6c6a2a18049fd3d0d26980269eba7b5cdf18a282bb7c8',
  3: '33c37ff14e47a393f34f7fc5d6e1d3414542d83b6121057e0de9da383adf10e6',
  4: 'cd13f2d8ce31722516f8604e0216f6d83acddf56c4ad973b2707730f24c184c3',
  5: '59d0eaae4f47a55d26e0e918b4f060bade6401bcaf6beb4ca5c6f21289d9234d',
  6: '421935a9c49d6ee5d7c32b37ec08d8fbe20d367152b89de278d1f67cffcd3596',
  7: 'c5fe918bc68b034c7b37c603c137b7beafb38fed0035dbd0cb9cf231080c29aa',
  8: '1188aad46299755e9fe1c64338ac9aef1f432b89e94620e23650ae85251571e5',
  9: '151c96f3a91b29df57b51a6fc76b8f00d9a9296648e36166a84c91b7debce846',
  10: 'f335542e2fe7baf091fd3f583e68369b3dc8e9c86e3144fd6e603dc40d41262a',
};
const AUDIO = {
  1: 'https://raw.githubusercontent.com/larryleungtsz/flashcard-app/03207c8ba3aaf48c0dc161abdc69d9c595a8fae0/audio/chunk-goku.mp3',
  2: 'https://raw.githubusercontent.com/larryleungtsz/flashcard-app/03207c8ba3aaf48c0dc161abdc69d9c595a8fae0/audio/chunk-semai.mp3',
  3: 'https://raw.githubusercontent.com/larryleungtsz/flashcard-app/03207c8ba3aaf48c0dc161abdc69d9c595a8fae0/audio/chunk-rojino.mp3',
  4: 'https://raw.githubusercontent.com/larryleungtsz/flashcard-app/03207c8ba3aaf48c0dc161abdc69d9c595a8fae0/audio/chunk-okuni.mp3',
  5: 'https://raw.githubusercontent.com/larryleungtsz/flashcard-app/4bc4cf9c58f31df39548b5b584c66c11145a3578/audio/chunk-hissorito.mp3',
  6: 'https://raw.githubusercontent.com/larryleungtsz/flashcard-app/9bb9cbac845d0da464e3e275835569e4dcc6cc10/audio/chunk-aru.mp3',
  7: 'https://raw.githubusercontent.com/larryleungtsz/flashcard-app/9bb9cbac845d0da464e3e275835569e4dcc6cc10/audio/chunk-misede.mp3',
  8: 'https://raw.githubusercontent.com/larryleungtsz/flashcard-app/03207c8ba3aaf48c0dc161abdc69d9c595a8fae0/audio/chunk-sukoshidemo.mp3',
  9: 'https://raw.githubusercontent.com/larryleungtsz/flashcard-app/03207c8ba3aaf48c0dc161abdc69d9c595a8fae0/audio/chunk-kiwonukuto.mp3',
  10: 'https://raw.githubusercontent.com/larryleungtsz/flashcard-app/03207c8ba3aaf48c0dc161abdc69d9c595a8fae0/audio/chunk-miotoshiteshimau.mp3',
};
const OFF_PREFIXES = [
  'q39-', 'q40-', 'q41-', 'q42-', 'q43-', 'q44-', 'q45-', 'q46-',
  'loci-roji-', 'gloss-palace-roji-', 'meaning-object-', 'shadow-025-', 'story-roji-', 'story-aru-',
  'sounding-roji-', 'sounding-chashu-',
];

const failed = [];

function test(name, fn) {
  try {
    fn();
    console.log('ok  ' + name);
  } catch (err) {
    failed.push(name);
    console.error('FAIL ' + name);
    console.error(err && err.stack ? err.stack : err);
  }
}

function read(rel) {
  return fs.readFileSync(path.join(root, rel), 'utf8');
}

function fileFor(n) {
  if (n === 6) return 'data/quizzes/' + SHARED_ID + '.json';
  return 'data/quizzes/shadow-05-roji-' + n + '-v1.json';
}

function dueIds(manifest, schedule, chunkState, completedStages) {
  const due = manifest.quizzes.filter(function (meta) {
    return Schedule.dueStages({
      objective: meta.objective,
      kind: meta.kind,
      schedule: schedule,
      chunkState: chunkState,
      completedStages: completedStages || [],
      now: NOW,
      admitted: true,
      skipped: false,
    }).length > 0;
  });
  return Schedule.fixedPracticeSequence(manifest.quizzes).map(function (meta) { return meta.quiz_id; });
}

test('ten Q7 quizzes stay on disk and off the manifest', function () {
  const manifest = JSON.parse(read('data/manifest.json'));
  const scheduleBytes = fs.readFileSync(path.join(root, 'data/schedule.json'));
  const schedule = JSON.parse(scheduleBytes.toString('utf8'));
  const groups = JSON.parse(read('data/groups.json'));
  assert.strictEqual(groups.groups[0].slug, 'goku-semai-roji');
  assert.strictEqual(crypto.createHash('sha256').update(scheduleBytes).digest('hex'), SCHEDULE_SHA256);
  assert.deepStrictEqual(schedule.chunk_schedule.tone_shadowing_05, [
    'T01', 'T02', 'T03', 'T2', 'T5', 'T8', 'T13',
  ]);
  assert.deepStrictEqual(manifest.quizzes.map(function (meta) { return meta.quiz_id; }), ['q51-goku-yifa-to-meaning-object-link-v1', 'q50-goku-combined-image-to-meaning-object-v1', 'q56-goku-listen-sounding-pieces-combined-image-v1', 'q49-goku-sounding-mnemonic-to-combined-image-v1', 'sounding-roji-1-v1', 'q52-goku-sounding-short-to-sounding-split-link-v1', 'example-listen-roji-1-v1', 'q44-hear-tap-goku-v1', 'pronunciation-contrast-goku-v1', 'shadow-025-roji-1-v1', 'shadow-05-roji-1-v1', 'q59-goku-passage-yifa-to-yue-example-v1', 'yifa-to-spoken-target-goku-v1', 'yifa-to-yue-example-goku-v1', 'q51-goku-yifa-to-meaning-object-link-v1', 'meaning-object-roji-1-v1', 'q50-goku-combined-image-to-meaning-object-v1', 'q57-goku-combined-image-to-sounding-object-v1', 'q56-goku-listen-sounding-pieces-combined-image-v1', 'q55-goku-combined-image-to-sounding-short-bubbles-v1', 'q49-goku-sounding-mnemonic-to-combined-image-v1', 'q53-goku-sounding-object-description-to-sounding-split-v1', 'sounding-roji-1-v1', 'q52-goku-sounding-short-to-sounding-split-link-v1', 'q54-goku-sounding-mnemonic-to-spoken-japanese-v1', 'example-listen-roji-1-v1', 'q44-hear-tap-goku-v1', 'pronunciation-contrast-goku-v1', 'shadow-025-roji-1-v1', 'shadow-05-roji-1-v1', 'q39-cloze-speak-chunk-goku-v1', 'q59-goku-passage-yifa-to-yue-example-v1', 'yifa-to-spoken-target-goku-v1', 'q51-goku-yifa-to-meaning-object-link-v1', 'q50-goku-combined-image-to-meaning-object-v1', 'q56-goku-listen-sounding-pieces-combined-image-v1', 'q49-goku-sounding-mnemonic-to-combined-image-v1', 'sounding-roji-1-v1', 'q52-goku-sounding-short-to-sounding-split-link-v1', 'example-listen-roji-1-v1', 'q44-hear-tap-goku-v1', 'pronunciation-contrast-goku-v1', 'shadow-025-roji-1-v1', 'shadow-05-roji-1-v1', 'q59-goku-passage-yifa-to-yue-example-v1', 'yifa-to-spoken-target-goku-v1', 'yifa-to-yue-example-goku-v1', 'meaning-object-roji-1-v1', 'q57-goku-combined-image-to-sounding-object-v1', 'q55-goku-combined-image-to-sounding-short-bubbles-v1', 'q53-goku-sounding-object-description-to-sounding-split-v1', 'q54-goku-sounding-mnemonic-to-spoken-japanese-v1', 'q39-cloze-speak-chunk-goku-v1', 'yifa-to-yue-example-goku-v1', 'meaning-object-roji-1-v1', 'q57-goku-combined-image-to-sounding-object-v1', 'q55-goku-combined-image-to-sounding-short-bubbles-v1', 'q53-goku-sounding-object-description-to-sounding-split-v1', 'q54-goku-sounding-mnemonic-to-spoken-japanese-v1', 'q39-cloze-speak-chunk-goku-v1', 'yifa-to-yue-example-goku-v1', 'meaning-object-roji-1-v1', 'q57-goku-combined-image-to-sounding-object-v1', 'q55-goku-combined-image-to-sounding-short-bubbles-v1', 'q53-goku-sounding-object-description-to-sounding-split-v1', 'q54-goku-sounding-mnemonic-to-spoken-japanese-v1', 'shadow-025-roji-1-v1', 'q44-hear-tap-goku-v1', 'q59-goku-passage-yifa-to-yue-example-v1', 'yifa-to-spoken-target-goku-v1', 'q60-goku-yifa-to-sounding-object-v1', 'q61-goku-sounding-object-to-speaking-v1', 'q39-cloze-speak-chunk-goku-v1', 'q60-goku-yifa-to-sounding-object-v1', 'q61-goku-sounding-object-to-speaking-v1', 'q39-cloze-speak-chunk-goku-v1']);
  LIVE.forEach(function (id) {
    if (id === 'q59-goku-passage-yifa-to-yue-example-v1' || id === 'shadow-05-roji-1-v1') {
      assert.ok(manifest.quizzes.some(function (meta) { return meta.quiz_id === id; }), id);
      return;
    }
    assert.ok(fs.existsSync(path.join(root, 'data/quizzes/' + id + '.json')), id);
    if (['q51-goku-yifa-to-meaning-object-link-v1','q50-goku-combined-image-to-meaning-object-v1','q56-goku-listen-sounding-pieces-combined-image-v1','q49-goku-sounding-mnemonic-to-combined-image-v1','sounding-roji-1-v1','q52-goku-sounding-short-to-sounding-split-link-v1','example-listen-roji-1-v1','q44-hear-tap-goku-v1','pronunciation-contrast-goku-v1','shadow-025-roji-1-v1','shadow-05-roji-1-v1','q59-goku-passage-yifa-to-yue-example-v1','yifa-to-spoken-target-goku-v1','yifa-to-yue-example-goku-v1','q51-goku-yifa-to-meaning-object-link-v1','meaning-object-roji-1-v1','q50-goku-combined-image-to-meaning-object-v1','q57-goku-combined-image-to-sounding-object-v1','q56-goku-listen-sounding-pieces-combined-image-v1','q55-goku-combined-image-to-sounding-short-bubbles-v1','q49-goku-sounding-mnemonic-to-combined-image-v1','q53-goku-sounding-object-description-to-sounding-split-v1','sounding-roji-1-v1','q52-goku-sounding-short-to-sounding-split-link-v1','q54-goku-sounding-mnemonic-to-spoken-japanese-v1','example-listen-roji-1-v1','q44-hear-tap-goku-v1','pronunciation-contrast-goku-v1','shadow-025-roji-1-v1','shadow-05-roji-1-v1','q39-cloze-speak-chunk-goku-v1','q59-goku-passage-yifa-to-yue-example-v1','yifa-to-spoken-target-goku-v1','q51-goku-yifa-to-meaning-object-link-v1','q50-goku-combined-image-to-meaning-object-v1','q56-goku-listen-sounding-pieces-combined-image-v1','q49-goku-sounding-mnemonic-to-combined-image-v1','sounding-roji-1-v1','q52-goku-sounding-short-to-sounding-split-link-v1','example-listen-roji-1-v1','q44-hear-tap-goku-v1','pronunciation-contrast-goku-v1','shadow-025-roji-1-v1','shadow-05-roji-1-v1','q59-goku-passage-yifa-to-yue-example-v1','yifa-to-spoken-target-goku-v1','yifa-to-yue-example-goku-v1','meaning-object-roji-1-v1','q57-goku-combined-image-to-sounding-object-v1','q55-goku-combined-image-to-sounding-short-bubbles-v1','q53-goku-sounding-object-description-to-sounding-split-v1','q54-goku-sounding-mnemonic-to-spoken-japanese-v1','q39-cloze-speak-chunk-goku-v1','yifa-to-yue-example-goku-v1','meaning-object-roji-1-v1','q57-goku-combined-image-to-sounding-object-v1','q55-goku-combined-image-to-sounding-short-bubbles-v1','q53-goku-sounding-object-description-to-sounding-split-v1','q54-goku-sounding-mnemonic-to-spoken-japanese-v1','q39-cloze-speak-chunk-goku-v1','yifa-to-yue-example-goku-v1','meaning-object-roji-1-v1','q57-goku-combined-image-to-sounding-object-v1','q55-goku-combined-image-to-sounding-short-bubbles-v1','q53-goku-sounding-object-description-to-sounding-split-v1','q54-goku-sounding-mnemonic-to-spoken-japanese-v1','shadow-025-roji-1-v1','q44-hear-tap-goku-v1','q59-goku-passage-yifa-to-yue-example-v1','yifa-to-spoken-target-goku-v1','q60-goku-yifa-to-sounding-object-v1','q61-goku-sounding-object-to-speaking-v1','q39-cloze-speak-chunk-goku-v1','q60-goku-yifa-to-sounding-object-v1','q61-goku-sounding-object-to-speaking-v1','q39-cloze-speak-chunk-goku-v1'].indexOf(id) === -1) assert.ok(!manifest.quizzes.some(function (meta) { return meta.quiz_id === id; }), id);
  });
  assert.ok(manifest.quizzes.some(function (meta) { return meta.objective === 'tone_shadowing_05' && meta.quiz_id === 'shadow-05-roji-1-v1'; }));
  assert.ok(!fs.existsSync(path.join(root, 'data/quizzes/shadow-05-roji-6-v1.json')));
  assert.deepStrictEqual(Schedule.dueStages({
    objective: 'tone_shadowing_05',
    kind: 'chunk',
    schedule: schedule,
    chunkState: { stageIndex: 0, lastCompletedAt: null },
    completedStages: [],
    now: NOW,
    admitted: true,
    skipped: false,
  }), ['T01']);
  assert.deepStrictEqual(Schedule.dueStages({
    objective: 'tone_shadowing_05',
    kind: 'chunk',
    schedule: schedule,
    chunkState: { stageIndex: 1, lastCompletedAt: null },
    completedStages: [],
    now: NOW,
    admitted: true,
    skipped: false,
  }), ['T01']);
  assert.deepStrictEqual(Schedule.dueStages({
    objective: 'tone_shadowing_05',
    kind: 'chunk',
    schedule: schedule,
    chunkState: {
      stageIndex: Schedule.T1_STAGE_INDEX,
      lastCompletedAt: new Date(NOW - 60 * 1000).toISOString(),
    },
    completedStages: [],
    now: NOW,
    admitted: true,
    skipped: false,
  }), ['T01']);
  assert.deepStrictEqual(Schedule.dueStages({
    objective: 'tone_shadowing_05',
    kind: 'chunk',
    schedule: schedule,
    chunkState: {
      stageIndex: Schedule.T1_STAGE_INDEX + 1,
      lastCompletedAt: new Date(NOW - 10 * 24 * 3600 * 1000).toISOString(),
    },
    completedStages: [],
    now: NOW,
    admitted: true,
    skipped: false,
  }), ['T01']);
  assert.ok(Schedule.OBJECTIVE_PRACTICE_ORDER.indexOf('tone_shadowing_05') === -1);
  assert.ok(Schedule.compareObjectives('pronunciation_contrast', 'tone_shadowing_05') < 0);
  OFF_PREFIXES.forEach(function (prefix) {
    assert.ok(!manifest.quizzes.some(function (meta) {
      return String(meta.quiz_id).indexOf(prefix) === 0 && ['q51-goku-yifa-to-meaning-object-link-v1','q50-goku-combined-image-to-meaning-object-v1','q56-goku-listen-sounding-pieces-combined-image-v1','q49-goku-sounding-mnemonic-to-combined-image-v1','sounding-roji-1-v1','q52-goku-sounding-short-to-sounding-split-link-v1','example-listen-roji-1-v1','q44-hear-tap-goku-v1','pronunciation-contrast-goku-v1','shadow-025-roji-1-v1','shadow-05-roji-1-v1','q59-goku-passage-yifa-to-yue-example-v1','yifa-to-spoken-target-goku-v1','yifa-to-yue-example-goku-v1','q51-goku-yifa-to-meaning-object-link-v1','meaning-object-roji-1-v1','q50-goku-combined-image-to-meaning-object-v1','q57-goku-combined-image-to-sounding-object-v1','q56-goku-listen-sounding-pieces-combined-image-v1','q55-goku-combined-image-to-sounding-short-bubbles-v1','q49-goku-sounding-mnemonic-to-combined-image-v1','q53-goku-sounding-object-description-to-sounding-split-v1','sounding-roji-1-v1','q52-goku-sounding-short-to-sounding-split-link-v1','q54-goku-sounding-mnemonic-to-spoken-japanese-v1','example-listen-roji-1-v1','q44-hear-tap-goku-v1','pronunciation-contrast-goku-v1','shadow-025-roji-1-v1','shadow-05-roji-1-v1','q39-cloze-speak-chunk-goku-v1','q59-goku-passage-yifa-to-yue-example-v1','yifa-to-spoken-target-goku-v1','q51-goku-yifa-to-meaning-object-link-v1','q50-goku-combined-image-to-meaning-object-v1','q56-goku-listen-sounding-pieces-combined-image-v1','q49-goku-sounding-mnemonic-to-combined-image-v1','sounding-roji-1-v1','q52-goku-sounding-short-to-sounding-split-link-v1','example-listen-roji-1-v1','q44-hear-tap-goku-v1','pronunciation-contrast-goku-v1','shadow-025-roji-1-v1','shadow-05-roji-1-v1','q59-goku-passage-yifa-to-yue-example-v1','yifa-to-spoken-target-goku-v1','yifa-to-yue-example-goku-v1','meaning-object-roji-1-v1','q57-goku-combined-image-to-sounding-object-v1','q55-goku-combined-image-to-sounding-short-bubbles-v1','q53-goku-sounding-object-description-to-sounding-split-v1','q54-goku-sounding-mnemonic-to-spoken-japanese-v1','q39-cloze-speak-chunk-goku-v1','yifa-to-yue-example-goku-v1','meaning-object-roji-1-v1','q57-goku-combined-image-to-sounding-object-v1','q55-goku-combined-image-to-sounding-short-bubbles-v1','q53-goku-sounding-object-description-to-sounding-split-v1','q54-goku-sounding-mnemonic-to-spoken-japanese-v1','q39-cloze-speak-chunk-goku-v1','yifa-to-yue-example-goku-v1','meaning-object-roji-1-v1','q57-goku-combined-image-to-sounding-object-v1','q55-goku-combined-image-to-sounding-short-bubbles-v1','q53-goku-sounding-object-description-to-sounding-split-v1','q54-goku-sounding-mnemonic-to-spoken-japanese-v1','shadow-025-roji-1-v1','q44-hear-tap-goku-v1','q59-goku-passage-yifa-to-yue-example-v1','yifa-to-spoken-target-goku-v1','q60-goku-yifa-to-sounding-object-v1','q61-goku-sounding-object-to-speaking-v1','q39-cloze-speak-chunk-goku-v1','q60-goku-yifa-to-sounding-object-v1','q61-goku-sounding-object-to-speaking-v1','q39-cloze-speak-chunk-goku-v1'].indexOf(meta.quiz_id) === -1;
    }), prefix);
  });
  assert.ok(!manifest.quizzes.some(function (meta) { return meta.sentence === CHASHU_SENTENCE; }));
  assert.ok(manifest.quizzes.some(function (meta) { return meta.objective === 'pronunciation_sounding_select' && meta.quiz_id === 'sounding-roji-1-v1'; }));
  assert.ok(manifest.quizzes.some(function (meta) { return meta.objective === 'word_shadowing_025' && meta.quiz_id === 'shadow-025-roji-1-v1'; }));
  assert.ok(!manifest.quizzes.some(function (meta) { return meta.quiz_id === SHARED_ID; }));
  CHUNKS.forEach(function (text, index) {
    const n = index + 1;
    const rel = fileFor(n);
    const raw = fs.readFileSync(path.join(root, rel));
    assert.strictEqual(crypto.createHash('sha256').update(raw).digest('hex'), SHA256[n], rel);
    const quiz = JSON.parse(raw.toString('utf8'));
    const meta = manifest.quizzes.filter(function (row) { return row.file === rel; })[0];
    assert.strictEqual(quiz.objective, 'tone_shadowing_05');
    assert.strictEqual(quiz.level, 1);
    assert.strictEqual(quiz.variant, 1);
    assert.strictEqual(quiz.chunk.text, text);
    assert.strictEqual(quiz.slides.length, 1);
    assert.strictEqual(quiz.slides[0].type, 'audio_shadow');
    assert.strictEqual(quiz.slides[0].instruction, INSTRUCTION);
    assert.strictEqual(quiz.slides[0].rate, 0.5);
    assert.strictEqual(quiz.slides[0].audio, AUDIO[n]);
    assert.deepStrictEqual(quiz.feedback, { on_complete: 'pass' });
    if (n === 1) assert.ok(meta && meta.quiz_id === 'shadow-05-roji-1-v1');
    else assert.strictEqual(meta, undefined);
    if (n === 6) {
      assert.strictEqual(quiz.quiz_id, SHARED_ID);
      assert.strictEqual(quiz.chunk.id, 8);
      assert.strictEqual(quiz.sentence, CHASHU_SENTENCE);
    } else {
      assert.strictEqual(quiz.quiz_id, 'shadow-05-roji-' + n + '-v1');
      assert.strictEqual(quiz.chunk.id, n);
      assert.strictEqual(quiz.sentence, SENTENCE);
    }
    assert.deepStrictEqual(QuizRunner.prepareSlides(quiz), quiz.slides);
  });
  const freshDue = dueIds(manifest, schedule, { stageIndex: 0, lastCompletedAt: null });
  const caughtUp = dueIds(manifest, schedule, {
    stageIndex: Schedule.T1_STAGE_INDEX,
    lastCompletedAt: new Date(NOW - 60 * 1000).toISOString(),
  });
  LIVE.forEach(function (id) {
    if (id === 'q59-goku-passage-yifa-to-yue-example-v1' || id === 'shadow-05-roji-1-v1') {
      assert.ok(freshDue.indexOf(id) !== -1, id);
      assert.ok(caughtUp.indexOf(id) !== -1, id);
      return;
    }
    assert.strictEqual(freshDue.indexOf(id), -1, id);
    assert.strictEqual(caughtUp.indexOf(id), -1, id);
  });
  assert.ok(read('group.html').indexOf('js/quiz-runner.js?v=20261221semai') !== -1);
  assert.ok(read('js/group.js').indexOf('data/manifest.json?v=20261221semai') !== -1);
  assert.ok(read('js/group.js').indexOf("file.indexOf('shadow-05-roji-') !== -1 || file.indexOf('shadow-05-chashu-shittori-') !== -1") !== -1);
  assert.ok(read('data/schedule.json').indexOf(CACHE) === -1);
  const how = read('README.md').split('\n').filter(function (line) {
    return line.indexOf('十題 Q7 `tone_shadowing_05`') === 0 && line.indexOf('暫時下架') !== -1;
  });
  assert.strictEqual(how.length, 1);
  assert.ok(how[0].indexOf('已登記') === -1);
  assert.ok(how[0].indexOf('冇寫入 `data/manifest.json`') !== -1);
  assert.ok(how[0].indexOf('開始練習唔會載入') !== -1);
  assert.ok(how[0].indexOf('時間表唔會自己發明題目') !== -1);
  assert.ok(how[0].indexOf(CACHE) !== -1);
  assert.ok(how[0].indexOf('20261221semai') !== -1);
  assert.ok(how[0].indexOf('pronunciation-contrast-aru-v1') !== -1);
  assert.ok(how[0].indexOf('冇改 `data/schedule.json`') !== -1);
  assert.ok(how[0].indexOf('catch-up') === -1);
  assert.ok(how[0].indexOf('說明跟正式站 JSON，一字不改') !== -1);
  assert.ok(how[0].indexOf('rate 係 0.5') !== -1);
  assert.ok(how[0].indexOf('唔改做 0.25') !== -1);
  assert.ok(how[0].indexOf('開始只得「播放」') !== -1);
  assert.ok(how[0].indexOf('冇原生音訊條') !== -1);
  assert.ok(how[0].indexOf('冇目標詞寫法') !== -1);
  assert.ok(how[0].indexOf('紅色「開始錄音」') !== -1);
  assert.ok(how[0].indexOf('「重聽自己」') !== -1);
  assert.ok(how[0].indexOf('「重新錄」') !== -1);
  assert.ok(how[0].indexOf('「提交」') !== -1);
  assert.ok(how[0].indexOf('冇「完成跟讀」') !== -1);
  assert.ok(how[0].indexOf(STATUS_IDLE) !== -1);
  assert.ok(how[0].indexOf('可以重聽自己。錄音將會分析你嘅語言能力') !== -1);
  assert.ok(how[0].indexOf('Q7_{目標詞}_{yyyyMMdd-HHmmss}_HKT.{ext}') !== -1);
  assert.ok(how[0].indexOf('q_number 係 Q7') !== -1);
  assert.ok(how[0].indexOf('ある嗰題目標詞係「ある」') !== -1);
  assert.ok(how[0].indexOf('invalid_quiz') !== -1);
  assert.ok(how[0].indexOf('唔會靜靜丟低') !== -1);
  assert.ok(how[0].indexOf('唔會自動分析') !== -1);
  assert.ok(how[0].indexOf('只比較語調') !== -1);
  assert.ok(how[0].indexOf('嗯嗯嗯嗯') !== -1);
  assert.ok(how[0].indexOf('評語可以寫目標詞') !== -1);
  assert.ok(how[0].indexOf('唔開新欄') !== -1);
  assert.ok(how[0].indexOf('唔改「讀音分析」個名') !== -1);
  assert.ok(how[0].indexOf('錄音只留喺呢次練習') === -1);
  assert.ok(how[0].indexOf('唔會寄錄音') === -1);
  assert.ok(how[0].indexOf('冇 `shadow-05-roji-6-v1`') !== -1);
  assert.ok(how[0].indexOf('byte for byte') !== -1);
  assert.ok(how[0].indexOf(CHASHU_SENTENCE) !== -1);
  assert.ok(how[0].indexOf('chunk 1–5，然後 `pronunciation-contrast-aru-v1`，然後 `shadow-05-chashu-shittori-8-v1`，然後 chunk 7–10') === -1);
  LIVE.forEach(function (id) {
    if (id === 'q59-goku-passage-yifa-to-yue-example-v1') return;
    assert.ok(how[0].indexOf(id) !== -1, id);
  });
});

function installDom() {
  function ClassList(node) {
    this.node = node;
  }
  ClassList.prototype._parts = function () {
    return String(this.node.className || '').split(/\s+/).filter(Boolean);
  };
  ClassList.prototype.add = function (name) {
    const parts = this._parts();
    if (parts.indexOf(name) === -1) parts.push(name);
    this.node.className = parts.join(' ');
  };
  ClassList.prototype.remove = function (name) {
    this.node.className = this._parts().filter(function (part) { return part !== name; }).join(' ');
  };
  ClassList.prototype.contains = function (name) {
    return this._parts().indexOf(name) !== -1;
  };
  function Node(tag) {
    this.tagName = String(tag || 'div').toUpperCase();
    this.className = '';
    this.classList = new ClassList(this);
    this.children = [];
    this.parentNode = null;
    this.hidden = false;
    this.disabled = false;
    this.attributes = {};
    this.listeners = {};
    this.style = {};
    this._text = '';
    this.controls = false;
    this.playbackRate = 1;
    this.preload = '';
    this.src = '';
    this.playCalls = 0;
  }
  Node.prototype.play = function () {
    this.playCalls += 1;
    this.playedRate = this.playbackRate;
    return Promise.resolve();
  };
  Node.prototype.removeEventListener = function () {};
  Object.defineProperty(Node.prototype, 'textContent', {
    get: function () { return this._text; },
    set: function (v) { this._text = v == null ? '' : String(v); },
  });
  Object.defineProperty(Node.prototype, 'innerHTML', {
    get: function () { return ''; },
    set: function () {
      this.children.forEach(function (child) { child.parentNode = null; });
      this.children = [];
    },
  });
  Node.prototype.setAttribute = function (name, value) {
    this.attributes[name] = value == null ? '' : String(value);
  };
  Node.prototype.getAttribute = function (name) {
    return Object.prototype.hasOwnProperty.call(this.attributes, name) ? this.attributes[name] : null;
  };
  Node.prototype.addEventListener = function (type, fn) {
    if (!this.listeners[type]) this.listeners[type] = [];
    this.listeners[type].push(fn);
  };
  Node.prototype.appendChild = function (child) {
    child.parentNode = this;
    this.children.push(child);
    return child;
  };
  global.document = {
    createElement: function (tag) { return new Node(tag); },
    body: new Node('body'),
  };
}

function walk(node, fn) {
  if (!node) return;
  fn(node);
  (node.children || []).forEach(function (child) { walk(child, fn); });
}

function findAll(rootNode, pred) {
  const found = [];
  walk(rootNode, function (node) {
    if (pred(node)) found.push(node);
  });
  return found;
}

function buttonByText(rootNode, text) {
  return findAll(rootNode, function (node) {
    return node.tagName === 'BUTTON' && node.textContent === text;
  })[0] || null;
}

function click(node) {
  (node.listeners.click || []).forEach(function (fn) {
    fn({ type: 'click', preventDefault: function () {} });
  });
}

function visibleButtons(rootNode) {
  return findAll(rootNode, function (node) {
    return node.tagName === 'BUTTON' && !node.hidden && node.className.indexOf('report-') === -1;
  });
}

test('極く starts with only 播放, then 重播 and red 開始錄音, and hides the word', function () {
  installDom();
  const quiz = JSON.parse(read(fileFor(1)));
  quiz.slides[0].text = '極く';
  quiz.slides[0].gloss = '極其';
  quiz.example_l1 = '極其';
  const host = document.createElement('div');
  QuizRunner.run(quiz, host, {
    context: { groupSlug: 'goku-semai-roji', kind: 'chunk', chunkId: 1, chunkText: '極く' },
  });
  const body = findAll(host, function (node) { return node.className === 'quiz-body'; })[0];
  const bodyText = [];
  walk(body, function (node) {
    if (node._text) bodyText.push(node._text);
  });
  assert.ok(bodyText.indexOf(INSTRUCTION) !== -1);
  assert.ok(bodyText.indexOf('請跟讀成句（0.5×）') === -1);
  assert.ok(bodyText.indexOf('極く') === -1);
  assert.ok(bodyText.indexOf('極其') === -1);
  assert.ok(!findAll(body, function (node) { return node.className === 'prompt'; }).length);
  assert.ok(!findAll(body, function (node) { return node.className && node.className.indexOf('gloss') !== -1; }).length);
  const audio = findAll(host, function (node) { return node.tagName === 'AUDIO'; })[0];
  assert.ok(audio);
  assert.strictEqual(audio.controls, false);
  assert.strictEqual(audio.src, AUDIO[1]);
  assert.strictEqual(audio.playbackRate, 0.5);
  assert.deepStrictEqual(visibleButtons(host).map(function (node) { return node.textContent; }), ['播放']);
  const record = buttonByText(host, '開始錄音');
  const submit = buttonByText(host, '提交');
  assert.strictEqual(record.hidden, true);
  assert.ok(record.className.indexOf('q4-record') !== -1);
  assert.strictEqual(submit.hidden, true);
  assert.ok(!buttonByText(host, '完成跟讀'));
  assert.ok(!buttonByText(host, '已記住讀音'));
  assert.ok(!buttonByText(host, '重播'));
  click(buttonByText(host, '播放'));
  assert.strictEqual(buttonByText(host, '重播').textContent, '重播');
  assert.strictEqual(audio.playCalls, 1);
  assert.strictEqual(audio.playedRate, 0.5);
  assert.strictEqual(record.hidden, false);
  assert.strictEqual(record.parentNode, buttonByText(host, '重播').parentNode);
  assert.strictEqual(submit.hidden, true);
  const status = findAll(host, function (node) { return node.className === 'record-status'; })[0];
  assert.strictEqual(status.textContent, STATUS_IDLE);
  assert.deepStrictEqual(visibleButtons(host).map(function (node) { return node.textContent; }), ['重播', '開始錄音']);
  assert.ok(!buttonByText(host, '完成跟讀'));
});

if (failed.length) {
  console.error(failed.length + ' failed');
  process.exit(1);
}
console.log('all tone-shadowing-05 tests passed');
