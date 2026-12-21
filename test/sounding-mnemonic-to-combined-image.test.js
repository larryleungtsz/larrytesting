/**
 * Q49 sounding mnemonic → combined image for 極く.
 * Two prompts on one unmarked combined image. Each tap uses that
 * prompt's own hotspot. The 哥 rectangle contains the 拳 rectangle.
 * pronunciation-contrast-aru-v1 stays. Q47 stays on disk and off the list.
 *   node test/sounding-mnemonic-to-combined-image.test.js
 */
'use strict';

const assert = require('assert');
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const QuizRunner = require(path.join(root, 'js/quiz-runner.js'));
const Schedule = require(path.join(root, 'js/schedule.js'));

const QUIZ_ID = 'q49-goku-sounding-mnemonic-to-combined-image-v1';
const Q47_ID = 'q47-goku-native-meaning-to-meaning-object-v1';
const CACHE = '20261221semai';
const SENTENCE = '極く狭い路地の奥にひっそりとある店で、少しでも気を抜くと見落としてしまう。';
const INSTRUCTION = '請點圖中相應既物件';
const PROMPT_GO = '綠色尖耳哥布林';
const PROMPT_FIST = '超巨型綠色拳頭';
const OK_MARK = '啱';
const NEXT_LABEL = '下一題';
const FAIL = '錯咗';
const IMAGE = 'https://raw.githubusercontent.com/larryleungtsz/flashcard-app/9bb9cbac845d0da464e3e275835569e4dcc6cc10/images/goku-combined-v1.jpeg';
const GO = { left: 52.33, top: 5.73, width: 38.37, height: 93.75 };
const FIST = { left: 63.37, top: 5.73, width: 27.33, height: 43.75 };
const MEANING = { left: 23.84, top: 0.0, width: 28.2, height: 84.9 };
const Q50_ID = 'q50-goku-combined-image-to-meaning-object-v1';
const Q51_ID = 'q51-goku-yifa-to-meaning-object-link-v1';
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
  const timers = [];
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
    if (name === 'src') this.src = this.attributes[name];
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
  Node.prototype.removeEventListener = function () {};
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
  global.document = {
    createElement: function (tag) { return new Node(tag); },
    body: new Node('body'),
  };
  global.setTimeout = function (fn, ms) {
    const item = { fn: fn, ms: ms, cleared: false };
    timers.push(item);
    return item;
  };
  global.clearTimeout = function (id) {
    if (id) id.cleared = true;
  };
  global.__q49Timers = timers;
}

function flush(ms) {
  (global.__q49Timers || []).slice().forEach(function (item) {
    if (item.cleared) return;
    if (ms != null && item.ms !== ms) return;
    item.cleared = true;
    item.fn();
  });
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

function visibleText(rootNode) {
  const parts = [];
  walk(rootNode, function (node) {
    if (node._text) parts.push(node._text);
  });
  return parts.join('\n');
}

function tap(img, x, y) {
  (img.listeners.click || []).slice().forEach(function (fn) {
    fn({ clientX: x, clientY: y, preventDefault: function () {} });
  });
}

function mount() {
  installDom();
  const host = document.createElement('div');
  const passed = { n: 0 };
  const failedN = { n: 0 };
  QuizRunner.run(loadQuiz(), host, {
    context: {
      groupTitle: SENTENCE,
      groupSlug: 'goku-semai-roji',
      kind: 'chunk',
      chunkId: 1,
      chunkText: '極く',
    },
    onPass: function () { passed.n += 1; },
    onFail: function () { failedN.n += 1; },
  });
  const img = find(host, function (node) { return node.tagName === 'IMG'; });
  const feedback = find(host, function (node) {
    return node.className && String(node.className).indexOf('quiz-feedback') !== -1;
  });
  return { host: host, img: img, feedback: feedback, passed: passed, failedN: failedN };
}

function hints(host) {
  return findAll(host, function (node) {
    return node.className && String(node.className).indexOf('hotspot-hint') !== -1;
  });
}

test('極く Q49 stays on disk and off the practice group beside Q54', function () {
  const manifest = JSON.parse(read('data/manifest.json'));
  const schedule = JSON.parse(read('data/schedule.json'));
  const groups = JSON.parse(read('data/groups.json'));
  const quiz = loadQuiz();
  assert.strictEqual(groups.groups[0].slug, 'goku-semai-roji');
  assert.deepStrictEqual(manifest.quizzes.map(function (meta) { return meta.quiz_id; }), MANIFEST_IDS);
  assert.ok(fs.existsSync(path.join(root, 'data/quizzes/' + Q47_ID + '.json')));
  assert.ok(!manifest.quizzes.some(function (meta) {
    return meta.quiz_id === Q47_ID || meta.objective === 'native_meaning_to_meaning_object';
  }));
  assert.ok(fs.existsSync(path.join(root, 'data/quizzes/' + QUIZ_ID + '.json')));
  assert.ok(manifest.quizzes.some(function (meta) {
    return meta.quiz_id === QUIZ_ID && meta.objective === 'sounding_mnemonic_to_combined_image';
  }));
  const row = manifest.quizzes[0];
  assert.strictEqual(row.quiz_id, 'q51-goku-yifa-to-meaning-object-link-v1');
  assert.strictEqual(row.objective, 'yifa_to_meaning_object_link');
  assert.strictEqual(row.chunk_id, 1);
  assert.strictEqual(row.file, 'data/quizzes/q51-goku-yifa-to-meaning-object-link-v1.json');
  assert.strictEqual(quiz.q_number, 'Q49');
  assert.strictEqual(quiz.question_number, 49);
  assert.strictEqual(quiz.official_objective_id, null);
  assert.strictEqual(quiz.title, 'Sounding Mnemonic → Combined Image');
  assert.strictEqual(quiz.direction, 'Sounding Mnemonic → Combined Image');
  assert.strictEqual(quiz.instruction, INSTRUCTION);
  assert.strictEqual(quiz.image, IMAGE);
  assert.strictEqual(quiz.image_size.width, 2752);
  assert.strictEqual(quiz.image_size.height, 1536);
  assert.strictEqual(quiz.chunk.text, '極く');
  assert.strictEqual(quiz.prompts.length, 2);
  assert.strictEqual(quiz.prompts[0].prompt, PROMPT_GO);
  assert.strictEqual(quiz.prompts[0].sounding, '哥');
  assert.strictEqual(quiz.prompts[0].show_sounding, false);
  assert.deepStrictEqual(quiz.prompts[0].hotspot.left, GO.left);
  assert.deepStrictEqual(quiz.prompts[0].hotspot.top, GO.top);
  assert.deepStrictEqual(quiz.prompts[0].hotspot.width, GO.width);
  assert.deepStrictEqual(quiz.prompts[0].hotspot.height, GO.height);
  assert.strictEqual(quiz.prompts[0].on_correct_message, OK_MARK);
  assert.strictEqual(quiz.prompts[1].prompt, PROMPT_FIST);
  assert.strictEqual(quiz.prompts[1].sounding, '拳');
  assert.strictEqual(quiz.prompts[1].on_correct_message, OK_MARK);
  assert.deepStrictEqual(quiz.prompts[1].hotspot.left, FIST.left);
  assert.deepStrictEqual(quiz.meaning_hotspot.role, 'not_a_target');
  assert.deepStrictEqual(quiz.meaning_hotspot.hotspot.left, MEANING.left);
  assert.strictEqual(quiz.grading.on_fail_message, FAIL);
  assert.strictEqual(quiz.not_written_to_notion, true);
  assert.strictEqual(quiz.not_written_to_lucid, true);
  assert.strictEqual(quiz.not_written_to_miro, true);
  assert.deepStrictEqual(schedule.chunk_schedule.sounding_mnemonic_to_combined_image, ['T01']);
  assert.ok(!schedule.passage_schedule.sounding_mnemonic_to_combined_image);
  assert.ok(!schedule.sentence_schedule.sounding_mnemonic_to_combined_image);
  assert.deepStrictEqual(schedule.chunk_schedule.native_meaning_to_meaning_object, ['T01']);
  const now = Date.parse('2026-12-18T12:00:00+08:00');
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
  const q49Files = fs.readdirSync(path.join(root, 'data/quizzes')).filter(function (name) {
    return name.indexOf('q49-') === 0;
  });
  assert.deepStrictEqual(q49Files.slice().sort(), [QUIZ_ID + '.json', 'q49-semai-sounding-mnemonic-to-combined-image-v1.json', 'q49-rojino-sounding-mnemonic-to-combined-image-v1.json', 'q49-okuni-sounding-mnemonic-to-combined-image-v1.json'].sort());
  assert.ok(read('js/group.js').indexOf('data/manifest.json?v=' + CACHE) !== -1);
  assert.ok(read('js/group.js').indexOf("file.indexOf('q49-goku-sounding-mnemonic-to-combined-image-') !== -1") !== -1);
  assert.ok(read('group.html').indexOf('js/quiz-runner.js?v=20261221piece') !== -1);
  assert.ok(read('index.html').indexOf('js/app.js?v=20261221okuni') !== -1);
  const how = read('README.md').split('\n').filter(function (line) {
    return line.indexOf('Q49 `' + QUIZ_ID + '`') === 0;
  });
  assert.strictEqual(how.length, 1);
  assert.ok(how[0].indexOf(INSTRUCTION) !== -1);
  assert.ok(how[0].indexOf(PROMPT_GO) !== -1);
  assert.ok(how[0].indexOf(PROMPT_FIST) !== -1);
  assert.ok(how[0].indexOf(OK_MARK) !== -1);
  assert.ok(how[0].indexOf(NEXT_LABEL) !== -1);
  assert.ok(how[0].indexOf('唔會自動') !== -1);
  assert.ok(how[0].indexOf(FAIL) !== -1);
  assert.ok(how[0].indexOf(CACHE) !== -1);
  assert.ok(how[0].indexOf('暫時下架') !== -1);
});

test('overlap uses only the current prompt hotspot', function () {
  const fist = { x: 77.035, y: 27.605 };
  const goblinOnly = { x: 55, y: 30 };
  const thermometer = { x: 38, y: 40 };
  const outside = { x: 10, y: 10 };
  const goEdge = { x: GO.left, y: GO.top };
  assert.strictEqual(QuizRunner.gradeCombinedImageTap(fist, GO), true);
  assert.strictEqual(QuizRunner.gradeCombinedImageTap(fist, FIST), true);
  assert.strictEqual(QuizRunner.gradeCombinedImageTap(goblinOnly, GO), true);
  assert.strictEqual(QuizRunner.gradeCombinedImageTap(goblinOnly, FIST), false);
  assert.strictEqual(QuizRunner.gradeCombinedImageTap(thermometer, GO), false);
  assert.strictEqual(QuizRunner.gradeCombinedImageTap(thermometer, FIST), false);
  assert.strictEqual(QuizRunner.gradeCombinedImageTap(thermometer, MEANING), true);
  assert.strictEqual(QuizRunner.gradeCombinedImageTap(outside, GO), false);
  assert.strictEqual(QuizRunner.gradeCombinedImageTap(outside, FIST), false);
  assert.strictEqual(QuizRunner.gradeCombinedImageTap(goEdge, GO), true);
  const slides = QuizRunner.soundingMnemonicCombinedSlides(loadQuiz());
  assert.strictEqual(slides.length, 1);
  assert.strictEqual(slides[0].prompts[0].prompt, PROMPT_GO);
  assert.strictEqual(slides[0].prompts[1].prompt, PROMPT_FIST);
  assert.ok(!slides[0].prompts.some(function (item) { return item.sounding; }));
  assert.ok(!slides[0].meaning_hotspot);
});

test('the question shows only the short description on an unmarked image', function () {
  const view = mount();
  const text = visibleText(view.host);
  assert.ok(text.indexOf(INSTRUCTION) !== -1, text);
  assert.ok(text.indexOf(PROMPT_GO) !== -1, text);
  assert.ok(text.indexOf(PROMPT_FIST) === -1, text);
  assert.ok(text.indexOf('哥 =') === -1, text);
  assert.ok(text.indexOf('拳 =') === -1, text);
  assert.ok(text.indexOf(SENTENCE) === -1, text);
  assert.ok(text.indexOf('極く') === -1, text);
  assert.strictEqual(findAll(view.host, function (node) {
    return node._text === '哥' || node._text === '拳';
  }).length, 0);
  assert.strictEqual(view.img.getAttribute('src'), IMAGE);
  assert.strictEqual(hints(view.host).length, 0);
  assert.strictEqual(findAll(view.host, function (node) {
    return node.tagName === 'BUTTON' && node._text && node._text.indexOf('下一題') !== -1;
  }).length, 0);
  const report = QuizRunner.formatReport(loadQuiz(), {
    groupTitle: SENTENCE,
    groupSlug: 'goku-semai-roji',
    kind: 'chunk',
    chunkId: 1,
    chunkText: '極く',
  });
  assert.ok(report.indexOf('極く') === -1, report);
  assert.ok(report.indexOf(SENTENCE) === -1, report);
  assert.ok(report.indexOf('Sounding Mnemonic → Combined Image') !== -1, report);
});

function nextButtons(host) {
  return findAll(host, function (node) {
    return node.tagName === 'BUTTON' && node._text === NEXT_LABEL;
  });
}

function correctBoxes(host) {
  return findAll(host, function (node) {
    return node.className && String(node.className).indexOf('q49-correct-box') !== -1;
  });
}

test('a correct first tap keeps the goblin box until 下一題', function () {
  const view = mount();
  tap(view.img, 77.035, 27.605);
  assert.strictEqual(view.feedback.textContent, '');
  assert.strictEqual(view.passed.n, 0);
  assert.ok(visibleText(view.host).indexOf(PROMPT_GO) !== -1);
  assert.ok(visibleText(view.host).indexOf(PROMPT_FIST) === -1);
  const mark = find(view.host, function (node) {
    return node.className && String(node.className).indexOf('q49-ok-line') !== -1;
  });
  assert.strictEqual(mark.textContent, OK_MARK);
  const button = nextButtons(view.host);
  assert.strictEqual(button.length, 1);
  const box = correctBoxes(view.host);
  assert.strictEqual(box.length, 1);
  assert.strictEqual(box[0].style.left, GO.left + '%');
  assert.strictEqual(box[0].style.top, GO.top + '%');
  assert.strictEqual(box[0].style.width, GO.width + '%');
  assert.strictEqual(box[0].style.height, GO.height + '%');
  assert.strictEqual(hints(view.host).length, 0);
  tap(view.img, 10, 10);
  assert.strictEqual(view.passed.n, 0);
  assert.ok(visibleText(view.host).indexOf(PROMPT_GO) !== -1);
  assert.strictEqual(correctBoxes(view.host).length, 1);
  flush(QuizRunner.COMBINED_IMAGE_REVEAL_MS);
  assert.ok(visibleText(view.host).indexOf(PROMPT_GO) !== -1);
  assert.strictEqual(view.passed.n, 0);
  button[0].click();
  assert.strictEqual(view.passed.n, 0);
  assert.ok(visibleText(view.host).indexOf(PROMPT_FIST) !== -1);
  assert.ok(visibleText(view.host).indexOf(PROMPT_GO) === -1);
  assert.strictEqual(correctBoxes(view.host).length, 0);
  assert.strictEqual(hints(view.host).length, 0);
  assert.strictEqual(nextButtons(view.host).length, 0);
  assert.strictEqual(find(view.host, function (node) {
    return node.className && String(node.className).indexOf('q49-ok-line') !== -1;
  }), null);
});

test('the second prompt ignores the goblin body and accepts only the fist', function () {
  const view = mount();
  tap(view.img, 77.035, 27.605);
  nextButtons(view.host)[0].click();
  tap(view.img, 55, 30);
  assert.strictEqual(view.feedback.textContent, FAIL);
  assert.ok(view.feedback.className.indexOf('q49-fail') !== -1);
  assert.ok(view.feedback.className.indexOf('q42-fail') !== -1);
  assert.strictEqual(view.failedN.n, 1);
  assert.strictEqual(view.passed.n, 0);
  const box = hints(view.host);
  assert.strictEqual(box.length, 1);
  assert.strictEqual(box[0].style.left, FIST.left + '%');
  assert.strictEqual(box[0].style.width, FIST.width + '%');
  tap(view.img, 77.035, 27.605);
  assert.strictEqual(view.feedback.textContent, FAIL);
  assert.strictEqual(hints(view.host).length, 1);
  flush(QuizRunner.COMBINED_IMAGE_REVEAL_MS);
  assert.strictEqual(hints(view.host).length, 0);
  assert.strictEqual(view.feedback.textContent, '');
  assert.ok(visibleText(view.host).indexOf(PROMPT_FIST) !== -1);
  tap(view.img, 77.035, 27.605);
  assert.strictEqual(view.feedback.textContent, '');
  assert.strictEqual(view.passed.n, 0);
  const kept = correctBoxes(view.host);
  assert.strictEqual(kept.length, 1);
  assert.strictEqual(kept[0].style.left, FIST.left + '%');
  assert.strictEqual(kept[0].style.width, FIST.width + '%');
  assert.strictEqual(kept[0].style.height, FIST.height + '%');
  const mark = find(view.host, function (node) {
    return node.className && String(node.className).indexOf('q49-ok-line') !== -1;
  });
  assert.strictEqual(mark.textContent, OK_MARK);
  const button = nextButtons(view.host);
  assert.strictEqual(button.length, 1);
  assert.ok(visibleText(view.host).indexOf('正確') === -1);
  button[0].click();
  assert.strictEqual(view.passed.n, 1);
});

test('the thermometer is wrong for the goblin prompt and the outline is the goblin box', function () {
  const view = mount();
  tap(view.img, 38, 40);
  assert.strictEqual(view.feedback.textContent, FAIL);
  const box = hints(view.host)[0];
  assert.strictEqual(box.style.left, GO.left + '%');
  assert.strictEqual(box.style.top, GO.top + '%');
  assert.strictEqual(box.style.width, GO.width + '%');
  assert.strictEqual(box.style.height, GO.height + '%');
  assert.notStrictEqual(box.style.left, MEANING.left + '%');
  flush(QuizRunner.COMBINED_IMAGE_REVEAL_MS);
  assert.strictEqual(hints(view.host).length, 0);
  tap(view.img, 10, 10);
  assert.strictEqual(view.feedback.textContent, FAIL);
  assert.strictEqual(view.passed.n, 0);
  assert.ok(visibleText(view.host).indexOf(PROMPT_GO) !== -1);
});

runQueue().then(function () {
  if (failed.length) {
    console.error(failed.length + ' failed');
    process.exit(1);
  }
  console.log('all ok');
});
