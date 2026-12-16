/**
 * Q4 word_shadowing_025 is on goku-semai-roji.
 * Nine roji files plus the official shared ある row. No shadow-025-roji-6.
 * Quiz JSON is the official sentence-group file, byte for byte.
 * Official level is already 1, and T01 is already on the schedule.
 * pronunciation-contrast-aru-v1 stays. Q1, Q2, Q3, and Q39–Q46 stay off the manifest.
 * Fresh open uses the default comparator: Q4 1–5, pronunciation contrast, Q4 ある, Q4 7–10.
 *   node test/word-shadowing-025.test.js
 */
'use strict';

const assert = require('assert');
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const QuizRunner = require(path.join(root, 'js/quiz-runner.js'));
const Schedule = require(path.join(root, 'js/schedule.js'));

const CACHE = '20261216q4submit';
const SENTENCE = '極く狭い路地の奥にひっそりとある店で、少しでも気を抜くと見落としてしまう。';
const CHASHU_SENTENCE = '叉焼はめっちゃしっとりしてて、味も濃厚。ちょっと焦げ目もある。';
const INSTRUCTION = '請聽 0.25× 詞塊示範，然後開始錄音跟讀。';
const CHUNKS = ['極く', '狭い', '路地の', '奥に', 'ひっそりと', 'ある', '店で', '少しでも', '気を抜くと', '見落としてしまう'];
const SHARED_ID = 'shadow-025-chashu-shittori-8-v1';
const SCHEDULE_SHA256 = 'd5c666e57c8504a8cfb434d0c2e0fe83f53059942d53f19b8c5c2ad0cbe6dffa';
const LIVE = [
  'shadow-025-roji-1-v1',
  'shadow-025-roji-2-v1',
  'shadow-025-roji-3-v1',
  'shadow-025-roji-4-v1',
  'shadow-025-roji-5-v1',
  'pronunciation-contrast-aru-v1',
  SHARED_ID,
  'shadow-025-roji-7-v1',
  'shadow-025-roji-8-v1',
  'shadow-025-roji-9-v1',
  'shadow-025-roji-10-v1',
];
const SHA256 = {
  1: '3551dbd0eda5a19a6ff0e85050b4ec7d2a6ae76e9659730c2662e794419fdcaa',
  2: 'a1a731e80101aca5c05eb585d4872f52705f86b38685f6f07faa1137d86fd86d',
  3: 'befdcfe8676dcd0d27824727875e766e581a84883230aab122f77dc1f267beb1',
  4: '081adefc8fbf07b2d1139c1a42647dd4ca530a69c4a42a6eebeba27b04a6d279',
  5: 'd7f3209816ae5844e39db6b225c5275a998a70af53a69f279622917526d86735',
  6: '4c49be77090e6566fbe61f46217600ee88cc74bb2e9774d751c7304c08de9055',
  7: '468a9858ef8f38ed2a6e64fbddd891dc67c4dd582ba60244c4d28242ecfaa611',
  8: '709543ad5573a5079f18482d4adc18a1632d5eaa9f160acd3cccda0a5976f658',
  9: 'acf6ff141e21168595beca1a09f563b2a06ba068e501b661a36a95ea74f477e4',
  10: 'e00f60afa2aadfe55927df8dbe671387ba1bd2ed65a39c22febfbf0fd9f1a627',
};
const OFF_PREFIXES = [
  'q39-', 'q40-', 'q41-', 'q42-', 'q43-', 'q44-', 'q45-', 'q46-',
  'loci-roji-', 'gloss-palace-roji-', 'meaning-object-',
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
  return 'data/quizzes/shadow-025-roji-' + n + '-v1.json';
}

function freshDue(manifest, schedule) {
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
  due.sort(function (a, b) { return Schedule.compareDueQueueItems({ meta: a }, { meta: b }); });
  return due.map(function (meta) { return meta.quiz_id; });
}

test('a fresh open queues ten Q4 quizzes with the ある contrast before Q4 ある', function () {
  const manifest = JSON.parse(read('data/manifest.json'));
  const scheduleBytes = fs.readFileSync(path.join(root, 'data/schedule.json'));
  const schedule = JSON.parse(scheduleBytes.toString('utf8'));
  const groups = JSON.parse(read('data/groups.json'));
  assert.strictEqual(groups.groups[0].slug, 'goku-semai-roji');
  assert.strictEqual(crypto.createHash('sha256').update(scheduleBytes).digest('hex'), SCHEDULE_SHA256);
  assert.deepStrictEqual(manifest.quizzes.map(function (meta) { return meta.quiz_id; }), LIVE);
  assert.ok(!fs.existsSync(path.join(root, 'data/quizzes/shadow-025-roji-6-v1.json')));
  assert.deepStrictEqual(schedule.chunk_schedule.word_shadowing_025, [
    'T01', 'T02', 'T03', 'T1', 'T4', 'T7', 'T10',
  ]);
  assert.deepStrictEqual(Schedule.dueStages({
    objective: 'word_shadowing_025',
    kind: 'chunk',
    schedule: schedule,
    chunkState: { stageIndex: 0, lastCompletedAt: null },
    completedStages: [],
    now: Date.parse('2026-12-16T12:00:00+08:00'),
    admitted: true,
    skipped: false,
  }), ['T01']);
  const withoutT01 = JSON.parse(JSON.stringify(schedule));
  withoutT01.chunk_schedule.word_shadowing_025 = withoutT01.chunk_schedule.word_shadowing_025.filter(function (label) {
    return label !== 'T01';
  });
  assert.deepStrictEqual(Schedule.dueStages({
    objective: 'word_shadowing_025',
    kind: 'chunk',
    schedule: withoutT01,
    chunkState: { stageIndex: 0, lastCompletedAt: null },
    completedStages: [],
    now: Date.parse('2026-12-16T12:00:00+08:00'),
    admitted: true,
    skipped: false,
  }), []);
  assert.ok(Schedule.OBJECTIVE_PRACTICE_ORDER.indexOf('word_shadowing_025') === -1);
  assert.strictEqual(
    Schedule.compareObjectives('pronunciation_contrast', 'word_shadowing_025'),
    'pronunciation_contrast'.localeCompare('word_shadowing_025')
  );
  assert.ok(Schedule.compareObjectives('pronunciation_contrast', 'word_shadowing_025') < 0);
  OFF_PREFIXES.forEach(function (prefix) {
    assert.ok(!manifest.quizzes.some(function (meta) {
      return String(meta.quiz_id).indexOf(prefix) === 0;
    }), prefix);
  });
  assert.ok(!manifest.quizzes.some(function (meta) { return meta.sentence === CHASHU_SENTENCE; }));
  assert.ok(!manifest.quizzes.some(function (meta) { return meta.objective === 'meaning_object_select_and_tap'; }));
  const sharedRows = manifest.quizzes.filter(function (meta) { return meta.quiz_id === SHARED_ID; });
  assert.strictEqual(sharedRows.length, 1);
  assert.deepStrictEqual(sharedRows[0], {
    quiz_id: SHARED_ID,
    file: 'data/quizzes/' + SHARED_ID + '.json',
    objective: 'word_shadowing_025',
    level: 1,
    kind: 'chunk',
    sentence: SENTENCE,
    chunk_id: 6,
  });
  CHUNKS.forEach(function (text, index) {
    const n = index + 1;
    const rel = fileFor(n);
    const raw = fs.readFileSync(path.join(root, rel));
    const hash = crypto.createHash('sha256').update(raw).digest('hex');
    assert.strictEqual(hash, SHA256[n], rel);
    const quiz = JSON.parse(raw.toString('utf8'));
    const meta = manifest.quizzes.filter(function (row) { return row.file === rel; })[0];
    assert.strictEqual(quiz.objective, 'word_shadowing_025');
    assert.strictEqual(quiz.level, 1);
    assert.strictEqual(quiz.variant, 1);
    assert.strictEqual(quiz.chunk.text, text);
    assert.strictEqual(quiz.slides.length, 1);
    assert.strictEqual(quiz.slides[0].type, 'audio_shadow');
    assert.strictEqual(quiz.slides[0].instruction, INSTRUCTION);
    assert.strictEqual(quiz.slides[0].rate, 0.25);
    assert.deepStrictEqual(quiz.feedback, { on_complete: 'pass' });
    assert.strictEqual(meta.objective, 'word_shadowing_025');
    assert.strictEqual(meta.kind, 'chunk');
    assert.strictEqual(meta.level, 1);
    assert.strictEqual(meta.chunk_id, n);
    assert.strictEqual(meta.sentence, SENTENCE);
    assert.strictEqual(meta.file, rel);
    if (n === 6) {
      assert.strictEqual(quiz.quiz_id, SHARED_ID);
      assert.strictEqual(quiz.chunk.id, 8);
      assert.strictEqual(quiz.sentence, CHASHU_SENTENCE);
    } else {
      assert.strictEqual(quiz.quiz_id, 'shadow-025-roji-' + n + '-v1');
      assert.strictEqual(quiz.chunk.id, n);
      assert.strictEqual(quiz.sentence, SENTENCE);
    }
    assert.deepStrictEqual(QuizRunner.prepareSlides(quiz), quiz.slides);
  });
  assert.deepStrictEqual(freshDue(manifest, schedule), LIVE);
  assert.ok(read('js/quiz-runner.js').indexOf("objective === 'word_shadowing_025'") !== -1);
  assert.ok(read('group.html').indexOf('js/quiz-runner.js?v=' + CACHE) !== -1);
  assert.ok(read('js/group.js').indexOf('data/manifest.json?v=' + CACHE) !== -1);
  const how = read('README.md').split('\n').filter(function (line) {
    return line.indexOf('Q4 `word_shadowing_025`') !== -1 && line.indexOf('已登記') !== -1;
  });
  assert.strictEqual(how.length, 1);
  assert.ok(how[0].indexOf(CACHE) !== -1);
  assert.ok(how[0].indexOf('pronunciation-contrast-aru-v1') !== -1);
  assert.ok(how[0].indexOf('T01') !== -1);
  assert.ok(how[0].indexOf(SHARED_ID) !== -1);
  assert.ok(how[0].indexOf('冇 `shadow-025-roji-6-v1`') !== -1);
  assert.ok(how[0].indexOf('說明跟正式站 JSON，一字不改') !== -1);
  assert.ok(how[0].indexOf('冇改 `data/schedule.json`') !== -1);
  assert.ok(how[0].indexOf('chunk 1–5，然後 `pronunciation-contrast-aru-v1`，然後 `shadow-025-chashu-shittori-8-v1`，然後 chunk 7–10') !== -1);
  LIVE.forEach(function (id) {
    if (id === 'pronunciation-contrast-aru-v1') return;
    assert.ok(how[0].indexOf(id) !== -1, id);
  });
});

if (failed.length) {
  console.error(failed.length + ' failed');
  process.exit(1);
}
console.log('all word-shadowing-025 tests passed');
