/**
 * Q13 writing_shadowing runner. These cases use an in-memory quiz.
 * self_check false (system-check) uses 確認, shows 請輸入。, trims, compares
 * to target, and fails with 寫法不對. A missing instruction falls back to 請輸入.
 * self_check true still uses the ✓/✗ bar. The live catalog is the ten Q32 form_familiarity quizzes.
 *   node test/writing-shadowing.test.js
 */
'use strict';

const assert = require('assert');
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

function click(node) {
  (node.listeners.click || []).forEach(function (fn) { fn({}); });
}

installDom();

test('system-check writing slide auto-checks: trim, 寫法不對, then pass', function () {
  const quiz = {
    quiz_id: 'writing-system-check',
    objective: 'writing_shadowing',
    level: 1,
    variant: 1,
    sentence: '極く狭い路地の奥にひっそりとある店で、少しでも気を抜くと見落としてしまう。',
    chunk: { id: 1, text: '極く' },
    slides: [
      {
        type: 'writing',
        instruction: '請輸入。',
        target: '極く',
        self_check: false,
      },
    ],
  };
  assert.strictEqual(quiz.slides[0].self_check, false);
  const rootEl = document.createElement('div');
  let passed = 0;
  QuizRunner.run(quiz, rootEl, { onPass: function () { passed += 1; } });
  const instruction = find(rootEl, function (node) { return node.className === 'instruction'; });
  const target = find(rootEl, function (node) { return node.className === 'writing-target'; });
  assert.strictEqual(instruction.textContent, '請輸入。');
  assert.strictEqual(target.textContent, '極く');
  assert.ok(!find(rootEl, function (node) { return node.className === 'self-check'; }));
  const input = find(rootEl, function (node) { return node.tagName === 'INPUT'; });
  const submit = find(rootEl, function (node) { return node.tagName === 'BUTTON' && node.textContent === '確認'; });
  assert.ok(submit);
  input.value = '極';
  click(submit);
  const feedback = find(rootEl, function (node) {
    return node.className && node.className.indexOf('quiz-feedback') !== -1;
  });
  assert.strictEqual(feedback.textContent, '寫法不對');
  assert.strictEqual(passed, 0);
  input.value = '  極く  ';
  click(submit);
  assert.strictEqual(feedback.textContent, '正確！');
});

test('self_check true still uses the tick bar and does not say 寫法不對', function () {
  const quiz = {
    quiz_id: 'writing-self-check-sample',
    objective: 'writing_shadowing',
    level: 1,
    slides: [
      {
        type: 'writing',
        instruction: '請輸入。',
        target: '極く',
        self_check: true,
      },
    ],
  };
  const rootEl = document.createElement('div');
  QuizRunner.run(quiz, rootEl, {});
  assert.ok(find(rootEl, function (node) { return node.className === 'self-check'; }));
  assert.ok(!find(rootEl, function (node) { return node.textContent === '確認' && node.tagName === 'BUTTON'; }));
  const retry = find(rootEl, function (node) { return node.textContent === '✗ 再試'; });
  click(retry);
  const feedback = find(rootEl, function (node) {
    return node.className && node.className.indexOf('quiz-feedback') !== -1;
  });
  assert.strictEqual(feedback.textContent, '再試');
  assert.ok(feedback.textContent.indexOf('寫法不對') === -1);
});

test('a writing slide with no instruction falls back to 請輸入', function () {
  const quiz = {
    quiz_id: 'writing-instruction-fallback',
    objective: 'writing_shadowing',
    level: 1,
    slides: [
      {
        type: 'writing',
        target: '極く',
        self_check: false,
      },
    ],
  };
  const rootEl = document.createElement('div');
  QuizRunner.run(quiz, rootEl, {});
  const instruction = find(rootEl, function (node) { return node.className === 'instruction'; });
  const submit = find(rootEl, function (node) { return node.tagName === 'BUTTON' && node.textContent === '確認'; });
  assert.strictEqual(instruction.textContent, '請輸入');
  assert.ok(submit);
  assert.ok(!find(rootEl, function (node) { return node.className === 'self-check'; }));
});

if (failed.length) {
  console.error(failed.length + ' failed');
  process.exit(1);
}
console.log('all writing-shadowing tests passed');
