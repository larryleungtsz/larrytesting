/**
 * Q50 combined image → 意思物件 for 極く.
 * Slide 1 is the combined image with the meaning hotspot already drawn.
 * Slide 2 reuses Q43 bubbles without a target language or translation bubbles.
 * pronunciation-contrast-aru-v1 and Q49 stay. Q47 stays off the list.
 *   node test/combined-image-to-meaning-object.test.js
 */
'use strict';

const assert = require('assert');
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const QuizRunner = require(path.join(root, 'js/quiz-runner.js'));
const Schedule = require(path.join(root, 'js/schedule.js'));

const QUIZ_ID = 'q50-goku-combined-image-to-meaning-object-v1';
const Q49_ID = 'q49-goku-sounding-mnemonic-to-combined-image-v1';
const Q47_ID = 'q47-goku-native-meaning-to-meaning-object-v1';
const CACHE = '20261221semai';
const PREVIOUS_CACHE = '20261218q49btn';
const SENTENCE = '極く狭い路地の奥にひっそりとある店で、少しでも気を抜くと見落としてしまう。';
const TITLE = 'combined image → 意思物件';
const REMEMBER = '已記住張圖';
const Q43_PREVIEW = '邊個bubble同呢個相關？';
const INSTRUCTION = '請撳相關嘅概念';
const FAIL = '唔啱';
const IMAGE = 'https://raw.githubusercontent.com/larryleungtsz/flashcard-app/9bb9cbac845d0da464e3e275835569e4dcc6cc10/images/goku-combined-v1.jpeg';
const HOTSPOT = { left: 23.84, top: 0.0, width: 28.2, height: 84.9 };
const CORRECT = [
  '一根巨大的溫度計雕像',
  '裡面的紅色液柱頂穿了頂部的玻璃',
  '寫著「MAX」的紅色小旗子',
];
const DISTRACTORS = [
  '一個鎖頭連結環',
  '一根白皙的手指',
  '空掌向上',
];
const EXCLUDED = ['極之', '係一間…舖，'];
const Q51_ID = 'q51-goku-yifa-to-meaning-object-link-v1';
const MANIFEST_IDS = ['q51-goku-yifa-to-meaning-object-link-v1', 'shadow-05-roji-1-v1', 'yifa-to-yue-example-goku-v1', 'q51-goku-yifa-to-meaning-object-link-v1', 'q50-goku-combined-image-to-meaning-object-v1', 'shadow-025-roji-1-v1', 'yifa-to-yue-example-goku-v1', 'meaning-object-roji-1-v1', 'q50-goku-combined-image-to-meaning-object-v1', 'q56-goku-listen-sounding-pieces-combined-image-v1', 'pronunciation-contrast-goku-v1', 'meaning-object-roji-1-v1', 'q57-goku-combined-image-to-sounding-object-v1', 'q56-goku-listen-sounding-pieces-combined-image-v1', 'q49-goku-sounding-mnemonic-to-combined-image-v1', 'q44-hear-tap-goku-v1', 'q57-goku-combined-image-to-sounding-object-v1', 'q55-goku-combined-image-to-sounding-short-bubbles-v1', 'q49-goku-sounding-mnemonic-to-combined-image-v1', 'q52-goku-sounding-short-to-sounding-split-link-v1', 'example-listen-roji-1-v1', 'q55-goku-combined-image-to-sounding-short-bubbles-v1', 'sounding-roji-1-v1', 'shadow-025-roji-1-v1', 'shadow-05-roji-1-v1', 'q60-goku-yifa-to-sounding-object-v1', 'yifa-to-yue-example-goku-v1', 'meaning-object-roji-1-v1', 'q57-goku-combined-image-to-sounding-object-v1', 'q53-goku-sounding-object-description-to-sounding-split-v1', 'sounding-roji-1-v1', 'q52-goku-sounding-short-to-sounding-split-link-v1', 'pronunciation-contrast-goku-v1', 'shadow-025-roji-1-v1', 'q60-goku-yifa-to-sounding-object-v1', 'q53-goku-sounding-object-description-to-sounding-split-v1', 'q44-hear-tap-goku-v1', 'pronunciation-contrast-goku-v1', 'example-listen-roji-1-v1', 'q44-hear-tap-goku-v1', 'q54-goku-sounding-mnemonic-to-spoken-japanese-v1', 'example-listen-roji-1-v1', 'shadow-05-roji-1-v1', 'q54-goku-sounding-mnemonic-to-spoken-japanese-v1', 'q44-hear-tap-goku-v1', 'yifa-to-spoken-target-goku-v1', 'shadow-025-roji-1-v1', 'q59-goku-passage-yifa-to-yue-example-v1', 'q54-goku-sounding-mnemonic-to-spoken-japanese-v1', 'q39-cloze-speak-chunk-goku-v1', 'q59-goku-passage-yifa-to-yue-example-v1', 'yifa-to-spoken-target-goku-v1', 'q61-goku-sounding-object-to-speaking-v1', 'q55-goku-combined-image-to-sounding-short-bubbles-v1', 'q53-goku-sounding-object-description-to-sounding-split-v1', 'q39-cloze-speak-chunk-goku-v1', 'q61-goku-sounding-object-to-speaking-v1', 'q39-cloze-speak-chunk-goku-v1', 'q59-goku-passage-yifa-to-yue-example-v1', 'yifa-to-spoken-target-goku-v1', 'q39-cloze-speak-chunk-goku-v1'];
const DUE_IDS = ['q51-goku-yifa-to-meaning-object-link-v1', 'shadow-05-roji-1-v1', 'yifa-to-yue-example-goku-v1', 'q51-goku-yifa-to-meaning-object-link-v1', 'q50-goku-combined-image-to-meaning-object-v1', 'shadow-025-roji-1-v1', 'yifa-to-yue-example-goku-v1', 'meaning-object-roji-1-v1', 'q50-goku-combined-image-to-meaning-object-v1', 'q56-goku-listen-sounding-pieces-combined-image-v1', 'pronunciation-contrast-goku-v1', 'meaning-object-roji-1-v1', 'q57-goku-combined-image-to-sounding-object-v1', 'q56-goku-listen-sounding-pieces-combined-image-v1', 'q49-goku-sounding-mnemonic-to-combined-image-v1', 'q44-hear-tap-goku-v1', 'q57-goku-combined-image-to-sounding-object-v1', 'q55-goku-combined-image-to-sounding-short-bubbles-v1', 'q49-goku-sounding-mnemonic-to-combined-image-v1', 'q52-goku-sounding-short-to-sounding-split-link-v1', 'example-listen-roji-1-v1', 'q55-goku-combined-image-to-sounding-short-bubbles-v1', 'sounding-roji-1-v1', 'shadow-025-roji-1-v1', 'shadow-05-roji-1-v1', 'q60-goku-yifa-to-sounding-object-v1', 'yifa-to-yue-example-goku-v1', 'meaning-object-roji-1-v1', 'q57-goku-combined-image-to-sounding-object-v1', 'q53-goku-sounding-object-description-to-sounding-split-v1', 'sounding-roji-1-v1', 'q52-goku-sounding-short-to-sounding-split-link-v1', 'pronunciation-contrast-goku-v1', 'shadow-025-roji-1-v1', 'q60-goku-yifa-to-sounding-object-v1', 'q53-goku-sounding-object-description-to-sounding-split-v1', 'q44-hear-tap-goku-v1', 'pronunciation-contrast-goku-v1', 'example-listen-roji-1-v1', 'q44-hear-tap-goku-v1', 'q54-goku-sounding-mnemonic-to-spoken-japanese-v1', 'example-listen-roji-1-v1', 'shadow-05-roji-1-v1', 'q54-goku-sounding-mnemonic-to-spoken-japanese-v1', 'q44-hear-tap-goku-v1', 'yifa-to-spoken-target-goku-v1', 'shadow-025-roji-1-v1', 'q59-goku-passage-yifa-to-yue-example-v1', 'q54-goku-sounding-mnemonic-to-spoken-japanese-v1', 'q39-cloze-speak-chunk-goku-v1', 'q59-goku-passage-yifa-to-yue-example-v1', 'yifa-to-spoken-target-goku-v1', 'q61-goku-sounding-object-to-speaking-v1', 'q55-goku-combined-image-to-sounding-short-bubbles-v1', 'q53-goku-sounding-object-description-to-sounding-split-v1', 'q39-cloze-speak-chunk-goku-v1', 'q61-goku-sounding-object-to-speaking-v1', 'q39-cloze-speak-chunk-goku-v1', 'q59-goku-passage-yifa-to-yue-example-v1', 'yifa-to-spoken-target-goku-v1', 'q39-cloze-speak-chunk-goku-v1'];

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

function buttons(rootNode) {
  return findAll(rootNode, function (node) { return node.tagName === 'BUTTON'; });
}

function visibleBubbles(rootNode) {
  return buttons(rootNode).filter(function (node) {
    return String(node.className).indexOf('concept-bubble') !== -1 && !node.hidden;
  });
}

function joinedText(rootNode) {
  const out = [];
  walk(rootNode, function (node) {
    if (node._text) out.push(node._text);
  });
  return out.join('\n');
}

function runQuiz(quiz) {
  installDom();
  const host = global.document.createElement('div');
  const passed = { n: 0 };
  QuizRunner.run(quiz, host, {
    context: {
      groupTitle: SENTENCE,
      groupSlug: 'goku-semai-roji',
      kind: 'chunk',
      chunkId: 1,
      chunkText: '極く',
    },
    onPass: function () { passed.n += 1; },
  });
  return { host: host, passed: passed };
}

test('極く Q50 stays on disk and off the practice group beside Q54', function () {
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
    return meta.quiz_id === QUIZ_ID && meta.objective === 'combined_image_to_meaning_object';
  }));
  const row = manifest.quizzes[0];
  assert.strictEqual(row.quiz_id, 'q51-goku-yifa-to-meaning-object-link-v1');
  assert.strictEqual(row.objective, 'yifa_to_meaning_object_link');
  assert.strictEqual(row.chunk_id, 1);
  assert.strictEqual(row.kind, 'chunk');
  assert.strictEqual(row.file, 'data/quizzes/q51-goku-yifa-to-meaning-object-link-v1.json');
  assert.ok(fs.existsSync(path.join(root, 'data/quizzes/' + Q49_ID + '.json')));
  assert.ok(manifest.quizzes.some(function (meta) { return meta.quiz_id === Q49_ID; }));
  assert.strictEqual(quiz.q_number, 'Q50');
  assert.strictEqual(quiz.question_number, 50);
  assert.strictEqual(quiz.official_objective_id, null);
  assert.strictEqual(quiz.title, TITLE);
  assert.strictEqual(quiz.direction, TITLE);
  assert.strictEqual(quiz.chunk.text, '極く');
  assert.strictEqual(quiz.chunk.show_on_question, false);
  assert.strictEqual(quiz.show_target_language, false);
  assert.strictEqual(quiz.show_translation_bubbles, false);
  assert.strictEqual(quiz.not_written_to_notion, true);
  assert.strictEqual(quiz.not_written_to_lucid, true);
  assert.strictEqual(quiz.not_written_to_miro, true);
  assert.strictEqual(quiz.slides.length, 2);
  assert.strictEqual(quiz.slides[0].instruction, '');
  assert.strictEqual(quiz.slides[0].instruction_shown, false);
  assert.strictEqual(quiz.slides[0].image, IMAGE);
  assert.strictEqual(quiz.slides[0].button, REMEMBER);
  assert.strictEqual(REMEMBER.indexOf('己'), -1);
  assert.strictEqual(quiz.slides[0].learner_taps_hotspot, false);
  assert.deepStrictEqual({
    left: quiz.slides[0].hotspot.left,
    top: quiz.slides[0].hotspot.top,
    width: quiz.slides[0].hotspot.width,
    height: quiz.slides[0].hotspot.height,
  }, HOTSPOT);
  assert.strictEqual(quiz.slides[0].hotspot.unit, 'percent');
  const bubbles = quiz.slides[1].bubbles;
  assert.strictEqual(bubbles.length, 6);
  assert.deepStrictEqual(bubbles.filter(function (bubble) { return bubble.correct; }).map(function (bubble) { return bubble.text; }), CORRECT);
  assert.deepStrictEqual(bubbles.filter(function (bubble) { return !bubble.correct; }).map(function (bubble) { return bubble.text; }), DISTRACTORS);
  EXCLUDED.forEach(function (text) {
    assert.ok(!bubbles.some(function (bubble) { return bubble.text === text; }), text);
  });
  assert.strictEqual(quiz.slides[1].instruction, INSTRUCTION);
  assert.strictEqual(quiz.slides[1].shuffle, true);
  assert.strictEqual(quiz.slides[1].show_image, false);
  assert.strictEqual(quiz.slides[1].interaction.submit_button, false);
  assert.strictEqual(quiz.slides[1].interaction.wrong_message, FAIL);
  assert.deepStrictEqual(schedule.chunk_schedule.combined_image_to_meaning_object, ['T01']);
  assert.ok(!schedule.passage_schedule.combined_image_to_meaning_object);
  assert.ok(!schedule.sentence_schedule.combined_image_to_meaning_object);
  assert.deepStrictEqual(schedule.chunk_schedule.sounding_mnemonic_to_combined_image, ['T01']);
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
  const q50Files = fs.readdirSync(path.join(root, 'data/quizzes')).filter(function (name) {
    return name.indexOf('q50-') === 0;
  });
  assert.deepStrictEqual(q50Files.slice().sort(), [QUIZ_ID + '.json', 'q50-semai-combined-image-to-meaning-object-v1.json', 'q50-rojino-combined-image-to-meaning-object-v1.json', 'q50-okuni-combined-image-to-meaning-object-v1.json', 'q50-chuushajou-combined-image-to-meaning-object-v1.json', 'q50-kekkou-combined-image-to-meaning-object-v1.json', 'q50-hanaretemasune-combined-image-to-meaning-object-v1.json', 'q50-iika-combined-image-to-meaning-object-v1.json', 'q50-minna-combined-image-to-meaning-object-v1.json', 'q50-kyouwa-combined-image-to-meaning-object-v1.json', 'q50-tadano-combined-image-to-meaning-object-v1.json', 'q50-bbq-combined-image-to-meaning-object-v1.json', 'q50-janaizo-combined-image-to-meaning-object-v1.json', 'q50-aruimi-combined-image-to-meaning-object-v1.json', 'q50-taisetsuna-combined-image-to-meaning-object-v1.json', 'q50-shoudan-combined-image-to-meaning-object-v1.json', 'q50-demoarunda-combined-image-to-meaning-object-v1.json', 'q50-nanoni-combined-image-to-meaning-object-v1.json'].sort());
  assert.ok(read('js/group.js').indexOf('data/manifest.json?v=20261223v2') !== -1);
  assert.ok(read('js/group.js').indexOf("file.indexOf('q50-goku-combined-image-to-meaning-object-') !== -1") !== -1);
  assert.ok(read('js/group.js').indexOf("quiz.objective === 'combined_image_to_meaning_object'") !== -1);
  assert.ok(read('js/group.js').indexOf("firstObjective === 'combined_image_to_meaning_object'") !== -1);
  assert.ok(read('group.html').indexOf('js/quiz-runner.js?v=20261229multihs') !== -1);
  assert.ok(read('group.html').indexOf(PREVIOUS_CACHE) === -1);
  assert.ok(read('group.html').indexOf('css/app.css?v=20261224poly') !== -1);
  assert.ok(read('index.html').indexOf('js/app.js?v=20261225nanoni') !== -1);
  const css = read('css/app.css');
  const polygonReset = css.slice(css.indexOf('.hotspot-hint.hotspot-polygon'));
  assert.ok(css.indexOf('.hotspot-polygon') !== -1);
  assert.ok(polygonReset.indexOf('.q43-hotspot.hotspot-polygon') !== -1);
  assert.ok(polygonReset.indexOf('border: none') !== -1);
  assert.ok(polygonReset.indexOf('background: transparent') !== -1);
  const rectHint = css.slice(css.indexOf('.hotspot-hint {'), css.indexOf('.hotspot-selected {'));
  assert.ok(rectHint.indexOf('border: 2px solid var(--ok)') !== -1);
  assert.ok(rectHint.indexOf('background: rgba(61, 214, 140, 0.2)') !== -1);
  assert.strictEqual(QuizRunner.COMBINED_MEANING_STEP_LABEL, TITLE);
  assert.strictEqual(QuizRunner.COMBINED_MEANING_REMEMBER_LABEL, REMEMBER);
  const how = read('README.md').split('\n').filter(function (line) {
    return line.indexOf('Q50 `' + QUIZ_ID + '`') === 0;
  });
  assert.strictEqual(how.length, 1);
  assert.ok(how[0].indexOf(TITLE) !== -1);
  assert.ok(how[0].indexOf(REMEMBER) !== -1);
  assert.ok(how[0].indexOf(INSTRUCTION) !== -1);
  assert.ok(how[0].indexOf(IMAGE) !== -1);
  assert.ok(how[0].indexOf(FAIL) !== -1);
  assert.ok(how[0].indexOf(CACHE) !== -1);
  assert.ok(how[0].indexOf('極之') !== -1);
  assert.ok(how[0].indexOf('冇寫 Miro') !== -1);
  CORRECT.forEach(function (text) { assert.ok(how[0].indexOf(text) !== -1, text); });
  DISTRACTORS.forEach(function (text) { assert.ok(how[0].indexOf(text) !== -1, text); });
});

test('slide 1 draws the meaning hotspot and does not grade a picture tap', function () {
  const quiz = loadQuiz();
  const prepared = QuizRunner.conceptBubbleSlides(quiz);
  assert.strictEqual(prepared.length, 2);
  assert.strictEqual(prepared[0].instruction, '');
  assert.strictEqual(prepared[0].button, REMEMBER);
  assert.strictEqual(prepared[0].image, IMAGE);
  assert.strictEqual(prepared[0].learner_taps_hotspot, false);
  assert.deepStrictEqual({
    left: prepared[0].hotspot.left,
    top: prepared[0].hotspot.top,
    width: prepared[0].hotspot.width,
    height: prepared[0].hotspot.height,
  }, HOTSPOT);
  assert.strictEqual(prepared[1].instruction, INSTRUCTION);
  assert.strictEqual(prepared[1].bubbles.length, 6);
  assert.ok(!prepared[1].bubbles.some(function (bubble) { return EXCLUDED.indexOf(bubble.text) !== -1; }));
  const q43 = JSON.parse(read('data/quizzes/q43-concept-bubbles-goku-v1.json'));
  const q43Prepared = QuizRunner.conceptBubbleSlides(q43);
  assert.strictEqual(q43Prepared[0].instruction, Q43_PREVIEW);
  assert.strictEqual(q43Prepared[0].button, '下一步');
  assert.strictEqual(q43Prepared[1].bubbles.length, 8);
  const prev = Math.random;
  Math.random = function () { return 0; };
  let ui;
  try {
    ui = runQuiz(quiz);
  } finally {
    Math.random = prev;
  }
  const opening = joinedText(ui.host);
  assert.strictEqual(opening.indexOf(Q43_PREVIEW), -1);
  assert.strictEqual(opening.indexOf(INSTRUCTION), -1);
  assert.strictEqual(opening.indexOf('極く'), -1);
  assert.strictEqual(opening.indexOf(SENTENCE), -1);
  assert.ok(opening.indexOf(REMEMBER) !== -1);
  assert.strictEqual(visibleBubbles(ui.host).length, 0);
  const imgs = findAll(ui.host, function (node) { return node.tagName === 'IMG'; });
  assert.strictEqual(imgs.length, 1);
  assert.strictEqual(imgs[0].getAttribute('src'), IMAGE);
  assert.strictEqual(imgs[0].getAttribute('alt'), '');
  assert.ok(!imgs[0].listeners || !imgs[0].listeners.click);
  imgs[0].click();
  const box = findAll(ui.host, function (node) { return String(node.className).indexOf('q43-hotspot') !== -1; })[0];
  assert.ok(box);
  assert.strictEqual(box.style.left, '23.84%');
  assert.strictEqual(box.style.top, '0%');
  assert.strictEqual(box.style.width, '28.2%');
  assert.strictEqual(box.style.height, '84.9%');
  box.click();
  assert.strictEqual(ui.passed.n, 0);
  assert.ok(joinedText(ui.host).indexOf(REMEMBER) !== -1);
  assert.strictEqual(visibleBubbles(ui.host).length, 0);
  const status = findAll(ui.host, function (node) { return String(node.className).indexOf('quiz-status') !== -1; })[0];
  assert.strictEqual(status.textContent, TITLE + ' · Level 1 · 步驟 1/2');
  const report = QuizRunner.formatReport(quiz, {
    groupTitle: SENTENCE,
    groupSlug: 'goku-semai-roji',
    kind: 'chunk',
    chunkId: 1,
    chunkText: '極く',
  });
  assert.ok(report.indexOf('題型: ' + TITLE) !== -1);
  assert.strictEqual(report.indexOf('極く'), -1);
  assert.strictEqual(report.indexOf(SENTENCE), -1);
});

test('slide 2 shuffles seven bubbles and a wrong tap floats 唔啱', function () {
  const quiz = loadQuiz();
  const writing = quiz.slides[1].bubbles.map(function (bubble) { return bubble.text; });
  const prev = Math.random;
  Math.random = function () { return 0; };
  let ui;
  try {
    ui = runQuiz(quiz);
    const next = buttons(ui.host).filter(function (node) { return node.textContent === REMEMBER; })[0];
    assert.ok(next);
    next.click();
  } finally {
    Math.random = prev;
  }
  const host = ui.host;
  const blob = joinedText(host);
  assert.ok(blob.indexOf(INSTRUCTION) !== -1);
  assert.strictEqual(blob.indexOf(Q43_PREVIEW), -1);
  assert.strictEqual(blob.indexOf(REMEMBER), -1);
  assert.strictEqual(blob.indexOf('極く'), -1);
  assert.strictEqual(blob.indexOf(SENTENCE), -1);
  EXCLUDED.forEach(function (text) { assert.strictEqual(blob.indexOf(text), -1, text); });
  assert.strictEqual(findAll(host, function (node) { return node.tagName === 'IMG'; }).length, 0);
  assert.ok(!buttons(host).some(function (node) {
    return node.textContent === '提交' || node.textContent === '確認' || node.textContent === '下一步';
  }));
  const shown = visibleBubbles(host).map(function (node) { return node.textContent; });
  assert.strictEqual(shown.length, 6);
  assert.deepStrictEqual(shown.slice().sort(), writing.slice().sort());
  assert.notDeepStrictEqual(shown, writing);
  assert.deepStrictEqual(shown, writing.slice(1).concat(writing.slice(0, 1)));
  const status = findAll(host, function (node) { return String(node.className).indexOf('quiz-status') !== -1; })[0];
  assert.strictEqual(status.textContent, TITLE + ' · Level 1 · 步驟 2/2');
  const wrongBtn = visibleBubbles(host).filter(function (node) { return node.textContent === DISTRACTORS[0]; })[0];
  wrongBtn.click();
  assert.strictEqual(wrongBtn.hidden, false);
  assert.strictEqual(ui.passed.n, 0);
  const fail = findAll(host, function (node) { return String(node.className).indexOf('q43-fail') !== -1; })[0];
  assert.ok(fail);
  assert.strictEqual(fail.textContent, FAIL);
  CORRECT.forEach(function (text) { assert.strictEqual(fail.textContent.indexOf(text), -1); });
  const firstCorrect = visibleBubbles(host).filter(function (node) { return node.textContent === CORRECT[0]; })[0];
  firstCorrect.click();
  assert.strictEqual(firstCorrect.hidden, true);
  assert.strictEqual(ui.passed.n, 0);
  assert.ok(visibleBubbles(host).some(function (node) { return node.textContent === DISTRACTORS[0]; }));
  assert.strictEqual(visibleBubbles(host).length, 5);
  CORRECT.slice(1).forEach(function (text) {
    const btn = visibleBubbles(host).filter(function (node) { return node.textContent === text; })[0];
    assert.ok(btn, text);
    btn.click();
  });
  return new Promise(function (resolve) {
    setTimeout(function () {
      assert.strictEqual(ui.passed.n, 1);
      resolve();
    }, 450);
  });
});

runQueue().then(function () {
  if (failed.length) {
    console.error(failed.length + ' failed');
    process.exit(1);
  }
});
