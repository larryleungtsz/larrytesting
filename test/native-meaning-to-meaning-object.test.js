/**
 * Q47 native meaning → meaning object for 極く on the test site.
 * One question. The stem is 「極其」. The correct option is the Q3 極く
 * description. Three distractors are drawn from the other nine same-passage
 * Q3 descriptions each time the question is entered.
 * pronunciation-contrast-aru-v1 stays. Q47 is off the practice list.
 * The JSON and the runner stay. The second bridge stays off the site.
 *   node test/native-meaning-to-meaning-object.test.js
 */
'use strict';

const assert = require('assert');
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const QuizRunner = require(path.join(root, 'js/quiz-runner.js'));
const Schedule = require(path.join(root, 'js/schedule.js'));

const QUIZ_ID = 'q47-goku-native-meaning-to-meaning-object-v1';
const CACHE = '20261221semai';
const SENTENCE = '極く狭い路地の奥にひっそりとある店で、少しでも気を抜くと見落としてしまう。';
const STEM = '極其';
const Q2_TAIL = '請點選與這個詞相關的物件同區域。';
const FAIL = '唔啱';
const CORRECT = '一根巨大的溫度計雕像，裡面的紅色液柱頂穿了頂部的玻璃，瘋狂向上噴出一個寫著「MAX」的紅色小旗子，代表程度達到極限。';
const POOL = [
  ['MO2', '狭い', '兩面極度靠近、夾縫寬度僅能容下一個掌心的垂直混凝土牆壁，牆中間塞著一把被壓得扁扁的量尺。'],
  ['MO3', '路地の', '一塊復古的金屬路牌，上面描繪著兩側高樓夾著細長小巷的圖案，下方懸掛著一個鎖頭連結環（代表「的」的屬性連結）。'],
  ['MO4', '奥に', '一個長長的深邃木走廊模型，盡頭有一顆發光的紅色目標圓點，邊緣帶有箭頭指著漆黑的最底端。'],
  ['MO5', 'ひっそりと', '一個戴著黑色口罩的石膏人頭雕像，唇前豎著一根白皙的手指，正做出標準的「噓——（靜音）」靜態手勢。'],
  ['MO6', 'ある', '空掌向上攤開、掌心剛托住一件小物停住'],
  ['MO7', '店で', '一座帶有紅白相間遮陽棚的古典小店鋪模型，門口掛著一塊厚重的圓形「LOCATION / 在此處」地標定位針立牌。'],
  ['MO8', '少しでも', '一柄金屬精密滴管，管口正懸掛著一滴小到幾乎看不見、極其微小的晶瑩水珠，滴管旁還刻著「0.001 ml」的微量標記。'],
  ['MO9', '気を抜くと', '一根張得極緊、卻在中間出現裂痕並開始有些鬆弛鬆脫的粗麻繩，旁邊立著一個全身肌肉放鬆、垂頭喪氣的鬆懈草人雕像。'],
  ['MO10', '見落としてしまう', '一副鏡片被厚厚灰塵遮蔽的黑色黑框眼鏡，眼鏡前擺著一個打著紅色巨大大叉叉（✖）的眼球圖騰，代表眼睛掠過卻錯失目標。'],
];
const DEMO = [
  CORRECT,
  '空掌向上攤開、掌心剛托住一件小物停住',
  '一個戴著黑色口罩的石膏人頭雕像，唇前豎著一根白皙的手指，正做出標準的「噓——（靜音）」靜態手勢。',
  '一個長長的深邃木走廊模型，盡頭有一顆發光的紅色目標圓點，邊緣帶有箭頭指著漆黑的最底端。',
];
const LIVE_ID = 'q59-goku-passage-yifa-to-yue-example-v1';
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

function wait(ms) {
  return new Promise(function (resolve) { setTimeout(resolve, ms); });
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

test('極く Q47 stays on disk and off the practice group beside ある Q33', function () {
  const manifest = JSON.parse(read('data/manifest.json'));
  const schedule = JSON.parse(read('data/schedule.json'));
  const groups = JSON.parse(read('data/groups.json'));
  const quiz = loadQuiz();
  const raw = read('data/quizzes/' + QUIZ_ID + '.json');
  assert.strictEqual(groups.groups[0].slug, 'goku-semai-roji');
  assert.deepStrictEqual(manifest.quizzes.map(function (meta) { return meta.quiz_id; }), MANIFEST_IDS);
  assert.ok(!manifest.quizzes.some(function (meta) {
    return meta.quiz_id === QUIZ_ID || meta.objective === 'native_meaning_to_meaning_object';
  }));
  assert.ok(fs.existsSync(path.join(root, 'data/quizzes/' + QUIZ_ID + '.json')));
  const live = manifest.quizzes[0];
  assert.strictEqual(live.quiz_id, 'q51-goku-yifa-to-meaning-object-link-v1');
  assert.strictEqual(live.objective, 'yifa_to_meaning_object_link');
  assert.strictEqual(live.kind, 'chunk');
  assert.strictEqual(live.level, 1);
  assert.strictEqual(live.variant, 1);
  assert.strictEqual(live.chunk_id, 1);
  assert.strictEqual(live.sentence, SENTENCE);
  assert.strictEqual(live.file, 'data/quizzes/q51-goku-yifa-to-meaning-object-link-v1.json');
  assert.ok(fs.existsSync(path.join(root, 'data/quizzes/pronunciation-contrast-aru-v1.json')));
  assert.ok(!manifest.quizzes.some(function (meta) {
    return meta.quiz_id === 'pronunciation-contrast-aru-v1';
  }));
  assert.ok(manifest.quizzes.some(function (meta) {
    return meta.quiz_id === 'pronunciation-contrast-goku-v1' && meta.objective === 'pronunciation_contrast';
  }));
  assert.ok(fs.existsSync(path.join(root, 'data/quizzes/q49-goku-sounding-mnemonic-to-combined-image-v1.json')));
  assert.ok(manifest.quizzes.some(function (meta) {
    return meta.quiz_id === 'q49-goku-sounding-mnemonic-to-combined-image-v1';
  }));
  assert.strictEqual(quiz.quiz_id, QUIZ_ID);
  assert.strictEqual(quiz.q_number, 'Q47');
  assert.strictEqual(quiz.question_number, 47);
  assert.strictEqual(quiz.official_objective_id, null);
  assert.strictEqual(quiz.direction, '母語意思 → 意思物件');
  assert.strictEqual(quiz.title, '母語意思 → 意思物件');
  assert.strictEqual(quiz.chunk.id, 1);
  assert.strictEqual(quiz.chunk.text, '極く');
  assert.strictEqual(quiz.one_chunk_one_item, true);
  assert.strictEqual(quiz.page_count, 1);
  assert.strictEqual(quiz.answer_mode, 'single_choice_4');
  assert.strictEqual(quiz.instruction, null);
  assert.strictEqual(quiz.stimulus.kind, 'q2_native_meaning');
  assert.strictEqual(quiz.stimulus.text, STEM);
  assert.strictEqual(quiz.stimulus.show_chunk_text, false);
  assert.strictEqual(quiz.correct_answer.text, CORRECT);
  assert.strictEqual(quiz.correct_answer.source_chunk, '極く');
  assert.strictEqual(quiz.grading.on_fail_message, FAIL);
  assert.strictEqual(quiz.grading.on_fail_allow_retry, true);
  assert.strictEqual(quiz.grading.on_fail_do_not_reveal_answers, true);
  assert.strictEqual(quiz.demo_sampling_locked, false);
  assert.strictEqual(quiz.distractor_pool.count, 9);
  assert.strictEqual(quiz.distractor_pool.entries.length, 9);
  assert.strictEqual(quiz.not_written_to_notion, true);
  assert.strictEqual(quiz.not_written_to_lucid, true);
  POOL.forEach(function (row, index) {
    const item = quiz.distractor_pool.entries[index];
    assert.strictEqual(item.pool_id, row[0]);
    assert.strictEqual(item.source_chunk, row[1]);
    assert.strictEqual(item.text, row[2]);
    assert.notStrictEqual(item.text, CORRECT);
    assert.notStrictEqual(item.source_chunk, '極く');
  });
  assert.strictEqual(raw.indexOf(Q2_TAIL), -1);
  assert.strictEqual(raw.indexOf('options_in_demo_order'), -1);
  assert.strictEqual(raw.indexOf('宮圖'), -1);
  assert.strictEqual(raw.indexOf('結合圖'), -1);
  assert.strictEqual(raw.split(CORRECT).length - 1, 1);
  const q47Files = fs.readdirSync(path.join(root, 'data/quizzes')).filter(function (name) {
    return name.indexOf('q47-') === 0;
  });
  assert.deepStrictEqual(q47Files, [QUIZ_ID + '.json']);
  assert.deepStrictEqual(schedule.chunk_schedule.native_meaning_to_meaning_object, ['T01']);
  assert.ok(!schedule.passage_schedule.native_meaning_to_meaning_object);
  assert.ok(!schedule.sentence_schedule.native_meaning_to_meaning_object);
  const now = Date.parse('2026-12-17T12:00:00+08:00');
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
  assert.deepStrictEqual(presented.map(function (meta) { return meta.quiz_id; }), DUE_IDS);
  assert.ok(read('js/group.js').indexOf('data/manifest.json?v=' + CACHE) !== -1);
  assert.ok(read('js/group.js').indexOf('data/schedule.json?v=' + CACHE) !== -1);
  assert.ok(read('js/app.js').indexOf('data/manifest.json?v=' + CACHE) !== -1);
  assert.ok(read('js/group.js').indexOf("file.indexOf('q47-goku-native-meaning-to-meaning-object-') !== -1") !== -1);
  assert.ok(read('js/group.js').indexOf("return '?v=" + CACHE + "'") !== -1);
  assert.ok(read('group.html').indexOf('js/group.js?v=20261221rojino') !== -1);
  assert.ok(read('group.html').indexOf('js/quiz-runner.js?v=20261221semai') !== -1);
  assert.ok(read('index.html').indexOf('js/app.js?v=20261221rojino') !== -1);
  assert.ok(read('js/group.js').indexOf("quiz.objective === 'native_meaning_to_meaning_object'") !== -1);
  assert.strictEqual(read('data/pronunciation-analyses.json').indexOf(QUIZ_ID), -1);
  const how = read('README.md').split('\n').filter(function (line) {
    return line.indexOf('Q47 `' + QUIZ_ID + '`') === 0;
  });
  assert.strictEqual(how.length, 1);
  assert.ok(how[0].indexOf(STEM) !== -1);
  assert.ok(how[0].indexOf(FAIL) !== -1);
  assert.ok(how[0].indexOf(CORRECT) !== -1);
  assert.ok(how[0].indexOf('pronunciation-contrast-aru-v1') !== -1);
  assert.ok(how[0].indexOf(CACHE) !== -1);
  assert.ok(how[0].indexOf('說明文字留空') !== -1);
  assert.ok(how[0].indexOf('未鎖') !== -1);
  assert.ok(how[0].indexOf('暫時下架') !== -1);
  assert.ok(how[0].indexOf('冇寫入 `data/manifest.json`') !== -1);
  assert.ok(read('js/quiz-runner.js').indexOf("var NATIVE_MEANING_OBJECTIVE = 'native_meaning_to_meaning_object'") !== -1);
});

test('each entry draws exactly three other Q3 descriptions and does not freeze the demo', function () {
  const quiz = loadQuiz();
  const pool = {};
  quiz.distractor_pool.entries.forEach(function (item) {
    pool[item.text] = item.source_chunk;
  });
  const seenSets = {};
  const seenOrders = {};
  const seenSeats = {};
  const seenChunks = {};
  let matchedDemo = 0;
  for (var i = 0; i < 200; i++) {
    const drawn = QuizRunner.sampleNativeMeaningToMeaningObject(quiz);
    assert.strictEqual(drawn.k, 1);
    assert.strictEqual(drawn.distractor_count, 3);
    assert.strictEqual(drawn.options.length, 4);
    const optionText = drawn.options.map(function (item) { return item.text; });
    assert.deepStrictEqual(drawn.correct.map(function (item) { return item.text; }), [CORRECT]);
    assert.strictEqual(new Set(optionText).size, 4);
    assert.ok(optionText.indexOf(CORRECT) !== -1);
    drawn.distractors.forEach(function (item) {
      assert.strictEqual(typeof pool[item.text], 'string', item.text);
      assert.notStrictEqual(item.text, CORRECT);
      assert.notStrictEqual(item.source_chunk, '極く');
      assert.strictEqual(item.source_chunk, pool[item.text]);
      seenChunks[item.source_chunk] = true;
    });
    const setKey = drawn.distractors.map(function (item) { return item.text; }).slice().sort().join('\n');
    seenSets[setKey] = true;
    seenOrders[optionText.join('\n')] = true;
    seenSeats[optionText.indexOf(CORRECT)] = true;
    if (optionText.join('\n') === DEMO.join('\n')) matchedDemo += 1;
  }
  assert.ok(Object.keys(seenSets).length > 8);
  assert.ok(Object.keys(seenOrders).length > 8);
  assert.strictEqual(Object.keys(seenSeats).length, 4);
  assert.ok(matchedDemo < 200);
  assert.deepStrictEqual(Object.keys(seenChunks).sort(), POOL.map(function (row) { return row[1]; }).sort());
  const slides = QuizRunner.nativeMeaningToMeaningObjectSlides(quiz);
  assert.strictEqual(slides.length, 1);
  assert.strictEqual(slides[0].type, 'object_description_to_meaning');
  assert.strictEqual(slides[0].stem, STEM);
  assert.strictEqual(slides[0].instruction, '');
  assert.strictEqual(slides[0].show_chunk_text, false);
  assert.deepStrictEqual(slides[0].correct, [CORRECT]);
  assert.strictEqual(slides[0].options.length, 4);
  assert.strictEqual(slides[0].distractor_count, 3);
  assert.strictEqual(slides[0].reveal_answers, false);
  assert.strictEqual(slides[0].fail_message, FAIL);
  assert.strictEqual(slides[0].options.indexOf(Q2_TAIL), -1);
  const report = QuizRunner.formatReport(quiz, {
    groupTitle: SENTENCE,
    groupSlug: 'goku-semai-roji',
    kind: 'chunk',
    chunkId: 1,
    chunkText: '極く',
  });
  assert.strictEqual(report.indexOf('極く'), -1);
  assert.strictEqual(report.indexOf(SENTENCE), -1);
  assert.ok(report.indexOf('母語意思 → 意思物件') !== -1);
  assert.strictEqual(QuizRunner.NATIVE_MEANING_STEP_LABEL, '母語意思 → 意思物件');
  assert.strictEqual(QuizRunner.NATIVE_MEANING_FAIL_MESSAGE, FAIL);
});

test('a wrong answer says 唔啱 and can be retried without revealing the answer', async function () {
  installDom();
  const quiz = loadQuiz();
  quiz._random = function () { return 0; };
  const expected = QuizRunner.nativeMeaningToMeaningObjectSlides(quiz)[0];
  const again = QuizRunner.nativeMeaningToMeaningObjectSlides(quiz)[0];
  assert.deepStrictEqual(again.options, expected.options);
  const rootNode = document.createElement('div');
  let passed = 0;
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
  const stem = find(rootNode, function (node) { return node.className === 'object-description'; });
  const instruction = find(rootNode, function (node) { return node.className === 'instruction'; });
  const choices = findAll(rootNode, function (node) {
    return node.tagName === 'BUTTON' && String(node.className || '').indexOf('choice') !== -1;
  });
  const submit = find(rootNode, function (node) {
    return node.tagName === 'BUTTON' && node.textContent === '提交';
  });
  const feedback = find(rootNode, function (node) { return String(node.className || '').indexOf('quiz-feedback') !== -1; });
  const status = find(rootNode, function (node) { return node.className === 'quiz-status'; });
  const body = visibleText(rootNode);
  assert.strictEqual(stem.textContent, STEM);
  assert.strictEqual(instruction, null);
  assert.ok(status.textContent.indexOf('母語意思 → 意思物件') !== -1);
  assert.ok(status.textContent.indexOf('步驟 1/1') !== -1);
  assert.strictEqual(status.textContent.indexOf('極く'), -1);
  assert.deepStrictEqual(choices.map(function (node) { return node.textContent; }), expected.options);
  assert.strictEqual(choices.length, 4);
  assert.strictEqual(body.indexOf('極く'), -1);
  assert.strictEqual(body.indexOf(Q2_TAIL), -1);
  assert.strictEqual(body.indexOf('宮圖'), -1);
  assert.strictEqual(body.indexOf('結合圖'), -1);
  assert.ok(!find(rootNode, function (node) { return node.tagName === 'BUTTON' && node.textContent === '下一題'; }));
  submit.click();
  assert.strictEqual(passed, 0);
  assert.strictEqual(feedback.textContent, FAIL);
  assert.ok(String(feedback.className).indexOf('q42-fail') === -1);
  assert.ok(String(feedback.className).indexOf('q43-fail') === -1);
  const wrong = choices.filter(function (node) { return node.textContent !== CORRECT; })[0];
  wrong.click();
  assert.strictEqual(feedback.textContent, '');
  submit.click();
  assert.strictEqual(passed, 0);
  assert.strictEqual(feedback.textContent, FAIL);
  choices.forEach(function (node) {
    assert.strictEqual(String(node.className).indexOf('correct'), -1);
    assert.strictEqual(node.getAttribute('data-correct'), null);
  });
  assert.deepStrictEqual(choices.map(function (node) { return node.textContent; }), expected.options);
  const right = choices.filter(function (node) { return node.textContent === CORRECT; })[0];
  right.click();
  submit.click();
  await wait(500);
  assert.strictEqual(passed, 1);
});

runQueue().then(function () {
  if (failed.length) {
    console.error(failed.length + ' failed');
    process.exit(1);
  }
});
