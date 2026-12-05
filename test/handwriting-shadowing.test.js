/**
 * Q31 handwriting_shadowing runner. These cases use an in-memory quiz and
 * the unregistered handwriting-roji-1 file. The file stays on disk and is
 * not in the manifest. 提交 passes immediately. There is no
 * tick/cross bar. Strokes are not stored or graded. Q13 writing stays on
 * 確認 / 寫法不對.
 *   node test/handwriting-shadowing.test.js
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

function installDom() {
  function Node(tag) {
    this.tagName = String(tag || 'div').toUpperCase();
    this.className = '';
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
    this.width = 0;
    this.height = 0;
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
  Node.prototype.focus = function () {};
  function createElement(tag) {
    const node = new Node(tag);
    if (String(tag).toLowerCase() === 'canvas') {
      node.getContext = function () {
        node.ctx = {
          ops: [],
          lineWidth: 1,
          strokeStyle: '',
          fillStyle: '',
          lineCap: '',
          lineJoin: '',
          setTransform: function () { this.ops.push('setTransform'); },
          fillRect: function (x, y, w, h) { this.ops.push('fillRect:' + w + 'x' + h); },
          beginPath: function () { this.ops.push('beginPath'); },
          moveTo: function () { this.ops.push('moveTo'); },
          lineTo: function () { this.ops.push('lineTo'); },
          stroke: function () { this.ops.push('stroke'); },
          arc: function () { this.ops.push('arc'); },
          fill: function () { this.ops.push('fill'); },
        };
        return node.ctx;
      };
      node.getBoundingClientRect = function () {
        return { left: 0, top: 0, width: 300, height: 280 };
      };
      node.setPointerCapture = function () {};
    }
    return node;
  }
  global.document = {
    createElement: createElement,
    body: createElement('body'),
  };
}

function walk(node, fn) {
  fn(node);
  (node.children || []).forEach(function (child) { walk(child, fn); });
}

function find(rootNode, pred) {
  let found = null;
  walk(rootNode, function (node) {
    if (!found && pred(node)) found = node;
  });
  return found;
}

function visibleText(rootNode) {
  const parts = [];
  walk(rootNode, function (node) {
    if (node.tagName === 'INPUT' || node.tagName === 'TEXTAREA' || node.tagName === 'CANVAS') return;
    if (node._text) parts.push(node._text);
  });
  return parts.join('\n');
}

function click(node) {
  (node.listeners.click || []).forEach(function (fn) { fn({}); });
}

function fire(node, type, evt) {
  (node.listeners[type] || []).forEach(function (fn) { fn(evt); });
}

function sampleQuiz(extraSlide) {
  return {
    quiz_id: 'handwriting-sample',
    objective: 'handwriting_shadowing',
    level: 1,
    variant: 1,
    sentence: '極く狭い路地の奥にひっそりとある店で、少しでも気を抜くと見落としてしまう。',
    chunk: { id: 1, text: '極く' },
    slides: [
      Object.assign({
        type: 'handwriting',
        instruction: '請抄寫。',
        target: '極く',
        handwriting_pad: true,
        self_check: false,
      }, extraSlide || {}),
    ],
  };
}

installDom();

const stored = [];
global.localStorage = {
  setItem: function (key, value) { stored.push([key, value]); },
  getItem: function () { return null; },
  removeItem: function () {},
};

test('objective label is 手寫跟讀 and the report shows the Name', function () {
  const quiz = sampleQuiz();
  const lines = QuizRunner.reportLines(quiz, {
    groupTitle: quiz.sentence,
    groupSlug: 'goku-semai-roji',
    kind: 'chunk',
    chunkId: 1,
    chunkText: '極く',
  });
  assert.strictEqual(lines[0].value, '手寫跟讀（handwriting_shadowing）');
  const report = QuizRunner.formatReport(quiz, {
    groupSlug: 'goku-semai-roji',
    kind: 'chunk',
    chunkId: 1,
    chunkText: '極く',
  });
  assert.ok(report.indexOf('極く') !== -1);
});

function passOnSubmit(quiz) {
  const rootEl = document.createElement('div');
  let passed = 0;
  let passedQuiz = null;
  QuizRunner.run(quiz, rootEl, {
    onPass: function (got) {
      passed += 1;
      passedQuiz = got;
    },
  });
  return { rootEl: rootEl, passed: function () { return passed; }, passedQuiz: function () { return passedQuiz; } };
}

test('handwriting shows 請抄寫。 and the Name, then 提交 passes without saving strokes', function () {
  installDom();
  const beforeStored = stored.length;
  const quiz = JSON.parse(fs.readFileSync(path.join(root, 'data/quizzes/handwriting-roji-1-v1.json'), 'utf8'));
  const snapshot = JSON.stringify(quiz);
  assert.strictEqual(quiz.slides[0].self_check, false);
  assert.ok(!Object.prototype.hasOwnProperty.call(quiz, 'feedback'));
  const session = passOnSubmit(quiz);
  const rootEl = session.rootEl;
  const instruction = find(rootEl, function (node) { return node.className === 'instruction'; });
  const target = find(rootEl, function (node) { return node.className === 'writing-target handwriting-name'; });
  const canvas = find(rootEl, function (node) { return node.tagName === 'CANVAS'; });
  const submit = find(rootEl, function (node) { return node.tagName === 'BUTTON' && node.textContent === '提交'; });
  assert.strictEqual(instruction.textContent, '請抄寫。');
  assert.strictEqual(target.textContent, '極く');
  assert.ok(canvas);
  assert.ok(submit);
  assert.ok(!find(rootEl, function (node) { return node.tagName === 'INPUT'; }));
  assert.ok(!find(rootEl, function (node) { return node.className === 'self-check'; }));
  assert.ok(!find(rootEl, function (node) { return node.textContent === '✓ 通過'; }));
  assert.ok(!find(rootEl, function (node) { return node.textContent === '✗ 再試'; }));
  assert.ok(!find(rootEl, function (node) { return node.tagName === 'BUTTON' && node.textContent === '確認'; }));
  assert.ok(visibleText(rootEl).indexOf('寫法不對') === -1);
  assert.ok(visibleText(rootEl).indexOf('請輸入') === -1);
  fire(canvas, 'pointerdown', { button: 0, pointerId: 1, clientX: 12, clientY: 20, preventDefault: function () {} });
  fire(canvas, 'pointermove', { pointerId: 1, clientX: 80, clientY: 90, preventDefault: function () {} });
  fire(canvas, 'pointerup', { pointerId: 1, clientX: 80, clientY: 90 });
  assert.ok(canvas.ctx.ops.indexOf('stroke') !== -1);
  const origTimeout = global.setTimeout;
  global.setTimeout = function (fn) { fn(); return 0; };
  try {
    click(submit);
  } finally {
    global.setTimeout = origTimeout;
  }
  const feedback = find(rootEl, function (node) {
    return node.className && node.className.indexOf('quiz-feedback') !== -1;
  });
  assert.strictEqual(feedback.textContent, '正確！');
  assert.strictEqual(session.passed(), 1);
  assert.strictEqual(session.passedQuiz(), quiz);
  assert.ok(!find(rootEl, function (node) { return node.className === 'self-check'; }));
  assert.ok(!find(rootEl, function (node) { return node.textContent === '✓ 通過'; }));
  assert.ok(!find(rootEl, function (node) { return node.textContent === '✗ 再試'; }));
  assert.ok(visibleText(rootEl).indexOf('寫法不對') === -1);
  assert.strictEqual(JSON.stringify(quiz), snapshot);
  assert.ok(!Object.prototype.hasOwnProperty.call(quiz, 'strokes'));
  assert.strictEqual(stored.length, beforeStored);
});

test('an empty canvas still passes and a second slide advances without a self-check', function () {
  installDom();
  const quiz = sampleQuiz();
  quiz.slides.push({
    type: 'handwriting',
    instruction: '請抄寫。',
    target: '狭い',
    handwriting_pad: true,
    self_check: false,
  });
  const rootEl = document.createElement('div');
  let passed = 0;
  QuizRunner.run(quiz, rootEl, { onPass: function () { passed += 1; } });
  const firstSubmit = find(rootEl, function (node) { return node.tagName === 'BUTTON' && node.textContent === '提交'; });
  click(firstSubmit);
  assert.strictEqual(passed, 0);
  const target = find(rootEl, function (node) { return node.className === 'writing-target handwriting-name'; });
  assert.strictEqual(target.textContent, '狭い');
  assert.ok(!find(rootEl, function (node) { return node.className === 'self-check'; }));
  assert.ok(!find(rootEl, function (node) { return node.textContent === '✓ 通過'; }));
  assert.ok(!find(rootEl, function (node) { return node.textContent === '✗ 再試'; }));
  const origTimeout = global.setTimeout;
  global.setTimeout = function (fn) { fn(); return 0; };
  try {
    const secondSubmit = find(rootEl, function (node) { return node.tagName === 'BUTTON' && node.textContent === '提交'; });
    click(secondSubmit);
  } finally {
    global.setTimeout = origTimeout;
  }
  assert.strictEqual(passed, 1);
  const feedback = find(rootEl, function (node) {
    return node.className && node.className.indexOf('quiz-feedback') !== -1;
  });
  assert.strictEqual(feedback.textContent, '正確！');
  assert.ok(visibleText(rootEl).indexOf('寫法不對') === -1);
});

test('a handwriting slide with no instruction says 請抄寫。 and not 請輸入', function () {
  installDom();
  const quiz = sampleQuiz();
  delete quiz.slides[0].instruction;
  const rootEl = document.createElement('div');
  QuizRunner.run(quiz, rootEl, {});
  const instruction = find(rootEl, function (node) { return node.className === 'instruction'; });
  assert.strictEqual(instruction.textContent, '請抄寫。');
  assert.ok(!find(rootEl, function (node) { return node.tagName === 'INPUT'; }));
  assert.ok(!find(rootEl, function (node) { return node.tagName === 'BUTTON' && node.textContent === '確認'; }));
});

test('self_check true still has no tick bar; 提交 passes without grading strokes', function () {
  installDom();
  const quiz = sampleQuiz({ self_check: true });
  quiz.feedback = { on_tick: 'pass', on_cross: 'retry' };
  const rootEl = document.createElement('div');
  let passed = 0;
  QuizRunner.run(quiz, rootEl, { onPass: function () { passed += 1; } });
  assert.ok(!find(rootEl, function (node) { return node.className === 'self-check'; }));
  const origTimeout = global.setTimeout;
  global.setTimeout = function (fn) { fn(); return 0; };
  try {
    const submit = find(rootEl, function (node) { return node.tagName === 'BUTTON' && node.textContent === '提交'; });
    click(submit);
  } finally {
    global.setTimeout = origTimeout;
  }
  assert.strictEqual(passed, 1);
  assert.ok(!find(rootEl, function (node) { return node.className === 'self-check'; }));
  assert.ok(!find(rootEl, function (node) { return node.textContent === '✓ 通過'; }));
  assert.ok(!find(rootEl, function (node) { return node.textContent === '✗ 再試'; }));
  assert.ok(!find(rootEl, function (node) { return node.tagName === 'BUTTON' && node.textContent === '確認'; }));
  const feedback = find(rootEl, function (node) {
    return node.className && node.className.indexOf('quiz-feedback') !== -1;
  });
  assert.strictEqual(feedback.textContent, '正確！');
  assert.ok(feedback.textContent.indexOf('寫法不對') === -1);
});

test('handwriting-roji-1 stays on disk and is not in the manifest', function () {
  const manifest = JSON.parse(fs.readFileSync(path.join(root, 'data/manifest.json'), 'utf8'));
  assert.ok(fs.existsSync(path.join(root, 'data/quizzes/handwriting-roji-1-v1.json')));
  assert.ok(!manifest.quizzes.some(function (q) {
    return q.quiz_id === 'handwriting-roji-1-v1' || q.objective === 'handwriting_shadowing';
  }));
});

test('the handwriting pad does not persist or upload strokes', function () {
  const src = fs.readFileSync(path.join(root, 'js/quiz-runner.js'), 'utf8');
  const start = src.indexOf('function mountHandwritingPad');
  const end = src.indexOf('function run(quiz, root, hooks)');
  const pad = src.slice(start, end);
  const slideStart = src.indexOf("type === 'handwriting'");
  const slideEnd = src.indexOf("type === 'writing'");
  const slide = src.slice(slideStart, slideEnd);
  assert.ok(start !== -1 && end > start);
  assert.ok(slideStart !== -1 && slideEnd > slideStart);
  ['localStorage', 'toDataURL', 'getImageData', 'fetch(', 'XMLHttpRequest', '寫法不對', '確認', 'selfCheckBar', '✓ 通過', '✗ 再試'].forEach(function (needle) {
    assert.ok(pad.indexOf(needle) === -1, needle);
    assert.ok(slide.indexOf(needle) === -1, needle);
  });
  const writing = src.slice(slideEnd, src.indexOf("type === 'audio_listen' ||", slideEnd));
  assert.ok(writing.indexOf("slide.instruction || '請輸入'") !== -1);
  assert.ok(writing.indexOf('寫法不對') !== -1);
  assert.ok(writing.indexOf('確認') !== -1);
});

if (failed.length) {
  console.error(failed.length + ' failed');
  process.exit(1);
}
console.log('all handwriting-shadowing tests passed');
