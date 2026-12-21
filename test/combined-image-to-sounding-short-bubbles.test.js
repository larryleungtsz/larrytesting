/**
 * Q55 combined image → sounding 短描述 bubbles for 極く.
 * Slide 1 is the combined image with one green box around the sounding object.
 * Slide 2 samples 2 or 3 other chunks and shows every short description.
 * Q54 stays on the list. Q33 and Q47–Q53 stay off.
 *   node test/combined-image-to-sounding-short-bubbles.test.js
 */
'use strict';

const assert = require('assert');
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const QuizRunner = require(path.join(root, 'js/quiz-runner.js'));
const Schedule = require(path.join(root, 'js/schedule.js'));

const QUIZ_ID = 'q55-goku-combined-image-to-sounding-short-bubbles-v1';
const Q54_ID = 'q54-goku-sounding-mnemonic-to-spoken-japanese-v1';
const Q47_ID = 'q47-goku-native-meaning-to-meaning-object-v1';
const CACHE = '20261221semai';
const PREVIOUS_CACHE = '20261219q54only';
const SENTENCE = '極く狭い路地の奥にひっそりとある店で、少しでも気を抜くと見落としてしまう。';
const INTERNAL_LABEL = 'combined image → sounding 短描述 bubbles';
const REMEMBER = '已記住張圖';
const Q43_PREVIEW = '邊個bubble同呢個相關？';
const INSTRUCTION = '請撳相關嘅概念';
const FAIL = '唔啱';
const IMAGE = 'https://raw.githubusercontent.com/larryleungtsz/flashcard-app/9bb9cbac845d0da464e3e275835569e4dcc6cc10/images/goku-combined-v1.jpeg';
const HOTSPOT = { left: 52.33, top: 5.73, width: 38.37, height: 93.75 };
const CORRECT = [
  '綠色尖耳哥布林',
  '超巨型綠色拳頭',
];
const POOL = {
  '狭い': ['盤起身體、抬高頭的蛇', '掛牆小型木製雜貨檔'],
  '路地の': ['伸手向高處抓取的動作', '向外垂下的流蘇長氈', '仰頭向上望的卡通螺'],
  '奥に': ['站在走廊模型旁的鱷魚', '戴住拳套、握實揮出的拳頭', '表情暈眩、身體後傾的卡通梨'],
  'ひっそりと': ['蹲在明火 gas 爐旁、手持鎖鏈的人形', '身體出現裂紋的駱駝'],
  'ある': ['輾過路面的重型壓路機'],
  '店で': ['一塊未煮的生牛扒', '盤在石路上、張開嘴的大蛇', '拋向店鋪、停在半空的投擲動作'],
  '少しでも': ['屈膝下蹲的深蹲姿勢', '一隻獅子', '垂直豎立、正被敲打的一粒釘', '放在木座上的石製豆腐磨機'],
  '気を抜くと': ['一隻黑白身軀的企鵝', '在冰面上不停翻滾滑動的動作', '一碗丼飯'],
  '見落としてしまう': ['全身羽毛變成米粒的鵝', '一隻站立的狗', '嘴前端的一粒銀色圓珠', '皮膚偏黑、獅上身馬下身、背部融合光頭男上身的動物'],
};
const OTHER_CHUNKS = Object.keys(POOL);
const MANIFEST_IDS = ['q51-goku-yifa-to-meaning-object-link-v1', 'q50-goku-combined-image-to-meaning-object-v1', 'q56-goku-listen-sounding-pieces-combined-image-v1', 'q49-goku-sounding-mnemonic-to-combined-image-v1', 'sounding-roji-1-v1', 'q52-goku-sounding-short-to-sounding-split-link-v1', 'example-listen-roji-1-v1', 'q44-hear-tap-goku-v1', 'pronunciation-contrast-goku-v1', 'shadow-025-roji-1-v1', 'shadow-05-roji-1-v1', 'q59-goku-passage-yifa-to-yue-example-v1', 'yifa-to-spoken-target-goku-v1', 'yifa-to-yue-example-goku-v1', 'q51-goku-yifa-to-meaning-object-link-v1', 'meaning-object-roji-1-v1', 'q50-goku-combined-image-to-meaning-object-v1', 'q57-goku-combined-image-to-sounding-object-v1', 'q56-goku-listen-sounding-pieces-combined-image-v1', 'q55-goku-combined-image-to-sounding-short-bubbles-v1', 'q49-goku-sounding-mnemonic-to-combined-image-v1', 'q53-goku-sounding-object-description-to-sounding-split-v1', 'sounding-roji-1-v1', 'q52-goku-sounding-short-to-sounding-split-link-v1', 'q54-goku-sounding-mnemonic-to-spoken-japanese-v1', 'example-listen-roji-1-v1', 'q44-hear-tap-goku-v1', 'pronunciation-contrast-goku-v1', 'shadow-025-roji-1-v1', 'shadow-05-roji-1-v1', 'q39-cloze-speak-chunk-goku-v1', 'q59-goku-passage-yifa-to-yue-example-v1', 'yifa-to-spoken-target-goku-v1', 'q51-goku-yifa-to-meaning-object-link-v1', 'q50-goku-combined-image-to-meaning-object-v1', 'q56-goku-listen-sounding-pieces-combined-image-v1', 'q49-goku-sounding-mnemonic-to-combined-image-v1', 'sounding-roji-1-v1', 'q52-goku-sounding-short-to-sounding-split-link-v1', 'example-listen-roji-1-v1', 'q44-hear-tap-goku-v1', 'pronunciation-contrast-goku-v1', 'shadow-025-roji-1-v1', 'shadow-05-roji-1-v1', 'q59-goku-passage-yifa-to-yue-example-v1', 'yifa-to-spoken-target-goku-v1', 'yifa-to-yue-example-goku-v1', 'meaning-object-roji-1-v1', 'q57-goku-combined-image-to-sounding-object-v1', 'q55-goku-combined-image-to-sounding-short-bubbles-v1', 'q53-goku-sounding-object-description-to-sounding-split-v1', 'q54-goku-sounding-mnemonic-to-spoken-japanese-v1', 'q39-cloze-speak-chunk-goku-v1', 'yifa-to-yue-example-goku-v1', 'meaning-object-roji-1-v1', 'q57-goku-combined-image-to-sounding-object-v1', 'q55-goku-combined-image-to-sounding-short-bubbles-v1', 'q53-goku-sounding-object-description-to-sounding-split-v1', 'q54-goku-sounding-mnemonic-to-spoken-japanese-v1', 'q39-cloze-speak-chunk-goku-v1', 'yifa-to-yue-example-goku-v1', 'meaning-object-roji-1-v1', 'q57-goku-combined-image-to-sounding-object-v1', 'q55-goku-combined-image-to-sounding-short-bubbles-v1', 'q53-goku-sounding-object-description-to-sounding-split-v1', 'q54-goku-sounding-mnemonic-to-spoken-japanese-v1', 'shadow-025-roji-1-v1', 'q44-hear-tap-goku-v1', 'q59-goku-passage-yifa-to-yue-example-v1', 'yifa-to-spoken-target-goku-v1', 'q60-goku-yifa-to-sounding-object-v1', 'q61-goku-sounding-object-to-speaking-v1', 'q39-cloze-speak-chunk-goku-v1', 'q60-goku-yifa-to-sounding-object-v1', 'q61-goku-sounding-object-to-speaking-v1', 'q39-cloze-speak-chunk-goku-v1'];
const DUE_IDS = ['q51-goku-yifa-to-meaning-object-link-v1', 'q50-goku-combined-image-to-meaning-object-v1', 'q56-goku-listen-sounding-pieces-combined-image-v1', 'q49-goku-sounding-mnemonic-to-combined-image-v1', 'sounding-roji-1-v1', 'q52-goku-sounding-short-to-sounding-split-link-v1', 'example-listen-roji-1-v1', 'q44-hear-tap-goku-v1', 'pronunciation-contrast-goku-v1', 'shadow-025-roji-1-v1', 'shadow-05-roji-1-v1', 'q59-goku-passage-yifa-to-yue-example-v1', 'yifa-to-spoken-target-goku-v1', 'yifa-to-yue-example-goku-v1', 'q51-goku-yifa-to-meaning-object-link-v1', 'meaning-object-roji-1-v1', 'q50-goku-combined-image-to-meaning-object-v1', 'q57-goku-combined-image-to-sounding-object-v1', 'q56-goku-listen-sounding-pieces-combined-image-v1', 'q55-goku-combined-image-to-sounding-short-bubbles-v1', 'q49-goku-sounding-mnemonic-to-combined-image-v1', 'q53-goku-sounding-object-description-to-sounding-split-v1', 'sounding-roji-1-v1', 'q52-goku-sounding-short-to-sounding-split-link-v1', 'q54-goku-sounding-mnemonic-to-spoken-japanese-v1', 'example-listen-roji-1-v1', 'q44-hear-tap-goku-v1', 'pronunciation-contrast-goku-v1', 'shadow-025-roji-1-v1', 'shadow-05-roji-1-v1', 'q39-cloze-speak-chunk-goku-v1', 'q59-goku-passage-yifa-to-yue-example-v1', 'yifa-to-spoken-target-goku-v1', 'q51-goku-yifa-to-meaning-object-link-v1', 'q50-goku-combined-image-to-meaning-object-v1', 'q56-goku-listen-sounding-pieces-combined-image-v1', 'q49-goku-sounding-mnemonic-to-combined-image-v1', 'sounding-roji-1-v1', 'q52-goku-sounding-short-to-sounding-split-link-v1', 'example-listen-roji-1-v1', 'q44-hear-tap-goku-v1', 'pronunciation-contrast-goku-v1', 'shadow-025-roji-1-v1', 'shadow-05-roji-1-v1', 'q59-goku-passage-yifa-to-yue-example-v1', 'yifa-to-spoken-target-goku-v1', 'yifa-to-yue-example-goku-v1', 'meaning-object-roji-1-v1', 'q57-goku-combined-image-to-sounding-object-v1', 'q55-goku-combined-image-to-sounding-short-bubbles-v1', 'q53-goku-sounding-object-description-to-sounding-split-v1', 'q54-goku-sounding-mnemonic-to-spoken-japanese-v1', 'q39-cloze-speak-chunk-goku-v1', 'yifa-to-yue-example-goku-v1', 'meaning-object-roji-1-v1', 'q57-goku-combined-image-to-sounding-object-v1', 'q55-goku-combined-image-to-sounding-short-bubbles-v1', 'q53-goku-sounding-object-description-to-sounding-split-v1', 'q54-goku-sounding-mnemonic-to-spoken-japanese-v1', 'q39-cloze-speak-chunk-goku-v1', 'yifa-to-yue-example-goku-v1', 'meaning-object-roji-1-v1', 'q57-goku-combined-image-to-sounding-object-v1', 'q55-goku-combined-image-to-sounding-short-bubbles-v1', 'q53-goku-sounding-object-description-to-sounding-split-v1', 'q54-goku-sounding-mnemonic-to-spoken-japanese-v1', 'shadow-025-roji-1-v1', 'q44-hear-tap-goku-v1', 'q59-goku-passage-yifa-to-yue-example-v1', 'yifa-to-spoken-target-goku-v1', 'q60-goku-yifa-to-sounding-object-v1', 'q61-goku-sounding-object-to-speaking-v1', 'q39-cloze-speak-chunk-goku-v1', 'q60-goku-yifa-to-sounding-object-v1', 'q61-goku-sounding-object-to-speaking-v1', 'q39-cloze-speak-chunk-goku-v1'];
const OFF_IDS = [
  'pronunciation-contrast-aru-v1',
  'q47-goku-native-meaning-to-meaning-object-v1',
  'q49-goku-sounding-mnemonic-to-combined-image-v1',
  'q50-goku-combined-image-to-meaning-object-v1',
  'q52-goku-sounding-short-to-sounding-split-link-v1',
  'q53-goku-sounding-object-description-to-sounding-split-v1',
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

function chunksForTexts(texts) {
  const found = [];
  OTHER_CHUNKS.forEach(function (chunk) {
    if (POOL[chunk].some(function (text) { return texts.indexOf(text) !== -1; })) found.push(chunk);
  });
  return found;
}

test('Q55 is registered beside unchanged Q54, and unloaded quizzes stay off', function () {
  const manifest = JSON.parse(read('data/manifest.json'));
  const schedule = JSON.parse(read('data/schedule.json'));
  const groups = JSON.parse(read('data/groups.json'));
  const quiz = loadQuiz();
  const q54 = JSON.parse(read('data/quizzes/' + Q54_ID + '.json'));
  assert.strictEqual(groups.groups[0].slug, 'goku-semai-roji');
  assert.deepStrictEqual(manifest.quizzes.map(function (meta) { return meta.quiz_id; }), MANIFEST_IDS);
  assert.strictEqual(manifest.quizzes[0].quiz_id, 'q51-goku-yifa-to-meaning-object-link-v1');
  assert.strictEqual(manifest.quizzes[0].objective, 'yifa_to_meaning_object_link');
  assert.strictEqual(q54.prompt, '哥拳');
  assert.strictEqual(q54.instruction, '請讀出對應既日文');
  assert.ok(fs.existsSync(path.join(root, 'data/quizzes/' + QUIZ_ID + '.json')));
  assert.ok(manifest.quizzes.some(function (meta) { return meta.quiz_id === QUIZ_ID; }));
  assert.ok(manifest.quizzes.some(function (meta) { return meta.quiz_id === Q54_ID; }));
  const row = manifest.quizzes[0];
  assert.strictEqual(row.quiz_id, 'q51-goku-yifa-to-meaning-object-link-v1');
  assert.strictEqual(row.objective, 'yifa_to_meaning_object_link');
  assert.strictEqual(row.chunk_id, 1);
  assert.strictEqual(row.kind, 'chunk');
  assert.strictEqual(row.file, 'data/quizzes/q51-goku-yifa-to-meaning-object-link-v1.json');
  OFF_IDS.forEach(function (id) {
    assert.ok(fs.existsSync(path.join(root, 'data/quizzes/' + id + '.json')), id);
    if (['q51-goku-yifa-to-meaning-object-link-v1','q50-goku-combined-image-to-meaning-object-v1','q56-goku-listen-sounding-pieces-combined-image-v1','q49-goku-sounding-mnemonic-to-combined-image-v1','sounding-roji-1-v1','q52-goku-sounding-short-to-sounding-split-link-v1','example-listen-roji-1-v1','q44-hear-tap-goku-v1','pronunciation-contrast-goku-v1','shadow-025-roji-1-v1','shadow-05-roji-1-v1','q59-goku-passage-yifa-to-yue-example-v1','yifa-to-spoken-target-goku-v1','yifa-to-yue-example-goku-v1','q51-goku-yifa-to-meaning-object-link-v1','meaning-object-roji-1-v1','q50-goku-combined-image-to-meaning-object-v1','q57-goku-combined-image-to-sounding-object-v1','q56-goku-listen-sounding-pieces-combined-image-v1','q55-goku-combined-image-to-sounding-short-bubbles-v1','q49-goku-sounding-mnemonic-to-combined-image-v1','q53-goku-sounding-object-description-to-sounding-split-v1','sounding-roji-1-v1','q52-goku-sounding-short-to-sounding-split-link-v1','q54-goku-sounding-mnemonic-to-spoken-japanese-v1','example-listen-roji-1-v1','q44-hear-tap-goku-v1','pronunciation-contrast-goku-v1','shadow-025-roji-1-v1','shadow-05-roji-1-v1','q39-cloze-speak-chunk-goku-v1','q59-goku-passage-yifa-to-yue-example-v1','yifa-to-spoken-target-goku-v1','q51-goku-yifa-to-meaning-object-link-v1','q50-goku-combined-image-to-meaning-object-v1','q56-goku-listen-sounding-pieces-combined-image-v1','q49-goku-sounding-mnemonic-to-combined-image-v1','sounding-roji-1-v1','q52-goku-sounding-short-to-sounding-split-link-v1','example-listen-roji-1-v1','q44-hear-tap-goku-v1','pronunciation-contrast-goku-v1','shadow-025-roji-1-v1','shadow-05-roji-1-v1','q59-goku-passage-yifa-to-yue-example-v1','yifa-to-spoken-target-goku-v1','yifa-to-yue-example-goku-v1','meaning-object-roji-1-v1','q57-goku-combined-image-to-sounding-object-v1','q55-goku-combined-image-to-sounding-short-bubbles-v1','q53-goku-sounding-object-description-to-sounding-split-v1','q54-goku-sounding-mnemonic-to-spoken-japanese-v1','q39-cloze-speak-chunk-goku-v1','yifa-to-yue-example-goku-v1','meaning-object-roji-1-v1','q57-goku-combined-image-to-sounding-object-v1','q55-goku-combined-image-to-sounding-short-bubbles-v1','q53-goku-sounding-object-description-to-sounding-split-v1','q54-goku-sounding-mnemonic-to-spoken-japanese-v1','q39-cloze-speak-chunk-goku-v1','yifa-to-yue-example-goku-v1','meaning-object-roji-1-v1','q57-goku-combined-image-to-sounding-object-v1','q55-goku-combined-image-to-sounding-short-bubbles-v1','q53-goku-sounding-object-description-to-sounding-split-v1','q54-goku-sounding-mnemonic-to-spoken-japanese-v1','shadow-025-roji-1-v1','q44-hear-tap-goku-v1','q59-goku-passage-yifa-to-yue-example-v1','yifa-to-spoken-target-goku-v1','q60-goku-yifa-to-sounding-object-v1','q61-goku-sounding-object-to-speaking-v1','q39-cloze-speak-chunk-goku-v1','q60-goku-yifa-to-sounding-object-v1','q61-goku-sounding-object-to-speaking-v1','q39-cloze-speak-chunk-goku-v1'].indexOf(id) === -1) assert.ok(!manifest.quizzes.some(function (meta) { return meta.quiz_id === id; }), id);
  });
  assert.ok(fs.existsSync(path.join(root, 'data/quizzes/' + Q47_ID + '.json')));
  assert.strictEqual(quiz.q_number, 'Q55');
  assert.strictEqual(quiz.question_number, 55);
  assert.strictEqual(quiz.official_objective_id, null);
  assert.strictEqual(quiz.title, INTERNAL_LABEL);
  assert.strictEqual(quiz.title_status, '未定');
  assert.strictEqual(quiz.chunk.text, '極く');
  assert.strictEqual(quiz.chunk.show_on_question, false);
  assert.strictEqual(quiz.not_written_to_notion, true);
  assert.strictEqual(quiz.not_written_to_lucid, true);
  assert.strictEqual(quiz.not_written_to_miro, true);
  assert.strictEqual(quiz.slides.length, 2);
  assert.strictEqual(quiz.slides[0].instruction, '');
  assert.strictEqual(quiz.slides[0].instruction_shown, false);
  assert.strictEqual(quiz.slides[0].image, IMAGE);
  assert.strictEqual(quiz.slides[0].image_size.width, 2752);
  assert.strictEqual(quiz.slides[0].image_size.height, 1536);
  assert.strictEqual(quiz.slides[0].button, REMEMBER);
  assert.strictEqual(quiz.slides[0].hotspot_count, 1);
  assert.strictEqual(quiz.slides[0].learner_taps_hotspot, false);
  assert.deepStrictEqual({
    left: quiz.slides[0].hotspot.left,
    top: quiz.slides[0].hotspot.top,
    width: quiz.slides[0].hotspot.width,
    height: quiz.slides[0].hotspot.height,
  }, HOTSPOT);
  assert.strictEqual(quiz.slides[0].hotspot.unit, 'percent');
  assert.ok(!quiz.slides[1].bubbles);
  assert.deepStrictEqual(quiz.slides[1].correct_texts, CORRECT);
  assert.deepStrictEqual(quiz.slides[1].correct_bubbles.map(function (bubble) { return bubble.text; }), CORRECT);
  assert.strictEqual(quiz.slides[1].distractor_pool.length, 9);
  OTHER_CHUNKS.forEach(function (chunk) {
    const rowPool = quiz.slides[1].distractor_pool.filter(function (item) { return item.chunk === chunk; })[0];
    assert.ok(rowPool, chunk);
    assert.deepStrictEqual(rowPool.pieces.map(function (piece) { return piece.text; }), POOL[chunk]);
  });
  assert.deepStrictEqual(quiz.slides[1].sampling.never_draw, []);
  assert.strictEqual(quiz.slides[1].sampling.okuni_may_be_drawn, true);
  assert.strictEqual(quiz.slides[1].instruction, INSTRUCTION);
  assert.strictEqual(quiz.slides[1].shuffle, true);
  assert.strictEqual(quiz.slides[1].show_image, false);
  assert.strictEqual(quiz.slides[1].interaction.submit_button, false);
  assert.strictEqual(quiz.slides[1].interaction.wrong_message, FAIL);
  assert.deepStrictEqual(schedule.chunk_schedule.combined_image_to_sounding_short_bubbles, ['T01']);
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
  const presented = Schedule.fixedPracticeSequence(manifest.quizzes);
  assert.deepStrictEqual(presented.map(function (meta) { return meta.quiz_id; }), DUE_IDS);
  const q55Files = fs.readdirSync(path.join(root, 'data/quizzes')).filter(function (name) {
    return name.indexOf('q55-') === 0;
  });
  assert.deepStrictEqual(q55Files.slice().sort(), [QUIZ_ID + '.json', 'q55-semai-combined-image-to-sounding-short-bubbles-v1.json', 'q55-rojino-combined-image-to-sounding-short-bubbles-v1.json', 'q55-okuni-combined-image-to-sounding-short-bubbles-v1.json'].sort());
  assert.ok(read('js/group.js').indexOf('data/manifest.json?v=' + CACHE) !== -1);
  assert.ok(read('js/group.js').indexOf("file.indexOf('q55-goku-combined-image-to-sounding-short-bubbles-') !== -1") !== -1);
  assert.ok(read('js/group.js').indexOf("quiz.objective === 'combined_image_to_sounding_short_bubbles'") !== -1);
  assert.ok(read('js/group.js').indexOf("firstObjective === 'combined_image_to_sounding_short_bubbles'") !== -1);
  assert.ok(read('group.html').indexOf('js/quiz-runner.js?v=20261221piece') !== -1);
  assert.ok(read('group.html').indexOf(PREVIOUS_CACHE) === -1);
  assert.ok(read('index.html').indexOf('js/app.js?v=20261221okuni') !== -1);
  assert.strictEqual(QuizRunner.COMBINED_SOUNDING_BUBBLES_STEP_LABEL, INTERNAL_LABEL);
  assert.strictEqual(QuizRunner.COMBINED_SOUNDING_BUBBLES_REMEMBER_LABEL, REMEMBER);
  const how = read('README.md').split('\n').filter(function (line) {
    return line.indexOf('Q55 `' + QUIZ_ID + '`') === 0;
  });
  assert.strictEqual(how.length, 1);
  assert.ok(how[0].indexOf('題名未定') !== -1);
  assert.ok(how[0].indexOf(REMEMBER) !== -1);
  assert.ok(how[0].indexOf(INSTRUCTION) !== -1);
  assert.ok(how[0].indexOf(IMAGE) !== -1);
  assert.ok(how[0].indexOf(FAIL) !== -1);
  assert.ok(how[0].indexOf(CACHE) !== -1);
  assert.ok(how[0].indexOf('冇寫 Miro') !== -1);
  CORRECT.forEach(function (text) { assert.ok(how[0].indexOf(text) !== -1, text); });
});

test('each visit draws 2 or 3 other chunks and every short description', function () {
  const quiz = loadQuiz();
  const seenCounts = {};
  const seenChunks = {};
  const samples = [];
  for (let i = 0; i < 80; i++) {
    const drawn = QuizRunner.sampleCombinedSoundingBubbles(quiz);
    seenCounts[drawn.extra_count] = true;
    drawn.extra_chunks.forEach(function (chunk) { seenChunks[chunk] = true; });
    assert.ok(drawn.extra_count === 2 || drawn.extra_count === 3, drawn.extra_count);
    assert.strictEqual(drawn.extra_chunks.length, drawn.extra_count);
    assert.ok(drawn.extra_chunks.indexOf('極く') === -1);
    const texts = drawn.bubbles.map(function (bubble) { return bubble.text; });
    CORRECT.forEach(function (text) { assert.ok(texts.indexOf(text) !== -1, text); });
    drawn.extra_chunks.forEach(function (chunk) {
      POOL[chunk].forEach(function (text) {
        assert.ok(texts.indexOf(text) !== -1, chunk + ' ' + text);
      });
    });
    OTHER_CHUNKS.forEach(function (chunk) {
      if (drawn.extra_chunks.indexOf(chunk) !== -1) return;
      POOL[chunk].forEach(function (text) {
        assert.ok(texts.indexOf(text) === -1, 'undrawn ' + chunk + ' ' + text);
      });
    });
    const expected = CORRECT.length + drawn.extra_chunks.reduce(function (n, chunk) {
      return n + POOL[chunk].length;
    }, 0);
    assert.strictEqual(drawn.bubbles.length, expected);
    samples.push(texts.slice().sort().join('|'));
  }
  assert.ok(seenCounts[2]);
  assert.ok(seenCounts[3]);
  assert.ok(seenChunks['奥に']);
  OTHER_CHUNKS.forEach(function (chunk) {
    assert.ok(seenChunks[chunk], chunk);
  });
  assert.ok(samples.filter(function (item, idx) { return samples.indexOf(item) === idx; }).length > 1);
});

test('slide 1 draws one green sounding box and does not grade a picture tap', function () {
  const quiz = loadQuiz();
  const prepared = QuizRunner.combinedSoundingBubbleSlides(quiz);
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
  const boxes = findAll(ui.host, function (node) { return String(node.className).indexOf('q43-hotspot') !== -1; });
  assert.strictEqual(boxes.length, 1);
  const box = boxes[0];
  assert.strictEqual(box.style.left, '52.33%');
  assert.strictEqual(box.style.top, '5.73%');
  assert.strictEqual(box.style.width, '38.37%');
  assert.strictEqual(box.style.height, '93.75%');
  box.click();
  assert.strictEqual(ui.passed.n, 0);
  assert.ok(joinedText(ui.host).indexOf(REMEMBER) !== -1);
  assert.strictEqual(visibleBubbles(ui.host).length, 0);
  const status = findAll(ui.host, function (node) { return String(node.className).indexOf('quiz-status') !== -1; })[0];
  assert.strictEqual(status.textContent, INTERNAL_LABEL + ' · Level 1 · 步驟 1/2');
  const report = QuizRunner.formatReport(quiz, {
    groupTitle: SENTENCE,
    groupSlug: 'goku-semai-roji',
    kind: 'chunk',
    chunkId: 1,
    chunkText: '極く',
  });
  assert.ok(report.indexOf('題型: ' + INTERNAL_LABEL) !== -1);
  assert.strictEqual(report.indexOf('極く'), -1);
  assert.strictEqual(report.indexOf(SENTENCE), -1);
});

test('slide 2 shuffles sampled bubbles and a wrong tap floats 唔啱', function () {
  const quiz = loadQuiz();
  const prev = Math.random;
  Math.random = function () { return 0; };
  let ui;
  let writing;
  try {
    ui = runQuiz(quiz);
    writing = QuizRunner.combinedSoundingBubbleSlides(quiz)[1].bubbles.map(function (bubble) { return bubble.text; });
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
  assert.strictEqual(findAll(host, function (node) { return node.tagName === 'IMG'; }).length, 0);
  assert.ok(!buttons(host).some(function (node) {
    return node.textContent === '提交' || node.textContent === '確認' || node.textContent === '下一步' || node.textContent === '下一題';
  }));
  const shown = visibleBubbles(host).map(function (node) { return node.textContent; });
  assert.ok(shown.length >= CORRECT.length + 2);
  assert.deepStrictEqual(shown.slice().sort(), writing.slice().sort());
  assert.notDeepStrictEqual(shown, writing);
  CORRECT.forEach(function (text) { assert.ok(shown.indexOf(text) !== -1, text); });
  const drawnChunks = chunksForTexts(shown.filter(function (text) { return CORRECT.indexOf(text) === -1; }));
  assert.ok(drawnChunks.length === 2 || drawnChunks.length === 3);
  const status = findAll(host, function (node) { return String(node.className).indexOf('quiz-status') !== -1; })[0];
  assert.strictEqual(status.textContent, INTERNAL_LABEL + ' · Level 1 · 步驟 2/2');
  const wrongText = shown.filter(function (text) { return CORRECT.indexOf(text) === -1; })[0];
  const wrongBtn = visibleBubbles(host).filter(function (node) { return node.textContent === wrongText; })[0];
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
  assert.ok(visibleBubbles(host).some(function (node) { return node.textContent === wrongText; }));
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
