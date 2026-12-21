/**
 * Q54 sounding mnemonic → 讀出日文 for 極く.
 * One screen. Prompt is 哥拳. Recording follows Q4/Q7 without model playback.
 * 提交 passes immediately. 聽正確答案 plays the official chunk audio.
 * After playback finishes the label becomes 再聽 and 下一題 appears.
 * The six previously live quizzes stay. Q47 stays off the list.
 *   node test/sounding-mnemonic-to-spoken-japanese.test.js
 */
'use strict';

const assert = require('assert');
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const QuizRunner = require(path.join(root, 'js/quiz-runner.js'));
const Schedule = require(path.join(root, 'js/schedule.js'));

const QUIZ_ID = 'q54-goku-sounding-mnemonic-to-spoken-japanese-v1';
const Q49_ID = 'q49-goku-sounding-mnemonic-to-combined-image-v1';
const Q50_ID = 'q50-goku-combined-image-to-meaning-object-v1';
const Q51_ID = 'q51-goku-yifa-to-meaning-object-link-v1';
const Q52_ID = 'q52-goku-sounding-short-to-sounding-split-link-v1';
const Q53_ID = 'q53-goku-sounding-object-description-to-sounding-split-v1';
const Q47_ID = 'q47-goku-native-meaning-to-meaning-object-v1';
const CACHE = '20261221semai';
const PREVIOUS_CACHE = '20261219q53';
const SENTENCE = '極く狭い路地の奥にひっそりとある店で、少しでも気を抜くと見落としてしまう。';
const TITLE = 'sounding mnemonic → 讀出日文';
const PROMPT = '哥拳';
const INSTRUCTION = '請讀出對應既日文';
const NAME = '極く';
const AUDIO = 'https://raw.githubusercontent.com/larryleungtsz/flashcard-app/03207c8ba3aaf48c0dc161abdc69d9c595a8fae0/audio/chunk-goku.mp3';
const STATUS_IDLE = '錄音將會分析你嘅語言能力';
const STATUS_REC = '錄音中…';
const STATUS_DONE = '可以重聽自己。錄音將會分析你嘅語言能力';
const MANIFEST_IDS = ['q51-goku-yifa-to-meaning-object-link-v1', 'q50-goku-combined-image-to-meaning-object-v1', 'q56-goku-listen-sounding-pieces-combined-image-v1', 'q49-goku-sounding-mnemonic-to-combined-image-v1', 'sounding-roji-1-v1', 'q52-goku-sounding-short-to-sounding-split-link-v1', 'example-listen-roji-1-v1', 'q44-hear-tap-goku-v1', 'pronunciation-contrast-goku-v1', 'shadow-025-roji-1-v1', 'shadow-05-roji-1-v1', 'q59-goku-passage-yifa-to-yue-example-v1', 'yifa-to-spoken-target-goku-v1', 'yifa-to-yue-example-goku-v1', 'q51-goku-yifa-to-meaning-object-link-v1', 'meaning-object-roji-1-v1', 'q50-goku-combined-image-to-meaning-object-v1', 'q57-goku-combined-image-to-sounding-object-v1', 'q56-goku-listen-sounding-pieces-combined-image-v1', 'q55-goku-combined-image-to-sounding-short-bubbles-v1', 'q49-goku-sounding-mnemonic-to-combined-image-v1', 'q53-goku-sounding-object-description-to-sounding-split-v1', 'sounding-roji-1-v1', 'q52-goku-sounding-short-to-sounding-split-link-v1', 'q54-goku-sounding-mnemonic-to-spoken-japanese-v1', 'example-listen-roji-1-v1', 'q44-hear-tap-goku-v1', 'pronunciation-contrast-goku-v1', 'shadow-025-roji-1-v1', 'shadow-05-roji-1-v1', 'q39-cloze-speak-chunk-goku-v1', 'q59-goku-passage-yifa-to-yue-example-v1', 'yifa-to-spoken-target-goku-v1', 'q51-goku-yifa-to-meaning-object-link-v1', 'q50-goku-combined-image-to-meaning-object-v1', 'q56-goku-listen-sounding-pieces-combined-image-v1', 'q49-goku-sounding-mnemonic-to-combined-image-v1', 'sounding-roji-1-v1', 'q52-goku-sounding-short-to-sounding-split-link-v1', 'example-listen-roji-1-v1', 'q44-hear-tap-goku-v1', 'pronunciation-contrast-goku-v1', 'shadow-025-roji-1-v1', 'shadow-05-roji-1-v1', 'q59-goku-passage-yifa-to-yue-example-v1', 'yifa-to-spoken-target-goku-v1', 'yifa-to-yue-example-goku-v1', 'meaning-object-roji-1-v1', 'q57-goku-combined-image-to-sounding-object-v1', 'q55-goku-combined-image-to-sounding-short-bubbles-v1', 'q53-goku-sounding-object-description-to-sounding-split-v1', 'q54-goku-sounding-mnemonic-to-spoken-japanese-v1', 'q39-cloze-speak-chunk-goku-v1', 'yifa-to-yue-example-goku-v1', 'meaning-object-roji-1-v1', 'q57-goku-combined-image-to-sounding-object-v1', 'q55-goku-combined-image-to-sounding-short-bubbles-v1', 'q53-goku-sounding-object-description-to-sounding-split-v1', 'q54-goku-sounding-mnemonic-to-spoken-japanese-v1', 'q39-cloze-speak-chunk-goku-v1', 'yifa-to-yue-example-goku-v1', 'meaning-object-roji-1-v1', 'q57-goku-combined-image-to-sounding-object-v1', 'q55-goku-combined-image-to-sounding-short-bubbles-v1', 'q53-goku-sounding-object-description-to-sounding-split-v1', 'q54-goku-sounding-mnemonic-to-spoken-japanese-v1', 'shadow-025-roji-1-v1', 'q44-hear-tap-goku-v1', 'q59-goku-passage-yifa-to-yue-example-v1', 'yifa-to-spoken-target-goku-v1', 'q60-goku-yifa-to-sounding-object-v1', 'q61-goku-sounding-object-to-speaking-v1', 'q39-cloze-speak-chunk-goku-v1', 'q60-goku-yifa-to-sounding-object-v1', 'q61-goku-sounding-object-to-speaking-v1', 'q39-cloze-speak-chunk-goku-v1'];
const DUE_IDS = ['q51-goku-yifa-to-meaning-object-link-v1', 'q50-goku-combined-image-to-meaning-object-v1', 'q56-goku-listen-sounding-pieces-combined-image-v1', 'q49-goku-sounding-mnemonic-to-combined-image-v1', 'sounding-roji-1-v1', 'q52-goku-sounding-short-to-sounding-split-link-v1', 'example-listen-roji-1-v1', 'q44-hear-tap-goku-v1', 'pronunciation-contrast-goku-v1', 'shadow-025-roji-1-v1', 'shadow-05-roji-1-v1', 'q59-goku-passage-yifa-to-yue-example-v1', 'yifa-to-spoken-target-goku-v1', 'yifa-to-yue-example-goku-v1', 'q51-goku-yifa-to-meaning-object-link-v1', 'meaning-object-roji-1-v1', 'q50-goku-combined-image-to-meaning-object-v1', 'q57-goku-combined-image-to-sounding-object-v1', 'q56-goku-listen-sounding-pieces-combined-image-v1', 'q55-goku-combined-image-to-sounding-short-bubbles-v1', 'q49-goku-sounding-mnemonic-to-combined-image-v1', 'q53-goku-sounding-object-description-to-sounding-split-v1', 'sounding-roji-1-v1', 'q52-goku-sounding-short-to-sounding-split-link-v1', 'q54-goku-sounding-mnemonic-to-spoken-japanese-v1', 'example-listen-roji-1-v1', 'q44-hear-tap-goku-v1', 'pronunciation-contrast-goku-v1', 'shadow-025-roji-1-v1', 'shadow-05-roji-1-v1', 'q39-cloze-speak-chunk-goku-v1', 'q59-goku-passage-yifa-to-yue-example-v1', 'yifa-to-spoken-target-goku-v1', 'q51-goku-yifa-to-meaning-object-link-v1', 'q50-goku-combined-image-to-meaning-object-v1', 'q56-goku-listen-sounding-pieces-combined-image-v1', 'q49-goku-sounding-mnemonic-to-combined-image-v1', 'sounding-roji-1-v1', 'q52-goku-sounding-short-to-sounding-split-link-v1', 'example-listen-roji-1-v1', 'q44-hear-tap-goku-v1', 'pronunciation-contrast-goku-v1', 'shadow-025-roji-1-v1', 'shadow-05-roji-1-v1', 'q59-goku-passage-yifa-to-yue-example-v1', 'yifa-to-spoken-target-goku-v1', 'yifa-to-yue-example-goku-v1', 'meaning-object-roji-1-v1', 'q57-goku-combined-image-to-sounding-object-v1', 'q55-goku-combined-image-to-sounding-short-bubbles-v1', 'q53-goku-sounding-object-description-to-sounding-split-v1', 'q54-goku-sounding-mnemonic-to-spoken-japanese-v1', 'q39-cloze-speak-chunk-goku-v1', 'yifa-to-yue-example-goku-v1', 'meaning-object-roji-1-v1', 'q57-goku-combined-image-to-sounding-object-v1', 'q55-goku-combined-image-to-sounding-short-bubbles-v1', 'q53-goku-sounding-object-description-to-sounding-split-v1', 'q54-goku-sounding-mnemonic-to-spoken-japanese-v1', 'q39-cloze-speak-chunk-goku-v1', 'yifa-to-yue-example-goku-v1', 'meaning-object-roji-1-v1', 'q57-goku-combined-image-to-sounding-object-v1', 'q55-goku-combined-image-to-sounding-short-bubbles-v1', 'q53-goku-sounding-object-description-to-sounding-split-v1', 'q54-goku-sounding-mnemonic-to-spoken-japanese-v1', 'shadow-025-roji-1-v1', 'q44-hear-tap-goku-v1', 'q59-goku-passage-yifa-to-yue-example-v1', 'yifa-to-spoken-target-goku-v1', 'q60-goku-yifa-to-sounding-object-v1', 'q61-goku-sounding-object-to-speaking-v1', 'q39-cloze-speak-chunk-goku-v1', 'q60-goku-yifa-to-sounding-object-v1', 'q61-goku-sounding-object-to-speaking-v1', 'q39-cloze-speak-chunk-goku-v1'];

const failed = [];
const queue = [];

function test(name, fn) {
  queue.push({ name: name, fn: fn });
}

function runQueue() {
  function next() {
    if (!queue.length) return Promise.resolve();
    const item = queue.shift();
    let result;
    try {
      result = item.fn();
    } catch (err) {
      failed.push(item.name);
      console.error('FAIL ' + item.name);
      console.error(err && err.stack ? err.stack : err);
      return next();
    }
    if (result && typeof result.then === 'function') {
      return result.then(function () {
        console.log('ok  ' + item.name);
        return next();
      }, function (err) {
        failed.push(item.name);
        console.error('FAIL ' + item.name);
        console.error(err && err.stack ? err.stack : err);
        return next();
      });
    }
    console.log('ok  ' + item.name);
    return next();
  }
  return next();
}

function read(rel) {
  return fs.readFileSync(path.join(root, rel), 'utf8');
}

function loadQuiz() {
  return JSON.parse(read('data/quizzes/' + QUIZ_ID + '.json'));
}

function installDom() {
  function ClassList(node) {
    this.node = node;
  }
  ClassList.prototype._parts = function () {
    return String(this.node.className || '').split(/\s+/).filter(Boolean);
  };
  ClassList.prototype.add = function (name) {
    const parts = this._parts();
    if (parts.indexOf(name) === -1) parts.push(name);
    this.node.className = parts.join(' ');
  };
  ClassList.prototype.remove = function (name) {
    this.node.className = this._parts().filter(function (part) { return part !== name; }).join(' ');
  };
  ClassList.prototype.contains = function (name) {
    return this._parts().indexOf(name) !== -1;
  };
  function Node(tag) {
    this.tagName = String(tag || 'div').toUpperCase();
    this.className = '';
    this.classList = new ClassList(this);
    this.children = [];
    this.parentNode = null;
    this.hidden = false;
    this.disabled = false;
    this.type = '';
    this.attributes = {};
    this.listeners = {};
    this.style = {};
    this.controls = false;
    this.src = '';
    this.preload = '';
    this.autoplay = false;
    this.loop = false;
    this.currentTime = 0;
    this._text = '';
    this._plays = 0;
  }
  Object.defineProperty(Node.prototype, 'textContent', {
    get: function () { return this._text; },
    set: function (v) {
      this._text = v == null ? '' : String(v);
    },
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
    if (!this.parentNode || !this.parentNode.children) return;
    const at = this.parentNode.children.indexOf(this);
    if (at !== -1) this.parentNode.children.splice(at, 1);
    this.parentNode = null;
  };
  Node.prototype.click = function () {
    (this.listeners.click || []).slice().forEach(function (fn) {
      fn({ type: 'click', preventDefault: function () {} });
    });
  };
  Node.prototype.play = function () {
    this._plays += 1;
    return { then: function (ok) { if (ok) ok(); } };
  };
  Node.prototype.pause = function () {};
  Node.prototype.load = function () {};
  global.document = {
    createElement: function (tag) { return new Node(tag); },
    body: new Node('body'),
  };
}

function installRecorder(getUserMedia) {
  function FakeRecorder(stream, opts) {
    this.stream = stream;
    this.mimeType = (opts && opts.mimeType) || '';
    this.state = 'inactive';
    this.ondataavailable = null;
    this.onstop = null;
  }
  FakeRecorder.isTypeSupported = function (type) { return type === 'audio/webm'; };
  FakeRecorder.prototype.start = function () {
    this.state = 'recording';
    if (this.mimeType === 'audio/webm') this.mimeType = 'audio/webm;codecs=opus';
  };
  FakeRecorder.prototype.stop = function () {
    this.state = 'inactive';
    const blob = new Blob(['take'], { type: 'audio/webm' });
    if (this.ondataavailable) this.ondataavailable({ data: blob });
    if (this.onstop) this.onstop();
  };
  global.MediaRecorder = FakeRecorder;
  Object.defineProperty(global, 'navigator', {
    configurable: true,
    writable: true,
    value: {
      mediaDevices: {
        getUserMedia: getUserMedia || function () {
          return Promise.resolve({
            getTracks: function () { return [{ stop: function () {} }]; },
          });
        },
      },
    },
  });
  if (typeof URL.createObjectURL !== 'function') URL.createObjectURL = function () { return 'blob:q54-take'; };
  if (typeof URL.revokeObjectURL !== 'function') URL.revokeObjectURL = function () {};
}

function walk(node, fn) {
  if (!node) return;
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

function findAll(rootNode, pred) {
  const found = [];
  walk(rootNode, function (node) {
    if (pred(node)) found.push(node);
  });
  return found;
}

function buttons(rootNode) {
  return findAll(rootNode, function (node) { return node.tagName === 'BUTTON'; });
}

function buttonText(rootNode, label) {
  return buttons(rootNode).filter(function (node) { return node.textContent === label; })[0] || null;
}

function visibleText(rootNode) {
  const parts = [];
  walk(rootNode, function (node) {
    if (node._text) parts.push(node._text);
  });
  return parts.join('\n');
}

function officialAudios(rootNode) {
  return findAll(rootNode, function (node) {
    return node.tagName === 'AUDIO' && node.getAttribute('data-official-chunk-audio') === '1';
  });
}

function fireEnded(audio) {
  (audio.listeners.ended || []).slice().forEach(function (fn) { fn(); });
}

function flush() {
  return new Promise(function (resolve) { setImmediate(resolve); });
}

function runQuiz(quiz, hooks) {
  installDom();
  installRecorder();
  const host = global.document.createElement('div');
  const state = { passed: 0, left: 0 };
  QuizRunner.run(quiz, host, Object.assign({
    context: {
      groupTitle: SENTENCE,
      groupSlug: 'goku-semai-roji',
      kind: 'chunk',
      chunkId: 1,
      chunkText: NAME,
    },
    onPass: function () { state.passed += 1; },
    onLeave: function () { state.left += 1; },
  }, hooks || {}));
  return { host: host, state: state };
}

test('極く Q54 stays on disk and off the practice list beside Q58, and Q47 stays off', function () {
  const manifest = JSON.parse(read('data/manifest.json'));
  const schedule = JSON.parse(read('data/schedule.json'));
  const groups = JSON.parse(read('data/groups.json'));
  const quiz = loadQuiz();
  const q51 = JSON.parse(read('data/quizzes/' + Q51_ID + '.json'));
  assert.strictEqual(groups.groups[0].slug, 'goku-semai-roji');
  assert.deepStrictEqual(manifest.quizzes.map(function (meta) { return meta.quiz_id; }), MANIFEST_IDS);
  assert.ok(fs.existsSync(path.join(root, 'data/quizzes/' + Q47_ID + '.json')));
  assert.ok(!manifest.quizzes.some(function (meta) {
    return meta.quiz_id === Q47_ID || meta.objective === 'native_meaning_to_meaning_object';
  }));
  const row = manifest.quizzes[0];
  assert.strictEqual(row.quiz_id, 'q51-goku-yifa-to-meaning-object-link-v1');
  [
    QUIZ_ID,
    Q49_ID,
    Q50_ID,
    Q52_ID,
    Q53_ID,
    'pronunciation-contrast-aru-v1',
  ].forEach(function (id) {
    assert.ok(fs.existsSync(path.join(root, 'data/quizzes/' + id + '.json')), id);
    if (['q51-goku-yifa-to-meaning-object-link-v1','q50-goku-combined-image-to-meaning-object-v1','q56-goku-listen-sounding-pieces-combined-image-v1','q49-goku-sounding-mnemonic-to-combined-image-v1','sounding-roji-1-v1','q52-goku-sounding-short-to-sounding-split-link-v1','example-listen-roji-1-v1','q44-hear-tap-goku-v1','pronunciation-contrast-goku-v1','shadow-025-roji-1-v1','shadow-05-roji-1-v1','q59-goku-passage-yifa-to-yue-example-v1','yifa-to-spoken-target-goku-v1','yifa-to-yue-example-goku-v1','q51-goku-yifa-to-meaning-object-link-v1','meaning-object-roji-1-v1','q50-goku-combined-image-to-meaning-object-v1','q57-goku-combined-image-to-sounding-object-v1','q56-goku-listen-sounding-pieces-combined-image-v1','q55-goku-combined-image-to-sounding-short-bubbles-v1','q49-goku-sounding-mnemonic-to-combined-image-v1','q53-goku-sounding-object-description-to-sounding-split-v1','sounding-roji-1-v1','q52-goku-sounding-short-to-sounding-split-link-v1','q54-goku-sounding-mnemonic-to-spoken-japanese-v1','example-listen-roji-1-v1','q44-hear-tap-goku-v1','pronunciation-contrast-goku-v1','shadow-025-roji-1-v1','shadow-05-roji-1-v1','q39-cloze-speak-chunk-goku-v1','q59-goku-passage-yifa-to-yue-example-v1','yifa-to-spoken-target-goku-v1','q51-goku-yifa-to-meaning-object-link-v1','q50-goku-combined-image-to-meaning-object-v1','q56-goku-listen-sounding-pieces-combined-image-v1','q49-goku-sounding-mnemonic-to-combined-image-v1','sounding-roji-1-v1','q52-goku-sounding-short-to-sounding-split-link-v1','example-listen-roji-1-v1','q44-hear-tap-goku-v1','pronunciation-contrast-goku-v1','shadow-025-roji-1-v1','shadow-05-roji-1-v1','q59-goku-passage-yifa-to-yue-example-v1','yifa-to-spoken-target-goku-v1','yifa-to-yue-example-goku-v1','meaning-object-roji-1-v1','q57-goku-combined-image-to-sounding-object-v1','q55-goku-combined-image-to-sounding-short-bubbles-v1','q53-goku-sounding-object-description-to-sounding-split-v1','q54-goku-sounding-mnemonic-to-spoken-japanese-v1','q39-cloze-speak-chunk-goku-v1','yifa-to-yue-example-goku-v1','meaning-object-roji-1-v1','q57-goku-combined-image-to-sounding-object-v1','q55-goku-combined-image-to-sounding-short-bubbles-v1','q53-goku-sounding-object-description-to-sounding-split-v1','q54-goku-sounding-mnemonic-to-spoken-japanese-v1','q39-cloze-speak-chunk-goku-v1','yifa-to-yue-example-goku-v1','meaning-object-roji-1-v1','q57-goku-combined-image-to-sounding-object-v1','q55-goku-combined-image-to-sounding-short-bubbles-v1','q53-goku-sounding-object-description-to-sounding-split-v1','q54-goku-sounding-mnemonic-to-spoken-japanese-v1','shadow-025-roji-1-v1','q44-hear-tap-goku-v1','q59-goku-passage-yifa-to-yue-example-v1','yifa-to-spoken-target-goku-v1','q60-goku-yifa-to-sounding-object-v1','q61-goku-sounding-object-to-speaking-v1','q39-cloze-speak-chunk-goku-v1','q60-goku-yifa-to-sounding-object-v1','q61-goku-sounding-object-to-speaking-v1','q39-cloze-speak-chunk-goku-v1'].indexOf(id) === -1) assert.ok(!manifest.quizzes.some(function (meta) { return meta.quiz_id === id; }), id);
  });
  assert.strictEqual(row.objective, 'yifa_to_meaning_object_link');
  assert.strictEqual(row.chunk_id, 1);
  assert.strictEqual(row.kind, 'chunk');
  assert.strictEqual(row.file, 'data/quizzes/q51-goku-yifa-to-meaning-object-link-v1.json');
  assert.strictEqual(quiz.q_number, 'Q54');
  assert.strictEqual(quiz.question_number, 54);
  assert.strictEqual(quiz.official_objective_id, null);
  assert.strictEqual(quiz.title, TITLE);
  assert.strictEqual(quiz.direction, TITLE);
  assert.strictEqual(quiz.chunk.text, NAME);
  assert.strictEqual(quiz.chunk.show_on_question, false);
  assert.strictEqual(quiz.chunk.audio_url, AUDIO);
  assert.strictEqual(quiz.page_count, 1);
  assert.strictEqual(quiz.prompt, PROMPT);
  assert.strictEqual(quiz.instruction, INSTRUCTION);
  assert.strictEqual(quiz.prompt.indexOf('/'), -1);
  assert.strictEqual(quiz.prompt.indexOf('／'), -1);
  assert.strictEqual(quiz.recording_ui.record_button_states[2], '重新錄');
  assert.strictEqual(quiz.recording_ui.no_model_playback, true);
  assert.strictEqual(quiz.recording_retention.filename_pattern, 'Q54_{chunk_name}_{yyyyMMdd-HHmmss}_HKT.{ext}');
  assert.strictEqual(quiz.not_written_to_notion, true);
  assert.strictEqual(quiz.not_written_to_lucid, true);
  assert.strictEqual(quiz.not_written_to_miro, true);
  assert.strictEqual(q51.instruction, '');
  assert.strictEqual(quiz.sentence, SENTENCE);
  assert.deepStrictEqual(schedule.chunk_schedule.sounding_mnemonic_to_spoken_japanese, ['T01']);
  const now = Date.parse('2026-12-19T12:00:00+08:00');
  const due = manifest.quizzes.filter(function (meta) {
    return Schedule.dueStages({
      objective: meta.objective,
      kind: meta.kind,
      schedule: schedule,
      chunkState: { stageIndex: 0, lastCompletedAt: null },
      completedStages: [],
      now: now,
      admitted: true,
      skipped: false,
    }).length > 0;
  });
  const presented = Schedule.fixedPracticeSequence(manifest.quizzes);
  assert.deepStrictEqual(presented.map(function (meta) { return meta.quiz_id; }), DUE_IDS);
  const q54Files = fs.readdirSync(path.join(root, 'data/quizzes')).filter(function (name) {
    return name.indexOf('q54-') === 0;
  });
  assert.deepStrictEqual(q54Files.slice().sort(), [QUIZ_ID + '.json', 'q54-semai-sounding-mnemonic-to-spoken-japanese-v1.json', 'q54-rojino-sounding-mnemonic-to-spoken-japanese-v1.json', 'q54-okuni-sounding-mnemonic-to-spoken-japanese-v1.json'].sort());
  assert.ok(read('js/group.js').indexOf('data/manifest.json?v=' + CACHE) !== -1);
  assert.ok(read('js/group.js').indexOf('data/manifest.json?v=' + PREVIOUS_CACHE) === -1);
  assert.ok(read('js/group.js').indexOf("file.indexOf('q54-goku-sounding-mnemonic-to-spoken-japanese-') !== -1") !== -1);
  assert.ok(read('js/group.js').indexOf("quiz.objective === 'sounding_mnemonic_to_spoken_japanese'") !== -1);
  assert.ok(read('js/group.js').indexOf("firstObjective === 'sounding_mnemonic_to_spoken_japanese'") !== -1);
  assert.ok(read('group.html').indexOf('js/quiz-runner.js?v=20261221piece') !== -1);
  assert.ok(read('group.html').indexOf('css/app.css?v=' + CACHE) !== -1);
  assert.ok(read('index.html').indexOf('js/app.js?v=20261221okuni') !== -1);
  assert.strictEqual(QuizRunner.SOUNDING_SPEAK_STEP_LABEL, TITLE);
  assert.strictEqual(QuizRunner.SOUNDING_SPEAK_PROMPT, PROMPT);
  assert.strictEqual(QuizRunner.SOUNDING_SPEAK_INSTRUCTION, INSTRUCTION);
  assert.strictEqual(QuizRunner.SOUNDING_SPEAK_AUDIO_URL, AUDIO);
  const how = read('README.md').split('\n').filter(function (line) {
    return line.indexOf('Q54 `' + QUIZ_ID + '`') === 0;
  });
  assert.strictEqual(how.length, 1);
  assert.ok(how[0].indexOf(TITLE) !== -1);
  assert.ok(how[0].indexOf(PROMPT) !== -1);
  assert.ok(how[0].indexOf(INSTRUCTION) !== -1);
  assert.ok(how[0].indexOf('重新錄') !== -1);
  assert.ok(how[0].indexOf('聽正確答案') !== -1);
  assert.ok(how[0].indexOf(CACHE) !== -1);
  assert.ok(how[0].indexOf('唔顯示日文「極く」') !== -1);
  assert.ok(how[0].indexOf('冇寫 Miro') !== -1);
});

test('open screen shows 哥拳, 請讀出對應既日文, and 開始錄音 with no model playback', function () {
  const quiz = loadQuiz();
  const view = runQuiz(quiz);
  const visible = visibleText(view.host);
  assert.ok(visible.indexOf(PROMPT) !== -1);
  assert.ok(visible.indexOf(INSTRUCTION) !== -1);
  assert.ok(visible.indexOf(STATUS_IDLE) !== -1);
  assert.strictEqual(visible.indexOf(NAME), -1);
  assert.strictEqual(visible.indexOf(SENTENCE), -1);
  assert.strictEqual(visible.indexOf('哥／拳'), -1);
  assert.ok(buttonText(view.host, '開始錄音'));
  assert.ok(!buttonText(view.host, '播放'));
  assert.ok(!buttonText(view.host, '重播'));
  assert.ok(!buttonText(view.host, '提交') || buttonText(view.host, '提交').hidden);
  const hearWrap = find(view.host, function (node) {
    return String(node.className || '').indexOf('q54-after-submit') !== -1;
  });
  assert.ok(hearWrap);
  assert.strictEqual(hearWrap.hidden, true);
  assert.ok(buttonText(view.host, '下一題').hidden);
  const slides = QuizRunner.soundingMnemonicSpeakSlides(quiz);
  assert.strictEqual(slides.length, 1);
  assert.strictEqual(slides[0].type, 'sounding_mnemonic_prompt_and_record');
  assert.strictEqual(slides[0].prompt, PROMPT);
  assert.strictEqual(slides[0].instruction, INSTRUCTION);
  const report = QuizRunner.formatReport(quiz, {
    groupTitle: SENTENCE,
    groupSlug: 'goku-semai-roji',
    kind: 'chunk',
    chunkId: 1,
    chunkText: NAME,
  });
  assert.ok(report.indexOf(TITLE) !== -1);
  assert.strictEqual(report.indexOf(NAME), -1);
  assert.strictEqual(report.indexOf(SENTENCE), -1);
  const css = read('css/app.css');
  assert.ok(css.indexOf('.q54-prompt') !== -1);
  assert.ok(css.indexOf('body.q54-quiz #queue-list') !== -1);
  assert.ok(css.indexOf('body.q54-quiz #sync-panel') !== -1);
  assert.ok(css.indexOf('min-height: 48px') !== -1);
  assert.ok(document.body.classList.contains('q54-quiz'));
});

test('recording uses 停止錄音 then 重聽自己, 重新錄, and 提交', async function () {
  const quiz = loadQuiz();
  const view = runQuiz(quiz);
  const record = buttonText(view.host, '開始錄音');
  record.click();
  await flush();
  assert.strictEqual(record.textContent, '停止錄音');
  assert.ok(visibleText(view.host).indexOf(STATUS_REC) !== -1);
  assert.ok(!buttonText(view.host, '提交') || buttonText(view.host, '提交').hidden);
  record.click();
  assert.strictEqual(record.textContent, '重新錄');
  assert.ok(visibleText(view.host).indexOf('重聽自己') !== -1);
  assert.ok(visibleText(view.host).indexOf(STATUS_DONE) !== -1);
  const submit = buttonText(view.host, '提交');
  assert.ok(submit);
  assert.strictEqual(submit.hidden, false);
  assert.strictEqual(view.state.passed, 0);
  assert.ok(!buttonText(view.host, '再錄一次'));
  record.click();
  await flush();
  assert.strictEqual(record.textContent, '停止錄音');
  assert.strictEqual(submit.hidden, true);
});

test('提交 passes immediately, posts the current take, and does not reveal 極く', async function () {
  const quiz = loadQuiz();
  const calls = [];
  global.fetch = function (url, init) {
    calls.push({ url: url, init: init });
    return Promise.resolve({ ok: true });
  };
  try {
    const view = runQuiz(quiz);
    const record = buttonText(view.host, '開始錄音');
    record.click();
    await flush();
    record.click();
    assert.strictEqual(calls.length, 0);
    buttonText(view.host, '提交').click();
    assert.strictEqual(view.state.passed, 1);
    assert.strictEqual(view.state.left, 0);
    const visible = visibleText(view.host);
    assert.strictEqual(visible.indexOf(NAME), -1);
    assert.ok(buttonText(view.host, '聽正確答案'));
    assert.ok(!buttonText(view.host, '再聽'));
    assert.ok(buttonText(view.host, '下一題').hidden);
    const official = officialAudios(view.host);
    assert.strictEqual(official.length, 1);
    assert.strictEqual(official[0].src, AUDIO);
    assert.strictEqual(official[0]._plays, 0);
    assert.strictEqual(official[0].hidden, true);
    assert.strictEqual(official[0].controls, false);
    await flush();
    await flush();
    assert.strictEqual(calls.length, 1);
    assert.strictEqual(calls[0].url, QuizRunner.Q34_COMPLETION_RELAY_URL);
    const payload = JSON.parse(calls[0].init.body);
    assert.strictEqual(payload.quiz_id, QUIZ_ID);
    assert.strictEqual(payload.q_number, 'Q54');
    assert.strictEqual(payload.objective, 'sounding_mnemonic_to_spoken_japanese');
    assert.strictEqual(payload.prompt, PROMPT);
    assert.strictEqual(payload.chunk, NAME);
    assert.ok(payload.filename.indexOf('Q54_' + NAME + '_') === 0);
    assert.ok(payload.filename.indexOf('_HKT.webm') !== -1);
    assert.strictEqual(Buffer.from(payload.audio, 'base64').toString(), 'take');
  } finally {
    delete global.fetch;
  }
});

test('聽正確答案 waits for playback to finish before 再聽 and 下一題', async function () {
  const quiz = loadQuiz();
  const view = runQuiz(quiz);
  const record = buttonText(view.host, '開始錄音');
  record.click();
  await flush();
  record.click();
  buttonText(view.host, '提交').click();
  const hear = buttonText(view.host, '聽正確答案');
  const next = buttonText(view.host, '下一題');
  const official = officialAudios(view.host)[0];
  hear.click();
  assert.strictEqual(official._plays, 1);
  assert.strictEqual(hear.textContent, '聽正確答案');
  assert.strictEqual(next.hidden, true);
  fireEnded(official);
  assert.strictEqual(hear.textContent, '再聽');
  assert.strictEqual(next.hidden, false);
  hear.click();
  assert.strictEqual(official._plays, 2);
  fireEnded(official);
  assert.strictEqual(hear.textContent, '再聽');
  next.click();
  assert.strictEqual(view.state.left, 1);
  assert.strictEqual(visibleText(view.host).indexOf(NAME), -1);
});

runQueue().then(function () {
  if (failed.length) {
    console.error(failed.length + ' failed');
    process.exit(1);
  }
});
