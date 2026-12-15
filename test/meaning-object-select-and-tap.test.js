/**
 * Q3 meaning_object_select_and_tap is on goku-semai-roji.
 * Nine roji files plus the official shared ある row. No meaning-object-roji-6.
 * Quiz JSON is the official sentence-group file, byte for byte.
 * Official level is already 1, and T01 is already on the schedule.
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

const CACHE = '20261215q3on';
const SENTENCE = '極く狭い路地の奥にひっそりとある店で、少しでも気を抜くと見落としてしまう。';
const CHASHU_SENTENCE = '叉焼はめっちゃしっとりしてて、味も濃厚。ちょっと焦げ目もある。';
const CHUNKS = ['極く', '狭い', '路地の', '奥に', 'ひっそりと', 'ある', '店で', '少しでも', '気を抜くと', '見落としてしまう'];
const SHARED_ID = 'meaning-object-chashu-shittori-8-v1';
const LIVE = [
  'meaning-object-roji-1-v1',
  'meaning-object-roji-2-v1',
  'meaning-object-roji-3-v1',
  'meaning-object-roji-4-v1',
  'meaning-object-roji-5-v1',
  SHARED_ID,
  'pronunciation-contrast-aru-v1',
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

function freshDue(manifest, schedule) {
  const now = Date.parse('2026-12-15T12:00:00+08:00');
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

test('a fresh open shows ten Q3 quizzes around the ある contrast quiz', function () {
  const manifest = JSON.parse(read('data/manifest.json'));
  const schedule = JSON.parse(read('data/schedule.json'));
  const groups = JSON.parse(read('data/groups.json'));
  assert.strictEqual(groups.groups[0].slug, 'goku-semai-roji');
  assert.deepStrictEqual(manifest.quizzes.map(function (meta) { return meta.quiz_id; }), LIVE);
  assert.ok(!fs.existsSync(path.join(root, 'data/quizzes/meaning-object-roji-6-v1.json')));
  assert.deepStrictEqual(schedule.chunk_schedule.meaning_object_select_and_tap, [
    'T01', 'T02', 'T03', 'T1', 'T3', 'T6',
  ]);
  assert.deepStrictEqual(Schedule.dueStages({
    objective: 'meaning_object_select_and_tap',
    kind: 'chunk',
    schedule: schedule,
    chunkState: { stageIndex: 0, lastCompletedAt: null },
    completedStages: [],
    now: Date.parse('2026-12-15T12:00:00+08:00'),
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
    now: Date.parse('2026-12-15T12:00:00+08:00'),
    admitted: true,
    skipped: false,
  }), []);
  OFF_PREFIXES.forEach(function (prefix) {
    assert.ok(!manifest.quizzes.some(function (meta) {
      return String(meta.quiz_id).indexOf(prefix) === 0;
    }), prefix);
  });
  assert.ok(!manifest.quizzes.some(function (meta) { return meta.sentence === CHASHU_SENTENCE; }));
  const sharedRows = manifest.quizzes.filter(function (meta) { return meta.quiz_id === SHARED_ID; });
  assert.strictEqual(sharedRows.length, 1);
  assert.deepStrictEqual(sharedRows[0], {
    quiz_id: SHARED_ID,
    file: 'data/quizzes/' + SHARED_ID + '.json',
    objective: 'meaning_object_select_and_tap',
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
    assert.strictEqual(quiz.objective, 'meaning_object_select_and_tap');
    assert.strictEqual(quiz.level, 1);
    assert.strictEqual(quiz.chunk.text, text);
    assert.strictEqual(quiz.slides.length, 2);
    assert.strictEqual(quiz.slides[0].type, 'prompt');
    assert.notStrictEqual(quiz.slides[0].text, text);
    assert.strictEqual(quiz.slides[1].type, 'tap');
    assert.deepStrictEqual(quiz.feedback, { on_wrong: 'show_correct_box' });
    assert.strictEqual(meta.objective, 'meaning_object_select_and_tap');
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
      assert.strictEqual(quiz.quiz_id, 'meaning-object-roji-' + n + '-v1');
      assert.strictEqual(quiz.chunk.id, n);
      assert.strictEqual(quiz.sentence, SENTENCE);
    }
    assert.deepStrictEqual(QuizRunner.prepareSlides(quiz), quiz.slides);
  });
  assert.deepStrictEqual(freshDue(manifest, schedule), LIVE);
  const raised = JSON.parse(JSON.stringify(manifest));
  raised.quizzes.forEach(function (meta) {
    if (meta.objective === 'meaning_object_select_and_tap') meta.level = 2;
  });
  assert.strictEqual(freshDue(raised, schedule)[0], 'pronunciation-contrast-aru-v1');
  assert.ok(read('group.html').indexOf('js/quiz-runner.js?v=' + CACHE) !== -1);
  assert.ok(read('js/group.js').indexOf('data/manifest.json?v=' + CACHE) !== -1);
  const how = read('README.md').split('\n').filter(function (line) {
    return line.indexOf('Q3 `meaning_object_select_and_tap`') !== -1 && line.indexOf('已登記') !== -1;
  });
  assert.strictEqual(how.length, 1);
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
