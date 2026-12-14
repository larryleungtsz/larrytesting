/**
 * Q2 gloss_to_palace_tap is on goku-semai-roji for the ten split chunks.
 * Quiz JSON is the official sentence-group file, byte for byte.
 * Test-site manifest level is 1 so the fresh queue matches the Q1 order.
 * pronunciation-contrast-aru-v1 stays. Q1 and Q39–Q46 stay off the manifest.
 *   node test/gloss-to-palace-tap.test.js
 */
'use strict';

const assert = require('assert');
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const QuizRunner = require(path.join(root, 'js/quiz-runner.js'));
const Schedule = require(path.join(root, 'js/schedule.js'));

const CACHE = '20261215q2on';
const SENTENCE = '極く狭い路地の奥にひっそりとある店で、少しでも気を抜くと見落としてしまう。';
const CHUNKS = ['極く', '狭い', '路地の', '奥に', 'ひっそりと', 'ある', '店で', '少しでも', '気を抜くと', '見落としてしまう'];
const PALACE = 'https://raw.githubusercontent.com/larryleungtsz/flashcard-app/main/images/palace-roji.png';
const LIVE = [
  'gloss-palace-roji-1-v1',
  'gloss-palace-roji-2-v1',
  'gloss-palace-roji-3-v1',
  'gloss-palace-roji-4-v1',
  'gloss-palace-roji-5-v1',
  'gloss-palace-roji-6-v1',
  'pronunciation-contrast-aru-v1',
  'gloss-palace-roji-7-v1',
  'gloss-palace-roji-8-v1',
  'gloss-palace-roji-9-v1',
  'gloss-palace-roji-10-v1',
];
const SHA256 = {
  1: 'f2c1e1192ca3766f05dd72c51f1b21843b8e990afc59a288106dcc150b1bbc15',
  2: '84a6a6225fcb1075af5674a90fbdf217512ce1486b4b5e0062c2f8749d7d2b48',
  3: '8ac822cb29aa4996b525fe2337d6b2d95ef4ac71ffd826655294d983343fe867',
  4: '8dfcbdb6f032c724269447ecc361dd5268ace43dea9b77ce4fd6e26648d78f27',
  5: '00719814d4a4d8017214b1134a213eee58fa06ca1fca4f05f6498d0ee229a3f3',
  6: '03e719ab721a2b4b463f1c6e8ce2f7c51aec53277767d1174cae826f10514adc',
  7: '61417fc3ff6665393c79038c7ae6d52fc5bc02db6773dc3970d658281bce1ac1',
  8: '5f71e64107a6e3c8156f6a59ee47d59c921d78d37611f2c220f8cfa70a1a3247',
  9: 'bb36e32b493b5fc987596113fa08230f89baba066015e953643cdaa5c84f220f',
  10: '259eaaf22836c2c8038ccb9fd9ec354aa604b42d764f9dadf6dcd99eb55c5a69',
};
const OFF_PREFIXES = ['q39-', 'q40-', 'q41-', 'q42-', 'q43-', 'q44-', 'q45-', 'q46-', 'loci-roji-'];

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

function loadQuiz(n) {
  return JSON.parse(read('data/quizzes/gloss-palace-roji-' + n + '-v1.json'));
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

test('a fresh open shows ten Q2 quizzes around the ある contrast quiz', function () {
  const manifest = JSON.parse(read('data/manifest.json'));
  const schedule = JSON.parse(read('data/schedule.json'));
  const groups = JSON.parse(read('data/groups.json'));
  assert.strictEqual(groups.groups[0].slug, 'goku-semai-roji');
  assert.deepStrictEqual(manifest.quizzes.map(function (meta) { return meta.quiz_id; }), LIVE);
  assert.deepStrictEqual(schedule.chunk_schedule.gloss_to_palace_tap, [
    'T01', 'T02', 'T03', 'T1', 'T4', 'T7', 'T10', 'T13', 'T16',
  ]);
  assert.deepStrictEqual(Schedule.dueStages({
    objective: 'gloss_to_palace_tap',
    kind: 'chunk',
    schedule: schedule,
    chunkState: { stageIndex: 0, lastCompletedAt: null },
    completedStages: [],
    now: Date.parse('2026-12-15T12:00:00+08:00'),
    admitted: true,
    skipped: false,
  }), ['T01']);
  const withoutT01 = JSON.parse(JSON.stringify(schedule));
  withoutT01.chunk_schedule.gloss_to_palace_tap = withoutT01.chunk_schedule.gloss_to_palace_tap.filter(function (label) {
    return label !== 'T01';
  });
  assert.deepStrictEqual(Schedule.dueStages({
    objective: 'gloss_to_palace_tap',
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
  CHUNKS.forEach(function (text, index) {
    const n = index + 1;
    const rel = 'data/quizzes/gloss-palace-roji-' + n + '-v1.json';
    const raw = fs.readFileSync(path.join(root, rel));
    const hash = crypto.createHash('sha256').update(raw).digest('hex');
    assert.strictEqual(hash, SHA256[n], rel);
    const quiz = JSON.parse(raw.toString('utf8'));
    const meta = manifest.quizzes.filter(function (row) { return row.quiz_id === quiz.quiz_id; })[0];
    assert.strictEqual(quiz.quiz_id, 'gloss-palace-roji-' + n + '-v1');
    assert.strictEqual(quiz.objective, 'gloss_to_palace_tap');
    assert.strictEqual(quiz.level, 2);
    assert.strictEqual(quiz.chunk.id, n);
    assert.strictEqual(quiz.chunk.text, text);
    assert.strictEqual(quiz.sentence, SENTENCE);
    assert.notStrictEqual(quiz.slides[0].text, text);
    assert.ok(quiz.slides[0].text.indexOf('請點選與這個詞相關的物件同區域。') !== -1);
    assert.strictEqual(quiz.slides.length, 2);
    assert.strictEqual(quiz.slides[0].type, 'prompt');
    assert.strictEqual(quiz.slides[1].type, 'tap');
    assert.strictEqual(quiz.slides[1].image, PALACE);
    assert.deepStrictEqual(quiz.feedback, { on_wrong: 'show_correct_box' });
    assert.strictEqual(meta.objective, 'gloss_to_palace_tap');
    assert.strictEqual(meta.kind, 'chunk');
    assert.strictEqual(meta.level, 1);
    assert.strictEqual(meta.chunk_id, n);
    assert.strictEqual(meta.file, rel);
    assert.deepStrictEqual(QuizRunner.prepareSlides(quiz), quiz.slides);
  });
  assert.deepStrictEqual(freshDue(manifest, schedule), LIVE);
  const officialLevel = JSON.parse(JSON.stringify(manifest));
  officialLevel.quizzes.forEach(function (meta) {
    if (meta.objective === 'gloss_to_palace_tap') meta.level = 2;
  });
  const officialOrder = freshDue(officialLevel, schedule);
  assert.strictEqual(officialOrder[0], 'pronunciation-contrast-aru-v1');
  assert.ok(read('group.html').indexOf('js/quiz-runner.js?v=' + CACHE) !== -1);
  assert.ok(read('js/group.js').indexOf('data/manifest.json?v=' + CACHE) !== -1);
  const how = read('README.md').split('\n').filter(function (line) {
    return line.indexOf('Q2 `gloss_to_palace_tap`') !== -1 && line.indexOf('已登記') !== -1;
  });
  assert.strictEqual(how.length, 1);
  assert.ok(how[0].indexOf(CACHE) !== -1);
  assert.ok(how[0].indexOf('pronunciation-contrast-aru-v1') !== -1);
  assert.ok(how[0].indexOf('T01') !== -1);
  CHUNKS.forEach(function (_, index) {
    const quiz = loadQuiz(index + 1);
    assert.ok(how[0].indexOf(quiz.slides[0].text) !== -1, quiz.quiz_id);
  });
});

if (failed.length) {
  console.error(failed.length + ' failed');
  process.exit(1);
}
console.log('all gloss-to-palace-tap tests passed');
