/**
 * Q32 form_familiarity highlight runner for form-familiarity-goku-v1.
 * Page 1 shows the Name and 記住咗. Page 2 highlights one passage.
 * The selected string must equal 極く. Offsets are not the answer.
 *   node test/form-familiarity.test.js
 */
'use strict';

const assert = require('assert');
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const QuizRunner = require(path.join(root, 'js/quiz-runner.js'));
const Schedule = require(path.join(root, 'js/schedule.js'));

const failed = [];
const NAME = '極く';
const SENTENCE = '極く狭い路地の奥にひっそりとある店で、少しでも気を抜くと見落としてしまう。';
const PASSAGE_SHA256 = [
  'c2ea0d114494c3a4a9fb989e2656c8badf608507f5e4c376201fc91e6b2bf395',
  'e79a693922e65fd59065537c62e671532e21df471b0972c572ab4bbd52c20b27',
  '53104e9d5b11418cd5ced9caef9e7af5e9a92a3e6434097266ef6526f6a04f30',
];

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

function loadQuiz() {
  return JSON.parse(read('data/quizzes/form-familiarity-goku-v1.json'));
}

function Node(tag) {
  const rawTag = String(tag || 'div');
  this.tagName = rawTag === '#text' ? '#text' : rawTag.toUpperCase();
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
Node.prototype.removeEventListener = function (type, fn) {
  const list = this.listeners[type] || [];
  const at = list.indexOf(fn);
  if (at !== -1) list.splice(at, 1);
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
Node.prototype.removeAttribute = function (name) {
  delete this.attributes[name];
};

const pending = [];
const selection = {
  collapsed: true,
  range: null,
};

function installDom() {
  function createElement(tag) {
    return new Node(tag);
  }
  const doc = {
    listeners: {},
    addEventListener: function (type, fn) {
      if (!this.listeners[type]) this.listeners[type] = [];
      this.listeners[type].push(fn);
    },
    removeEventListener: function (type, fn) {
      const list = this.listeners[type] || [];
      const at = list.indexOf(fn);
      if (at !== -1) list.splice(at, 1);
    },
    createElement: createElement,
    createTextNode: function (text) {
      const node = new Node('#text');
      node._text = text == null ? '' : String(text);
      return node;
    },
    getSelection: function () {
      return {
        isCollapsed: selection.collapsed || !selection.range,
        rangeCount: selection.range && !selection.collapsed ? 1 : 0,
        getRangeAt: function () { return selection.range; },
      };
    },
  };
  doc.body = createElement('body');
  global.document = doc;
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

function findAll(rootNode, pred) {
  const out = [];
  walk(rootNode, function (node) {
    if (pred(node)) out.push(node);
  });
  return out;
}

function fire(target, type) {
  const list = ((target && target.listeners && target.listeners[type]) || []).slice();
  list.forEach(function (fn) { fn({}); });
}

function flushTimers() {
  const batch = pending.splice(0, pending.length);
  batch.forEach(function (item) {
    if (!item.cleared) item.fn();
  });
}

function textNodeContaining(rootNode, needle) {
  return find(rootNode, function (node) {
    return node.tagName === '#text' && node._text.indexOf(needle) !== -1;
  });
}

function setSelection(text, startNode, endNode) {
  if (!text) {
    selection.collapsed = true;
    selection.range = null;
    return;
  }
  selection.collapsed = false;
  selection.range = {
    startContainer: startNode,
    endContainer: endNode || startNode,
    startOffset: 0,
    endOffset: 0,
    toString: function () { return text; },
  };
}

function passageOf(rootNode) {
  return find(rootNode, function (node) { return node.className === 'highlight-passage'; });
}

function feedbackOf(rootNode) {
  return find(rootNode, function (node) {
    return node.className && String(node.className).indexOf('quiz-feedback') !== -1;
  });
}

function buttons(rootNode) {
  return findAll(rootNode, function (node) { return node.tagName === 'BUTTON'; }).map(function (node) {
    return node.textContent;
  });
}

installDom();
const origSetTimeout = global.setTimeout;
const origClearTimeout = global.clearTimeout;
global.setTimeout = function (fn) {
  const item = { fn: fn, cleared: false };
  pending.push(item);
  return item;
};
global.clearTimeout = function (id) {
  if (id) id.cleared = true;
};

test('highlight grading is exact string equality and ignores offsets', function () {
  assert.strictEqual(QuizRunner.gradeHighlightSelection(NAME, NAME), true);
  assert.strictEqual(QuizRunner.gradeHighlightSelection('極', NAME), false);
  assert.strictEqual(QuizRunner.gradeHighlightSelection('極く限', NAME), false);
  assert.strictEqual(QuizRunner.gradeHighlightSelection('の極く', NAME), false);
  assert.strictEqual(QuizRunner.gradeHighlightSelection('極く ', NAME), false);
  assert.strictEqual(QuizRunner.gradeHighlightSelection(' 極く', NAME), false);
  assert.strictEqual(QuizRunner.gradeHighlightSelection('ごく', NAME), false);
  assert.strictEqual(QuizRunner.gradeHighlightSelection('', NAME), false);
  assert.strictEqual(QuizRunner.gradeHighlightSelection(NAME, ''), false);
  const quiz = loadQuiz();
  assert.strictEqual(QuizRunner.highlightExpectedText(quiz, quiz.slides[1]), NAME);
  const src = read('js/quiz-runner.js');
  const start = src.indexOf('function gradeHighlightSelection');
  const mountStart = src.indexOf('function mountHighlightSlide');
  const end = src.indexOf('function run(quiz, root, hooks)');
  const helpers = src.slice(start, src.indexOf('function gradeOrderText'));
  const mount = src.slice(mountStart, end);
  assert.ok(start !== -1 && mountStart > start && end > mountStart);
  assert.ok(helpers.indexOf('startOffset') === -1);
  assert.ok(helpers.indexOf('endOffset') === -1);
  assert.ok(mount.indexOf('startOffset') === -1);
  assert.ok(mount.indexOf('endOffset') === -1);
  assert.ok(mount.indexOf('提交') === -1);
  assert.ok(mount.indexOf('selfCheckBar') === -1);
});

test('the shipped quiz keeps the gold Name, prompts, passages, and code points', function () {
  const quiz = loadQuiz();
  const manifest = JSON.parse(read('data/manifest.json'));
  const groups = JSON.parse(read('data/groups.json'));
  const schedule = JSON.parse(read('data/schedule.json'));
  assert.strictEqual(quiz.quiz_id, 'form-familiarity-goku-v1');
  assert.strictEqual(quiz.objective, 'form_familiarity');
  assert.strictEqual(quiz.chunk.text, NAME);
  assert.deepStrictEqual([quiz.chunk.text.charCodeAt(0), quiz.chunk.text.charCodeAt(1)], [0x6975, 0x304f]);
  assert.strictEqual(quiz.sentence, SENTENCE);
  assert.strictEqual(quiz.slides[0].instruction, '請記住呢個詞嘅寫法。');
  assert.strictEqual(quiz.slides[0].button_label, '記住咗');
  assert.strictEqual(quiz.slides[0].name, NAME);
  assert.strictEqual(quiz.slides[0].show_name, true);
  assert.strictEqual(quiz.slides[0].recording, false);
  assert.strictEqual(quiz.slides[0].self_check, false);
  assert.strictEqual(quiz.slides[1].instruction, '請喺段文入面劃出剛才嗰個詞。');
  assert.strictEqual(quiz.slides[1].show_name, false);
  assert.strictEqual(quiz.slides[1].recording, false);
  assert.strictEqual(quiz.slides[1].self_check, false);
  assert.strictEqual(quiz.slides[1].submit_button, false);
  assert.strictEqual(quiz.slides[1].check_while_selecting, false);
  assert.strictEqual(quiz.slides[1].check_timing, 'on_selection_end');
  assert.strictEqual(quiz.slides[1].feedback_wrong, '範圍不對');
  assert.strictEqual(quiz.slides[1].answer.expected_text, NAME);
  assert.strictEqual(quiz.slides[1].answer.match, 'exact_string_equals_name');
  assert.strictEqual(quiz.slides[1].answer.allow_partial_or_extra, false);
  assert.strictEqual(quiz.slides[1].passage_selection.mode, 'random_one_per_attempt');
  assert.strictEqual(quiz.slides[1].passage_selection.retry_keeps_same_passage, true);
  assert.strictEqual(quiz.slides[1].passages.length, 3);
  quiz.slides[1].passages.forEach(function (passage, i) {
    const hash = crypto.createHash('sha256').update(Buffer.from(passage.text, 'utf8')).digest('hex');
    assert.strictEqual(hash, PASSAGE_SHA256[i], 'passage ' + (i + 1));
    assert.strictEqual(passage.text.split(NAME).length, 2);
  });
  const p1 = quiz.slides[1].passages[0].text;
  const p2 = quiz.slides[1].passages[1].text;
  assert.strictEqual(p1.split('<br />').length, 3);
  assert.strictEqual(p2.charCodeAt(p2.indexOf('軈')), 0x8ec8);
  assert.strictEqual(p2.charCodeAt(p2.indexOf('懐')), 0x61d0);
  assert.ok(p2.indexOf('軈て') !== -1);
  assert.ok(p2.indexOf('懐中') !== -1);
  assert.ok(p2.indexOf('\u61f7') === -1);
  const formIds = manifest.quizzes.filter(function (q) { return q.objective === 'form_familiarity'; });
  assert.strictEqual(formIds.length, 1);
  assert.strictEqual(formIds[0].quiz_id, 'form-familiarity-goku-v1');
  assert.strictEqual(formIds[0].chunk_id, 1);
  assert.strictEqual(formIds[0].kind, 'chunk');
  assert.strictEqual(formIds[0].sentence, groups.groups[0].sentence);
  assert.deepStrictEqual(schedule.chunk_schedule.form_familiarity, ['T01']);
  const now = Date.parse('2026-12-05T12:00:00+08:00');
  assert.deepStrictEqual(Schedule.dueStages({
    objective: 'form_familiarity',
    kind: 'chunk',
    schedule: schedule,
    chunkState: { stageIndex: 0, lastCompletedAt: null },
    completedStages: [],
    now: now,
    admitted: true,
    skipped: false,
  }), ['T01']);
  const chunk1 = manifest.quizzes.filter(function (q) { return q.chunk_id === 1; });
  chunk1.sort(function (a, b) { return a.objective.localeCompare(b.objective); });
  assert.strictEqual(chunk1.length, 1);
  assert.strictEqual(chunk1[0].quiz_id, 'form-familiarity-goku-v1');
  assert.ok(read('js/group.js').indexOf("quiz.objective === 'form_familiarity'") !== -1);
});

test('the report hides the Name and the passage sentence', function () {
  const quiz = loadQuiz();
  const lines = QuizRunner.reportLines(quiz, {
    groupTitle: SENTENCE,
    groupSlug: 'goku-semai-roji',
    kind: 'chunk',
    chunkId: 1,
    chunkText: NAME,
  });
  assert.strictEqual(lines[0].value, '詞形熟悉（form_familiarity）');
  const report = QuizRunner.formatReport(quiz, {
    groupTitle: SENTENCE,
    groupSlug: 'goku-semai-roji',
    kind: 'chunk',
    chunkId: 1,
    chunkText: NAME,
  });
  assert.ok(report.indexOf(NAME) === -1);
  assert.ok(report.indexOf(SENTENCE) === -1);
});

function memoryStorage() {
  const data = Object.create(null);
  return {
    getItem: function (key) {
      return Object.prototype.hasOwnProperty.call(data, key) ? data[key] : null;
    },
    setItem: function (key, value) {
      data[key] = String(value);
    },
    removeItem: function (key) {
      delete data[key];
    },
  };
}

function ensureStorage() {
  if (!global.localStorage) global.localStorage = memoryStorage();
}

function startQuiz(randomValues, opts) {
  opts = opts || {};
  installDom();
  pending.splice(0, pending.length);
  setSelection('');
  ensureStorage();
  if (opts.demo === 'fresh') global.localStorage.removeItem(QuizRunner.FORM_DEMO_SEEN_KEY);
  else if (opts.demo !== 'keep') global.localStorage.setItem(QuizRunner.FORM_DEMO_SEEN_KEY, '1');
  const rolls = randomValues.slice();
  Math.random = function () {
    return rolls.length ? rolls.shift() : 0;
  };
  const quiz = loadQuiz();
  const rootEl = document.createElement('div');
  let passed = 0;
  let holds = 0;
  let releases = 0;
  QuizRunner.run(quiz, rootEl, {
    onPass: function () { passed += 1; },
    onPracticeHold: function () { holds += 1; },
    onPracticeRelease: function () { releases += 1; },
  });
  return {
    rootEl: rootEl,
    passed: function () { return passed; },
    rollsLeft: function () { return rolls.length; },
    holds: function () { return holds; },
    releases: function () { return releases; },
  };
}

function demoButton(rootNode) {
  return find(rootNode, function (node) {
    return node.tagName === 'BUTTON' && node.textContent === '示範';
  });
}

function demoOverlay() {
  return find(document.body, function (node) {
    return node.className === 'form-demo-overlay';
  });
}

function press(node) {
  assert.ok(node);
  fire(node, 'click');
}

function remember(session) {
  const button = find(session.rootEl, function (node) {
    return node.tagName === 'BUTTON' && node.textContent === '記住咗';
  });
  assert.ok(button);
  fire(button, 'click');
}

test('page 1 shows the Name, the prompt, 記住咗, and 示範', function () {
  const session = startQuiz([0]);
  const rootEl = session.rootEl;
  const instruction = find(rootEl, function (node) { return node.className === 'instruction'; });
  const name = find(rootEl, function (node) { return node.className === 'writing-target form-name'; });
  const demo = demoButton(rootEl);
  assert.strictEqual(instruction.textContent, '請記住呢個詞嘅寫法。');
  assert.strictEqual(name.textContent, NAME);
  assert.ok(demo);
  assert.strictEqual(demo.parentNode.className, 'form-prompt-row');
  assert.strictEqual(instruction.parentNode, demo.parentNode);
  assert.deepStrictEqual([demo.textContent.charCodeAt(0), demo.textContent.charCodeAt(1)], [0x793a, 0x7bc4]);
  assert.ok(buttons(rootEl).indexOf('記住咗') !== -1);
  assert.ok(buttons(rootEl).indexOf('？') === -1);
  assert.ok(!demoOverlay());
  assert.strictEqual(session.holds(), 0);
  assert.ok(!find(rootEl, function (node) { return node.tagName === 'INPUT'; }));
  assert.ok(!find(rootEl, function (node) { return node.tagName === 'CANVAS'; }));
  assert.ok(!find(rootEl, function (node) { return node.className === 'self-check'; }));
  assert.ok(!find(rootEl, function (node) { return node.className === 'highlight-passage'; }));
  assert.ok(buttons(rootEl).indexOf('提交') === -1);
  assert.ok(buttons(rootEl).indexOf('確認') === -1);
  assert.ok(buttons(rootEl).indexOf('✓ 通過') === -1);
  assert.ok(buttons(rootEl).indexOf('✗ 再試') === -1);
  assert.strictEqual(session.passed(), 0);
  assert.strictEqual(session.rollsLeft(), 1);
});

test('page 2 renders one passage, turns <br /> into line breaks, and keeps 軈 and 懐', function () {
  const session = startQuiz([0]);
  remember(session);
  const passage = passageOf(session.rootEl);
  assert.ok(passage);
  assert.strictEqual(passage.getAttribute('data-segment'), '1');
  assert.ok(!find(session.rootEl, function (node) { return node.className === 'writing-target form-name'; }));
  assert.ok(!find(session.rootEl, function (node) { return node.className && node.className.indexOf('writing-target') !== -1; }));
  const instruction = find(session.rootEl, function (node) { return node.className === 'instruction'; });
  assert.strictEqual(instruction.textContent, '請喺段文入面劃出剛才嗰個詞。');
  const demo = demoButton(session.rootEl);
  assert.ok(demo);
  assert.strictEqual(demo.parentNode.className, 'form-prompt-row');
  assert.strictEqual(instruction.parentNode, demo.parentNode);
  assert.ok(!demoOverlay());
  const breaks = findAll(passage, function (node) { return node.tagName === 'BR'; });
  assert.strictEqual(breaks.length, 2);
  const texts = findAll(passage, function (node) { return node.tagName === '#text'; });
  assert.ok(texts.every(function (node) { return node._text.indexOf('<br') === -1; }));
  assert.strictEqual(texts.map(function (node) { return node._text; }).join('\n'), loadQuiz().slides[1].passages[0].text.split('<br />').join('\n'));
  assert.ok(buttons(session.rootEl).indexOf('提交') === -1);
  assert.ok(buttons(session.rootEl).indexOf('記住咗') === -1);
  assert.strictEqual(session.rollsLeft(), 0);

  const second = startQuiz([0.5]);
  remember(second);
  const passage2 = passageOf(second.rootEl);
  assert.strictEqual(passage2.getAttribute('data-segment'), '2');
  const shown = findAll(passage2, function (node) { return node.tagName === '#text'; }).map(function (node) {
    return node._text;
  }).join('');
  const atYagate = shown.indexOf('軈');
  const atFutokoro = shown.indexOf('懐');
  assert.strictEqual(shown.charCodeAt(atYagate), 0x8ec8);
  assert.strictEqual(shown.charCodeAt(atYagate + 1), 'て'.charCodeAt(0));
  assert.strictEqual(shown.charCodeAt(atFutokoro), 0x61d0);
  assert.strictEqual(shown.charCodeAt(atFutokoro + 1), '中'.charCodeAt(0));
  assert.ok(shown.indexOf('\u61f7') === -1);
});

function gradePassage(rootEl) {
  fire(document, 'pointerup');
  flushTimers();
  return feedbackOf(rootEl);
}

test('a drag does not grade until the pointer is released, and a miss stays on the same passage', function () {
  const session = startQuiz([0, 0.99]);
  remember(session);
  const passage = passageOf(session.rootEl);
  const host = textNodeContaining(passage, NAME);
  setSelection('極', host);
  fire(document, 'pointerdown');
  fire(document, 'selectionchange');
  flushTimers();
  assert.strictEqual(feedbackOf(session.rootEl).textContent, '');
  assert.strictEqual(passage.getAttribute('data-segment'), '1');

  fire(document, 'pointerup');
  fire(document, 'pointerdown');
  flushTimers();
  assert.strictEqual(feedbackOf(session.rootEl).textContent, '');

  fire(document, 'pointerup');
  flushTimers();
  const feedback = feedbackOf(session.rootEl);
  assert.strictEqual(feedback.textContent, '範圍不對');
  assert.strictEqual(feedback.className, 'quiz-feedback bad');
  assert.strictEqual(passageOf(session.rootEl).getAttribute('data-segment'), '1');
  assert.strictEqual(session.rollsLeft(), 1);
  assert.strictEqual(session.passed(), 0);
  assert.ok(buttons(session.rootEl).indexOf('提交') === -1);

  setSelection('極く限', host);
  fire(document, 'pointerdown');
  fire(document, 'pointerup');
  flushTimers();
  assert.strictEqual(feedbackOf(session.rootEl).textContent, '範圍不對');
  assert.strictEqual(passageOf(session.rootEl).getAttribute('data-segment'), '1');
  assert.strictEqual(session.rollsLeft(), 1);

  setSelection('極く ', host);
  fire(document, 'pointerdown');
  fire(document, 'pointerup');
  flushTimers();
  assert.strictEqual(feedbackOf(session.rootEl).textContent, '範圍不對');

  const outside = document.createTextNode(NAME);
  setSelection(NAME, outside);
  fire(document, 'pointerdown');
  fire(document, 'pointerup');
  flushTimers();
  assert.strictEqual(feedbackOf(session.rootEl).textContent, '範圍不對');
  assert.strictEqual(session.passed(), 0);
  assert.strictEqual(passageOf(session.rootEl).getAttribute('data-segment'), '1');

  setSelection('', host);
  fire(document, 'pointerdown');
  fire(document, 'pointerup');
  flushTimers();
  assert.strictEqual(session.passed(), 0);

  const spilledEnd = document.createTextNode('限');
  setSelection('の極く', host, spilledEnd);
  fire(document, 'pointerdown');
  fire(document, 'pointerup');
  flushTimers();
  assert.strictEqual(feedbackOf(session.rootEl).textContent, '範圍不對');
  assert.strictEqual(session.passed(), 0);
});

test('an exact 極く highlight passes, and the next attempt can roll a different passage', function () {
  const session = startQuiz([0, 0.99]);
  remember(session);
  const passage = passageOf(session.rootEl);
  const host = textNodeContaining(passage, NAME);
  // Offsets that would slice 極く out of passage 1 must not pass when the
  // highlighted string itself is only 極.
  setSelection('極', host);
  selection.range.startOffset = 11;
  selection.range.endOffset = 13;
  fire(document, 'pointerdown');
  fire(document, 'pointerup');
  flushTimers();
  assert.strictEqual(feedbackOf(session.rootEl).textContent, '範圍不對');
  assert.strictEqual(session.passed(), 0);
  assert.strictEqual(passageOf(session.rootEl), passage);

  setSelection(NAME, host);
  selection.range.startOffset = 0;
  selection.range.endOffset = 1;
  fire(document, 'pointerdown');
  fire(document, 'pointerup');
  flushTimers();
  assert.strictEqual(feedbackOf(session.rootEl).textContent, '正確！');
  flushTimers();
  assert.strictEqual(session.passed(), 1);
  assert.strictEqual(session.rollsLeft(), 1);

  const again = startQuiz([0.99]);
  remember(again);
  assert.strictEqual(passageOf(again.rootEl).getAttribute('data-segment'), '3');
  const host3 = textNodeContaining(passageOf(again.rootEl), NAME);
  setSelection(NAME, host3);
  fire(document, 'pointerdown');
  fire(document, 'selectionchange');
  flushTimers();
  assert.strictEqual(again.passed(), 0);
  fire(document, 'pointerup');
  flushTimers();
  flushTimers();
  assert.strictEqual(again.passed(), 1);
});

test('the first form_familiarity entry auto-opens one shared clip and does not advance', function () {
  const progressKey = 'website-manager-progress-v2-test';
  ensureStorage();
  global.localStorage.setItem(progressKey, '{"quizzes":{"keep":true}}');
  const session = startQuiz([0], { demo: 'fresh' });
  const overlay = demoOverlay();
  assert.ok(overlay);
  assert.strictEqual(overlay.getAttribute('role'), 'dialog');
  assert.strictEqual(overlay.getAttribute('aria-modal'), 'true');
  assert.strictEqual(overlay.getAttribute('aria-label'), '示範');
  assert.strictEqual(session.rootEl.inert, true);
  assert.strictEqual(session.rootEl.getAttribute('inert'), '');
  const video = find(overlay, function (node) { return node.tagName === 'VIDEO'; });
  assert.ok(video);
  assert.strictEqual(QuizRunner.FORM_DEMO_SRC, 'media/q32-form-familiarity-demo.mp4');
  assert.strictEqual(video.getAttribute('src'), 'media/q32-form-familiarity-demo.mp4?v=20261205highlight5s');
  assert.strictEqual(video.src, 'media/q32-form-familiarity-demo.mp4?v=20261205highlight5s');
  assert.strictEqual(video.controls, true);
  assert.ok(fs.existsSync(path.join(root, QuizRunner.FORM_DEMO_SRC)));
  assert.strictEqual(global.localStorage.getItem(QuizRunner.FORM_DEMO_SEEN_KEY), '1');
  assert.strictEqual(global.localStorage.getItem(progressKey), '{"quizzes":{"keep":true}}');
  assert.strictEqual(session.holds(), 1);
  assert.strictEqual(session.releases(), 0);
  assert.strictEqual(session.passed(), 0);
  assert.strictEqual(
    find(session.rootEl, function (node) { return node.className === 'instruction'; }).textContent,
    '請記住呢個詞嘅寫法。'
  );
  fire(video, 'ended');
  flushTimers();
  assert.strictEqual(session.passed(), 0);
  assert.strictEqual(session.releases(), 0);
  assert.ok(demoOverlay());
  assert.strictEqual(
    find(session.rootEl, function (node) { return node.className === 'instruction'; }).textContent,
    '請記住呢個詞嘅寫法。'
  );
  press(find(overlay, function (node) {
    return node.tagName === 'BUTTON' && node.textContent === '跳過';
  }));
  assert.ok(!demoOverlay());
  assert.strictEqual(session.rootEl.inert, false);
  assert.strictEqual(session.rootEl.getAttribute('inert'), null);
  assert.strictEqual(session.releases(), 1);
  assert.strictEqual(session.passed(), 0);
  assert.strictEqual(
    find(session.rootEl, function (node) { return node.className === 'instruction'; }).textContent,
    '請記住呢個詞嘅寫法。'
  );

  const again = startQuiz([0], { demo: 'keep' });
  assert.ok(!demoOverlay());
  assert.strictEqual(again.holds(), 0);
  assert.strictEqual(again.passed(), 0);
  press(demoButton(again.rootEl));
  const replay = demoOverlay();
  assert.ok(replay);
  assert.strictEqual(again.holds(), 1);
  const video2 = find(replay, function (node) { return node.tagName === 'VIDEO'; });
  assert.strictEqual(video2.getAttribute('src'), 'media/q32-form-familiarity-demo.mp4?v=20261205highlight5s');
  assert.strictEqual(video2.src, 'media/q32-form-familiarity-demo.mp4?v=20261205highlight5s');
  press(demoButton(again.rootEl));
  assert.strictEqual(again.holds(), 1);
  fire(video2, 'ended');
  flushTimers();
  assert.strictEqual(again.passed(), 0);
  assert.strictEqual(
    find(again.rootEl, function (node) { return node.className === 'instruction'; }).textContent,
    '請記住呢個詞嘅寫法。'
  );
  press(find(replay, function (node) {
    return node.tagName === 'BUTTON' && node.textContent === '關閉';
  }));
  assert.ok(!demoOverlay());
  assert.strictEqual(again.releases(), 1);
  assert.strictEqual(again.passed(), 0);
  remember(again);
  assert.strictEqual(
    find(again.rootEl, function (node) { return node.className === 'instruction'; }).textContent,
    '請喺段文入面劃出剛才嗰個詞。'
  );
  assert.ok(demoButton(again.rootEl));
  assert.strictEqual(again.passed(), 0);

  const Progress = require(path.join(root, 'js/progress.js'));
  assert.strictEqual(Progress.KEY, progressKey);
  Progress.resetAll();
  assert.strictEqual(global.localStorage.getItem(progressKey), null);
  assert.strictEqual(global.localStorage.getItem(QuizRunner.FORM_DEMO_SEEN_KEY), '1');
  const afterClear = startQuiz([0], { demo: 'keep' });
  assert.ok(!demoOverlay());
  assert.ok(demoButton(afterClear.rootEl));
  assert.strictEqual(afterClear.holds(), 0);
  assert.ok(read('js/group.js').indexOf('onPracticeHold') !== -1);
  assert.ok(read('js/group.js').indexOf('onPracticeRelease') !== -1);
  assert.ok(read('data/quizzes/form-familiarity-goku-v1.json').indexOf('示範') === -1);
  assert.ok(read('data/quizzes/form-familiarity-goku-v1.json').indexOf('q32-form-familiarity-demo') === -1);
  const manifest = JSON.parse(read('data/manifest.json'));
  assert.ok(!manifest.quizzes.some(function (quiz) { return quiz.objective === 'handwriting_shadowing'; }));
});

test('an open demonstration does not grade, and closing it leaves the same passage', function () {
  const session = startQuiz([0]);
  remember(session);
  const passage = passageOf(session.rootEl);
  const host = textNodeContaining(passage, NAME);
  press(demoButton(session.rootEl));
  assert.ok(demoOverlay());
  assert.strictEqual(session.holds(), 1);
  setSelection(NAME, host);
  fire(document, 'pointerdown');
  fire(document, 'pointerup');
  fire(document, 'selectionchange');
  flushTimers();
  flushTimers();
  assert.strictEqual(session.passed(), 0);
  assert.strictEqual(feedbackOf(session.rootEl).textContent, '');
  assert.strictEqual(passageOf(session.rootEl), passage);
  press(find(demoOverlay(), function (node) {
    return node.tagName === 'BUTTON' && node.textContent === '關閉';
  }));
  assert.ok(!demoOverlay());
  assert.strictEqual(session.releases(), 1);
  assert.strictEqual(session.passed(), 0);
  assert.strictEqual(passageOf(session.rootEl).getAttribute('data-segment'), '1');
  setSelection(NAME, host);
  fire(document, 'pointerdown');
  fire(document, 'pointerup');
  flushTimers();
  flushTimers();
  assert.strictEqual(feedbackOf(session.rootEl).textContent, '正確！');
  assert.strictEqual(session.passed(), 1);
});

test('keyboard selection grades only after the pointer is up', function () {
  const session = startQuiz([0.99]);
  remember(session);
  const passage = passageOf(session.rootEl);
  assert.strictEqual(passage.getAttribute('data-segment'), '3');
  const host = textNodeContaining(passage, NAME);
  setSelection(NAME, host);
  fire(document, 'selectionchange');
  flushTimers();
  flushTimers();
  assert.strictEqual(session.passed(), 1);
});

global.setTimeout = origSetTimeout;
global.clearTimeout = origClearTimeout;

if (failed.length) {
  console.error(failed.length + ' failed');
  process.exit(1);
}
console.log('all form-familiarity tests passed');
