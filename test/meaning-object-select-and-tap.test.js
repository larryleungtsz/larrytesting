/**
 * Q3 meaning_object_select_and_tap stays on disk and off goku-semai-roji.
 * Nine roji files plus the official shared ある row. No meaning-object-roji-6.
 * Quiz JSON is the official sentence-group file, byte for byte.
 * pronunciation-contrast-aru-v1 stays. Q1, Q2, and Q39–Q46 stay off the manifest.
 *   node test/meaning-object-select-and-tap.test.js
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
const CHUNKS = ['極く', '狭い', '路地の', '奥に', 'ひっそりと', 'ある', '店で', '少しでも', '気を抜くと', '見落としてしまう'];
const SHARED_ID = 'meaning-object-chashu-shittori-8-v1';
const Q3_IDS = [
  'meaning-object-roji-1-v1',
  'meaning-object-roji-2-v1',
  'meaning-object-roji-3-v1',
  'meaning-object-roji-4-v1',
  'meaning-object-roji-5-v1',
  SHARED_ID,
  'meaning-object-roji-7-v1',
  'meaning-object-roji-8-v1',
  'meaning-object-roji-9-v1',
  'meaning-object-roji-10-v1',
];
const SHA256 = {
  1: '9b78e6e2afe720ce2881ccbfc43b1df6c1a76f248d1ce4d4b0d344935e984568',
  2: '0e388fad49212a9226e327cfc71ae8dacebad5daa5887f3a8cb07261932711ed',
  3: '87dadf4779f8ff6591f82f273bb138533bb47b27c1882fe7482a4dd923bb045c',
  4: '601a37db6065550d12efee61bc4eb75cb9356f187fe5c493d49fd508048895f8',
  5: '36a3a4364cf2758838753c87cfb51a4f7455678b4abbf5c986dd9dd16f7a539c',
  6: '04f2d460368c30d39a61b6470254737db4e3ea2fbe5b665d5c29ca3e2f770c9e',
  7: '2dc32dca813e4d4d323aebe590418e0d6e1e21714f777e43ffec2a2a04e41747',
  8: '5f34c1dc5ea91c9dccec26fe4dc7c4ae5e91e1fa786273ca21d44dfcaba4a238',
  9: 'ce8167bf66abe8371dd6954f37969294780c9fb649e417b55b4a7891b79e526e',
  10: '2a7b268fe432f1118db06fd2d4d931abad1f77fc763839562200943e2ebe4323',
};
const OFF_PREFIXES = ['q39-', 'q40-', 'q41-', 'q42-', 'q43-', 'q44-', 'q45-', 'q46-', 'loci-roji-', 'gloss-palace-roji-'];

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
  return 'data/quizzes/meaning-object-roji-' + n + '-v1.json';
}

test('ten official Q3 quizzes stay on disk and off the manifest', function () {
  const manifest = JSON.parse(read('data/manifest.json'));
  const schedule = JSON.parse(read('data/schedule.json'));
  const groups = JSON.parse(read('data/groups.json'));
  assert.strictEqual(groups.groups[0].slug, 'goku-semai-roji');
  Q3_IDS.forEach(function (id) {
    assert.ok(fs.existsSync(path.join(root, 'data/quizzes/' + id + '.json')), id);
    if (id === 'meaning-object-roji-1-v1') {
      assert.ok(manifest.quizzes.some(function (meta) { return meta.quiz_id === id; }), id);
      return;
    }
    if (['q51-goku-yifa-to-meaning-object-link-v1','q50-goku-combined-image-to-meaning-object-v1','q56-goku-listen-sounding-pieces-combined-image-v1','q49-goku-sounding-mnemonic-to-combined-image-v1','sounding-roji-1-v1','q52-goku-sounding-short-to-sounding-split-link-v1','example-listen-roji-1-v1','q44-hear-tap-goku-v1','pronunciation-contrast-goku-v1','shadow-025-roji-1-v1','shadow-05-roji-1-v1','q59-goku-passage-yifa-to-yue-example-v1','yifa-to-spoken-target-goku-v1','yifa-to-yue-example-goku-v1','q51-goku-yifa-to-meaning-object-link-v1','meaning-object-roji-1-v1','q50-goku-combined-image-to-meaning-object-v1','q57-goku-combined-image-to-sounding-object-v1','q56-goku-listen-sounding-pieces-combined-image-v1','q55-goku-combined-image-to-sounding-short-bubbles-v1','q49-goku-sounding-mnemonic-to-combined-image-v1','q53-goku-sounding-object-description-to-sounding-split-v1','sounding-roji-1-v1','q52-goku-sounding-short-to-sounding-split-link-v1','q54-goku-sounding-mnemonic-to-spoken-japanese-v1','example-listen-roji-1-v1','q44-hear-tap-goku-v1','pronunciation-contrast-goku-v1','shadow-025-roji-1-v1','shadow-05-roji-1-v1','q39-cloze-speak-chunk-goku-v1','q59-goku-passage-yifa-to-yue-example-v1','yifa-to-spoken-target-goku-v1','q51-goku-yifa-to-meaning-object-link-v1','q50-goku-combined-image-to-meaning-object-v1','q56-goku-listen-sounding-pieces-combined-image-v1','q49-goku-sounding-mnemonic-to-combined-image-v1','sounding-roji-1-v1','q52-goku-sounding-short-to-sounding-split-link-v1','example-listen-roji-1-v1','q44-hear-tap-goku-v1','pronunciation-contrast-goku-v1','shadow-025-roji-1-v1','shadow-05-roji-1-v1','q59-goku-passage-yifa-to-yue-example-v1','yifa-to-spoken-target-goku-v1','yifa-to-yue-example-goku-v1','meaning-object-roji-1-v1','q57-goku-combined-image-to-sounding-object-v1','q55-goku-combined-image-to-sounding-short-bubbles-v1','q53-goku-sounding-object-description-to-sounding-split-v1','q54-goku-sounding-mnemonic-to-spoken-japanese-v1','q39-cloze-speak-chunk-goku-v1','yifa-to-yue-example-goku-v1','meaning-object-roji-1-v1','q57-goku-combined-image-to-sounding-object-v1','q55-goku-combined-image-to-sounding-short-bubbles-v1','q53-goku-sounding-object-description-to-sounding-split-v1','q54-goku-sounding-mnemonic-to-spoken-japanese-v1','q39-cloze-speak-chunk-goku-v1','yifa-to-yue-example-goku-v1','meaning-object-roji-1-v1','q57-goku-combined-image-to-sounding-object-v1','q55-goku-combined-image-to-sounding-short-bubbles-v1','q53-goku-sounding-object-description-to-sounding-split-v1','q54-goku-sounding-mnemonic-to-spoken-japanese-v1','shadow-025-roji-1-v1','q44-hear-tap-goku-v1','q59-goku-passage-yifa-to-yue-example-v1','yifa-to-spoken-target-goku-v1','q60-goku-yifa-to-sounding-object-v1','q61-goku-sounding-object-to-speaking-v1','q39-cloze-speak-chunk-goku-v1','q60-goku-yifa-to-sounding-object-v1','q61-goku-sounding-object-to-speaking-v1','q39-cloze-speak-chunk-goku-v1'].indexOf(id) === -1) assert.ok(!manifest.quizzes.some(function (meta) { return meta.quiz_id === id; }), id);
  });
  assert.ok(!fs.existsSync(path.join(root, 'data/quizzes/meaning-object-roji-6-v1.json')));
  assert.ok(manifest.quizzes.some(function (meta) { return meta.objective === 'meaning_object_select_and_tap' && meta.quiz_id === 'meaning-object-roji-1-v1'; }));
  assert.deepStrictEqual(schedule.chunk_schedule.meaning_object_select_and_tap, [
    'T01', 'T02', 'T03', 'T1', 'T3', 'T6',
  ]);
  assert.deepStrictEqual(Schedule.dueStages({
    objective: 'meaning_object_select_and_tap',
    kind: 'chunk',
    schedule: schedule,
    chunkState: { stageIndex: 0, lastCompletedAt: null },
    completedStages: [],
    now: Date.parse('2026-12-16T12:00:00+08:00'),
    admitted: true,
    skipped: false,
  }), ['T01']);
  const withoutT01 = JSON.parse(JSON.stringify(schedule));
  withoutT01.chunk_schedule.meaning_object_select_and_tap = withoutT01.chunk_schedule.meaning_object_select_and_tap.filter(function (label) {
    return label !== 'T01';
  });
  assert.deepStrictEqual(Schedule.dueStages({
    objective: 'meaning_object_select_and_tap',
    kind: 'chunk',
    schedule: withoutT01,
    chunkState: { stageIndex: 0, lastCompletedAt: null },
    completedStages: [],
    now: Date.parse('2026-12-16T12:00:00+08:00'),
    admitted: true,
    skipped: false,
  }), []);
  OFF_PREFIXES.forEach(function (prefix) {
    assert.ok(!manifest.quizzes.some(function (meta) {
      return String(meta.quiz_id).indexOf(prefix) === 0 && ['q51-goku-yifa-to-meaning-object-link-v1','q50-goku-combined-image-to-meaning-object-v1','q56-goku-listen-sounding-pieces-combined-image-v1','q49-goku-sounding-mnemonic-to-combined-image-v1','sounding-roji-1-v1','q52-goku-sounding-short-to-sounding-split-link-v1','example-listen-roji-1-v1','q44-hear-tap-goku-v1','pronunciation-contrast-goku-v1','shadow-025-roji-1-v1','shadow-05-roji-1-v1','q59-goku-passage-yifa-to-yue-example-v1','yifa-to-spoken-target-goku-v1','yifa-to-yue-example-goku-v1','q51-goku-yifa-to-meaning-object-link-v1','meaning-object-roji-1-v1','q50-goku-combined-image-to-meaning-object-v1','q57-goku-combined-image-to-sounding-object-v1','q56-goku-listen-sounding-pieces-combined-image-v1','q55-goku-combined-image-to-sounding-short-bubbles-v1','q49-goku-sounding-mnemonic-to-combined-image-v1','q53-goku-sounding-object-description-to-sounding-split-v1','sounding-roji-1-v1','q52-goku-sounding-short-to-sounding-split-link-v1','q54-goku-sounding-mnemonic-to-spoken-japanese-v1','example-listen-roji-1-v1','q44-hear-tap-goku-v1','pronunciation-contrast-goku-v1','shadow-025-roji-1-v1','shadow-05-roji-1-v1','q39-cloze-speak-chunk-goku-v1','q59-goku-passage-yifa-to-yue-example-v1','yifa-to-spoken-target-goku-v1','q51-goku-yifa-to-meaning-object-link-v1','q50-goku-combined-image-to-meaning-object-v1','q56-goku-listen-sounding-pieces-combined-image-v1','q49-goku-sounding-mnemonic-to-combined-image-v1','sounding-roji-1-v1','q52-goku-sounding-short-to-sounding-split-link-v1','example-listen-roji-1-v1','q44-hear-tap-goku-v1','pronunciation-contrast-goku-v1','shadow-025-roji-1-v1','shadow-05-roji-1-v1','q59-goku-passage-yifa-to-yue-example-v1','yifa-to-spoken-target-goku-v1','yifa-to-yue-example-goku-v1','meaning-object-roji-1-v1','q57-goku-combined-image-to-sounding-object-v1','q55-goku-combined-image-to-sounding-short-bubbles-v1','q53-goku-sounding-object-description-to-sounding-split-v1','q54-goku-sounding-mnemonic-to-spoken-japanese-v1','q39-cloze-speak-chunk-goku-v1','yifa-to-yue-example-goku-v1','meaning-object-roji-1-v1','q57-goku-combined-image-to-sounding-object-v1','q55-goku-combined-image-to-sounding-short-bubbles-v1','q53-goku-sounding-object-description-to-sounding-split-v1','q54-goku-sounding-mnemonic-to-spoken-japanese-v1','q39-cloze-speak-chunk-goku-v1','yifa-to-yue-example-goku-v1','meaning-object-roji-1-v1','q57-goku-combined-image-to-sounding-object-v1','q55-goku-combined-image-to-sounding-short-bubbles-v1','q53-goku-sounding-object-description-to-sounding-split-v1','q54-goku-sounding-mnemonic-to-spoken-japanese-v1','shadow-025-roji-1-v1','q44-hear-tap-goku-v1','q59-goku-passage-yifa-to-yue-example-v1','yifa-to-spoken-target-goku-v1','q60-goku-yifa-to-sounding-object-v1','q61-goku-sounding-object-to-speaking-v1','q39-cloze-speak-chunk-goku-v1','q60-goku-yifa-to-sounding-object-v1','q61-goku-sounding-object-to-speaking-v1','q39-cloze-speak-chunk-goku-v1'].indexOf(meta.quiz_id) === -1;
    }), prefix);
  });
  assert.ok(!manifest.quizzes.some(function (meta) { return meta.sentence === CHASHU_SENTENCE; }));
  const live = manifest.quizzes.filter(function (meta) { return meta.quiz_id === 'q59-goku-passage-yifa-to-yue-example-v1'; });
  assert.strictEqual(live.length, 4);
  assert.ok(fs.existsSync(path.join(root, 'data/quizzes/pronunciation-contrast-aru-v1.json')));
  assert.ok(!manifest.quizzes.some(function (meta) { return meta.quiz_id === 'pronunciation-contrast-aru-v1'; }));
  CHUNKS.forEach(function (text, index) {
    const n = index + 1;
    const rel = fileFor(n);
    const raw = fs.readFileSync(path.join(root, rel));
    const hash = crypto.createHash('sha256').update(raw).digest('hex');
    assert.strictEqual(hash, SHA256[n], rel);
    const quiz = JSON.parse(raw.toString('utf8'));
    const meta = manifest.quizzes.filter(function (row) { return row.quiz_id === quiz.quiz_id; })[0];
    assert.strictEqual(quiz.objective, 'meaning_object_select_and_tap');
    assert.strictEqual(quiz.level, 1);
    assert.strictEqual(quiz.chunk.text, text);
    assert.strictEqual(quiz.slides.length, 2);
    assert.strictEqual(quiz.slides[0].type, 'prompt');
    assert.notStrictEqual(quiz.slides[0].text, text);
    assert.strictEqual(quiz.slides[1].type, 'tap');
    assert.deepStrictEqual(quiz.feedback, { on_wrong: 'show_correct_box' });
    if (n === 1) assert.ok(meta && meta.quiz_id === 'meaning-object-roji-1-v1');
    else assert.strictEqual(meta, undefined);
    if (n === 6) {
      assert.strictEqual(quiz.quiz_id, SHARED_ID);
      assert.strictEqual(quiz.chunk.id, 8);
      assert.strictEqual(quiz.sentence, CHASHU_SENTENCE);
    } else {
      assert.strictEqual(quiz.quiz_id, 'meaning-object-roji-' + n + '-v1');
      assert.strictEqual(quiz.chunk.id, n);
      assert.strictEqual(quiz.sentence, SENTENCE);
    }
    assert.deepStrictEqual(QuizRunner.prepareSlides(quiz), quiz.slides);
  });
  const now = Date.parse('2026-12-16T12:00:00+08:00');
  const fresh = { stageIndex: 0, lastCompletedAt: null };
  const due = manifest.quizzes.filter(function (meta) {
    return Schedule.dueStages({
      objective: meta.objective,
      kind: meta.kind,
      schedule: schedule,
      chunkState: fresh,
      completedStages: [],
      now: now,
      admitted: true,
      skipped: false,
    }).length > 0;
  });
  Q3_IDS.forEach(function (id) {
    if (id === 'meaning-object-roji-1-v1') return;
    assert.ok(due.every(function (meta) { return meta.quiz_id !== id; }), id);
  });
  assert.ok(read('group.html').indexOf('js/quiz-runner.js?v=20261221piece') !== -1);
  assert.ok(read('js/group.js').indexOf('data/manifest.json?v=20261221semai') !== -1);
  const how = read('README.md').split('\n').filter(function (line) {
    return line.indexOf('Q3 `meaning_object_select_and_tap`') !== -1 && line.indexOf('暫時下架') !== -1;
  });
  assert.strictEqual(how.length, 1);
  assert.ok(how[0].indexOf('已登記') === -1);
  assert.ok(how[0].indexOf('冇寫入 `data/manifest.json`') !== -1);
  assert.ok(how[0].indexOf(CACHE) !== -1);
  assert.ok(how[0].indexOf('pronunciation-contrast-aru-v1') !== -1);
  assert.ok(how[0].indexOf('T01') !== -1);
  assert.ok(how[0].indexOf(SHARED_ID) !== -1);
  assert.ok(how[0].indexOf('冇 `meaning-object-roji-6-v1`') !== -1);
  CHUNKS.forEach(function (_, index) {
    const quiz = JSON.parse(read(fileFor(index + 1)));
    assert.ok(how[0].indexOf(quiz.slides[0].text) !== -1, quiz.quiz_id);
  });
});

if (failed.length) {
  console.error(failed.length + ' failed');
  process.exit(1);
}
console.log('all meaning-object-select-and-tap tests passed');
