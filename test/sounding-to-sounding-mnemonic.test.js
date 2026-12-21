/**
 * Q42 sounding_to_sounding_mnemonic on the test site.
 * Ten chunks, 極く through 見落としてしまう, three slides each. Separate from Q6.
 * Temporarily off the practice group: JSON and the runner stay, the manifest does not.
 * Q39, Q40, and Q41 stay on disk and stay off the manifest.
 *   node test/sounding-to-sounding-mnemonic.test.js
 */
'use strict';

const assert = require('assert');
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const QuizRunner = require(path.join(root, 'js/quiz-runner.js'));
const Schedule = require(path.join(root, 'js/schedule.js'));

const QUIZ_ID = 'q42-sounding-to-sounding-mnemonic-goku-v1';
const AUDIO = 'https://raw.githubusercontent.com/larryleungtsz/flashcard-app/03207c8ba3aaf48c0dc161abdc69d9c595a8fae0/audio/chunk-goku.mp3';
const PALACE = 'https://raw.githubusercontent.com/larryleungtsz/flashcard-app/main/images/palace-roji.png';
const GOKU_IMAGE = 'https://raw.githubusercontent.com/larryleungtsz/flashcard-app/9bb9cbac845d0da464e3e275835569e4dcc6cc10/images/goku-combined-v1.jpeg';
const ARU_IMAGE = 'https://raw.githubusercontent.com/larryleungtsz/flashcard-app/2547574ef92cd0cb0258e42a6d2847a147ab81c5/images/aru-combined.jpg';
const SENTENCE = '極く狭い路地の奥にひっそりとある店で、少しでも気を抜くと見落としてしまう。';
const CACHE = '20261216q7step';
const PREVIOUS_CACHE = '20261212q42off';
const CHUNK_NAMES = ['極く', '狭い', '路地の', '奥に', 'ひっそりと', 'ある', '店で', '少しでも', '気を抜くと', '見落としてしまう'];
const Q39 = [
  'q39-cloze-speak-chunk-goku-v1',
  'q39-cloze-speak-chunk-semai-v1',
  'q39-cloze-speak-chunk-rojino-v1',
  'q39-cloze-speak-chunk-okuni-v1',
  'q39-cloze-speak-chunk-hissorito-v1',
  'q39-cloze-speak-chunk-aru-v1',
  'q39-cloze-speak-chunk-misede-v1',
  'q39-cloze-speak-chunk-sukoshidemo-v1',
  'q39-cloze-speak-chunk-kiwonukuto-v1',
  'q39-cloze-speak-chunk-miotoshiteshimau-v1',
];
const Q40 = [
  'q40-goku-mixed-chunk-meaning-v1',
  'q40-semai-mixed-chunk-meaning-v1',
  'q40-rojino-mixed-chunk-meaning-v1',
  'q40-okuni-mixed-chunk-meaning-v1',
  'q40-hissorito-mixed-chunk-meaning-v1',
  'q40-aru-mixed-chunk-meaning-v1',
  'q40-misede-mixed-chunk-meaning-v1',
  'q40-sukoshidemo-mixed-chunk-meaning-v1',
  'q40-kiwonukuto-mixed-chunk-meaning-v1',
  'q40-miotoshiteshimau-mixed-chunk-meaning-v1',
];
const Q41 = [
  'q41-sounding-to-meaning-goku-v1',
  'q41-sounding-to-meaning-semai-v1',
  'q41-sounding-to-meaning-rojino-v1',
  'q41-sounding-to-meaning-okuni-v1',
  'q41-sounding-to-meaning-hissorito-v1',
  'q41-sounding-to-meaning-aru-v1',
  'q41-sounding-to-meaning-misede-v1',
  'q41-sounding-to-meaning-sukoshidemo-v1',
  'q41-sounding-to-meaning-kiwonukuto-v1',
  'q41-sounding-to-meaning-miotoshiteshimau-v1',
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
    this.playCalls = 0;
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
      fn({ type: 'click', clientX: 0, clientY: 0, preventDefault: function () {} });
    });
  };
  Node.prototype.clickAt = function (x, y) {
    (this.listeners.click || []).slice().forEach(function (fn) {
      fn({ type: 'click', clientX: x, clientY: y, preventDefault: function () {} });
    });
  };
  Node.prototype.getBoundingClientRect = function () {
    return { left: 0, top: 0, width: 100, height: 100, right: 100, bottom: 100 };
  };
  Node.prototype.play = function () {
    this.playCalls += 1;
    return { then: function (ok) { if (ok) ok(); } };
  };
  Node.prototype.pause = function () { this.paused = true; };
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

function texts(rootNode) {
  const out = [];
  walk(rootNode, function (node) {
    if (node._text) out.push(node._text);
  });
  return out;
}

function joined(rootNode) {
  return texts(rootNode).join('\n');
}

function buttons(rootNode) {
  return findAll(rootNode, function (node) { return node.tagName === 'BUTTON'; });
}

function images(rootNode) {
  return findAll(rootNode, function (node) { return node.tagName === 'IMG'; });
}

function buttonByText(rootNode, text) {
  return buttons(rootNode).filter(function (node) { return node.textContent === text; })[0] || null;
}

function assertNoChunkNames(rootNode) {
  const blob = joined(rootNode);
  CHUNK_NAMES.forEach(function (name) {
    assert.strictEqual(blob.indexOf(name), -1, name);
  });
  images(rootNode).forEach(function (img) {
    assert.strictEqual(img.alt || '', '');
    assert.strictEqual(img.getAttribute('alt') || '', '');
    assert.ok(!img.title);
  });
}

function runQuiz(quiz, hooks) {
  installDom();
  const host = global.document.createElement('div');
  const passed = { n: 0 };
  QuizRunner.run(quiz, host, Object.assign({
    context: {
      groupTitle: SENTENCE,
      groupSlug: 'goku-semai-roji',
      kind: 'chunk',
      chunkId: 1,
      chunkText: '極く',
    },
    onPass: function () { passed.n += 1; },
  }, hooks || {}));
  return { host: host, passed: passed };
}

test('published 極く quiz keeps the locked slides and stays off the practice group', function () {
  const quiz = loadQuiz();
  const manifest = JSON.parse(read('data/manifest.json'));
  const schedule = JSON.parse(read('data/schedule.json'));
  assert.strictEqual(quiz.quiz_id, QUIZ_ID);
  assert.strictEqual(quiz.q_number, 'Q42');
  assert.strictEqual(quiz.question_title, 'Sounding → Sounding Mnemonic');
  assert.strictEqual(quiz.objective, 'sounding_to_sounding_mnemonic');
  assert.strictEqual(quiz.chunk.text, '極く');
  assert.strictEqual(quiz.chunk.id, 1);
  assert.strictEqual(quiz.unit, 'one_chunk_one_question');
  assert.strictEqual(quiz.slides.length, 3);
  assert.strictEqual(quiz.slides[0].type, 'audio_listen');
  assert.strictEqual(quiz.slides[0].instruction, '');
  assert.strictEqual(quiz.slides[0].audio, AUDIO);
  assert.strictEqual(quiz.slides[0].rate, 1);
  assert.strictEqual(quiz.slides[0].self_check, false);
  assert.strictEqual(quiz.slides[0].show_sounding, false);
  assert.strictEqual(quiz.slides[0].show_chunk_text, false);
  assert.strictEqual(quiz.slides[0].button, '記住咗');
  assert.strictEqual(quiz.slides[1].instruction, '揀啱圖');
  assert.strictEqual(quiz.slides[1].type, 'select_image');
  assert.strictEqual(quiz.slides[1].shuffle, true);
  assert.strictEqual(quiz.slides[1].option_count_fixed, false);
  assert.strictEqual(quiz.slides[1].order_fixed, false);
  assert.strictEqual(quiz.slides[1].check_timing, 'immediate_on_select');
  assert.strictEqual(quiz.slides[1].submit_button, false);
  assert.strictEqual(quiz.slides[1].grading.on_fail_message, '唔啱');
  assert.strictEqual(quiz.slides[1].grading.on_fail_allow_retry, true);
  assert.strictEqual(quiz.slides[1].grading.on_fail_do_not_reveal_answer, true);
  assert.strictEqual(quiz.slides[1].options.length, 10);
  assert.strictEqual(quiz.slides[1].correct, GOKU_IMAGE);
  const correct = quiz.slides[1].options.filter(function (opt) { return opt.correct === true; });
  assert.strictEqual(correct.length, 1);
  assert.strictEqual(correct[0].chunk, '極く');
  assert.strictEqual(correct[0].image, GOKU_IMAGE);
  assert.ok(quiz.slides[1].options.some(function (opt) {
    return opt.chunk === 'ある' && opt.image === ARU_IMAGE && opt.correct === false;
  }));
  assert.strictEqual(quiz.slides[2].instruction, '喺圖點啱位');
  assert.strictEqual(quiz.slides[2].type, 'tap');
  assert.strictEqual(quiz.slides[2].image, PALACE);
  assert.strictEqual(quiz.slides[2].check_timing, 'immediate_on_tap');
  assert.strictEqual(quiz.slides[2].submit_button, false);
  assert.deepStrictEqual(quiz.slides[2].hotspot, {
    left: 5,
    top: 5,
    width: 15,
    height: 94,
    unit: 'percent',
  });
  assert.strictEqual(quiz.slides[2].grading.on_fail_message, '唔啱');
  assert.strictEqual(quiz.feedback.wrong_message, '唔啱');
  const slides = QuizRunner.soundingToMnemonicSlides(quiz);
  assert.strictEqual(slides.length, 3);
  assert.strictEqual(slides[0].instruction, '');
  assert.strictEqual(slides[0].rate, 1);
  assert.strictEqual(slides[0].self_check, false);
  assert.strictEqual(slides[0].audio, AUDIO);
  assert.ok(!Object.prototype.hasOwnProperty.call(slides[0], 'text'));
  assert.strictEqual(slides[1].instruction, '揀啱圖');
  assert.strictEqual(slides[1].correct, GOKU_IMAGE);
  assert.strictEqual(slides[1].distractors.length, 9);
  assert.ok(slides[1].distractors.indexOf(ARU_IMAGE) !== -1);
  assert.ok(slides[1].distractors.indexOf(GOKU_IMAGE) === -1);
  assert.strictEqual(slides[2].instruction, '喺圖點啱位');
  assert.strictEqual(slides[2].image, PALACE);
  assert.strictEqual(slides[2].hotspot.left, 5);
  assert.strictEqual(slides[2].hotspot.width, 15);
  const short = JSON.parse(JSON.stringify(quiz));
  short.slides[1].options = short.slides[1].options.slice(0, 3);
  const shortSlides = QuizRunner.soundingToMnemonicSlides(short);
  assert.strictEqual(shortSlides[1].distractors.length + 1, 3);
  assert.deepStrictEqual(schedule.chunk_schedule.sounding_to_sounding_mnemonic, ['T01']);
  assert.ok(!schedule.passage_schedule.sounding_to_sounding_mnemonic);
  assert.ok(!schedule.sentence_schedule.sounding_to_sounding_mnemonic);
  assert.ok(fs.existsSync(path.join(root, 'data/quizzes/' + QUIZ_ID + '.json')));
  [
    QUIZ_ID,
    'q42-sounding-to-sounding-mnemonic-semai-v1',
    'q42-sounding-to-sounding-mnemonic-rojino-v1',
    'q42-sounding-to-sounding-mnemonic-okuni-v1',
    'q42-sounding-to-sounding-mnemonic-hissorito-v1',
    'q42-sounding-to-sounding-mnemonic-aru-v1',
    'q42-sounding-to-sounding-mnemonic-misede-v1',
    'q42-sounding-to-sounding-mnemonic-sukoshidemo-v1',
    'q42-sounding-to-sounding-mnemonic-kiwonukuto-v1',
    'q42-sounding-to-sounding-mnemonic-miotoshiteshimau-v1',
  ].concat(Q39, Q40, Q41).forEach(function (id) {
    assert.ok(fs.existsSync(path.join(root, 'data/quizzes/' + id + '.json')), id);
    if (['q51-goku-yifa-to-meaning-object-link-v1','q50-goku-combined-image-to-meaning-object-v1','q56-goku-listen-sounding-pieces-combined-image-v1','q49-goku-sounding-mnemonic-to-combined-image-v1','sounding-roji-1-v1','q52-goku-sounding-short-to-sounding-split-link-v1','example-listen-roji-1-v1','q44-hear-tap-goku-v1','pronunciation-contrast-goku-v1','shadow-025-roji-1-v1','shadow-05-roji-1-v1','q59-goku-passage-yifa-to-yue-example-v1','yifa-to-spoken-target-goku-v1','yifa-to-yue-example-goku-v1','q51-goku-yifa-to-meaning-object-link-v1','meaning-object-roji-1-v1','q50-goku-combined-image-to-meaning-object-v1','q57-goku-combined-image-to-sounding-object-v1','q56-goku-listen-sounding-pieces-combined-image-v1','q55-goku-combined-image-to-sounding-short-bubbles-v1','q49-goku-sounding-mnemonic-to-combined-image-v1','q53-goku-sounding-object-description-to-sounding-split-v1','sounding-roji-1-v1','q52-goku-sounding-short-to-sounding-split-link-v1','q54-goku-sounding-mnemonic-to-spoken-japanese-v1','example-listen-roji-1-v1','q44-hear-tap-goku-v1','pronunciation-contrast-goku-v1','shadow-025-roji-1-v1','shadow-05-roji-1-v1','q39-cloze-speak-chunk-goku-v1','q59-goku-passage-yifa-to-yue-example-v1','yifa-to-spoken-target-goku-v1','q51-goku-yifa-to-meaning-object-link-v1','q50-goku-combined-image-to-meaning-object-v1','q56-goku-listen-sounding-pieces-combined-image-v1','q49-goku-sounding-mnemonic-to-combined-image-v1','sounding-roji-1-v1','q52-goku-sounding-short-to-sounding-split-link-v1','example-listen-roji-1-v1','q44-hear-tap-goku-v1','pronunciation-contrast-goku-v1','shadow-025-roji-1-v1','shadow-05-roji-1-v1','q59-goku-passage-yifa-to-yue-example-v1','yifa-to-spoken-target-goku-v1','yifa-to-yue-example-goku-v1','meaning-object-roji-1-v1','q57-goku-combined-image-to-sounding-object-v1','q55-goku-combined-image-to-sounding-short-bubbles-v1','q53-goku-sounding-object-description-to-sounding-split-v1','q54-goku-sounding-mnemonic-to-spoken-japanese-v1','q39-cloze-speak-chunk-goku-v1','yifa-to-yue-example-goku-v1','meaning-object-roji-1-v1','q57-goku-combined-image-to-sounding-object-v1','q55-goku-combined-image-to-sounding-short-bubbles-v1','q53-goku-sounding-object-description-to-sounding-split-v1','q54-goku-sounding-mnemonic-to-spoken-japanese-v1','q39-cloze-speak-chunk-goku-v1','yifa-to-yue-example-goku-v1','meaning-object-roji-1-v1','q57-goku-combined-image-to-sounding-object-v1','q55-goku-combined-image-to-sounding-short-bubbles-v1','q53-goku-sounding-object-description-to-sounding-split-v1','q54-goku-sounding-mnemonic-to-spoken-japanese-v1','shadow-025-roji-1-v1','q44-hear-tap-goku-v1','q59-goku-passage-yifa-to-yue-example-v1','yifa-to-spoken-target-goku-v1','q60-goku-yifa-to-sounding-object-v1','q61-goku-sounding-object-to-speaking-v1','q39-cloze-speak-chunk-goku-v1','q60-goku-yifa-to-sounding-object-v1','q61-goku-sounding-object-to-speaking-v1','q39-cloze-speak-chunk-goku-v1'].indexOf(id) === -1) assert.ok(!manifest.quizzes.some(function (meta) { return meta.quiz_id === id; }), id);
  });
  assert.ok(!manifest.quizzes.some(function (meta) { return meta.objective === 'sounding_to_sounding_mnemonic'; }));
  assert.strictEqual(manifest.quizzes.length, 76);
  assert.strictEqual(manifest.quizzes[0].quiz_id, 'q51-goku-yifa-to-meaning-object-link-v1');
  assert.ok(manifest.quizzes.some(function (meta) {
    return meta.objective === 'cloze_speak_chunk' && meta.quiz_id === 'q39-cloze-speak-chunk-goku-v1';
  }));
  assert.ok(!manifest.quizzes.some(function (meta) {
    return meta.objective === 'mixed_stem_to_chunk_meaning' ||
      meta.objective === 'sounding_to_meaning';
  }));
  assert.ok(manifest.quizzes.some(function (meta) {
    return meta.objective === 'tone_shadowing_05' && meta.quiz_id === 'shadow-05-roji-1-v1';
  }));
  const now = Date.parse('2026-12-12T04:00:00.000Z');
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
    const presented = Schedule.fixedPracticeSequence(manifest.quizzes);
  assert.deepStrictEqual(presented.map(function (meta) { return meta.quiz_id; }), ['q51-goku-yifa-to-meaning-object-link-v1', 'q50-goku-combined-image-to-meaning-object-v1', 'q56-goku-listen-sounding-pieces-combined-image-v1', 'q49-goku-sounding-mnemonic-to-combined-image-v1', 'sounding-roji-1-v1', 'q52-goku-sounding-short-to-sounding-split-link-v1', 'example-listen-roji-1-v1', 'q44-hear-tap-goku-v1', 'pronunciation-contrast-goku-v1', 'shadow-025-roji-1-v1', 'shadow-05-roji-1-v1', 'q59-goku-passage-yifa-to-yue-example-v1', 'yifa-to-spoken-target-goku-v1', 'yifa-to-yue-example-goku-v1', 'q51-goku-yifa-to-meaning-object-link-v1', 'meaning-object-roji-1-v1', 'q50-goku-combined-image-to-meaning-object-v1', 'q57-goku-combined-image-to-sounding-object-v1', 'q56-goku-listen-sounding-pieces-combined-image-v1', 'q55-goku-combined-image-to-sounding-short-bubbles-v1', 'q49-goku-sounding-mnemonic-to-combined-image-v1', 'q53-goku-sounding-object-description-to-sounding-split-v1', 'sounding-roji-1-v1', 'q52-goku-sounding-short-to-sounding-split-link-v1', 'q54-goku-sounding-mnemonic-to-spoken-japanese-v1', 'example-listen-roji-1-v1', 'q44-hear-tap-goku-v1', 'pronunciation-contrast-goku-v1', 'shadow-025-roji-1-v1', 'shadow-05-roji-1-v1', 'q39-cloze-speak-chunk-goku-v1', 'q59-goku-passage-yifa-to-yue-example-v1', 'yifa-to-spoken-target-goku-v1', 'q51-goku-yifa-to-meaning-object-link-v1', 'q50-goku-combined-image-to-meaning-object-v1', 'q56-goku-listen-sounding-pieces-combined-image-v1', 'q49-goku-sounding-mnemonic-to-combined-image-v1', 'sounding-roji-1-v1', 'q52-goku-sounding-short-to-sounding-split-link-v1', 'example-listen-roji-1-v1', 'q44-hear-tap-goku-v1', 'pronunciation-contrast-goku-v1', 'shadow-025-roji-1-v1', 'shadow-05-roji-1-v1', 'q59-goku-passage-yifa-to-yue-example-v1', 'yifa-to-spoken-target-goku-v1', 'yifa-to-yue-example-goku-v1', 'meaning-object-roji-1-v1', 'q57-goku-combined-image-to-sounding-object-v1', 'q55-goku-combined-image-to-sounding-short-bubbles-v1', 'q53-goku-sounding-object-description-to-sounding-split-v1', 'q54-goku-sounding-mnemonic-to-spoken-japanese-v1', 'q39-cloze-speak-chunk-goku-v1', 'yifa-to-yue-example-goku-v1', 'meaning-object-roji-1-v1', 'q57-goku-combined-image-to-sounding-object-v1', 'q55-goku-combined-image-to-sounding-short-bubbles-v1', 'q53-goku-sounding-object-description-to-sounding-split-v1', 'q54-goku-sounding-mnemonic-to-spoken-japanese-v1', 'q39-cloze-speak-chunk-goku-v1', 'yifa-to-yue-example-goku-v1', 'meaning-object-roji-1-v1', 'q57-goku-combined-image-to-sounding-object-v1', 'q55-goku-combined-image-to-sounding-short-bubbles-v1', 'q53-goku-sounding-object-description-to-sounding-split-v1', 'q54-goku-sounding-mnemonic-to-spoken-japanese-v1', 'shadow-025-roji-1-v1', 'q44-hear-tap-goku-v1', 'q59-goku-passage-yifa-to-yue-example-v1', 'yifa-to-spoken-target-goku-v1', 'q60-goku-yifa-to-sounding-object-v1', 'q61-goku-sounding-object-to-speaking-v1', 'q39-cloze-speak-chunk-goku-v1', 'q60-goku-yifa-to-sounding-object-v1', 'q61-goku-sounding-object-to-speaking-v1', 'q39-cloze-speak-chunk-goku-v1']);
  assert.strictEqual(QuizRunner.audioListenAdvanceLabel(
    { objective: 'pronunciation_sounding_select' },
    { self_check: false },
    'audio_listen',
    0
  ), '已記住讀音');
  assert.strictEqual(QuizRunner.audioListenAdvanceLabel(
    { objective: 'sounding_to_sounding_mnemonic' },
    { self_check: false },
    'audio_listen',
    0
  ), '記住咗');
  assert.strictEqual(QuizRunner.audioListenAdvanceLabel(
    { objective: 'example_sentences_listening' },
    { self_check: false, button: '記住咗' },
    'audio_listen',
    0
  ), '下一題');
  const report = QuizRunner.formatReport(quiz, {
    groupTitle: SENTENCE,
    groupSlug: 'goku-semai-roji',
    kind: 'chunk',
    chunkId: 1,
    chunkText: '極く',
  });
  assert.ok(report.indexOf('題型: Sounding → Sounding Mnemonic') !== -1);
  assert.strictEqual(report.indexOf('題型: Sounding → Sounding Mnemonic（'), -1);
  assert.ok(report.indexOf('Chunk: id 1') !== -1);
  assert.strictEqual(report.indexOf('極く'), -1);
  assert.strictEqual(report.indexOf(SENTENCE), -1);
  assert.ok(read('group.html').indexOf('js/quiz-runner.js?v=20261221piece') !== -1);
  assert.ok(read('group.html').indexOf('js/quiz-runner.js?v=' + PREVIOUS_CACHE) === -1);
  assert.ok(read('group.html').indexOf('css/app.css?v=20261221semai') !== -1);
  assert.ok(read('js/group.js').indexOf('data/manifest.json?v=20261221semai') !== -1);
  assert.ok(read('js/group.js').indexOf("file.indexOf('q42-sounding-to-sounding-mnemonic-') !== -1") !== -1);
  assert.ok(read('js/group.js').indexOf("quiz.objective === 'sounding_to_sounding_mnemonic'") !== -1);
  const q42How = read('README.md').split('\n').filter(function (line) {
    return line.indexOf(QUIZ_ID) !== -1 && line.indexOf('點樣運作') !== -1;
  });
  assert.strictEqual(q42How.length, 1);
  assert.ok(q42How[0].indexOf('暫時下架') !== -1);
  assert.ok(q42How[0].indexOf('開始練習唔會載入') !== -1);
  assert.ok(q42How[0].indexOf('時間表唔會自己發明題目') !== -1);
  assert.ok(q42How[0].indexOf('揀啱圖') !== -1);
  assert.ok(q42How[0].indexOf('喺圖點啱位') !== -1);
  assert.ok(q42How[0].indexOf('記住咗') !== -1);
  assert.ok(q42How[0].indexOf('唔啱') !== -1);
  assert.ok(q42How[0].indexOf(CACHE) !== -1);
  assert.ok(q42How[0].indexOf(PREVIOUS_CACHE) === -1);
  assert.ok(q42How[0].indexOf('Q39、Q40、Q41 仍然冇登記') !== -1);
});

test('slide 1 is a blank listen page, then pick and tap check immediately', function () {
  const quiz = loadQuiz();
  const view = runQuiz(quiz);
  const host = view.host;
  assert.ok(joined(host).indexOf('Sounding → Sounding Mnemonic') !== -1);
  assert.ok(joined(host).indexOf('步驟 1/3') !== -1);
  assert.strictEqual(joined(host).indexOf('請聆聽'), -1);
  assert.strictEqual(joined(host).indexOf('請聆聽。'), -1);
  assertNoChunkNames(host);
  const audios = findAll(host, function (node) { return node.tagName === 'AUDIO'; });
  assert.strictEqual(audios.length, 1);
  assert.strictEqual(audios[0].src, AUDIO);
  assert.strictEqual(audios[0].playbackRate, 1);
  assert.ok(buttonByText(host, '記住咗'));
  assert.ok(!buttonByText(host, '已記住讀音'));
  assert.ok(!buttonByText(host, '下一題'));
  assert.ok(!buttonByText(host, '提交'));
  assert.ok(!buttonByText(host, '確認'));
  buttonByText(host, '記住咗').click();
  assert.ok(joined(host).indexOf('步驟 2/3') !== -1);
  assert.ok(texts(host).indexOf('揀啱圖') !== -1);
  assert.ok(!buttonByText(host, '提交'));
  assert.ok(!buttonByText(host, '確認'));
  assertNoChunkNames(host);
  const pics = images(host);
  assert.strictEqual(pics.length, 10);
  const urls = pics.map(function (img) { return img.src; }).sort();
  const expected = quiz.slides[1].options.map(function (opt) { return opt.image; }).sort();
  assert.deepStrictEqual(urls, expected);
  const wrong = pics.filter(function (img) { return img.src !== GOKU_IMAGE; })[0];
  wrong.parentNode.click();
  assert.ok(texts(host).indexOf('唔啱') !== -1);
  const failNode = findAll(host, function (node) { return node.textContent === '唔啱'; })[0];
  assert.ok(failNode.className.indexOf('q42-fail') !== -1);
  assert.strictEqual(joined(host).indexOf('圖片不對'), -1);
  assert.ok(joined(host).indexOf('步驟 2/3') !== -1);
  assert.strictEqual(images(host).length, 10);
  assert.strictEqual(findAll(host, function (node) { return node.className.indexOf('hotspot-hint') !== -1; }).length, 0);
  assertNoChunkNames(host);
  const right = images(host).filter(function (img) { return img.src === GOKU_IMAGE; })[0];
  right.parentNode.click();
  assert.ok(joined(host).indexOf('步驟 3/3') !== -1);
  assert.ok(texts(host).indexOf('喺圖點啱位') !== -1);
  assert.ok(!buttonByText(host, '提交'));
  assert.ok(!buttonByText(host, '確認'));
  const palace = images(host);
  assert.strictEqual(palace.length, 1);
  assert.strictEqual(palace[0].src, PALACE);
  assert.strictEqual(palace[0].alt || '', '');
  palace[0].clickAt(80, 50);
  assert.ok(texts(host).indexOf('唔啱') !== -1);
  assert.strictEqual(joined(host).indexOf('位置不對'), -1);
  assert.ok(joined(host).indexOf('步驟 3/3') !== -1);
  assert.strictEqual(findAll(host, function (node) { return node.className.indexOf('hotspot-hint') !== -1; }).length, 0);
  assert.strictEqual(view.passed.n, 0);
  palace[0].clickAt(10, 50);
  return new Promise(function (resolve) {
    setTimeout(function () {
      assert.strictEqual(view.passed.n, 1);
      resolve();
    }, 500);
  });
});

test('image order is shuffled and a short option list is not padded', function () {
  const quiz = loadQuiz();
  const orders = [];
  for (let i = 0; i < 12; i++) {
    const view = runQuiz(quiz);
    buttonByText(view.host, '記住咗').click();
    orders.push(images(view.host).map(function (img) { return img.src; }).join('|'));
    assert.strictEqual(images(view.host).length, 10);
  }
  assert.ok(new Set(orders).size > 1);
  const short = JSON.parse(JSON.stringify(quiz));
  short.slides[1].options = short.slides[1].options.filter(function (opt) {
    return opt.chunk === '極く' || opt.chunk === '狭い' || opt.chunk === 'ある';
  });
  const view = runQuiz(short);
  buttonByText(view.host, '記住咗').click();
  const shown = images(view.host).map(function (img) { return img.src; }).sort();
  assert.deepStrictEqual(shown, [ARU_IMAGE, GOKU_IMAGE, short.slides[1].options.filter(function (opt) {
    return opt.chunk === '狭い';
  })[0].image].sort());
  assertNoChunkNames(view.host);
});

test('Q42 does not reveal the locus even if feedback would show the box', function () {
  const quiz = loadQuiz();
  quiz.feedback = { on_wrong: 'show_correct_box' };
  const view = runQuiz(quiz);
  buttonByText(view.host, '記住咗').click();
  images(view.host).filter(function (img) { return img.src === GOKU_IMAGE; })[0].parentNode.click();
  const palace = images(view.host)[0];
  palace.clickAt(80, 50);
  assert.ok(texts(view.host).indexOf('唔啱') !== -1);
  assert.strictEqual(findAll(view.host, function (node) {
    return node.className.indexOf('hotspot-hint') !== -1;
  }).length, 0);
});

test('Q6 says 已記住讀音 and other quizzes keep their own labels', function () {
  const q6 = runQuiz({
    objective: 'pronunciation_sounding_select',
    level: 1,
    slides: [{
      type: 'audio_listen',
      instruction: '',
      self_check: false,
      audio: 'https://example.com/q6.mp3',
      rate: 1,
      button: '下一題',
    }],
  });
  assert.ok(texts(q6.host).indexOf('請聆聽') !== -1);
  assert.ok(buttonByText(q6.host, '已記住讀音'));
  assert.strictEqual(buttonByText(q6.host, '已記住讀音').hidden, true);
  assert.ok(buttonByText(q6.host, '播放'));
  assert.ok(!buttonByText(q6.host, '記住咗'));
  assert.ok(!buttonByText(q6.host, '下一題'));
  const other = runQuiz({
    objective: 'example_sentences_listening',
    slides: [{
      type: 'audio_listen',
      instruction: '',
      self_check: false,
      audio: 'https://example.com/other.mp3',
      rate: 1,
    }],
  });
  assert.ok(texts(other.host).indexOf('請聆聽') !== -1);
  assert.ok(buttonByText(other.host, '下一題'));
  assert.ok(!buttonByText(other.host, '記住咗'));
  assert.ok(!buttonByText(other.host, '已記住讀音'));
  const imageQuiz = runQuiz({
    objective: 'story_select_image',
    slides: [{
      type: 'select_image',
      instruction: '請選擇正確圖片',
      correct: 'https://example.com/ok.jpg',
      distractors: ['https://example.com/no.jpg'],
    }],
  });
  const wrong = images(imageQuiz.host).filter(function (img) { return img.src.indexOf('no.jpg') !== -1; })[0];
  wrong.parentNode.click();
  assert.ok(texts(imageQuiz.host).indexOf('圖片不對') !== -1);
  assert.strictEqual(texts(imageQuiz.host).indexOf('唔啱'), -1);
  assert.ok(findAll(imageQuiz.host, function (node) {
    return node.className.indexOf('q42-fail') !== -1 || node.className.indexOf('q42-img-grid') !== -1;
  }).length === 0);
  const tapQuiz = runQuiz({
    objective: 'loci_description_tap',
    feedback: { on_wrong: 'show_correct_box' },
    slides: [{
      type: 'tap',
      instruction: '請點擊正確位置',
      image: PALACE,
      hotspot: { left: 5, top: 5, width: 15, height: 94 },
    }],
  });
  images(tapQuiz.host)[0].clickAt(80, 50);
  assert.ok(texts(tapQuiz.host).indexOf('位置不對') !== -1);
  assert.strictEqual(texts(tapQuiz.host).indexOf('唔啱'), -1);
  assert.strictEqual(findAll(tapQuiz.host, function (node) {
    return node.className.indexOf('hotspot-hint') !== -1;
  }).length, 1);
});

const REST = [
  {
    id: 'q42-sounding-to-sounding-mnemonic-semai-v1',
    chunkId: 2,
    text: '狭い',
    audio: 'https://raw.githubusercontent.com/larryleungtsz/flashcard-app/03207c8ba3aaf48c0dc161abdc69d9c595a8fae0/audio/chunk-semai.mp3',
    image: 'https://raw.githubusercontent.com/larryleungtsz/flashcard-app/9bb9cbac845d0da464e3e275835569e4dcc6cc10/images/semai-combined-v1.jpeg',
    hotspot: { left: 42, top: 38, width: 4, height: 27, unit: 'percent' },
    sha256: '89579c3fe006498fd9a76c33256dda1e653eeac159b39ea3c2ddf88661e4e28d',
  },
  {
    id: 'q42-sounding-to-sounding-mnemonic-rojino-v1',
    chunkId: 3,
    text: '路地の',
    audio: 'https://raw.githubusercontent.com/larryleungtsz/flashcard-app/03207c8ba3aaf48c0dc161abdc69d9c595a8fae0/audio/chunk-rojino.mp3',
    image: 'https://raw.githubusercontent.com/larryleungtsz/flashcard-app/9bb9cbac845d0da464e3e275835569e4dcc6cc10/images/roji-no-combined-v2.jpeg',
    hotspot: { left: 84, top: 6, width: 15, height: 50, unit: 'percent' },
    sha256: '3f6b3ce75b404f0f7e558ef77d8ec1c9d4aa9b4da875bc0ec566bf0b84b63249',
  },
  {
    id: 'q42-sounding-to-sounding-mnemonic-okuni-v1',
    chunkId: 4,
    text: '奥に',
    audio: 'https://raw.githubusercontent.com/larryleungtsz/flashcard-app/03207c8ba3aaf48c0dc161abdc69d9c595a8fae0/audio/chunk-okuni.mp3',
    image: 'https://raw.githubusercontent.com/larryleungtsz/flashcard-app/9bb9cbac845d0da464e3e275835569e4dcc6cc10/images/oku-ni-combined-v2.jpeg',
    hotspot: { left: 22, top: 22, width: 14, height: 28, unit: 'percent' },
    sha256: '8014641329652874f864ebd99f70bd9346e3cb467e7bba86cdac55e0c1b5dffd',
  },
  {
    id: 'q42-sounding-to-sounding-mnemonic-hissorito-v1',
    chunkId: 5,
    text: 'ひっそりと',
    audio: 'https://raw.githubusercontent.com/larryleungtsz/flashcard-app/4bc4cf9c58f31df39548b5b584c66c11145a3578/audio/chunk-hissorito.mp3',
    image: 'https://raw.githubusercontent.com/larryleungtsz/flashcard-app/62f8708a725cee0907e15bef7fdf75b3e807f4e9/images/hissori-to-combined-v2.jpeg',
    hotspot: { left: 34, top: 42, width: 8, height: 24, unit: 'percent' },
    sha256: 'f35c93e554fa8ed026ec8a46b6838615064288f12349b910f0600d8c4897924e',
  },
  {
    id: 'q42-sounding-to-sounding-mnemonic-aru-v1',
    chunkId: 6,
    text: 'ある',
    audio: 'https://raw.githubusercontent.com/larryleungtsz/flashcard-app/9bb9cbac845d0da464e3e275835569e4dcc6cc10/audio/chunk-aru.mp3',
    image: 'https://raw.githubusercontent.com/larryleungtsz/flashcard-app/2547574ef92cd0cb0258e42a6d2847a147ab81c5/images/aru-combined.jpg',
    hotspot: { left: 50, top: 69, width: 15, height: 14, unit: 'percent' },
    sha256: 'ebfd28a33ea39b96eb0238ece2016e88c8fb046fe604bf6808fbf68b8c780b49',
  },
  {
    id: 'q42-sounding-to-sounding-mnemonic-misede-v1',
    chunkId: 7,
    text: '店で',
    audio: 'https://raw.githubusercontent.com/larryleungtsz/flashcard-app/9bb9cbac845d0da464e3e275835569e4dcc6cc10/audio/chunk-misede.mp3',
    image: 'https://raw.githubusercontent.com/larryleungtsz/flashcard-app/9bb9cbac845d0da464e3e275835569e4dcc6cc10/images/mise-de-combined-v2.jpeg',
    hotspot: { left: 53, top: 12, width: 22, height: 32, unit: 'percent' },
    sha256: 'f27b67b0cc28bc0fd853c4eaab045086feaaea3fe633b2c329e80eec43057182',
  },
  {
    id: 'q42-sounding-to-sounding-mnemonic-sukoshidemo-v1',
    chunkId: 8,
    text: '少しでも',
    audio: 'https://raw.githubusercontent.com/larryleungtsz/flashcard-app/03207c8ba3aaf48c0dc161abdc69d9c595a8fae0/audio/chunk-sukoshidemo.mp3',
    image: 'https://raw.githubusercontent.com/larryleungtsz/flashcard-app/9bb9cbac845d0da464e3e275835569e4dcc6cc10/images/sukoshi-demo-combined-v2.jpeg',
    hotspot: { left: 78, top: 46, width: 9, height: 18, unit: 'percent' },
    sha256: 'a651d497020ec6db333165e85a42e8fc157bf163b7eabd4f0f27fb0dbc4b65a5',
  },
  {
    id: 'q42-sounding-to-sounding-mnemonic-kiwonukuto-v1',
    chunkId: 9,
    text: '気を抜くと',
    audio: 'https://raw.githubusercontent.com/larryleungtsz/flashcard-app/03207c8ba3aaf48c0dc161abdc69d9c595a8fae0/audio/chunk-kiwonukuto.mp3',
    image: 'https://raw.githubusercontent.com/larryleungtsz/flashcard-app/9bb9cbac845d0da464e3e275835569e4dcc6cc10/images/ki-o-nuku-to-combined-v2.jpeg',
    hotspot: { left: 65, top: 36, width: 14, height: 60, unit: 'percent' },
    sha256: '3e8830150e1e337558ebc59ea144458444f3931f1bfe2a5143ad365d164d3511',
  },
  {
    id: 'q42-sounding-to-sounding-mnemonic-miotoshiteshimau-v1',
    chunkId: 10,
    text: '見落としてしまう',
    audio: 'https://raw.githubusercontent.com/larryleungtsz/flashcard-app/03207c8ba3aaf48c0dc161abdc69d9c595a8fae0/audio/chunk-miotoshiteshimau.mp3',
    image: 'https://raw.githubusercontent.com/larryleungtsz/flashcard-app/9bb9cbac845d0da464e3e275835569e4dcc6cc10/images/miotoshite-shimau-combined-v3.jpeg',
    hotspot: { left: 79, top: 67, width: 21, height: 14, unit: 'percent' },
    sha256: '65497f8b1e055925135392f86f5e683d5ca7d91dd6306a7dfa0bad4e2b4640ed',
  },
];

function pointInside(hotspot, x, y) {
  return x >= hotspot.left &&
    x <= hotspot.left + hotspot.width &&
    y >= hotspot.top &&
    y <= hotspot.top + hotspot.height;
}

test('the other nine Q42 quizzes keep their own audio, image, and locus', function () {
  const manifest = JSON.parse(read('data/manifest.json'));
  function play(spec) {
    const rel = 'data/quizzes/' + spec.id + '.json';
    const bytes = fs.readFileSync(path.join(root, rel));
    const hash = crypto.createHash('sha256').update(bytes).digest('hex');
    assert.strictEqual(hash, spec.sha256, spec.id);
    const quiz = JSON.parse(bytes.toString('utf8'));
    assert.strictEqual(quiz.quiz_id, spec.id);
    assert.strictEqual(quiz.objective, 'sounding_to_sounding_mnemonic');
    assert.strictEqual(quiz.chunk.id, spec.chunkId);
    assert.strictEqual(quiz.chunk.text, spec.text);
    assert.strictEqual(quiz.slides[0].instruction, '');
    assert.strictEqual(quiz.slides[0].audio, spec.audio);
    assert.strictEqual(quiz.slides[0].button, '記住咗');
    assert.strictEqual(quiz.slides[1].instruction, '揀啱圖');
    assert.strictEqual(quiz.slides[1].options.length, 10);
    const correct = quiz.slides[1].options.filter(function (opt) { return opt.correct === true; });
    assert.strictEqual(correct.length, 1);
    assert.strictEqual(correct[0].image, spec.image);
    assert.strictEqual(correct[0].chunk, spec.text);
    assert.ok(quiz.slides[1].options.some(function (opt) {
      return opt.image === ARU_IMAGE;
    }));
    assert.strictEqual(quiz.slides[2].instruction, '喺圖點啱位');
    assert.deepStrictEqual(quiz.slides[2].hotspot, spec.hotspot);
    assert.strictEqual(quiz.slides[2].grading.on_fail_message, '唔啱');
    assert.strictEqual(quiz.slides[2].grading.on_fail_do_not_reveal_answer, true);
    assert.ok(fs.existsSync(path.join(root, rel)));
    assert.ok(!manifest.quizzes.some(function (row) { return row.quiz_id === spec.id; }));
    const view = runQuiz(quiz);
    const host = view.host;
    assert.strictEqual(joined(host).indexOf('請聆聽'), -1);
    assert.ok(buttonByText(host, '記住咗'));
    assert.strictEqual(findAll(host, function (node) { return node.tagName === 'AUDIO'; })[0].src, spec.audio);
    assertNoChunkNames(host);
    buttonByText(host, '記住咗').click();
    assert.ok(texts(host).indexOf('揀啱圖') !== -1);
    const pics = images(host);
    assert.strictEqual(pics.length, 10);
    assert.ok(pics.some(function (img) { return img.src === ARU_IMAGE; }));
    const wrong = pics.filter(function (img) { return img.src !== spec.image; })[0];
    wrong.parentNode.click();
    assert.ok(texts(host).indexOf('唔啱') !== -1);
    assert.ok(joined(host).indexOf('步驟 2/3') !== -1);
    assert.strictEqual(findAll(host, function (node) { return node.className.indexOf('hotspot-hint') !== -1; }).length, 0);
    images(host).filter(function (img) { return img.src === spec.image; })[0].parentNode.click();
    assert.ok(texts(host).indexOf('喺圖點啱位') !== -1);
    const palace = images(host)[0];
    assert.strictEqual(palace.src, PALACE);
    palace.clickAt(1, 1);
    assert.ok(pointInside(spec.hotspot, 1, 1) === false, spec.id);
    assert.ok(texts(host).indexOf('唔啱') !== -1);
    assert.ok(joined(host).indexOf('步驟 3/3') !== -1);
    assert.strictEqual(findAll(host, function (node) { return node.className.indexOf('hotspot-hint') !== -1; }).length, 0);
    assert.strictEqual(view.passed.n, 0);
    palace.clickAt(spec.hotspot.left + spec.hotspot.width / 2, spec.hotspot.top + spec.hotspot.height / 2);
    return new Promise(function (resolve) {
      setTimeout(function () {
        assert.strictEqual(view.passed.n, 1, spec.id);
        resolve();
      }, 500);
    });
  }
  return REST.reduce(function (chain, spec) {
    return chain.then(function () { return play(spec); });
  }, Promise.resolve());
});

runQueue().then(function () {
  if (failed.length) {
    console.error(failed.length + ' failed');
    process.exit(1);
  }
});
