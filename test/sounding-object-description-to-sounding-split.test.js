/**
 * Q53 complete sounding-object description → complete sounding split for 極く.
 * Two slides. Slide 1 is the locked description. Slide 2 is 4-choose-1.
 * The five previously live quizzes stay. Q47 stays off the list.
 *   node test/sounding-object-description-to-sounding-split.test.js
 */
'use strict';

const assert = require('assert');
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const QuizRunner = require(path.join(root, 'js/quiz-runner.js'));
const Schedule = require(path.join(root, 'js/schedule.js'));

const QUIZ_ID = 'q53-goku-sounding-object-description-to-sounding-split-v1';
const Q49_ID = 'q49-goku-sounding-mnemonic-to-combined-image-v1';
const Q50_ID = 'q50-goku-combined-image-to-meaning-object-v1';
const Q51_ID = 'q51-goku-yifa-to-meaning-object-link-v1';
const Q52_ID = 'q52-goku-sounding-short-to-sounding-split-link-v1';
const Q54_ID = 'q54-goku-sounding-mnemonic-to-spoken-japanese-v1';
const Q47_ID = 'q47-goku-native-meaning-to-meaning-object-v1';
const CACHE = '20261221semai';
const PREVIOUS_CACHE = '20261219q52';
const SENTENCE = '極く狭い路地の奥にひっそりとある店で、少しでも気を抜くと見落としてしまう。';
const TITLE = '完整 sounding 物件描述 → 完整 sounding split';
const DESCRIPTION = '站住的綠色尖耳哥布林，同哥布林高舉的超巨型綠色拳頭';
const REMEMBER = '已經記好';
const INSTRUCTION = '揀番啱既諧音';
const CORRECT = '哥拳';
const FAIL = '唔啱';
const POOL = [
  '蛇賣',
  '攞氈螺',
  '鱷拳梨',
  'Heat鎖裂駝',
  '壓路',
  'meat蛇掟',
  'squat獅釘磨',
  '企鵝碌cool丼',
  '米鵝dog舌釘獅馬烏',
];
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
    this._text = '';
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

function joinedText(rootNode) {
  const out = [];
  walk(rootNode, function (node) {
    if (node._text) out.push(node._text);
  });
  return out.join('\n');
}

function choiceButtons(rootNode) {
  return buttons(rootNode).filter(function (node) {
    return String(node.className).indexOf('q53-choice') !== -1;
  });
}

function failNode(rootNode) {
  return findAll(rootNode, function (node) {
    return String(node.className).indexOf('q53-fail') !== -1;
  })[0];
}

function fixedRandom(values) {
  let i = 0;
  return function () {
    const value = i < values.length ? values[i] : values[values.length - 1];
    i += 1;
    return value;
  };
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

function wait(ms) {
  return new Promise(function (resolve) { setTimeout(resolve, ms); });
}

test('極く Q53 stays on disk and off the practice group beside Q54', function () {
  const manifest = JSON.parse(read('data/manifest.json'));
  const schedule = JSON.parse(read('data/schedule.json'));
  const groups = JSON.parse(read('data/groups.json'));
  const quiz = loadQuiz();
  const q51 = JSON.parse(read('data/quizzes/' + Q51_ID + '.json'));
  const q52 = JSON.parse(read('data/quizzes/' + Q52_ID + '.json'));
  assert.strictEqual(groups.groups[0].slug, 'goku-semai-roji');
  assert.deepStrictEqual(manifest.quizzes.map(function (meta) { return meta.quiz_id; }), MANIFEST_IDS);
  assert.ok(fs.existsSync(path.join(root, 'data/quizzes/' + Q47_ID + '.json')));
  assert.ok(!manifest.quizzes.some(function (meta) {
    return meta.quiz_id === Q47_ID || meta.objective === 'native_meaning_to_meaning_object';
  }));
  assert.ok(fs.existsSync(path.join(root, 'data/quizzes/' + QUIZ_ID + '.json')));
  assert.ok(manifest.quizzes.some(function (meta) {
    return meta.quiz_id === QUIZ_ID && meta.objective === 'sounding_object_description_to_sounding_split';
  }));
  const row = manifest.quizzes[0];
  assert.strictEqual(row.quiz_id, 'q51-goku-yifa-to-meaning-object-link-v1');
  assert.strictEqual(row.objective, 'yifa_to_meaning_object_link');
  assert.strictEqual(row.chunk_id, 1);
  assert.strictEqual(row.kind, 'chunk');
  assert.strictEqual(row.file, 'data/quizzes/q51-goku-yifa-to-meaning-object-link-v1.json');
  assert.ok(fs.existsSync(path.join(root, 'data/quizzes/' + Q54_ID + '.json')));
  assert.ok(manifest.quizzes.some(function (meta) { return meta.quiz_id === Q54_ID; }));
  assert.strictEqual(quiz.q_number, 'Q53');
  assert.strictEqual(quiz.question_number, 53);
  assert.strictEqual(quiz.official_objective_id, null);
  assert.strictEqual(quiz.title, TITLE);
  assert.strictEqual(quiz.direction, TITLE);
  assert.strictEqual(quiz.chunk.text, '極く');
  assert.strictEqual(quiz.chunk.show_on_question, false);
  assert.strictEqual(quiz.page_count, 2);
  assert.strictEqual(quiz.slides.length, 2);
  assert.strictEqual(quiz.slides[0].text, DESCRIPTION);
  assert.strictEqual(quiz.slides[0].instruction, '');
  assert.strictEqual(quiz.slides[0].instruction_shown, false);
  assert.strictEqual(quiz.slides[0].button, REMEMBER);
  assert.strictEqual(quiz.slides[1].instruction, INSTRUCTION);
  assert.strictEqual(quiz.slides[1].keep_slide_1_description, false);
  assert.strictEqual(quiz.correct, CORRECT);
  assert.strictEqual(quiz.correct.indexOf('/'), -1);
  assert.strictEqual(quiz.correct.indexOf('／'), -1);
  assert.deepStrictEqual(quiz.distractor_pool.map(function (item) { return item.text; }), POOL);
  assert.strictEqual(JSON.stringify(quiz).indexOf('哥／拳'), -1);
  assert.strictEqual(JSON.stringify(quiz).indexOf('攢'), -1);
  assert.strictEqual(JSON.stringify(quiz).indexOf('毠'), -1);
  assert.ok(JSON.stringify(quiz).indexOf('攞氈螺') !== -1);
  quiz.distractor_pool.forEach(function (item) {
    assert.strictEqual(item.text.indexOf('/'), -1, item.text);
    assert.strictEqual(item.text.indexOf('／'), -1, item.text);
    assert.notStrictEqual(item.chunk, '極く');
  });
  assert.strictEqual(quiz.not_written_to_notion, true);
  assert.strictEqual(quiz.not_written_to_lucid, true);
  assert.strictEqual(quiz.not_written_to_miro, true);
  assert.strictEqual(q51.instruction, '');
  assert.strictEqual(q52.instruction, '左邊連去右邊');
  assert.strictEqual(quiz.sentence, SENTENCE);
  assert.deepStrictEqual(schedule.chunk_schedule.sounding_object_description_to_sounding_split, ['T01']);
  assert.ok(!schedule.passage_schedule.sounding_object_description_to_sounding_split);
  assert.ok(!schedule.sentence_schedule.sounding_object_description_to_sounding_split);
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
  const q53Files = fs.readdirSync(path.join(root, 'data/quizzes')).filter(function (name) {
    return name.indexOf('q53-') === 0;
  });
  assert.deepStrictEqual(q53Files.slice().sort(), [QUIZ_ID + '.json', 'q53-semai-sounding-object-description-to-sounding-split-v1.json', 'q53-rojino-sounding-object-description-to-sounding-split-v1.json', 'q53-okuni-sounding-object-description-to-sounding-split-v1.json'].sort());
  assert.ok(read('js/group.js').indexOf('data/manifest.json?v=' + CACHE) !== -1);
  assert.ok(read('js/group.js').indexOf('data/manifest.json?v=' + PREVIOUS_CACHE) === -1);
  assert.ok(read('js/group.js').indexOf("file.indexOf('q53-goku-sounding-object-description-to-sounding-split-') !== -1") !== -1);
  assert.ok(read('js/group.js').indexOf("quiz.objective === 'sounding_object_description_to_sounding_split'") !== -1);
  assert.ok(read('js/group.js').indexOf("firstObjective === 'sounding_object_description_to_sounding_split'") !== -1);
  assert.ok(read('group.html').indexOf('js/quiz-runner.js?v=20261221piece') !== -1);
  assert.ok(read('group.html').indexOf('js/quiz-runner.js?v=' + PREVIOUS_CACHE) === -1);
  assert.ok(read('group.html').indexOf('css/app.css?v=' + CACHE) !== -1);
  assert.ok(read('index.html').indexOf('js/app.js?v=20261221okuni') !== -1);
  assert.strictEqual(QuizRunner.SOUNDING_SPLIT_CHOICE_STEP_LABEL, TITLE);
  assert.strictEqual(QuizRunner.SOUNDING_SPLIT_CHOICE_DESCRIPTION, DESCRIPTION);
  assert.strictEqual(QuizRunner.SOUNDING_SPLIT_CHOICE_REMEMBER_LABEL, REMEMBER);
  assert.strictEqual(QuizRunner.SOUNDING_SPLIT_CHOICE_INSTRUCTION, INSTRUCTION);
  assert.strictEqual(QuizRunner.SOUNDING_SPLIT_CHOICE_CORRECT, CORRECT);
  const how = read('README.md').split('\n').filter(function (line) {
    return line.indexOf('Q53 `' + QUIZ_ID + '`') === 0;
  });
  assert.strictEqual(how.length, 1);
  assert.ok(how[0].indexOf(TITLE) !== -1);
  assert.ok(how[0].indexOf(DESCRIPTION) !== -1);
  assert.ok(how[0].indexOf(REMEMBER) !== -1);
  assert.ok(how[0].indexOf(INSTRUCTION) !== -1);
  assert.ok(how[0].indexOf(CORRECT) !== -1);
  assert.ok(how[0].indexOf(CACHE) !== -1);
  assert.ok(how[0].indexOf('唔顯示 chunk 寫法「極く」') !== -1);
  assert.ok(how[0].indexOf('冇寫 Miro') !== -1);
  POOL.forEach(function (text) {
    assert.ok(how[0].indexOf(text) !== -1, text);
  });
  [
    ['sounding-roji-1-v1', CORRECT],
    ['sounding-roji-2-v1', '蛇賣'],
    ['sounding-roji-3-v1', '攞氈螺'],
    ['sounding-roji-4-v1', '鱷拳梨'],
    ['sounding-roji-5-v1', 'Heat鎖裂駝'],
    ['sounding-chashu-shittori-8-v1', '壓路'],
    ['sounding-roji-7-v1', 'meat蛇掟'],
    ['sounding-roji-8-v1', 'squat獅釘磨'],
    ['sounding-roji-9-v1', '企鵝碌cool丼'],
    ['sounding-roji-10-v1', '米鵝dog舌釘獅馬烏'],
  ].forEach(function (pair) {
    const source = JSON.parse(read('data/quizzes/' + pair[0] + '.json'));
    assert.strictEqual(source.slides[1].correct, pair[1], pair[0]);
  });
});

test('each visit draws 3 different pool distractors and shuffles the 4 options', function () {
  const quiz = loadQuiz();
  const seenOrders = {};
  const seenDistractors = {};
  for (let n = 0; n < 80; n += 1) {
    const drawn = QuizRunner.sampleSoundingSplitChoice(quiz, Math.random);
    assert.strictEqual(drawn.correct, CORRECT);
    assert.strictEqual(drawn.distractors.length, 3);
    assert.strictEqual(new Set(drawn.distractors).size, 3);
    drawn.distractors.forEach(function (text) {
      assert.ok(POOL.indexOf(text) !== -1, text);
      assert.notStrictEqual(text, CORRECT);
      assert.strictEqual(text.indexOf('/'), -1);
      assert.strictEqual(text.indexOf('／'), -1);
    });
    assert.strictEqual(drawn.options.length, 4);
    assert.ok(drawn.options.indexOf(CORRECT) !== -1);
    drawn.distractors.forEach(function (text) {
      assert.ok(drawn.options.indexOf(text) !== -1, text);
    });
    seenOrders[drawn.options.join('|')] = true;
    seenDistractors[drawn.distractors.slice().sort().join('|')] = true;
  }
  assert.ok(Object.keys(seenOrders).length > 1);
  assert.ok(Object.keys(seenDistractors).length > 1);

  const slides = QuizRunner.soundingSplitChoiceSlides(quiz, fixedRandom([0, 0, 0, 0, 0, 0, 0, 0, 0.999]));
  assert.strictEqual(slides.length, 2);
  assert.strictEqual(slides[0].type, 'sounding_object_description');
  assert.strictEqual(slides[0].text, DESCRIPTION);
  assert.strictEqual(slides[0].instruction, '');
  assert.strictEqual(slides[0].button, REMEMBER);
  assert.strictEqual(slides[1].type, 'sounding_split_choice');
  assert.strictEqual(slides[1].instruction, INSTRUCTION);
  assert.strictEqual(slides[1].correct, CORRECT);
  assert.strictEqual(slides[1].options.length, 4);
});

test('slide 1 shows the locked description, empty instruction, and 已經記好', function () {
  const quiz = loadQuiz();
  quiz._random = fixedRandom([0, 0, 0, 0, 0, 0, 0, 0, 0.999]);
  const view = runQuiz(quiz);
  const visible = joinedText(view.host);
  assert.ok(visible.indexOf(DESCRIPTION) !== -1);
  assert.strictEqual(visible.indexOf(INSTRUCTION), -1);
  assert.strictEqual(visible.indexOf('極く'), -1);
  assert.strictEqual(visible.indexOf(CORRECT), -1);
  const remember = buttons(view.host).filter(function (node) { return node.textContent === REMEMBER; });
  assert.strictEqual(remember.length, 1);
  assert.ok(!buttons(view.host).some(function (node) { return node.textContent === '下一題'; }));
  assert.strictEqual(choiceButtons(view.host).length, 0);
  const instructions = findAll(view.host, function (node) {
    return String(node.className).indexOf('instruction') !== -1;
  });
  assert.strictEqual(instructions.length, 0);
  const report = QuizRunner.formatReport(quiz, {
    groupTitle: SENTENCE,
    groupSlug: 'goku-semai-roji',
    kind: 'chunk',
    chunkId: 1,
    chunkText: '極く',
  });
  assert.ok(report.indexOf(TITLE) !== -1);
  assert.strictEqual(report.indexOf('極く'), -1);
  assert.strictEqual(report.indexOf(SENTENCE), -1);
  const css = read('css/app.css');
  assert.ok(css.indexOf('.q53-description') !== -1);
  assert.ok(css.indexOf('.q53-choice') !== -1);
  assert.ok(css.indexOf('min-height: 48px') !== -1);
  assert.ok(css.indexOf('body.q53-quiz #queue-list') !== -1);
  assert.ok(css.indexOf('body.q53-quiz #sync-panel') !== -1);
});

test('slide 2 drops the description, asks 揀番啱既諧音, and shows 4 options', function () {
  const quiz = loadQuiz();
  quiz._random = fixedRandom([0, 0, 0, 0, 0, 0, 0, 0, 0.999]);
  const view = runQuiz(quiz);
  buttons(view.host).filter(function (node) { return node.textContent === REMEMBER; })[0].click();
  const visible = joinedText(view.host);
  assert.strictEqual(visible.indexOf(DESCRIPTION), -1);
  assert.ok(visible.indexOf(INSTRUCTION) !== -1);
  assert.strictEqual(visible.indexOf('極く'), -1);
  assert.strictEqual(visible.indexOf('哥／拳'), -1);
  const choices = choiceButtons(view.host).map(function (node) { return node.textContent; });
  assert.strictEqual(choices.length, 4);
  assert.ok(choices.indexOf(CORRECT) !== -1);
  choices.forEach(function (text) {
    assert.strictEqual(text.indexOf('/'), -1, text);
    assert.strictEqual(text.indexOf('／'), -1, text);
  });
  const fail = failNode(view.host);
  assert.ok(fail);
  assert.strictEqual(fail.hidden, true);
  const choiceHost = fail.parentNode;
  const kids = choiceHost.children;
  const failAt = kids.indexOf(fail);
  const listAt = kids.findIndex(function (node) {
    return String(node.className).indexOf('q53-choices') !== -1;
  });
  assert.ok(failAt !== -1 && listAt !== -1 && failAt < listAt);
  assert.ok(!buttons(view.host).some(function (node) { return node.textContent === '提交'; }));
  assert.ok(!buttons(view.host).some(function (node) { return node.textCount === '下一題' || node.textContent === '下一題'; }));
});

test('a wrong choice shows 唔啱 above the options and can be redone without revealing 哥拳', function () {
  const quiz = loadQuiz();
  quiz._random = fixedRandom([0, 0, 0, 0, 0, 0, 0, 0, 0.999]);
  const view = runQuiz(quiz);
  buttons(view.host).filter(function (node) { return node.textContent === REMEMBER; })[0].click();
  const before = choiceButtons(view.host).map(function (node) { return node.textContent; });
  const wrong = choiceButtons(view.host).filter(function (node) { return node.textContent !== CORRECT; })[0];
  wrong.click();
  assert.strictEqual(view.passed.n, 0);
  const fail = failNode(view.host);
  assert.strictEqual(fail.hidden, false);
  assert.strictEqual(fail.textContent, FAIL);
  const after = choiceButtons(view.host).map(function (node) { return node.textContent; });
  assert.deepStrictEqual(after, before);
  const visible = joinedText(view.host);
  assert.ok(visible.indexOf(FAIL) !== -1);
  assert.strictEqual(visible.indexOf('正確是'), -1);
  assert.ok(!buttons(view.host).some(function (node) { return node.classList.contains('selected') && node.textContent === CORRECT; }));
});

test('a correct choice goes straight on without 啱 or 下一題', function () {
  const quiz = loadQuiz();
  quiz._random = fixedRandom([0, 0, 0, 0, 0, 0, 0, 0, 0.999]);
  const view = runQuiz(quiz);
  buttons(view.host).filter(function (node) { return node.textContent === REMEMBER; })[0].click();
  choiceButtons(view.host).filter(function (node) { return node.textContent === CORRECT; })[0].click();
  assert.strictEqual(joinedText(view.host).indexOf('啱'), -1);
  assert.ok(!buttons(view.host).some(function (node) { return node.textContent === '下一題'; }));
  return wait(450).then(function () {
    assert.strictEqual(view.passed.n, 1);
  });
});

runQueue().then(function () {
  if (failed.length) {
    console.error(failed.length + ' failed');
    process.exit(1);
  }
});
