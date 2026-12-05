/**
 * input_method runner behavior. These cases use an in-memory quiz and do not
 * read data/quizzes. The live catalog is the ten Q32 form_familiarity quizzes. input_method stays
 * on the schedule, with no Q28 quiz files.
 *   node test/input-method.test.js
 */
'use strict';

const assert = require('assert');
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const QuizRunner = require(path.join(root, 'js/quiz-runner.js'));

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

function sampleQuiz() {
  return {
    quiz_id: 'input-method-sample',
    objective: 'input_method',
    level: 1,
    variant: 1,
    sentence: SENTENCE,
    chunk: { id: 1, text: '極く' },
    slides: [
      {
        type: 'input_method',
        text: 'goku',
        correct: 'goku',
        official_name: '極く',
      },
    ],
  };
}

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

test('chunk schedule keeps input_method at T01', function () {
  const schedule = JSON.parse(fs.readFileSync(path.join(root, 'data/schedule.json'), 'utf8'));
  assert.deepStrictEqual(schedule.chunk_schedule.input_method, ['T01']);
  assert.ok(!schedule.passage_schedule.input_method);
  assert.ok(!schedule.sentence_schedule.input_method);
});

test('report hides the official Name and the sentence until the answer is correct', function () {
  const quiz = sampleQuiz();
  const ctx = {
    groupTitle: SENTENCE,
    groupSlug: 'sample-group',
    kind: 'chunk',
    chunkId: 1,
    chunkText: '極く',
  };
  const hidden = QuizRunner.formatReport(quiz, ctx);
  assert.ok(hidden.indexOf('輸入法（input_method）') !== -1);
  assert.ok(hidden.indexOf('sample-group') !== -1);
  assert.ok(hidden.indexOf('id 1') !== -1);
  assert.ok(hidden.indexOf('極く') === -1);
  assert.ok(hidden.indexOf(SENTENCE) === -1);
  const shown = QuizRunner.formatReport(quiz, Object.assign({ revealOfficial: true }, ctx));
  assert.ok(shown.indexOf('極く') !== -1);
  assert.ok(shown.indexOf(SENTENCE) === -1);
});

test('objective label is 輸入法', function () {
  const lines = QuizRunner.reportLines(sampleQuiz(), {
    groupSlug: 'sample-group',
    kind: 'chunk',
    chunkId: 1,
  });
  assert.strictEqual(lines[0].label, '題型');
  assert.strictEqual(lines[0].value, '輸入法（input_method）');
});

if (failed.length) {
  console.error(failed.length + ' failed');
  process.exit(1);
}
console.log('all input-method tests passed');
