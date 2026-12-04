/**
 * input_method grading, report redaction, and the roji quiz bank.
 *   node test/input-method.test.js
 */
'use strict';

const assert = require('assert');
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const QuizRunner = require(path.join(root, 'js/quiz-runner.js'));
const Schedule = require(path.join(root, 'js/schedule.js'));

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

const SENTENCE = '極く狭い路地の奥にひっそりとある店で、少しでも気を抜くと見落としてしまう。';

const EXPECTED = [
  ['input-method-roji-1-v2', 1, '極く', 'goku'],
  ['input-method-roji-2-v2', 2, '狭い', 'semai'],
  ['input-method-roji-3-v2', 3, '路地の', 'rojino'],
  ['input-method-roji-4-v2', 4, '奥に', 'okuni'],
  ['input-method-roji-5-v2', 5, 'ひっそりと', 'hissorito'],
  ['input-method-roji-6-v2', 6, 'ある', 'aru'],
  ['input-method-roji-7-v2', 7, '店で', 'misede'],
  ['input-method-roji-8-v2', 8, '少しでも', 'sukoshidemo'],
  ['input-method-roji-9-v2', 9, '気を抜くと', 'kiwonukuto'],
  ['input-method-roji-10-v2', 10, '見落としてしまう', 'miotoshiteshimau'],
];

const QUIZ_KEYS = ['quiz_id', 'objective', 'level', 'variant', 'sentence', 'chunk', 'slides'];
const SLIDE_KEYS = ['type', 'text', 'correct', 'official_name'];

function readJson(rel) {
  return JSON.parse(fs.readFileSync(path.join(root, rel), 'utf8'));
}

function reportText(quiz, ctx) {
  return QuizRunner.formatReport(quiz, ctx);
}

const groups = readJson('data/groups.json');
const manifest = readJson('data/manifest.json');
const schedule = readJson('data/schedule.json');
const group = groups.groups[0];

test('gradeInputMethod trims and matches romaji case-insensitively', function () {
  assert.strictEqual(QuizRunner.gradeInputMethod(' goku ', 'goku'), true);
  assert.strictEqual(QuizRunner.gradeInputMethod('goku', ' goku '), true);
  assert.strictEqual(QuizRunner.gradeInputMethod('Goku', 'goku'), true);
  assert.strictEqual(QuizRunner.gradeInputMethod('GOKU', 'goku'), true);
  assert.strictEqual(QuizRunner.gradeInputMethod(' GoKu ', 'goku'), true);
  assert.strictEqual(QuizRunner.gradeInputMethod('goku', 'Goku'), true);
  assert.strictEqual(QuizRunner.gradeInputMethod('gok', 'goku'), false);
  assert.strictEqual(QuizRunner.gradeInputMethod('', 'goku'), false);
  assert.strictEqual(QuizRunner.gradeInputMethod('   ', 'goku'), false);
  assert.strictEqual(QuizRunner.gradeInputMethod(null, 'goku'), false);
  assert.strictEqual(QuizRunner.gradeInputMethod(undefined, 'goku'), false);
  assert.strictEqual(QuizRunner.gradeInputMethod('極く', 'goku'), false);
  assert.strictEqual(QuizRunner.gradeInputMethod(null, null), false);
  assert.strictEqual(QuizRunner.gradeInputMethod(undefined, ''), false);
  assert.strictEqual(QuizRunner.gradeInputMethod('   ', '   '), false);
  assert.strictEqual(QuizRunner.gradeInputMethod('null', null), false);
});

test('shipped quizzes keep the attached fields and line up with the group', function () {
  assert.strictEqual(group.slug, 'goku-semai-roji');
  assert.strictEqual(group.sentence, SENTENCE);
  assert.strictEqual(group.title, SENTENCE);
  assert.strictEqual(group.chunks.length, 10);
  assert.strictEqual(manifest.quizzes.length, 10);
  EXPECTED.forEach(function (row, i) {
    const quizId = row[0];
    const chunkId = row[1];
    const official = row[2];
    const romaji = row[3];
    const quiz = readJson('data/quizzes/' + quizId + '.json');
    assert.deepStrictEqual(Object.keys(quiz), QUIZ_KEYS, quizId);
    assert.strictEqual(quiz.quiz_id, quizId);
    assert.strictEqual(quiz.objective, 'input_method');
    assert.strictEqual(quiz.level, 1);
    assert.strictEqual(quiz.variant, 1);
    assert.strictEqual(quiz.sentence, SENTENCE);
    assert.deepStrictEqual(Object.keys(quiz.chunk).sort(), ['id', 'text']);
    assert.strictEqual(quiz.chunk.id, chunkId);
    assert.strictEqual(quiz.chunk.text, official);
    assert.strictEqual(quiz.slides.length, 1);
    assert.deepStrictEqual(Object.keys(quiz.slides[0]), SLIDE_KEYS);
    assert.strictEqual(quiz.slides[0].type, 'input_method');
    assert.strictEqual(quiz.slides[0].text, romaji);
    assert.strictEqual(quiz.slides[0].correct, romaji);
    assert.strictEqual(quiz.slides[0].official_name, official);
    const meta = manifest.quizzes[i];
    assert.strictEqual(meta.quiz_id, quizId);
    assert.strictEqual(meta.file, 'data/quizzes/' + quizId + '.json');
    assert.strictEqual(meta.objective, 'input_method');
    assert.strictEqual(meta.level, 1);
    assert.strictEqual(meta.kind, 'chunk');
    assert.strictEqual(meta.sentence, SENTENCE);
    assert.strictEqual(meta.chunk_id, chunkId);
    const chunk = group.chunks[i];
    assert.strictEqual(chunk.id, chunkId);
    assert.strictEqual(chunk.text, official);
    assert.strictEqual(chunk.already_introduced, true);
  });
  assert.deepStrictEqual(schedule.chunk_schedule.input_method, ['T01']);
});

test('all ten quizzes are due together on a fresh visit', function () {
  const now = Date.parse('2026-12-04T00:00:00.000Z');
  const fresh = { stageIndex: 0, lastCompletedAt: null };
  const admitted = Schedule.admittedChunkIds(group.chunks, function () {
    return fresh;
  }, now);
  assert.strictEqual(admitted.size, 10);
  manifest.quizzes.forEach(function (meta) {
    assert.strictEqual(meta.sentence, group.sentence);
    assert.ok(group.chunks.some(function (c) { return c.id === meta.chunk_id; }));
    const stages = Schedule.dueStages({
      objective: meta.objective,
      kind: meta.kind,
      schedule: schedule,
      chunkState: fresh,
      completedStages: [],
      now: now,
      admitted: admitted.has(meta.chunk_id),
      skipped: false,
    });
    assert.deepStrictEqual(stages, ['T01'], meta.quiz_id);
  });
});

test('report hides the official Name and the sentence until the answer is correct', function () {
  EXPECTED.forEach(function (row) {
    const quiz = readJson('data/quizzes/' + row[0] + '.json');
    const official = row[2];
    const ctx = {
      groupTitle: SENTENCE,
      groupSlug: 'goku-semai-roji',
      kind: 'chunk',
      chunkId: quiz.chunk.id,
      chunkText: official,
    };
    const hidden = reportText(quiz, ctx);
    assert.ok(hidden.indexOf('輸入法（input_method）') !== -1, row[0]);
    assert.ok(hidden.indexOf('goku-semai-roji') !== -1, row[0]);
    assert.ok(hidden.indexOf('id ' + quiz.chunk.id) !== -1, row[0]);
    assert.ok(hidden.indexOf(official) === -1, row[0] + ' leaked ' + official);
    assert.ok(hidden.indexOf(SENTENCE) === -1, row[0] + ' leaked sentence');
    const shown = reportText(quiz, Object.assign({ revealOfficial: true }, ctx));
    assert.ok(shown.indexOf(official) !== -1, row[0]);
    assert.ok(shown.indexOf(SENTENCE) === -1, row[0] + ' leaked sentence after pass');
  });
});

test('objective label is 輸入法', function () {
  const quiz = readJson('data/quizzes/input-method-roji-1-v2.json');
  const lines = QuizRunner.reportLines(quiz, { groupSlug: 'goku-semai-roji', kind: 'chunk', chunkId: 1 });
  assert.strictEqual(lines[0].label, '題型');
  assert.strictEqual(lines[0].value, '輸入法（input_method）');
});

if (failed.length) {
  console.error(failed.length + ' failed');
  process.exit(1);
}
console.log('all input-method tests passed');
