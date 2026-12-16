/**
 * Q6 pronunciation_sounding_select is on goku-semai-roji.
 * Nine roji files plus the official shared ある row. No sounding-roji-6.
 * Quiz JSON is the official sentence-group file, byte for byte.
 * The manifest row for sounding-chashu-shittori-8-v1 uses the roji sentence
 * and chunk_id 6. The schedule already includes T01, so it is not changed.
 * A fresh open and a chunk past T01 both show Q6 (the later one by catch-up).
 * pronunciation-contrast-aru-v1 stays. Q1–Q5 and Q39–Q46 stay off.
 *   node test/pronunciation-sounding-select.test.js
 */
'use strict';

const assert = require('assert');
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const QuizRunner = require(path.join(root, 'js/quiz-runner.js'));
const Schedule = require(path.join(root, 'js/schedule.js'));

const CACHE = '20261216q6copy';
const SENTENCE = '極く狭い路地の奥にひっそりとある店で、少しでも気を抜くと見落としてしまう。';
const CHASHU_SENTENCE = '叉焼はめっちゃしっとりしてて、味も濃厚。ちょっと焦げ目もある。';
const CHUNKS = ['極く', '狭い', '路地の', '奥に', 'ひっそりと', 'ある', '店で', '少しでも', '気を抜くと', '見落としてしまう'];
const SHARED_ID = 'sounding-chashu-shittori-8-v1';
const SCHEDULE_SHA256 = '48b336aa6db8b7d4de845822eb870c1b5b036e611d87884dafbe1b450d1b4787';
const NOW = Date.parse('2026-12-16T12:00:00+08:00');
const LIVE = [
  'sounding-roji-1-v1',
  'sounding-roji-2-v1',
  'sounding-roji-3-v1',
  'sounding-roji-4-v1',
  'sounding-roji-5-v1',
  'pronunciation-contrast-aru-v1',
  SHARED_ID,
  'sounding-roji-7-v1',
  'sounding-roji-8-v1',
  'sounding-roji-9-v1',
  'sounding-roji-10-v1',
];
const SHA256 = {
  1: '733f75c13e620cfc0ae83e697ccc2f31dcff70a47c01eb87e30263b3e05acb96',
  2: '389f71e24e1851643445c07048747b9914e3c5109224626d25030dcc34c757f7',
  3: 'c7ec047485b8543adb5fd59b4389b8082a0488e7751d23fc49a459844b4a6ad3',
  4: 'b91758044babb1b0937607acab07e965e08767e272c7f74333d0f8a7bb716d8f',
  5: '3d5bf99112710d8f0909c65c79e646ae4a1c9ad867a91fb734c855b6ab21b008',
  6: 'e058cfbcb5e9b1eb81150d3613609402c4c62144e8b42eb270b074608f14bb4d',
  7: '898c498cf40a09440153a17798803e294ee070471f7d1d0be4a0eb93dabe2392',
  8: '6840e9522b0646799483a76df46dc04dd4e89d0ea12f13842b808241910f9a45',
  9: '29f058052a8a971087a6e5aa5972168ee8ffcf60e42ddb6b2037c3c20c787b1a',
  10: '8e6f785f4a7eab2865c23cfc474cbddb90d124f81736258b05222438ffafd881',
};
const OFF_PREFIXES = [
  'q39-', 'q40-', 'q41-', 'q42-', 'q43-', 'q44-', 'q45-', 'q46-',
  'loci-roji-', 'gloss-palace-roji-', 'meaning-object-', 'shadow-025-', 'story-roji-', 'story-aru-',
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
  return 'data/quizzes/sounding-roji-' + n + '-v1.json';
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
  due.sort(function (a, b) { return Schedule.compareDueQueueItems({ meta: a }, { meta: b }); });
  return due.map(function (meta) { return meta.quiz_id; });
}

function objectiveDue(schedule, chunkState, completedStages) {
  return Schedule.dueStages({
    objective: 'pronunciation_sounding_select',
    kind: 'chunk',
    schedule: schedule,
    chunkState: chunkState,
    completedStages: completedStages || [],
    now: NOW,
    admitted: true,
    skipped: false,
  });
}

test('a fresh open queues ten Q6 quizzes, and a chunk past T01 still catches up', function () {
  const manifest = JSON.parse(read('data/manifest.json'));
  const scheduleBytes = fs.readFileSync(path.join(root, 'data/schedule.json'));
  const schedule = JSON.parse(scheduleBytes.toString('utf8'));
  const groups = JSON.parse(read('data/groups.json'));
  assert.strictEqual(groups.groups[0].slug, 'goku-semai-roji');
  assert.strictEqual(crypto.createHash('sha256').update(scheduleBytes).digest('hex'), SCHEDULE_SHA256);
  assert.deepStrictEqual(schedule.chunk_schedule.pronunciation_sounding_select, [
    'T01', 'T02', 'T03', 'T1', 'T5', 'T8',
  ]);
  assert.deepStrictEqual(manifest.quizzes.map(function (meta) { return meta.quiz_id; }), LIVE);
  assert.ok(!fs.existsSync(path.join(root, 'data/quizzes/sounding-roji-6-v1.json')));
  assert.deepStrictEqual(objectiveDue(schedule, { stageIndex: 0, lastCompletedAt: null }), ['T01']);
  assert.deepStrictEqual(objectiveDue(schedule, { stageIndex: 1, lastCompletedAt: null }), ['T01']);
  assert.deepStrictEqual(objectiveDue(schedule, {
    stageIndex: 1,
    lastCompletedAt: new Date(NOW - 30 * 60 * 1000).toISOString(),
  }), ['T01']);
  assert.deepStrictEqual(objectiveDue(schedule, {
    stageIndex: Schedule.T1_STAGE_INDEX,
    lastCompletedAt: new Date(NOW - 60 * 1000).toISOString(),
  }), ['T01']);
  assert.deepStrictEqual(objectiveDue(schedule, {
    stageIndex: Schedule.T1_STAGE_INDEX + 1,
    lastCompletedAt: new Date(NOW - 10 * 24 * 3600 * 1000).toISOString(),
  }), ['T01']);
  assert.ok(Schedule.OBJECTIVE_PRACTICE_ORDER.indexOf('pronunciation_sounding_select') === -1);
  assert.ok(Schedule.compareObjectives('pronunciation_contrast', 'pronunciation_sounding_select') < 0);
  OFF_PREFIXES.forEach(function (prefix) {
    assert.ok(!manifest.quizzes.some(function (meta) {
      return String(meta.quiz_id).indexOf(prefix) === 0;
    }), prefix);
  });
  assert.ok(!manifest.quizzes.some(function (meta) { return meta.sentence === CHASHU_SENTENCE; }));
  assert.ok(!manifest.quizzes.some(function (meta) { return meta.objective === 'story_select_image'; }));
  const sharedRows = manifest.quizzes.filter(function (meta) { return meta.quiz_id === SHARED_ID; });
  assert.strictEqual(sharedRows.length, 1);
  assert.deepStrictEqual(sharedRows[0], {
    quiz_id: SHARED_ID,
    file: 'data/quizzes/' + SHARED_ID + '.json',
    objective: 'pronunciation_sounding_select',
    level: 1,
    kind: 'chunk',
    sentence: SENTENCE,
    chunk_id: 6,
  });
  CHUNKS.forEach(function (text, index) {
    const n = index + 1;
    const rel = fileFor(n);
    const raw = fs.readFileSync(path.join(root, rel));
    assert.strictEqual(crypto.createHash('sha256').update(raw).digest('hex'), SHA256[n], rel);
    const quiz = JSON.parse(raw.toString('utf8'));
    const meta = manifest.quizzes.filter(function (row) { return row.file === rel; })[0];
    assert.strictEqual(quiz.objective, 'pronunciation_sounding_select');
    assert.strictEqual(quiz.level, 1);
    assert.strictEqual(quiz.variant, 1);
    assert.strictEqual(quiz.chunk.text, text);
    assert.strictEqual(quiz.slides[0].type, 'audio_listen');
    assert.strictEqual(quiz.slides[0].instruction, '請聆聽。');
    assert.strictEqual(quiz.slides[0].self_check, false);
    assert.strictEqual(quiz.slides[0].rate, 1);
    assert.strictEqual(quiz.slides[1].type, 'select_text');
    assert.strictEqual(quiz.slides[1].instruction, '選出正確的諧音串。');
    assert.deepStrictEqual(quiz.feedback, { on_wrong: 'show_correct' });
    assert.strictEqual(meta.objective, 'pronunciation_sounding_select');
    assert.strictEqual(meta.level, 1);
    assert.strictEqual(meta.chunk_id, n);
    assert.strictEqual(meta.sentence, SENTENCE);
    if (n === 6) {
      assert.strictEqual(quiz.quiz_id, SHARED_ID);
      assert.strictEqual(quiz.chunk.id, 8);
      assert.strictEqual(quiz.sentence, CHASHU_SENTENCE);
      assert.strictEqual(quiz.slides.length, 2);
    } else {
      assert.strictEqual(quiz.quiz_id, 'sounding-roji-' + n + '-v1');
      assert.strictEqual(quiz.chunk.id, n);
      assert.strictEqual(quiz.sentence, SENTENCE);
      assert.strictEqual(quiz.slides.length, 3);
      assert.strictEqual(quiz.slides[2].type, 'order_text');
      assert.strictEqual(quiz.slides[2].instruction, '將各截諧音排成正確次序。');
    }
    assert.deepStrictEqual(QuizRunner.prepareSlides(quiz), quiz.slides);
  });
  assert.deepStrictEqual(dueIds(manifest, schedule, { stageIndex: 0, lastCompletedAt: null }), LIVE);
  assert.deepStrictEqual(dueIds(manifest, schedule, {
    stageIndex: Schedule.T1_STAGE_INDEX,
    lastCompletedAt: new Date(NOW - 60 * 1000).toISOString(),
  }), LIVE);
  assert.ok(read('group.html').indexOf('js/quiz-runner.js?v=' + CACHE) !== -1);
  assert.ok(read('js/group.js').indexOf('data/manifest.json?v=' + CACHE) !== -1);
  const how = read('README.md').split('\n').filter(function (line) {
    return line.indexOf('Q6 `pronunciation_sounding_select`') !== -1 && line.indexOf('已登記') !== -1;
  });
  assert.strictEqual(how.length, 1);
  assert.ok(how[0].indexOf(CACHE) !== -1);
  assert.ok(how[0].indexOf('pronunciation-contrast-aru-v1') !== -1);
  assert.ok(how[0].indexOf('冇改 `data/schedule.json`') !== -1);
  assert.ok(how[0].indexOf('catch-up') !== -1);
  assert.ok(how[0].indexOf('記住咗') !== -1);
  assert.ok(how[0].indexOf('請聆聽。') !== -1);
  assert.ok(how[0].indexOf('選出正確的諧音串。') !== -1);
  assert.ok(how[0].indexOf('將各截諧音排成正確次序。') !== -1);
  assert.ok(how[0].indexOf('冇 `sounding-roji-6-v1`') !== -1);
  assert.ok(how[0].indexOf('諧音、音檔同干擾一字不改') !== -1);
  assert.ok(how[0].indexOf(CHASHU_SENTENCE) !== -1);
  assert.ok(how[0].indexOf('chunk 1–5，然後 `pronunciation-contrast-aru-v1`，然後 `sounding-chashu-shittori-8-v1`，然後 chunk 7–10') !== -1);
  LIVE.forEach(function (id) {
    if (id === 'pronunciation-contrast-aru-v1') return;
    assert.ok(how[0].indexOf(id) !== -1, id);
  });
  CHUNKS.forEach(function (_, index) {
    const quiz = JSON.parse(read(fileFor(index + 1)));
    const correct = quiz.slides.filter(function (slide) { return slide.type === 'select_text'; })[0].correct;
    assert.ok(how[0].indexOf(correct) !== -1, quiz.quiz_id);
  });
});

if (failed.length) {
  console.error(failed.length + ' failed');
  process.exit(1);
}
console.log('all pronunciation-sounding-select tests passed');
