/**
 * sounding_to_writing runner and the roji test bank.
 *   node test/sounding-to-writing.test.js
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
  { id: 1, text: '哥／拳', correct: '極く' },
  { id: 2, text: '蛇／賣', correct: '狭い' },
  { id: 3, text: '攞／氈／螺', correct: '路地の' },
  { id: 4, text: '鱷／拳／梨', correct: '奥に' },
  { id: 5, text: 'Heat鎖／裂駝', correct: 'ひっそりと' },
  { id: 6, text: '壓路', correct: 'ある' },
  { id: 7, text: 'meat／蛇／掟', correct: '店で' },
  { id: 8, text: 'squat／獅／釘／磨', correct: '少しでも' },
  { id: 9, text: '企鵝／碌cool／丼', correct: '気を抜くと' },
  { id: 10, text: '米鵝／dog／舌釘／獅馬烏', correct: '見落としてしまう' },
];

function read(rel) {
  return fs.readFileSync(path.join(root, rel), 'utf8');
}

function sampleQuiz(overrides) {
  const quiz = {
    quiz_id: 'sounding-to-writing-roji-1-v1',
    objective: 'sounding_to_writing',
    level: 1,
    variant: 1,
    sentence: SENTENCE,
    chunk: { id: 1, text: '極く' },
    slides: [
      {
        type: 'sounding_to_writing',
        text: '哥／拳',
        correct: '極く',
      },
    ],
  };
  return Object.assign(quiz, overrides || {});
}

function reportCtx(extra) {
  return Object.assign({
    groupTitle: SENTENCE,
    groupSlug: 'goku-semai-roji',
    kind: 'chunk',
    chunkId: 1,
    chunkText: '極く',
  }, extra || {});
}

test('gradeSoundingToWriting trims and does not fold case', function () {
  assert.strictEqual(QuizRunner.gradeSoundingToWriting(' 極く ', '極く'), true);
  assert.strictEqual(QuizRunner.gradeSoundingToWriting('極く', ' 極く '), true);
  assert.strictEqual(QuizRunner.gradeSoundingToWriting('\n極く\t', '極く'), true);
  assert.strictEqual(QuizRunner.gradeSoundingToWriting('\u3000極く\u3000', '極く'), true);
  assert.strictEqual(QuizRunner.gradeSoundingToWriting('極く', '極く'), true);
  assert.strictEqual(QuizRunner.gradeSoundingToWriting('Goku', 'goku'), false);
  assert.strictEqual(QuizRunner.gradeSoundingToWriting('goku', 'Goku'), false);
  assert.strictEqual(QuizRunner.gradeSoundingToWriting('GOKU', 'goku'), false);
  assert.strictEqual(QuizRunner.gradeSoundingToWriting(' GoKu ', 'goku'), false);
  assert.strictEqual(QuizRunner.gradeSoundingToWriting('ごく', '極く'), false);
  assert.strictEqual(QuizRunner.gradeSoundingToWriting('極', '極く'), false);
  assert.strictEqual(QuizRunner.gradeSoundingToWriting('極く。', '極く'), false);
  assert.strictEqual(QuizRunner.gradeSoundingToWriting('', '極く'), false);
  assert.strictEqual(QuizRunner.gradeSoundingToWriting('   ', '極く'), false);
  assert.strictEqual(QuizRunner.gradeSoundingToWriting(null, '極く'), false);
  assert.strictEqual(QuizRunner.gradeSoundingToWriting(undefined, '極く'), false);
  assert.strictEqual(QuizRunner.gradeSoundingToWriting(null, null), false);
  assert.strictEqual(QuizRunner.gradeSoundingToWriting('   ', '   '), false);
  assert.strictEqual(QuizRunner.gradeInputMethod('Goku', 'goku'), true);
});

test('report hides the official Name and the sentence even after a pass', function () {
  const quiz = sampleQuiz();
  const hidden = QuizRunner.formatReport(quiz, reportCtx());
  assert.ok(hidden.indexOf('Sounding → 詞寫法（sounding_to_writing）') !== -1);
  assert.ok(hidden.indexOf('goku-semai-roji') !== -1);
  assert.ok(hidden.indexOf('id 1') !== -1);
  assert.ok(hidden.indexOf('極く') === -1);
  assert.ok(hidden.indexOf(SENTENCE) === -1);
  assert.ok(hidden.indexOf('哥／拳') === -1);
  const afterPass = QuizRunner.formatReport(quiz, reportCtx({ revealOfficial: true }));
  assert.ok(afterPass.indexOf('極く') === -1, afterPass);
  assert.ok(afterPass.indexOf(SENTENCE) === -1, afterPass);
  const titleIsName = QuizRunner.formatReport(quiz, reportCtx({
    groupTitle: '極く',
    revealOfficial: true,
  }));
  assert.ok(titleIsName.indexOf('極く') === -1, titleIsName);
  assert.ok(titleIsName.indexOf('goku-semai-roji') !== -1);
});

test('objective label is Sounding → 詞寫法', function () {
  const lines = QuizRunner.reportLines(sampleQuiz(), {
    groupSlug: 'goku-semai-roji',
    kind: 'chunk',
    chunkId: 1,
  });
  assert.strictEqual(lines[0].label, '題型');
  assert.strictEqual(lines[0].value, 'Sounding → 詞寫法（sounding_to_writing）');
});

function installDom() {
  function Node(tag) {
    this.tagName = String(tag || 'div').toUpperCase();
    this.className = '';
    this.id = '';
    this.hidden = false;
    this.type = '';
    this.value = '';
    this.disabled = false;
    this.lang = '';
    this.inputMode = '';
    this.autocomplete = '';
    this.autocapitalize = '';
    this.spellcheck = false;
    this.children = [];
    this.parentNode = null;
    this.style = {};
    this.listeners = {};
    this.attributes = {};
    this._text = '';
  }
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
    if (child.parentNode && child.parentNode.children) {
      const old = child.parentNode.children;
      const at = old.indexOf(child);
      if (at !== -1) old.splice(at, 1);
    }
    child.parentNode = this;
    this.children.push(child);
    return child;
  };
  Node.prototype.remove = function () {
    if (!this.parentNode) return;
    const list = this.parentNode.children;
    const at = list.indexOf(this);
    if (at !== -1) list.splice(at, 1);
    this.parentNode = null;
  };
  Node.prototype.focus = function () { this.focused = true; };
  Node.prototype.classList = {
    add: function () {},
    remove: function () {},
    contains: function () { return false; },
  };
  function createElement(tag) { return new Node(tag); }
  global.document = {
    createElement: createElement,
    body: createElement('body'),
  };
  return Node;
}

function walk(node, fn) {
  fn(node);
  (node.children || []).forEach(function (child) { walk(child, fn); });
}

function find(root, pred) {
  let found = null;
  walk(root, function (node) {
    if (!found && pred(node)) found = node;
  });
  return found;
}

function visibleText(root) {
  const parts = [];
  walk(root, function (node) {
    if (node.tagName === 'INPUT' || node.tagName === 'TEXTAREA') return;
    if (node._text) parts.push(node._text);
  });
  return parts.join('\n');
}

function click(node) {
  (node.listeners.click || []).forEach(function (fn) { fn({ key: '', preventDefault: function () {} }); });
}

test('wrong answer shows only 寫法不對 and a retry can pass without revealing the Name', function () {
  installDom();
  const quiz = sampleQuiz();
  const root = document.createElement('div');
  let passed = 0;
  QuizRunner.run(quiz, root, {
    context: reportCtx(),
    onPass: function () { passed += 1; },
  });
  const input = find(root, function (node) { return node.tagName === 'INPUT'; });
  const submit = find(root, function (node) { return node.tagName === 'BUTTON' && node.textContent === '確認'; });
  const prompt = find(root, function (node) { return node.className === 'prompt'; });
  assert.ok(input);
  assert.ok(submit);
  assert.strictEqual(prompt.textContent, '哥／拳');
  assert.strictEqual(input.lang, 'ja');
  assert.strictEqual(input.getAttribute('lang'), 'ja');
  assert.ok(!find(root, function (node) { return node.tagName === 'CANVAS'; }));
  assert.ok(!find(root, function (node) {
    return node.tagName === 'BUTTON' && (node.textContent.indexOf('✓') !== -1 || node.textContent.indexOf('✗') !== -1);
  }));
  input.value = 'まちがい';
  click(submit);
  const feedback = find(root, function (node) { return node.className && node.className.indexOf('quiz-feedback') !== -1; });
  assert.strictEqual(feedback.textContent, '寫法不對');
  assert.ok(feedback.textContent.indexOf('極く') === -1);
  assert.strictEqual(input.disabled, false);
  assert.strictEqual(passed, 0);
  assert.ok(visibleText(root).indexOf('極く') === -1);
  assert.ok(visibleText(root).indexOf(SENTENCE) === -1);
  const report = find(root, function (node) { return node.className === 'report-text'; });
  assert.ok(report.textContent.indexOf('極く') === -1);
  assert.ok(report.textContent.indexOf(SENTENCE) === -1);
  input.value = ' 極く ';
  click(submit);
  assert.strictEqual(feedback.textContent, '正確！');
  assert.ok(!find(root, function (node) {
    return node.className && (node.className.indexOf('official-name') !== -1 || node.className.indexOf('writing-target') !== -1);
  }));
  assert.ok(visibleText(root).indexOf('極く') === -1);
  assert.ok(visibleText(root).indexOf(SENTENCE) === -1);
  assert.ok(report.textContent.indexOf('極く') === -1);
  assert.ok(report.textContent.indexOf(SENTENCE) === -1);
});

test('a case difference does not pass and the fail text still omits the answer', function () {
  installDom();
  const quiz = sampleQuiz();
  quiz.slides = [{ type: 'sounding_to_writing', text: '哥／拳', correct: 'Goku' }];
  const root = document.createElement('div');
  QuizRunner.run(quiz, root, { context: reportCtx({ chunkText: 'Goku' }) });
  const input = find(root, function (node) { return node.tagName === 'INPUT'; });
  const submit = find(root, function (node) { return node.tagName === 'BUTTON' && node.textContent === '確認'; });
  input.value = 'goku';
  const composing = { key: 'Enter', isComposing: true, keyCode: 229, preventDefault: function () { this.prevented = true; } };
  (input.listeners.keydown || []).forEach(function (fn) { fn(composing); });
  assert.ok(!composing.prevented);
  click(submit);
  const feedback = find(root, function (node) { return node.className && node.className.indexOf('quiz-feedback') !== -1; });
  assert.strictEqual(feedback.textContent, '寫法不對');
  assert.ok(feedback.textContent.indexOf('Goku') === -1);
  assert.ok(visibleText(root).indexOf('Goku') === -1);
  input.value = 'Goku';
  click(submit);
  assert.strictEqual(feedback.textContent, '正確！');
  assert.ok(visibleText(root).indexOf('Goku') === -1);
});

test('chunk schedule keeps sounding_to_writing and input_method at T01', function () {
  const schedule = JSON.parse(read('data/schedule.json'));
  assert.deepStrictEqual(schedule.chunk_schedule.sounding_to_writing, ['T01']);
  assert.deepStrictEqual(schedule.chunk_schedule.input_method, ['T01']);
  assert.ok(!schedule.passage_schedule.sounding_to_writing);
  assert.ok(!schedule.sentence_schedule.sounding_to_writing);
  assert.ok(!schedule.passage_schedule.input_method);
  assert.ok(!schedule.sentence_schedule.input_method);
});

test('shipped bank is the 10 sounding_to_writing quizzes and all 10 are due', function () {
  const groups = JSON.parse(read('data/groups.json'));
  const manifest = JSON.parse(read('data/manifest.json'));
  const schedule = JSON.parse(read('data/schedule.json'));
  assert.strictEqual(groups.groups.length, 1);
  const group = groups.groups[0];
  assert.strictEqual(group.slug, 'goku-semai-roji');
  assert.strictEqual(group.sentence, SENTENCE);
  assert.strictEqual(group.title, SENTENCE);
  assert.strictEqual(group.chunks.length, 10);
  group.chunks.forEach(function (chunk, i) {
    assert.strictEqual(chunk.already_introduced, true);
    assert.strictEqual(chunk.text, EXPECTED[i].correct);
    assert.strictEqual(chunk.id, EXPECTED[i].id);
  });
  assert.strictEqual(manifest.quizzes.length, 10);
  const files = fs.readdirSync(path.join(root, 'data/quizzes')).filter(function (name) {
    return name.endsWith('.json');
  }).sort(function (a, b) {
    return a.localeCompare(b, 'en', { numeric: true });
  });
  assert.deepStrictEqual(files, EXPECTED.map(function (row) {
    return 'sounding-to-writing-roji-' + row.id + '-v1.json';
  }));
  manifest.quizzes.forEach(function (meta, i) {
    const row = EXPECTED[i];
    assert.strictEqual(meta.quiz_id, 'sounding-to-writing-roji-' + row.id + '-v1');
    assert.strictEqual(meta.objective, 'sounding_to_writing');
    assert.strictEqual(meta.kind, 'chunk');
    assert.strictEqual(meta.chunk_id, row.id);
    assert.strictEqual(meta.sentence, SENTENCE);
    assert.strictEqual(meta.file, 'data/quizzes/' + meta.quiz_id + '.json');
    const quiz = JSON.parse(read(meta.file));
    assert.strictEqual(quiz.quiz_id, meta.quiz_id);
    assert.strictEqual(quiz.objective, 'sounding_to_writing');
    assert.strictEqual(quiz.sentence, SENTENCE);
    assert.deepStrictEqual(quiz.chunk, { id: row.id, text: row.correct });
    assert.strictEqual(quiz.slides.length, 1);
    assert.deepStrictEqual(quiz.slides[0], {
      type: 'sounding_to_writing',
      text: row.text,
      correct: row.correct,
    });
    assert.strictEqual(quiz.slides[0].text.indexOf('/'), -1);
    const banned = ['official_name', 'self_check', 'target', 'feedback'];
    const seen = [];
    (function walkKeys(node) {
      if (!node || typeof node !== 'object') return;
      Object.keys(node).forEach(function (key) {
        seen.push(key);
        walkKeys(node[key]);
      });
    })(quiz);
    banned.forEach(function (key) {
      assert.ok(seen.indexOf(key) === -1, key + ' in ' + meta.quiz_id);
    });
  });
  const now = Date.parse('2026-12-04T12:00:00+08:00');
  const fresh = { stageIndex: 0, lastCompletedAt: null };
  const admitted = Schedule.admittedChunkIds(group.chunks, function () { return fresh; }, now);
  assert.strictEqual(admitted.size, 10);
  manifest.quizzes.forEach(function (meta) {
    assert.deepStrictEqual(Schedule.dueStages({
      objective: meta.objective,
      kind: meta.kind,
      schedule: schedule,
      chunkState: fresh,
      completedStages: [],
      now: now,
      admitted: admitted.has(meta.chunk_id),
      skipped: false,
    }), ['T01']);
  });
  const plain = group.chunks.map(function (chunk) {
    return { id: chunk.id, text: chunk.text };
  });
  const gated = Schedule.admittedChunkIds(plain, function () { return fresh; }, now);
  assert.deepStrictEqual(Array.from(gated), [1]);
});

test('practice page heading is Sounding → 詞寫法 and not the Name or sentence', function () {
  const groupJs = read('js/group.js');
  assert.ok(groupJs.indexOf("titleEl.textContent = SOUNDING_HEADING") !== -1);
  assert.ok(groupJs.indexOf("const SOUNDING_HEADING = 'Sounding → 詞寫法'") !== -1);
  assert.ok(groupJs.indexOf('soundingOnly') !== -1);
  assert.ok(groupJs.indexOf("quiz.objective === 'sounding_to_writing'") !== -1);
  assert.ok(groupJs.indexOf('Sounding → 詞寫法') !== -1);
  assert.ok(!/titleEl\.textContent\s*=\s*[^;\n]*chunk\.text/.test(groupJs));
});

if (failed.length) {
  console.error(failed.length + ' failed');
  process.exit(1);
}
console.log('all sounding-to-writing tests passed');
