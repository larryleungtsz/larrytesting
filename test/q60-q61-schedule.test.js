/**
 * Q60 and Q61 on the schedule test site. Current quiz behavior is kept.
 * Finishing continues the scheduled practice. Q61 暫時跳過 appears only
 * when the status is 未開到咪。, skips that scheduled occurrence, and does
 * not post a recording.
 *   node test/q60-q61-schedule.test.js
 */
'use strict';

const assert = require('assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const root = path.join(__dirname, '..');
const Q60 = require(path.join(root, 'js/q60.js'));
const Q61 = require(path.join(root, 'js/q61.js'));
const q61Source = fs.readFileSync(path.join(root, 'js/q61.js'), 'utf8');

function read(rel) {
  return fs.readFileSync(path.join(root, rel), 'utf8');
}

const q60 = JSON.parse(read('data/quizzes/q60-goku-yifa-to-sounding-object-v1.json'));
const q61 = JSON.parse(read('data/quizzes/q61-goku-sounding-object-to-speaking-v1.json'));
assert.strictEqual(q60.q_number, 'Q60');
assert.strictEqual(q60.passage_yifa, '極之');
assert.strictEqual(q60.slides[0].button, '我已經記住咗');
assert.strictEqual(q60.slides[1].instruction, '喺張圖點番同發音有關既物件');
assert.strictEqual(q60.feedback.next_button_goes_to, 'next_scheduled_step');
assert.strictEqual(q61.q_number, 'Q61');
assert.strictEqual(q61.slides[0].button, '已記住張圖');
assert.strictEqual(q61.slides[1].instruction, '請錄低日文讀音');
assert.strictEqual(q61.recording_ui.skip_button_label, '暫時跳過');
assert.strictEqual(q61.recording_ui.skip_visible_when_status, '未開到咪。');
assert.strictEqual(q61.recording_ui.after_skip, 'skip_scheduled_occurrence_and_continue');
assert.strictEqual(q61.recording_ui.after_submit, 'continue_to_next_scheduled_step');
assert.strictEqual(Q60.YIFA, '極之');
assert.strictEqual(Q61.SKIP_LABEL, '暫時跳過');
assert.strictEqual(Q61.STATUS_NO_MIC, '未開到咪。');
assert.ok(read('js/q60.js').indexOf('window.location') === -1);
assert.ok(read('js/q61.js').indexOf('window.location') === -1);
assert.ok(read('js/q61.js').indexOf('https://q34-test-site-relay.larrytesting.workers.dev') !== -1);

function FakeEl(tag) {
  this.tagName = String(tag || 'div').toUpperCase();
  this.style = {};
  this.className = '';
  this._text = '';
  this.hidden = false;
  this.children = [];
  this.listeners = {};
  this.attributes = {};
  this.parentNode = null;
  this.type = '';
  this.src = '';
  this.alt = '';
  this.controls = false;
  this.draggable = false;
  this.width = 0;
  this.height = 0;
}

Object.defineProperty(FakeEl.prototype, 'textContent', {
  get: function () { return this._text; },
  set: function (value) { this._text = value == null ? '' : String(value); },
});

Object.defineProperty(FakeEl.prototype, 'innerHTML', {
  get: function () { return ''; },
  set: function () {
    this.children.forEach(function (child) { child.parentNode = null; });
    this.children = [];
    this._text = '';
  },
});

FakeEl.prototype.appendChild = function (child) {
  child.parentNode = this;
  this.children.push(child);
  return child;
};

FakeEl.prototype.addEventListener = function (type, fn) {
  if (!this.listeners[type]) this.listeners[type] = [];
  this.listeners[type].push(fn);
};

FakeEl.prototype.click = function () {
  var list = this.listeners.click || [];
  for (var i = 0; i < list.length; i++) list[i]({ type: 'click', target: this });
};

FakeEl.prototype.setAttribute = function (name, value) {
  this.attributes[name] = value;
};

FakeEl.prototype.remove = function () {
  if (!this.parentNode) return;
  this.parentNode.children = this.parentNode.children.filter(function (node) { return node !== this; }, this);
  this.parentNode = null;
};

function findByClass(node, className) {
  if (!node) return null;
  var classes = String(node.className || '').split(/\s+/);
  if (classes.indexOf(className) !== -1) return node;
  var kids = node.children || [];
  for (var i = 0; i < kids.length; i++) {
    var found = findByClass(kids[i], className);
    if (found) return found;
  }
  return null;
}

function findByText(node, text) {
  if (!node) return null;
  if (node.textContent === text && (!node.children || node.children.length === 0)) return node;
  var kids = node.children || [];
  for (var i = 0; i < kids.length; i++) {
    var found = findByText(kids[i], text);
    if (found) return found;
  }
  return null;
}

function installDocument() {
  global.document = {
    createElement: function (tag) { return new FakeEl(tag); },
  };
}

function flush() {
  return new Promise(function (resolve) { setImmediate(resolve); });
}

async function runQ60() {
  installDocument();
  const host = new FakeEl('div');
  let passed = 0;
  Q60.run(q60, host, { onPass: function () { passed += 1; } });
  assert.ok(findByText(host, '極之'));
  assert.ok(!findByText(host, '極く'));
  const remember = findByText(host, '我已經記住咗');
  assert.ok(remember);
  remember.click();
  assert.ok(findByText(host, '喺張圖點番同發音有關既物件'));
  const next = findByText(host, '下一題');
  assert.ok(!next);
  console.log('ok  Q60 starts with 極之 and waits for the later tap');
}

async function runQ61Skip() {
  const host = new FakeEl('div');
  let skipped = 0;
  let passed = 0;
  const posts = [];
  const sandbox = {
    console: console,
    Date: Date,
    Promise: Promise,
    Blob: Blob,
    URL: URL,
    Uint8Array: Uint8Array,
    JSON: JSON,
    setTimeout: setTimeout,
    clearTimeout: clearTimeout,
    document: {
      createElement: function (tag) { return new FakeEl(tag); },
    },
    navigator: {
      mediaDevices: {
        getUserMedia: function () { return Promise.reject(new Error('denied')); },
      },
    },
    MediaRecorder: function () {},
    fetch: function () {
      posts.push(Array.prototype.slice.call(arguments));
      return Promise.resolve({ ok: true });
    },
  };
  sandbox.window = sandbox;
  vm.createContext(sandbox);
  vm.runInContext(q61Source, sandbox);
  sandbox.Q61.run(q61, host, {
    onPass: function () { passed += 1; },
    onSkip: function () { skipped += 1; },
  });
  const remember = findByText(host, '已記住張圖');
  assert.ok(remember);
  remember.click();
  const skip = findByClass(host, 'q61-skip');
  const record = findByClass(host, 'q61-record');
  assert.ok(skip);
  assert.ok(record);
  assert.strictEqual(skip.hidden, true);
  assert.strictEqual(record.textContent, '開始錄音');
  record.click();
  await flush();
  const status = findByClass(host, 'record-status');
  assert.strictEqual(status.textContent, '未開到咪。');
  assert.strictEqual(skip.hidden, false);
  assert.strictEqual(skip.parentNode, record.parentNode);
  skip.click();
  assert.strictEqual(skipped, 1);
  assert.strictEqual(passed, 0);
  assert.strictEqual(posts.length, 0);
  console.log('ok  Q61 暫時跳過 waits for 未開到咪。, then skips without posting');
}

Promise.resolve()
  .then(runQ60)
  .then(runQ61Skip)
  .then(function () {
    console.log('ok  Q60 and Q61 schedule tests');
  })
  .catch(function (err) {
    console.error(err && err.stack ? err.stack : err);
    process.exit(1);
  });
