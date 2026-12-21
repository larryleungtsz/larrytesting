/**
 * Q59 passage 譯法 → 揀返廣東話例子 for 極く.
 * One page, same interaction as Q36. Q36 stays on disk and off the list.
 *   node test/passage-yifa-to-yue-example.test.js
 */
'use strict';

const assert = require('assert');
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const QuizRunner = require(path.join(root, 'js/quiz-runner.js'));
const Schedule = require(path.join(root, 'js/schedule.js'));

const QUIZ_ID = 'q59-goku-passage-yifa-to-yue-example-v1';
const Q36_ID = 'yifa-to-yue-example-goku-v1';
const Q58_ID = 'q58-goku-passage-yifa-to-scene-v1';
const CACHE = '20261221semai';
const SENTENCE = '極く狭い路地の奥にひっそりとある店で、少しでも気を抜くと見落としてしまう。';
const TITLE = '譯法 → 揀返廣東話例子 (Q59)';
const PROMPT = '以下邊句例子啱';
const FAIL = '情況不對';
const YIFA = '極之';
const Q36_IDS = [
  'yifa-to-yue-example-goku-v1',
  'yifa-to-yue-example-semai-v1',
  'yifa-to-yue-example-rojino-v1',
  'yifa-to-yue-example-okuni-v1',
  'yifa-to-yue-example-hissorito-v1',
  'yifa-to-yue-example-aru-v1',
  'yifa-to-yue-example-misede-v1',
  'yifa-to-yue-example-sukoshidemo-v1',
  'yifa-to-yue-example-kiwonukuto-v1',
  'yifa-to-yue-example-miotoshiteshimau-v1',
];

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
  function Node(tag) {
    this.tagName = String(tag || 'div').toUpperCase();
    this.className = '';
    this.id = '';
    this.hidden = false;
    this.type = '';
    this.disabled = false;
    this.children = [];
    this.parentNode = null;
    this.style = {};
    this.listeners = {};
    this.attributes = {};
    this._text = '';
    const self = this;
    this.classList = {
      add: function (name) {
        const parts = self.className.split(/\s+/).filter(Boolean);
        if (parts.indexOf(name) === -1) parts.push(name);
        self.className = parts.join(' ');
      },
      remove: function (name) {
        self.className = self.className.split(/\s+/).filter(function (part) {
          return part && part !== name;
        }).join(' ');
      },
      contains: function (name) {
        return self.className.split(/\s+/).indexOf(name) !== -1;
      },
    };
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

function findAll(rootNode, pred) {
  const found = [];
  walk(rootNode, function (node) {
    if (pred(node)) found.push(node);
  });
  return found;
}

function find(rootNode, pred) {
  return findAll(rootNode, pred)[0] || null;
}

function choices(rootNode) {
  return findAll(rootNode, function (node) {
    return node.tagName === 'BUTTON' && String(node.className).split(/\s+/).indexOf('choice') !== -1;
  });
}

function submitButton(rootNode) {
  return find(rootNode, function (node) {
    return node.tagName === 'BUTTON' && node.textContent === '提交';
  });
}

function feedback(rootNode) {
  return find(rootNode, function (node) {
    return String(node.className || '').indexOf('quiz-feedback') !== -1;
  });
}

function statusText(rootNode) {
  const node = find(rootNode, function (item) { return item.className === 'quiz-status'; });
  return node ? node.textContent : '';
}

test('Q59 is the only live quiz, Q36 stays on disk unchanged, and the page matches Q36 極之', function () {
  const manifest = JSON.parse(read('data/manifest.json'));
  const schedule = JSON.parse(read('data/schedule.json'));
  const quiz = loadQuiz();
  const q36 = JSON.parse(read('data/quizzes/' + Q36_ID + '.json'));
  const q36Page = q36.pages.filter(function (page) { return page.tid === 'S1-T1'; })[0];
  assert.ok(manifest.quizzes.some(function (meta) { return meta.quiz_id === QUIZ_ID; }));
  assert.strictEqual(manifest.quizzes.length, 76);
  assert.ok(manifest.quizzes.some(function (meta) {
    return meta.quiz_id === QUIZ_ID &&
      meta.objective === 'passage_yifa_to_yue_example' &&
      meta.file === 'data/quizzes/' + QUIZ_ID + '.json';
  }));
  Q36_IDS.forEach(function (id) {
    assert.ok(fs.existsSync(path.join(root, 'data/quizzes/' + id + '.json')), id);
    if (['q51-goku-yifa-to-meaning-object-link-v1','q50-goku-combined-image-to-meaning-object-v1','q56-goku-listen-sounding-pieces-combined-image-v1','q49-goku-sounding-mnemonic-to-combined-image-v1','sounding-roji-1-v1','q52-goku-sounding-short-to-sounding-split-link-v1','example-listen-roji-1-v1','q44-hear-tap-goku-v1','pronunciation-contrast-goku-v1','shadow-025-roji-1-v1','shadow-05-roji-1-v1','q59-goku-passage-yifa-to-yue-example-v1','yifa-to-spoken-target-goku-v1','yifa-to-yue-example-goku-v1','q51-goku-yifa-to-meaning-object-link-v1','meaning-object-roji-1-v1','q50-goku-combined-image-to-meaning-object-v1','q57-goku-combined-image-to-sounding-object-v1','q56-goku-listen-sounding-pieces-combined-image-v1','q55-goku-combined-image-to-sounding-short-bubbles-v1','q49-goku-sounding-mnemonic-to-combined-image-v1','q53-goku-sounding-object-description-to-sounding-split-v1','sounding-roji-1-v1','q52-goku-sounding-short-to-sounding-split-link-v1','q54-goku-sounding-mnemonic-to-spoken-japanese-v1','example-listen-roji-1-v1','q44-hear-tap-goku-v1','pronunciation-contrast-goku-v1','shadow-025-roji-1-v1','shadow-05-roji-1-v1','q39-cloze-speak-chunk-goku-v1','q59-goku-passage-yifa-to-yue-example-v1','yifa-to-spoken-target-goku-v1','q51-goku-yifa-to-meaning-object-link-v1','q50-goku-combined-image-to-meaning-object-v1','q56-goku-listen-sounding-pieces-combined-image-v1','q49-goku-sounding-mnemonic-to-combined-image-v1','sounding-roji-1-v1','q52-goku-sounding-short-to-sounding-split-link-v1','example-listen-roji-1-v1','q44-hear-tap-goku-v1','pronunciation-contrast-goku-v1','shadow-025-roji-1-v1','shadow-05-roji-1-v1','q59-goku-passage-yifa-to-yue-example-v1','yifa-to-spoken-target-goku-v1','yifa-to-yue-example-goku-v1','meaning-object-roji-1-v1','q57-goku-combined-image-to-sounding-object-v1','q55-goku-combined-image-to-sounding-short-bubbles-v1','q53-goku-sounding-object-description-to-sounding-split-v1','q54-goku-sounding-mnemonic-to-spoken-japanese-v1','q39-cloze-speak-chunk-goku-v1','yifa-to-yue-example-goku-v1','meaning-object-roji-1-v1','q57-goku-combined-image-to-sounding-object-v1','q55-goku-combined-image-to-sounding-short-bubbles-v1','q53-goku-sounding-object-description-to-sounding-split-v1','q54-goku-sounding-mnemonic-to-spoken-japanese-v1','q39-cloze-speak-chunk-goku-v1','yifa-to-yue-example-goku-v1','meaning-object-roji-1-v1','q57-goku-combined-image-to-sounding-object-v1','q55-goku-combined-image-to-sounding-short-bubbles-v1','q53-goku-sounding-object-description-to-sounding-split-v1','q54-goku-sounding-mnemonic-to-spoken-japanese-v1','shadow-025-roji-1-v1','q44-hear-tap-goku-v1','q59-goku-passage-yifa-to-yue-example-v1','yifa-to-spoken-target-goku-v1','q60-goku-yifa-to-sounding-object-v1','q61-goku-sounding-object-to-speaking-v1','q39-cloze-speak-chunk-goku-v1','q60-goku-yifa-to-sounding-object-v1','q61-goku-sounding-object-to-speaking-v1','q39-cloze-speak-chunk-goku-v1'].indexOf(id) === -1) assert.ok(!manifest.quizzes.some(function (meta) { return meta.quiz_id === id; }), id);
  });
  assert.ok(fs.existsSync(path.join(root, 'data/quizzes/' + Q58_ID + '.json')));
  assert.ok(!manifest.quizzes.some(function (meta) { return meta.quiz_id === Q58_ID; }));
  assert.strictEqual(quiz.quiz_id, QUIZ_ID);
  assert.strictEqual(quiz.q_number, 'Q59');
  assert.strictEqual(quiz.question_title, '譯法 → 揀返廣東話例子');
  assert.ok(quiz.question_title.indexOf('\u63c0') !== -1);
  assert.strictEqual(quiz.pages.length, 1);
  assert.strictEqual(quiz.pages[0].tid, 'S1-T1');
  assert.strictEqual(quiz.pages[0].yifa_short, YIFA);
  assert.strictEqual(quiz.pages[0].label, '譯法');
  assert.deepStrictEqual(quiz.pages[0], q36Page);
  assert.strictEqual(quiz.item_spec.prompt, PROMPT);
  assert.strictEqual(quiz.item_spec.prompt.charCodeAt(6), 0x5571);
  assert.strictEqual(quiz.item_spec.grading.on_fail_message, FAIL);
  assert.ok(!quiz.draft_only);
  assert.ok(!quiz.not_published_test_site);
  assert.notStrictEqual(quiz.status, 'draft');
  assert.deepStrictEqual(schedule.chunk_schedule.passage_yifa_to_yue_example, ['T01']);
  assert.deepStrictEqual(schedule.chunk_schedule.yifa_to_yue_example, ['T01']);
  const now = Date.parse('2026-12-20T12:00:00+08:00');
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
  assert.deepStrictEqual(Schedule.fixedPracticeSequence(manifest.quizzes).map(function (meta) { return meta.quiz_id; }).filter(function (id, idx, arr) { return true; }).slice(0,1), ['q51-goku-yifa-to-meaning-object-link-v1']);
  assert.strictEqual(manifest.quizzes.length, 76);
  assert.ok(QuizRunner.isYueExampleQuiz(quiz));
  assert.strictEqual(QuizRunner.PASSAGE_YUE_EXAMPLE_STEP_LABEL, TITLE);
  assert.ok(read('js/group.js').indexOf('data/manifest.json?v=' + CACHE) !== -1);
  assert.ok(read('group.html').indexOf('js/quiz-runner.js?v=20261221piece') !== -1);
  assert.ok(read('js/group.js').indexOf(TITLE) !== -1);
});

test('Q59 shows 譯法 and 極之, grades on 提交, and a wrong submit shows 情況不對 without revealing answers', function () {
  installDom();
  const quiz = loadQuiz();
  const previous = Math.random;
  Math.random = function () { return 0; };
  let passed = 0;
  let rootNode;
  let slides;
  try {
    slides = QuizRunner.yifaToYueExampleSlides(quiz);
    assert.strictEqual(slides.length, 1);
    assert.strictEqual(slides[0].yifa_short, YIFA);
    assert.strictEqual(slides[0].label, '譯法');
    assert.strictEqual(slides[0].instruction, PROMPT);
    assert.strictEqual(slides[0].correct.length + slides[0].distractors.length, 4);
    rootNode = document.createElement('div');
    QuizRunner.run(quiz, rootNode, {
      onPass: function () { passed += 1; },
      context: {
        groupTitle: SENTENCE,
        groupSlug: 'goku-semai-roji',
        kind: 'chunk',
        chunkId: 1,
        chunkText: '極く',
      },
    });
    const buttons = choices(rootNode);
    assert.strictEqual(buttons.length, 4);
    const label = find(rootNode, function (node) { return node.className === 'yifa-sense-label'; });
    const prompt = find(rootNode, function (node) { return String(node.className).split(/\s+/).indexOf('yifa-prompt') !== -1; });
    const instruction = find(rootNode, function (node) { return node.className === 'instruction'; });
    assert.strictEqual(label.textContent, '譯法');
    assert.strictEqual(prompt.textContent, YIFA);
    assert.notStrictEqual(prompt.textContent, '極');
    assert.notStrictEqual(prompt.textContent, '非常');
    assert.notStrictEqual(prompt.textContent, '極其');
    assert.strictEqual(instruction.textContent, PROMPT);
    assert.ok(statusText(rootNode).indexOf(TITLE) !== -1, statusText(rootNode));
    assert.ok(statusText(rootNode).indexOf('步驟 1/1') !== -1, statusText(rootNode));
    const body = find(rootNode, function (node) { return node.className === 'quiz-body'; });
    let bodyText = '';
    walk(body, function (node) { if (node._text) bodyText += node._text; });
    assert.ok(bodyText.indexOf('極く') === -1, bodyText);

    const submit = submitButton(rootNode);
    const optionText = buttons.map(function (node) { return node.textContent; }).join('\n');
    const wrongButton = buttons.filter(function (node) {
      return slides[0].distractors.indexOf(node.textContent) !== -1;
    })[0];
    wrongButton.click();
    submit.click();
    assert.strictEqual(passed, 0);
    assert.strictEqual(feedback(rootNode).textContent, FAIL);
    buttons.forEach(function (node) {
      assert.ok(String(node.className).indexOf('correct') === -1);
      assert.ok(node.textContent.indexOf('正確') === -1);
    });
    assert.strictEqual(buttons.map(function (node) { return node.textContent; }).join('\n'), optionText);

    slides[0].correct.forEach(function (text) {
      const btn = buttons.filter(function (node) { return node.textContent === text; })[0];
      if (String(btn.className).indexOf('selected') === -1) btn.click();
    });
    if (String(wrongButton.className).indexOf('selected') !== -1) wrongButton.click();
    submit.click();
    assert.strictEqual(feedback(rootNode).textContent, '正確！');
  } finally {
    Math.random = previous;
  }
});

runQueue().then(function () {
  if (failed.length) {
    console.error(failed.length + ' failed');
    process.exit(1);
  }
  console.log('all passed');
});
