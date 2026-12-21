/**
 * Q1 loci_description_tap stays on disk and off goku-semai-roji.
 * Official JSON is unchanged: prompt, then palace tap. No glued chunk.
 * pronunciation-contrast-aru-v1 stays. Q39–Q46 stay off.
 *   node test/loci-description-tap.test.js
 */
'use strict';

const assert = require('assert');
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const QuizRunner = require(path.join(root, 'js/quiz-runner.js'));
const Schedule = require(path.join(root, 'js/schedule.js'));

const CACHE = '20261216q7step';
const SENTENCE = '極く狭い路地の奥にひっそりとある店で、少しでも気を抜くと見落としてしまう。';
const CHUNKS = ['極く', '狭い', '路地の', '奥に', 'ひっそりと', 'ある', '店で', '少しでも', '気を抜くと', '見落としてしまう'];
const GLUED = 'ひっそりとある';
const PALACE = 'https://raw.githubusercontent.com/larryleungtsz/flashcard-app/main/images/palace-roji.png';
const Q1_IDS = [
  'loci-roji-1-v1',
  'loci-roji-2-v1',
  'loci-roji-3-v1',
  'loci-roji-4-v1',
  'loci-roji-5-v1',
  'loci-roji-6-v1',
  'loci-roji-7-v1',
  'loci-roji-8-v1',
  'loci-roji-9-v1',
  'loci-roji-10-v1',
];
const OFF_PREFIXES = ['q39-', 'q40-', 'q41-', 'q42-', 'q43-', 'q44-', 'q45-', 'q46-'];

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
  return JSON.parse(read('data/quizzes/loci-roji-' + n + '-v1.json'));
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
    this.type = '';
    this.attributes = {};
    this.listeners = {};
    this.style = {};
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
  Node.prototype.getBoundingClientRect = function () {
    return { left: 0, top: 0, width: 100, height: 100, right: 100, bottom: 100 };
  };
  Node.prototype.addEventListener = function (type, fn) {
    if (!this.listeners[type]) this.listeners[type] = [];
    this.listeners[type].push(fn);
  };
  Node.prototype.appendChild = function (child) {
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
  global.document = {
    createElement: function (tag) { return new Node(tag); },
    body: new Node('body'),
  };
}

function walk(node, fn) {
  if (!node) return;
  fn(node);
  (node.children || []).forEach(function (child) { walk(child, fn); });
}

function find(host, pred) {
  let found = null;
  walk(host, function (node) {
    if (!found && pred(node)) found = node;
  });
  return found;
}

function buttonByText(host, text) {
  return find(host, function (node) {
    return node.tagName === 'BUTTON' && node.textContent === text;
  });
}

function bodyText(host) {
  const body = find(host, function (node) { return node.className === 'quiz-body'; });
  let text = '';
  walk(body, function (node) {
    if (node.className === 'quiz-body') return;
    text += node._text || '';
  });
  return text;
}

function tap(img, x, y) {
  (img.listeners.click || []).slice().forEach(function (fn) {
    fn({ clientX: x, clientY: y, preventDefault: function () {} });
  });
}

function installTimers() {
  const pending = [];
  const origSet = global.setTimeout;
  const origClear = global.clearTimeout;
  global.setTimeout = function (fn) {
    const id = pending.length + 1;
    pending.push({ id: id, fn: fn, ran: false });
    return id;
  };
  global.clearTimeout = function () {};
  return {
    fire: function () {
      pending.filter(function (item) { return !item.ran; }).forEach(function (item) {
        item.ran = true;
        item.fn();
      });
    },
    restore: function () {
      global.setTimeout = origSet;
      global.clearTimeout = origClear;
    },
  };
}

test('ten official Q1 quizzes stay on disk and off the manifest; Q39–Q46 stay off', function () {
  const manifest = JSON.parse(read('data/manifest.json'));
  const schedule = JSON.parse(read('data/schedule.json'));
  const groups = JSON.parse(read('data/groups.json'));
  assert.strictEqual(groups.groups.length, 1);
  assert.strictEqual(groups.groups[0].slug, 'goku-semai-roji');
  assert.deepStrictEqual(groups.groups[0].chunks.map(function (chunk) { return chunk.text; }), CHUNKS);
  assert.ok(!groups.groups[0].chunks.some(function (chunk) { return chunk.text === GLUED; }));
  groups.groups[0].chunks.forEach(function (chunk) {
    assert.strictEqual(chunk.already_introduced, true);
  });
  Q1_IDS.forEach(function (id) {
    assert.ok(fs.existsSync(path.join(root, 'data/quizzes/' + id + '.json')), id);
    if (['q51-goku-yifa-to-meaning-object-link-v1','q50-goku-combined-image-to-meaning-object-v1','q56-goku-listen-sounding-pieces-combined-image-v1','q49-goku-sounding-mnemonic-to-combined-image-v1','sounding-roji-1-v1','q52-goku-sounding-short-to-sounding-split-link-v1','example-listen-roji-1-v1','q44-hear-tap-goku-v1','pronunciation-contrast-goku-v1','shadow-025-roji-1-v1','shadow-05-roji-1-v1','q59-goku-passage-yifa-to-yue-example-v1','yifa-to-spoken-target-goku-v1','yifa-to-yue-example-goku-v1','q51-goku-yifa-to-meaning-object-link-v1','meaning-object-roji-1-v1','q50-goku-combined-image-to-meaning-object-v1','q57-goku-combined-image-to-sounding-object-v1','q56-goku-listen-sounding-pieces-combined-image-v1','q55-goku-combined-image-to-sounding-short-bubbles-v1','q49-goku-sounding-mnemonic-to-combined-image-v1','q53-goku-sounding-object-description-to-sounding-split-v1','sounding-roji-1-v1','q52-goku-sounding-short-to-sounding-split-link-v1','q54-goku-sounding-mnemonic-to-spoken-japanese-v1','example-listen-roji-1-v1','q44-hear-tap-goku-v1','pronunciation-contrast-goku-v1','shadow-025-roji-1-v1','shadow-05-roji-1-v1','q39-cloze-speak-chunk-goku-v1','q59-goku-passage-yifa-to-yue-example-v1','yifa-to-spoken-target-goku-v1','q51-goku-yifa-to-meaning-object-link-v1','q50-goku-combined-image-to-meaning-object-v1','q56-goku-listen-sounding-pieces-combined-image-v1','q49-goku-sounding-mnemonic-to-combined-image-v1','sounding-roji-1-v1','q52-goku-sounding-short-to-sounding-split-link-v1','example-listen-roji-1-v1','q44-hear-tap-goku-v1','pronunciation-contrast-goku-v1','shadow-025-roji-1-v1','shadow-05-roji-1-v1','q59-goku-passage-yifa-to-yue-example-v1','yifa-to-spoken-target-goku-v1','yifa-to-yue-example-goku-v1','meaning-object-roji-1-v1','q57-goku-combined-image-to-sounding-object-v1','q55-goku-combined-image-to-sounding-short-bubbles-v1','q53-goku-sounding-object-description-to-sounding-split-v1','q54-goku-sounding-mnemonic-to-spoken-japanese-v1','q39-cloze-speak-chunk-goku-v1','yifa-to-yue-example-goku-v1','meaning-object-roji-1-v1','q57-goku-combined-image-to-sounding-object-v1','q55-goku-combined-image-to-sounding-short-bubbles-v1','q53-goku-sounding-object-description-to-sounding-split-v1','q54-goku-sounding-mnemonic-to-spoken-japanese-v1','q39-cloze-speak-chunk-goku-v1','yifa-to-yue-example-goku-v1','meaning-object-roji-1-v1','q57-goku-combined-image-to-sounding-object-v1','q55-goku-combined-image-to-sounding-short-bubbles-v1','q53-goku-sounding-object-description-to-sounding-split-v1','q54-goku-sounding-mnemonic-to-spoken-japanese-v1','shadow-025-roji-1-v1','q44-hear-tap-goku-v1','q59-goku-passage-yifa-to-yue-example-v1','yifa-to-spoken-target-goku-v1','q60-goku-yifa-to-sounding-object-v1','q61-goku-sounding-object-to-speaking-v1','q39-cloze-speak-chunk-goku-v1','q60-goku-yifa-to-sounding-object-v1','q61-goku-sounding-object-to-speaking-v1','q39-cloze-speak-chunk-goku-v1'].indexOf(id) === -1) assert.ok(!manifest.quizzes.some(function (meta) { return meta.quiz_id === id; }), id);
  });
  assert.ok(!manifest.quizzes.some(function (meta) { return meta.objective === 'loci_description_tap'; }));
  assert.deepStrictEqual(schedule.chunk_schedule.loci_description_tap, ['T01', 'T02', 'T03', 'T1', 'T3', 'T6', 'T9']);
  OFF_PREFIXES.forEach(function (prefix) {
    assert.ok(!manifest.quizzes.some(function (meta) {
      return String(meta.quiz_id).indexOf(prefix) === 0 && ['q51-goku-yifa-to-meaning-object-link-v1','q50-goku-combined-image-to-meaning-object-v1','q56-goku-listen-sounding-pieces-combined-image-v1','q49-goku-sounding-mnemonic-to-combined-image-v1','sounding-roji-1-v1','q52-goku-sounding-short-to-sounding-split-link-v1','example-listen-roji-1-v1','q44-hear-tap-goku-v1','pronunciation-contrast-goku-v1','shadow-025-roji-1-v1','shadow-05-roji-1-v1','q59-goku-passage-yifa-to-yue-example-v1','yifa-to-spoken-target-goku-v1','yifa-to-yue-example-goku-v1','q51-goku-yifa-to-meaning-object-link-v1','meaning-object-roji-1-v1','q50-goku-combined-image-to-meaning-object-v1','q57-goku-combined-image-to-sounding-object-v1','q56-goku-listen-sounding-pieces-combined-image-v1','q55-goku-combined-image-to-sounding-short-bubbles-v1','q49-goku-sounding-mnemonic-to-combined-image-v1','q53-goku-sounding-object-description-to-sounding-split-v1','sounding-roji-1-v1','q52-goku-sounding-short-to-sounding-split-link-v1','q54-goku-sounding-mnemonic-to-spoken-japanese-v1','example-listen-roji-1-v1','q44-hear-tap-goku-v1','pronunciation-contrast-goku-v1','shadow-025-roji-1-v1','shadow-05-roji-1-v1','q39-cloze-speak-chunk-goku-v1','q59-goku-passage-yifa-to-yue-example-v1','yifa-to-spoken-target-goku-v1','q51-goku-yifa-to-meaning-object-link-v1','q50-goku-combined-image-to-meaning-object-v1','q56-goku-listen-sounding-pieces-combined-image-v1','q49-goku-sounding-mnemonic-to-combined-image-v1','sounding-roji-1-v1','q52-goku-sounding-short-to-sounding-split-link-v1','example-listen-roji-1-v1','q44-hear-tap-goku-v1','pronunciation-contrast-goku-v1','shadow-025-roji-1-v1','shadow-05-roji-1-v1','q59-goku-passage-yifa-to-yue-example-v1','yifa-to-spoken-target-goku-v1','yifa-to-yue-example-goku-v1','meaning-object-roji-1-v1','q57-goku-combined-image-to-sounding-object-v1','q55-goku-combined-image-to-sounding-short-bubbles-v1','q53-goku-sounding-object-description-to-sounding-split-v1','q54-goku-sounding-mnemonic-to-spoken-japanese-v1','q39-cloze-speak-chunk-goku-v1','yifa-to-yue-example-goku-v1','meaning-object-roji-1-v1','q57-goku-combined-image-to-sounding-object-v1','q55-goku-combined-image-to-sounding-short-bubbles-v1','q53-goku-sounding-object-description-to-sounding-split-v1','q54-goku-sounding-mnemonic-to-spoken-japanese-v1','q39-cloze-speak-chunk-goku-v1','yifa-to-yue-example-goku-v1','meaning-object-roji-1-v1','q57-goku-combined-image-to-sounding-object-v1','q55-goku-combined-image-to-sounding-short-bubbles-v1','q53-goku-sounding-object-description-to-sounding-split-v1','q54-goku-sounding-mnemonic-to-spoken-japanese-v1','shadow-025-roji-1-v1','q44-hear-tap-goku-v1','q59-goku-passage-yifa-to-yue-example-v1','yifa-to-spoken-target-goku-v1','q60-goku-yifa-to-sounding-object-v1','q61-goku-sounding-object-to-speaking-v1','q39-cloze-speak-chunk-goku-v1','q60-goku-yifa-to-sounding-object-v1','q61-goku-sounding-object-to-speaking-v1','q39-cloze-speak-chunk-goku-v1'].indexOf(meta.quiz_id) === -1;
    }), prefix);
  });
  const live = manifest.quizzes.filter(function (meta) { return meta.quiz_id === 'q59-goku-passage-yifa-to-yue-example-v1'; });
  assert.strictEqual(live.length, 4);
  assert.strictEqual(live[0].objective, 'passage_yifa_to_yue_example');
  assert.strictEqual(live[0].chunk_id, 1);
  assert.ok(fs.existsSync(path.join(root, 'data/quizzes/pronunciation-contrast-aru-v1.json')));
  assert.ok(!manifest.quizzes.some(function (meta) { return meta.quiz_id === 'pronunciation-contrast-aru-v1'; }));
  CHUNKS.forEach(function (text, index) {
    const n = index + 1;
    const quiz = loadQuiz(n);
    const meta = manifest.quizzes.filter(function (row) { return row.quiz_id === quiz.quiz_id; })[0];
    assert.strictEqual(quiz.quiz_id, 'loci-roji-' + n + '-v1');
    assert.strictEqual(quiz.objective, 'loci_description_tap');
    assert.strictEqual(quiz.chunk.id, n);
    assert.strictEqual(quiz.chunk.text, text);
    assert.notStrictEqual(quiz.chunk.text, GLUED);
    assert.strictEqual(quiz.sentence, SENTENCE);
    assert.strictEqual(quiz.slides.length, 2);
    assert.deepStrictEqual(quiz.slides[0], { type: 'prompt', text: text });
    assert.strictEqual(quiz.slides[1].type, 'tap');
    assert.strictEqual(quiz.slides[1].image, PALACE);
    assert.ok(!Object.prototype.hasOwnProperty.call(quiz.slides[1], 'instruction'));
    assert.strictEqual(quiz.slides[1].hotspot.unit, 'percent');
    assert.deepStrictEqual(quiz.feedback, { on_wrong: 'show_correct_box' });
    assert.ok(!Object.prototype.hasOwnProperty.call(quiz, 'l1'));
    assert.ok(!Object.prototype.hasOwnProperty.call(quiz, 'audio'));
    assert.notStrictEqual(quiz.slides[0].text, GLUED);
    assert.strictEqual(meta, undefined);
    assert.deepStrictEqual(QuizRunner.prepareSlides(quiz), quiz.slides);
  });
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
  Q1_IDS.forEach(function (id) {
    assert.ok(due.every(function (meta) { return meta.quiz_id !== id; }), id);
  });
  assert.ok(Schedule.compareObjectives('loci_description_tap', 'pronunciation_contrast') < 0);
  assert.ok(read('group.html').indexOf('js/quiz-runner.js?v=20261221semai') !== -1);
  assert.ok(read('group.html').indexOf('js/group.js?v=20261221rojino') !== -1);
  assert.ok(read('js/group.js').indexOf('data/manifest.json?v=20261221semai') !== -1);
  assert.ok(read('index.html').indexOf('js/app.js?v=20261221rojino') !== -1);
  const how = read('README.md').split('\n').filter(function (line) {
    return line.indexOf('Q1 `loci_description_tap` 暫時下架') !== -1;
  });
  assert.strictEqual(how.length, 1);
  assert.ok(how[0].indexOf('group.html?slug=goku-semai-roji') === -1);
  const url = read('README.md').split('\n').filter(function (line) {
    return line.indexOf('https://larryleungtsz.github.io/larrytesting/group.html?slug=goku-semai-roji') !== -1;
  });
  assert.ok(url.length >= 1);
  assert.ok(how[0].indexOf('請點擊正確位置') !== -1);
  assert.ok(how[0].indexOf('位置不對') !== -1);
  assert.ok(how[0].indexOf('正確！') !== -1);
  assert.ok(how[0].indexOf('show_correct_box') !== -1);
  assert.ok(how[0].indexOf(GLUED) !== -1);
  assert.ok(how[0].indexOf(CACHE) !== -1);
  assert.ok(how[0].indexOf('pronunciation-contrast-aru-v1') !== -1);
});

test('slide 1 shows only the chunk; slide 2 hides it, and a wrong tap draws the box', function () {
  const quiz = loadQuiz(1);
  installDom();
  const timers = installTimers();
  const host = document.createElement('div');
  let passed = 0;
  try {
    QuizRunner.run(quiz, host, {
      context: {
        groupTitle: SENTENCE,
        groupSlug: 'goku-semai-roji',
        kind: 'chunk',
        chunkId: 1,
        chunkText: '極く',
      },
      onPass: function () { passed += 1; },
    });
    const prompt = find(host, function (node) { return node.className === 'prompt'; });
    assert.strictEqual(prompt.textContent, '極く');
    assert.ok(!find(host, function (node) { return node.tagName === 'IMG'; }));
    assert.ok(!find(host, function (node) { return node.tagName === 'AUDIO'; }));
    assert.strictEqual(bodyText(host).indexOf('請點擊正確位置'), -1);
    const next = buttonByText(host, '下一題');
    assert.ok(next);
    next.click();
    assert.ok(!find(host, function (node) { return node.className === 'prompt'; }));
    assert.strictEqual(bodyText(host).indexOf('極く'), -1);
    assert.ok(bodyText(host).indexOf('請點擊正確位置') !== -1);
    const img = find(host, function (node) { return node.tagName === 'IMG'; });
    assert.strictEqual(img.src, PALACE);
    tap(img, 80, 50);
    const feedback = find(host, function (node) { return node.className.indexOf('quiz-feedback') !== -1; });
    assert.strictEqual(feedback.textContent, '位置不對');
    const hint = find(host, function (node) { return node.className === 'hotspot-hint'; });
    assert.ok(hint);
    assert.strictEqual(hint.style.left, '5%');
    assert.strictEqual(hint.style.top, '5%');
    assert.strictEqual(hint.style.width, '15%');
    assert.strictEqual(hint.style.height, '94%');
    assert.strictEqual(passed, 0);
    assert.ok(bodyText(host).indexOf('請點擊正確位置') !== -1);
    tap(img, 12, 50);
    assert.strictEqual(feedback.textContent, '正確！');
    assert.strictEqual(passed, 0);
    timers.fire();
    assert.strictEqual(passed, 1);
  } finally {
    timers.restore();
  }
});

if (failed.length) {
  console.error(failed.length + ' failed');
  process.exit(1);
}
console.log('all loci-description-tap tests passed');
