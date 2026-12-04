/**
 * writing_to_sounding runner and the roji test bank.
 *   node test/writing-to-sounding.test.js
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
const FULLWIDTH_SLASH = '\uFF0F';

const EXPECTED = [
  { id: 1, prompt: '極く', correct: '哥／拳', distractors: ['蛇／賣', '攞／氈／螺', '鱷／拳／梨'] },
  { id: 2, prompt: '狭い', correct: '蛇／賣', distractors: ['攞／氈／螺', '鱷／拳／梨', 'Heat鎖／裂駝'] },
  { id: 3, prompt: '路地の', correct: '攞／氈／螺', distractors: ['鱷／拳／梨', 'Heat鎖／裂駝', '壓路'] },
  { id: 4, prompt: '奥に', correct: '鱷／拳／梨', distractors: ['Heat鎖／裂駝', '壓路', 'meat／蛇／掟'] },
  { id: 5, prompt: 'ひっそりと', correct: 'Heat鎖／裂駝', distractors: ['壓路', 'meat／蛇／掟', 'squat／獅／釘／磨'] },
  { id: 6, prompt: 'ある', correct: '壓路', distractors: ['meat／蛇／掟', 'squat／獅／釘／磨', '企鵝／碌cool／丼'] },
  { id: 7, prompt: '店で', correct: 'meat／蛇／掟', distractors: ['squat／獅／釘／磨', '企鵝／碌cool／丼', '米鵝／dog／舌釘／獅馬烏'] },
  { id: 8, prompt: '少しでも', correct: 'squat／獅／釘／磨', distractors: ['企鵝／碌cool／丼', '米鵝／dog／舌釘／獅馬烏', 'meat／蛇／掟'] },
  { id: 9, prompt: '気を抜くと', correct: '企鵝／碌cool／丼', distractors: ['米鵝／dog／舌釘／獅馬烏', 'squat／獅／釘／磨', 'meat／蛇／掟'] },
  { id: 10, prompt: '見落としてしまう', correct: '米鵝／dog／舌釘／獅馬烏', distractors: ['企鵝／碌cool／丼', 'squat／獅／釘／磨', 'meat／蛇／掟'] },
];

function read(rel) {
  return fs.readFileSync(path.join(root, rel), 'utf8');
}

function sampleQuiz(row) {
  row = row || EXPECTED[0];
  return {
    quiz_id: 'writing-to-sounding-roji-' + row.id + '-v1',
    objective: 'writing_to_sounding',
    level: 1,
    variant: 1,
    sentence: SENTENCE,
    chunk: { id: row.id, text: row.prompt },
    slides: [
      {
        type: 'select_text',
        prompt: row.prompt,
        correct: row.correct,
        distractors: row.distractors.slice(),
        shuffle: true,
      },
    ],
  };
}

function reportCtx(row) {
  row = row || EXPECTED[0];
  return {
    groupTitle: SENTENCE,
    groupSlug: 'goku-semai-roji',
    kind: 'chunk',
    chunkId: row.id,
    chunkText: row.prompt,
  };
}

function installDom() {
  function Node(tag) {
    this.tagName = String(tag || 'div').toUpperCase();
    this.className = '';
    this.id = '';
    this.hidden = false;
    this.type = '';
    this.value = '';
    this.disabled = false;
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

function findAll(root, pred) {
  const found = [];
  walk(root, function (node) {
    if (pred(node)) found.push(node);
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

function choiceButtons(root) {
  return findAll(root, function (node) {
    return node.tagName === 'BUTTON' && node.className === 'btn choice';
  });
}

test('shipped bank is the 10 writing_to_sounding quizzes and all 10 are due', function () {
  const groups = JSON.parse(read('data/groups.json'));
  const manifest = JSON.parse(read('data/manifest.json'));
  const schedule = JSON.parse(read('data/schedule.json'));
  assert.strictEqual(groups.groups.length, 1);
  const group = groups.groups[0];
  assert.strictEqual(group.slug, 'goku-semai-roji');
  assert.strictEqual(group.chunks.length, 10);
  group.chunks.forEach(function (chunk) {
    assert.strictEqual(chunk.already_introduced, true);
  });
  assert.deepStrictEqual(schedule.chunk_schedule.writing_to_sounding, ['T01']);
  assert.deepStrictEqual(schedule.chunk_schedule.sounding_to_writing, ['T01']);
  assert.deepStrictEqual(schedule.chunk_schedule.input_method, ['T01']);
  const files = fs.readdirSync(path.join(root, 'data/quizzes')).filter(function (name) {
    return name.endsWith('.json');
  }).sort(function (a, b) {
    return a.localeCompare(b, 'en', { numeric: true });
  });
  assert.deepStrictEqual(files, EXPECTED.map(function (row) {
    return 'writing-to-sounding-roji-' + row.id + '-v1.json';
  }));
  assert.strictEqual(manifest.quizzes.length, 10);
  manifest.quizzes.forEach(function (meta, i) {
    const row = EXPECTED[i];
    assert.strictEqual(meta.quiz_id, 'writing-to-sounding-roji-' + row.id + '-v1');
    assert.strictEqual(meta.objective, 'writing_to_sounding');
    assert.strictEqual(meta.kind, 'chunk');
    assert.strictEqual(meta.chunk_id, row.id);
    assert.strictEqual(meta.file, 'data/quizzes/' + meta.quiz_id + '.json');
    const quiz = JSON.parse(read(meta.file));
    assert.strictEqual(quiz.quiz_id, meta.quiz_id);
    assert.strictEqual(quiz.objective, 'writing_to_sounding');
    assert.strictEqual(quiz.chunk.text, row.prompt);
    assert.strictEqual(quiz.slides.length, 1);
    assert.deepStrictEqual(quiz.slides[0], {
      type: 'select_text',
      prompt: row.prompt,
      correct: row.correct,
      distractors: row.distractors,
      shuffle: true,
    });
    const options = [quiz.slides[0].correct].concat(quiz.slides[0].distractors);
    options.forEach(function (opt) {
      assert.strictEqual(String(opt).indexOf('/'), -1, opt);
    });
    assert.ok(options.some(function (opt) { return String(opt).indexOf(FULLWIDTH_SLASH) !== -1; }));
    const banned = ['self_check', 'feedback', 'instruction', 'official_name', 'target'];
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
});

test('objective label is 詞寫法 → Sounding and the report shows the Name', function () {
  const quiz = sampleQuiz();
  const lines = QuizRunner.reportLines(quiz, reportCtx());
  assert.strictEqual(lines[0].value, '詞寫法 → Sounding（writing_to_sounding）');
  const report = QuizRunner.formatReport(quiz, reportCtx());
  assert.ok(report.indexOf('極く') !== -1);
  assert.ok(report.indexOf(SENTENCE) !== -1);
  assert.ok(report.indexOf('哥／拳') === -1);
  assert.ok(report.indexOf('蛇／賣') === -1);
});

test('stem is the Name, options are the soundings, and a wrong pick shows only 諧音不對', function () {
  installDom();
  const random = Math.random;
  Math.random = function () { return 0; };
  try {
    const row = EXPECTED[0];
    const quiz = sampleQuiz(row);
    const root = document.createElement('div');
    let passed = 0;
    QuizRunner.run(quiz, root, {
      context: reportCtx(row),
      onPass: function () { passed += 1; },
    });
    const prompt = find(root, function (node) { return node.className === 'prompt'; });
    assert.strictEqual(prompt.textContent, '極く');
    assert.ok(visibleText(root).indexOf('請選擇正確答案') === -1);
    assert.ok(visibleText(root).indexOf('選出正確的諧音串') === -1);
    assert.ok(!find(root, function (node) { return node.className === 'instruction'; }));
    const buttons = choiceButtons(root);
    const texts = buttons.map(function (node) { return node.textContent; });
    assert.deepStrictEqual(texts, ['蛇／賣', '攞／氈／螺', '鱷／拳／梨', '哥／拳']);
    texts.forEach(function (text) {
      assert.ok(text.indexOf(FULLWIDTH_SLASH) !== -1, text);
      assert.strictEqual(text.indexOf('/'), -1);
    });
    click(buttons[0]);
    const feedback = find(root, function (node) {
      return node.className && node.className.indexOf('quiz-feedback') !== -1;
    });
    assert.strictEqual(feedback.textContent, '諧音不對');
    assert.ok(feedback.textContent.indexOf('哥／拳') === -1);
    assert.ok(feedback.textContent.indexOf('正確是') === -1);
    assert.strictEqual(passed, 0);
    assert.strictEqual(choiceButtons(root).length, 4);
    const report = find(root, function (node) { return node.className === 'report-text'; });
    assert.ok(report.textContent.indexOf('極く') !== -1);
    assert.ok(report.textContent.indexOf('哥／拳') === -1);
    assert.ok(report.textContent.indexOf('蛇／賣') === -1);
    const correctBtn = choiceButtons(root).filter(function (node) {
      return node.textContent === '哥／拳';
    })[0];
    click(correctBtn);
    assert.strictEqual(feedback.textContent, '正確！');
    assert.ok(visibleText(root).indexOf('哥／拳') === -1);
    assert.ok(visibleText(root).indexOf('正確是') === -1);
    assert.ok(visibleText(root).indexOf('請選擇正確答案') === -1);
    assert.ok(report.textContent.indexOf('哥／拳') === -1);
    assert.ok(report.textContent.indexOf('極く') !== -1);
  } finally {
    Math.random = random;
  }
});

test('shuffle false keeps sounding order and a sounding without ／ is still only the string', function () {
  installDom();
  const row = EXPECTED[5];
  const quiz = sampleQuiz(row);
  quiz.slides[0].shuffle = false;
  const root = document.createElement('div');
  QuizRunner.run(quiz, root, { context: reportCtx(row) });
  const prompt = find(root, function (node) { return node.className === 'prompt'; });
  assert.strictEqual(prompt.textContent, 'ある');
  const texts = choiceButtons(root).map(function (node) { return node.textContent; });
  assert.deepStrictEqual(texts, ['壓路'].concat(row.distractors));
  assert.ok(visibleText(root).indexOf('請選擇正確答案') === -1);
  click(choiceButtons(root)[1]);
  const feedback = find(root, function (node) {
    return node.className && node.className.indexOf('quiz-feedback') !== -1;
  });
  assert.strictEqual(feedback.textContent, '諧音不對');
  assert.ok(feedback.textContent.indexOf('壓路') === -1);
  texts.forEach(function (text) {
    assert.strictEqual(text.indexOf('/'), -1);
  });
  assert.ok(texts.some(function (text) { return text.indexOf(FULLWIDTH_SLASH) !== -1; }));
});

test('other select_text objectives still instruct and reveal the correct answer', function () {
  installDom();
  const generic = {
    quiz_id: 'generic-select',
    objective: 'pronunciation_sounding_select',
    level: 1,
    slides: [{ type: 'select_text', correct: '甲音', distractors: ['乙音'] }],
  };
  const root = document.createElement('div');
  QuizRunner.run(generic, root, {});
  const instruction = find(root, function (node) { return node.className === 'instruction'; });
  assert.strictEqual(instruction.textContent, '請選擇正確答案');
  const wrong = choiceButtons(root).filter(function (node) { return node.textContent === '乙音'; })[0];
  click(wrong);
  const feedback = find(root, function (node) {
    return node.className && node.className.indexOf('quiz-feedback') !== -1;
  });
  assert.strictEqual(feedback.textContent, '錯：正確是「甲音」');

  const discourse = {
    quiz_id: 'discourse-select',
    objective: 'sentence_discourse_mcq',
    slides: [{ type: 'select_text', prompt: '上文', correct: '啱句', distractors: ['錯句'] }],
  };
  const discourseRoot = document.createElement('div');
  QuizRunner.run(discourse, discourseRoot, {});
  const stem = find(discourseRoot, function (node) { return node.className === 'prompt'; });
  assert.strictEqual(stem.textContent, '上文');
  const discourseInstruction = find(discourseRoot, function (node) { return node.className === 'instruction'; });
  assert.strictEqual(discourseInstruction.textContent, '請揀最啱上文下理嘅母語句');
  click(choiceButtons(discourseRoot).filter(function (node) { return node.textContent === '錯句'; })[0]);
  const discourseFeedback = find(discourseRoot, function (node) {
    return node.className && node.className.indexOf('quiz-feedback') !== -1;
  });
  assert.strictEqual(discourseFeedback.textContent, '錯：正確是「啱句」');
});

test('practice heading is 詞寫法 → Sounding and not a Default sounding', function () {
  const groupJs = read('js/group.js');
  assert.ok(groupJs.indexOf("const WRITING_TO_SOUNDING_HEADING = '詞寫法 → Sounding'") !== -1);
  assert.ok(groupJs.indexOf("quiz.objective === 'writing_to_sounding'") !== -1);
  assert.ok(groupJs.indexOf('titleEl.textContent = WRITING_TO_SOUNDING_HEADING') !== -1);
  assert.ok(groupJs.indexOf('哥／拳') === -1);
  assert.ok(groupJs.indexOf('壓路') === -1);
});

if (failed.length) {
  console.error(failed.length + ' failed');
  process.exit(1);
}
console.log('all writing-to-sounding tests passed');
