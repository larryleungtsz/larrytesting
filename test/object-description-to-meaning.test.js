/**
 * Q45 object_description_to_meaning stays on disk and off the test site.
 * Meaning object text, one locked short name plus three distractors.
 * Ten quizzes stay off goku-semai-roji. pronunciation-contrast-aru-v1 stays.
 * Q9 and Q39–Q44 stay on disk and stay off the manifest.
 *   node test/object-description-to-meaning.test.js
 */
'use strict';

const assert = require('assert');
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const QuizRunner = require(path.join(root, 'js/quiz-runner.js'));
const Schedule = require(path.join(root, 'js/schedule.js'));

const QUIZ_ID = 'q45-goku-object-description-to-meaning-v1';
const PROMPT = '以下邊個係啱？';
const FAIL = '唔啱';
const CACHE = '20261216q7step';
const SENTENCE = '極く狭い路地の奥にひっそりとある店で、少しでも気を抜くと見落としてしまう。';
const STEM = '一根巨大的溫度計雕像，裡面的紅色液柱頂穿了頂部的玻璃，瘋狂向上噴出一個寫著「MAX」的紅色小旗子，代表程度達到極限。';
const DEMO = ['到咗…嘅話', '訂單', '極之', '諗好（場合：餐廳、咖啡店睇餐牌，指腦海中有決定）'];
const RELATION_LEAK = '視線釘在掌心';
const CHUNKS = [
  ['q45-goku-object-description-to-meaning-v1', 1, '極く', 'goku', '極之', STEM],
  ['q45-semai-object-description-to-meaning-v1', 2, '狭い', 'semai', '窄（空間）', '兩面極度靠近、夾縫寬度僅能容下一個掌心的垂直混凝土牆壁，牆中間塞著一把被壓得扁扁的量尺。'],
  ['q45-rojino-object-description-to-meaning-v1', 3, '路地の', 'rojino', '巷仔嘅', '一塊復古的金屬路牌，上面描繪著兩側高樓夾著細長小巷的圖案，下方懸掛著一個鎖頭連結環（代表「的」的屬性連結）。'],
  ['q45-okuni-object-description-to-meaning-v1', 4, '奥に', 'okuni', '…最入面', '一個長長的深邃木走廊模型，盡頭有一顆發光的紅色目標圓點，邊緣帶有箭頭指著漆黑的最底端。'],
  ['q45-hissorito-object-description-to-meaning-v1', 5, 'ひっそりと', 'hissorito', '靜靜地', '一個戴著黑色口罩的石膏人頭雕像，唇前豎著一根白皙的手指，正做出標準的「噓——（靜音）」靜態手勢。'],
  ['q45-aru-object-description-to-meaning-v1', 6, 'ある', 'aru', '喺', '空掌向上攤開、掌心剛托住一件小物停住'],
  ['q45-misede-object-description-to-meaning-v1', 7, '店で', 'misede', '係一間…舖，', '一座帶有紅白相間遮陽棚的古典小店鋪模型，門口掛著一塊厚重的圓形「LOCATION / 在此處」地標定位針立牌。'],
  ['q45-sukoshidemo-object-description-to-meaning-v1', 8, '少しでも', 'sukoshidemo', '只要…少少', '一柄金屬精密滴管，管口正懸掛著一滴小到幾乎看不見、極其微小的晶瑩水珠，滴管旁還刻著「0.001 ml」的微量標記。'],
  ['q45-kiwonukuto-object-description-to-meaning-v1', 9, '気を抜くと', 'kiwonukuto', '一唔留神就', '一根張得極緊、卻在中間出現裂痕並開始有些鬆弛鬆脫的粗麻繩，旁邊立著一個全身肌肉放鬆、垂頭喪氣的鬆懈草人雕像。'],
  ['q45-miotoshiteshimau-object-description-to-meaning-v1', 10, '見落としてしまう', 'miotoshiteshimau', '會唔小心睇漏', '一副鏡片被厚厚灰塵遮蔽的黑色黑框眼鏡，眼鏡前擺著一個打著紅色巨大大叉叉（✖）的眼球圖騰，代表眼睛掠過卻錯失目標。'],
];
const MANIFEST_IDS = ['q51-goku-yifa-to-meaning-object-link-v1', 'q50-goku-combined-image-to-meaning-object-v1', 'q56-goku-listen-sounding-pieces-combined-image-v1', 'q49-goku-sounding-mnemonic-to-combined-image-v1', 'sounding-roji-1-v1', 'q52-goku-sounding-short-to-sounding-split-link-v1', 'example-listen-roji-1-v1', 'q44-hear-tap-goku-v1', 'pronunciation-contrast-goku-v1', 'shadow-025-roji-1-v1', 'shadow-05-roji-1-v1', 'q59-goku-passage-yifa-to-yue-example-v1', 'yifa-to-spoken-target-goku-v1', 'yifa-to-yue-example-goku-v1', 'q51-goku-yifa-to-meaning-object-link-v1', 'meaning-object-roji-1-v1', 'q50-goku-combined-image-to-meaning-object-v1', 'q57-goku-combined-image-to-sounding-object-v1', 'q56-goku-listen-sounding-pieces-combined-image-v1', 'q55-goku-combined-image-to-sounding-short-bubbles-v1', 'q49-goku-sounding-mnemonic-to-combined-image-v1', 'q53-goku-sounding-object-description-to-sounding-split-v1', 'sounding-roji-1-v1', 'q52-goku-sounding-short-to-sounding-split-link-v1', 'q54-goku-sounding-mnemonic-to-spoken-japanese-v1', 'example-listen-roji-1-v1', 'q44-hear-tap-goku-v1', 'pronunciation-contrast-goku-v1', 'shadow-025-roji-1-v1', 'shadow-05-roji-1-v1', 'q39-cloze-speak-chunk-goku-v1', 'q59-goku-passage-yifa-to-yue-example-v1', 'yifa-to-spoken-target-goku-v1', 'q51-goku-yifa-to-meaning-object-link-v1', 'q50-goku-combined-image-to-meaning-object-v1', 'q56-goku-listen-sounding-pieces-combined-image-v1', 'q49-goku-sounding-mnemonic-to-combined-image-v1', 'sounding-roji-1-v1', 'q52-goku-sounding-short-to-sounding-split-link-v1', 'example-listen-roji-1-v1', 'q44-hear-tap-goku-v1', 'pronunciation-contrast-goku-v1', 'shadow-025-roji-1-v1', 'shadow-05-roji-1-v1', 'q59-goku-passage-yifa-to-yue-example-v1', 'yifa-to-spoken-target-goku-v1', 'yifa-to-yue-example-goku-v1', 'meaning-object-roji-1-v1', 'q57-goku-combined-image-to-sounding-object-v1', 'q55-goku-combined-image-to-sounding-short-bubbles-v1', 'q53-goku-sounding-object-description-to-sounding-split-v1', 'q54-goku-sounding-mnemonic-to-spoken-japanese-v1', 'q39-cloze-speak-chunk-goku-v1', 'yifa-to-yue-example-goku-v1', 'meaning-object-roji-1-v1', 'q57-goku-combined-image-to-sounding-object-v1', 'q55-goku-combined-image-to-sounding-short-bubbles-v1', 'q53-goku-sounding-object-description-to-sounding-split-v1', 'q54-goku-sounding-mnemonic-to-spoken-japanese-v1', 'q39-cloze-speak-chunk-goku-v1', 'yifa-to-yue-example-goku-v1', 'meaning-object-roji-1-v1', 'q57-goku-combined-image-to-sounding-object-v1', 'q55-goku-combined-image-to-sounding-short-bubbles-v1', 'q53-goku-sounding-object-description-to-sounding-split-v1', 'q54-goku-sounding-mnemonic-to-spoken-japanese-v1', 'shadow-025-roji-1-v1', 'q44-hear-tap-goku-v1', 'q59-goku-passage-yifa-to-yue-example-v1', 'yifa-to-spoken-target-goku-v1', 'q60-goku-yifa-to-sounding-object-v1', 'q61-goku-sounding-object-to-speaking-v1', 'q39-cloze-speak-chunk-goku-v1', 'q60-goku-yifa-to-sounding-object-v1', 'q61-goku-sounding-object-to-speaking-v1', 'q39-cloze-speak-chunk-goku-v1'];
const DUE_IDS = ['q51-goku-yifa-to-meaning-object-link-v1', 'q50-goku-combined-image-to-meaning-object-v1', 'q56-goku-listen-sounding-pieces-combined-image-v1', 'q49-goku-sounding-mnemonic-to-combined-image-v1', 'sounding-roji-1-v1', 'q52-goku-sounding-short-to-sounding-split-link-v1', 'example-listen-roji-1-v1', 'q44-hear-tap-goku-v1', 'pronunciation-contrast-goku-v1', 'shadow-025-roji-1-v1', 'shadow-05-roji-1-v1', 'q59-goku-passage-yifa-to-yue-example-v1', 'yifa-to-spoken-target-goku-v1', 'yifa-to-yue-example-goku-v1', 'q51-goku-yifa-to-meaning-object-link-v1', 'meaning-object-roji-1-v1', 'q50-goku-combined-image-to-meaning-object-v1', 'q57-goku-combined-image-to-sounding-object-v1', 'q56-goku-listen-sounding-pieces-combined-image-v1', 'q55-goku-combined-image-to-sounding-short-bubbles-v1', 'q49-goku-sounding-mnemonic-to-combined-image-v1', 'q53-goku-sounding-object-description-to-sounding-split-v1', 'sounding-roji-1-v1', 'q52-goku-sounding-short-to-sounding-split-link-v1', 'q54-goku-sounding-mnemonic-to-spoken-japanese-v1', 'example-listen-roji-1-v1', 'q44-hear-tap-goku-v1', 'pronunciation-contrast-goku-v1', 'shadow-025-roji-1-v1', 'shadow-05-roji-1-v1', 'q39-cloze-speak-chunk-goku-v1', 'q59-goku-passage-yifa-to-yue-example-v1', 'yifa-to-spoken-target-goku-v1', 'q51-goku-yifa-to-meaning-object-link-v1', 'q50-goku-combined-image-to-meaning-object-v1', 'q56-goku-listen-sounding-pieces-combined-image-v1', 'q49-goku-sounding-mnemonic-to-combined-image-v1', 'sounding-roji-1-v1', 'q52-goku-sounding-short-to-sounding-split-link-v1', 'example-listen-roji-1-v1', 'q44-hear-tap-goku-v1', 'pronunciation-contrast-goku-v1', 'shadow-025-roji-1-v1', 'shadow-05-roji-1-v1', 'q59-goku-passage-yifa-to-yue-example-v1', 'yifa-to-spoken-target-goku-v1', 'yifa-to-yue-example-goku-v1', 'meaning-object-roji-1-v1', 'q57-goku-combined-image-to-sounding-object-v1', 'q55-goku-combined-image-to-sounding-short-bubbles-v1', 'q53-goku-sounding-object-description-to-sounding-split-v1', 'q54-goku-sounding-mnemonic-to-spoken-japanese-v1', 'q39-cloze-speak-chunk-goku-v1', 'yifa-to-yue-example-goku-v1', 'meaning-object-roji-1-v1', 'q57-goku-combined-image-to-sounding-object-v1', 'q55-goku-combined-image-to-sounding-short-bubbles-v1', 'q53-goku-sounding-object-description-to-sounding-split-v1', 'q54-goku-sounding-mnemonic-to-spoken-japanese-v1', 'q39-cloze-speak-chunk-goku-v1', 'yifa-to-yue-example-goku-v1', 'meaning-object-roji-1-v1', 'q57-goku-combined-image-to-sounding-object-v1', 'q55-goku-combined-image-to-sounding-short-bubbles-v1', 'q53-goku-sounding-object-description-to-sounding-split-v1', 'q54-goku-sounding-mnemonic-to-spoken-japanese-v1', 'shadow-025-roji-1-v1', 'q44-hear-tap-goku-v1', 'q59-goku-passage-yifa-to-yue-example-v1', 'yifa-to-spoken-target-goku-v1', 'q60-goku-yifa-to-sounding-object-v1', 'q61-goku-sounding-object-to-speaking-v1', 'q39-cloze-speak-chunk-goku-v1', 'q60-goku-yifa-to-sounding-object-v1', 'q61-goku-sounding-object-to-speaking-v1', 'q39-cloze-speak-chunk-goku-v1'];
const OFF_PREFIXES = ['q9-', 'q39-', 'q40-', 'q41-', 'q42-', 'q43-', 'q44-'];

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

function loadQuiz(id) {
  return JSON.parse(read('data/quizzes/' + (id || QUIZ_ID) + '.json'));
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

test('ten Q45 quizzes stay on disk and off the practice group', function () {
  const manifest = JSON.parse(read('data/manifest.json'));
  const schedule = JSON.parse(read('data/schedule.json'));
  const groups = JSON.parse(read('data/groups.json'));
  assert.strictEqual(groups.groups[0].slug, 'goku-semai-roji');
  assert.deepStrictEqual(manifest.quizzes.map(function (meta) { return meta.quiz_id; }), MANIFEST_IDS);
  assert.deepStrictEqual(schedule.chunk_schedule.object_description_to_meaning, ['T01']);
  assert.ok(!schedule.passage_schedule.object_description_to_meaning);
  assert.ok(!schedule.sentence_schedule.object_description_to_meaning);
  assert.ok(fs.existsSync(path.join(root, 'data/quizzes/pronunciation-contrast-aru-v1.json')));
  CHUNKS.forEach(function (row) {
    const quiz = loadQuiz(row[0]);
    const raw = read('data/quizzes/' + row[0] + '.json');
    assert.ok(!manifest.quizzes.some(function (item) { return item.quiz_id === row[0]; }), row[0]);
    assert.ok(fs.existsSync(path.join(root, 'data/quizzes/' + row[0] + '.json')));
    assert.strictEqual(quiz.quiz_id, row[0]);
    assert.strictEqual(quiz.objective, 'object_description_to_meaning');
    assert.strictEqual(quiz.q_number, 'Q45');
    assert.strictEqual(quiz.official_objective_id, null);
    assert.strictEqual(quiz.learner_facing_prompt, PROMPT);
    assert.strictEqual(quiz.instruction, PROMPT);
    assert.strictEqual(quiz.prompt, PROMPT);
    assert.strictEqual(quiz.answer_mode, 'single_choice_4');
    assert.strictEqual(quiz.grading.on_fail_message, FAIL);
    assert.strictEqual(quiz.grading.submit_button_label, '提交');
    assert.strictEqual(quiz.grading.on_fail_allow_retry, true);
    assert.strictEqual(quiz.grading.on_fail_do_not_reveal_answers, true);
    assert.strictEqual(quiz.grading.on_pass, '去下一題');
    assert.strictEqual(quiz.demo_sampling_locked, false);
    assert.strictEqual(quiz.stimulus.kind, 'meaning_object_text');
    assert.strictEqual(quiz.stimulus.text, row[5]);
    assert.strictEqual(quiz.stimulus.show_chunk_text, false);
    assert.strictEqual(quiz.stimulus.show_object_meaning_relation, false);
    assert.strictEqual(quiz.correct_answer.yifa_short, row[4]);
    assert.strictEqual(quiz.correct_sampling_rule.fixed_option_display, row[4]);
    assert.strictEqual(quiz.chunk.id, row[1]);
    assert.strictEqual(quiz.chunk.text, row[2]);
    assert.strictEqual(quiz.chunk.roman, row[3]);
    assert.strictEqual(quiz.level, 1);
    assert.strictEqual(quiz.variant, 1);
    assert.strictEqual(quiz.sentence, SENTENCE);
    assert.strictEqual(quiz.distractor_pool.entries.length, 38);
    assert.strictEqual(quiz.distractor_pool.count_entries_same_passage_group, 9);
    assert.strictEqual(quiz.distractor_pool.count_entries_other_passage_group, 29);
    assert.strictEqual(raw.indexOf('options_in_demo_order'), -1);
    assert.strictEqual(raw.indexOf('object_meaning_relation_text'), -1);
    assert.strictEqual(raw.indexOf(RELATION_LEAK), -1);
    assert.strictEqual(raw.split('ひっそりとある').length - 1, 1);
    const displays = {};
    let same = 0;
    let other = 0;
    quiz.distractor_pool.entries.forEach(function (item) {
      assert.strictEqual(item.notion_review_status, '已確認', item.pool_id);
      assert.notStrictEqual(item.source_chunk, row[2], item.pool_id);
      assert.notStrictEqual(item.option_display, row[4], item.pool_id);
      assert.ok(quiz.excluded_own_translations.indexOf(item.option_display) === -1, item.pool_id);
      if (item.passage_group === 'goku_roji') {
        same += 1;
        assert.strictEqual(item.role_in_pool, 'same_passage_other_chunk_occasion_short');
      } else if (item.passage_group === 'other') {
        other += 1;
        assert.strictEqual(item.role_in_pool, 'other_passage_group_confirmed');
      } else {
        assert.fail(item.pool_id);
      }
      displays[item.option_display] = (displays[item.option_display] || 0) + 1;
    });
    assert.strictEqual(same, 9);
    assert.strictEqual(other, 29);
    assert.deepStrictEqual(Object.keys(displays).filter(function (text) {
      return displays[text] > 1;
    }).sort(), ['叫', '請']);
    assert.ok(!fs.existsSync(path.join(root, 'data/quizzes/q45-hissoritoaru-object-description-to-meaning-v1.json')));
  });
  assert.ok(!manifest.quizzes.some(function (meta) {
    return meta.objective === 'object_description_to_meaning';
  }));
  OFF_PREFIXES.forEach(function (prefix) {
    assert.ok(!manifest.quizzes.some(function (meta) {
      return String(meta.quiz_id).indexOf(prefix) === 0 && ['q51-goku-yifa-to-meaning-object-link-v1','q50-goku-combined-image-to-meaning-object-v1','q56-goku-listen-sounding-pieces-combined-image-v1','q49-goku-sounding-mnemonic-to-combined-image-v1','sounding-roji-1-v1','q52-goku-sounding-short-to-sounding-split-link-v1','example-listen-roji-1-v1','q44-hear-tap-goku-v1','pronunciation-contrast-goku-v1','shadow-025-roji-1-v1','shadow-05-roji-1-v1','q59-goku-passage-yifa-to-yue-example-v1','yifa-to-spoken-target-goku-v1','yifa-to-yue-example-goku-v1','q51-goku-yifa-to-meaning-object-link-v1','meaning-object-roji-1-v1','q50-goku-combined-image-to-meaning-object-v1','q57-goku-combined-image-to-sounding-object-v1','q56-goku-listen-sounding-pieces-combined-image-v1','q55-goku-combined-image-to-sounding-short-bubbles-v1','q49-goku-sounding-mnemonic-to-combined-image-v1','q53-goku-sounding-object-description-to-sounding-split-v1','sounding-roji-1-v1','q52-goku-sounding-short-to-sounding-split-link-v1','q54-goku-sounding-mnemonic-to-spoken-japanese-v1','example-listen-roji-1-v1','q44-hear-tap-goku-v1','pronunciation-contrast-goku-v1','shadow-025-roji-1-v1','shadow-05-roji-1-v1','q39-cloze-speak-chunk-goku-v1','q59-goku-passage-yifa-to-yue-example-v1','yifa-to-spoken-target-goku-v1','q51-goku-yifa-to-meaning-object-link-v1','q50-goku-combined-image-to-meaning-object-v1','q56-goku-listen-sounding-pieces-combined-image-v1','q49-goku-sounding-mnemonic-to-combined-image-v1','sounding-roji-1-v1','q52-goku-sounding-short-to-sounding-split-link-v1','example-listen-roji-1-v1','q44-hear-tap-goku-v1','pronunciation-contrast-goku-v1','shadow-025-roji-1-v1','shadow-05-roji-1-v1','q59-goku-passage-yifa-to-yue-example-v1','yifa-to-spoken-target-goku-v1','yifa-to-yue-example-goku-v1','meaning-object-roji-1-v1','q57-goku-combined-image-to-sounding-object-v1','q55-goku-combined-image-to-sounding-short-bubbles-v1','q53-goku-sounding-object-description-to-sounding-split-v1','q54-goku-sounding-mnemonic-to-spoken-japanese-v1','q39-cloze-speak-chunk-goku-v1','yifa-to-yue-example-goku-v1','meaning-object-roji-1-v1','q57-goku-combined-image-to-sounding-object-v1','q55-goku-combined-image-to-sounding-short-bubbles-v1','q53-goku-sounding-object-description-to-sounding-split-v1','q54-goku-sounding-mnemonic-to-spoken-japanese-v1','q39-cloze-speak-chunk-goku-v1','yifa-to-yue-example-goku-v1','meaning-object-roji-1-v1','q57-goku-combined-image-to-sounding-object-v1','q55-goku-combined-image-to-sounding-short-bubbles-v1','q53-goku-sounding-object-description-to-sounding-split-v1','q54-goku-sounding-mnemonic-to-spoken-japanese-v1','shadow-025-roji-1-v1','q44-hear-tap-goku-v1','q59-goku-passage-yifa-to-yue-example-v1','yifa-to-spoken-target-goku-v1','q60-goku-yifa-to-sounding-object-v1','q61-goku-sounding-object-to-speaking-v1','q39-cloze-speak-chunk-goku-v1','q60-goku-yifa-to-sounding-object-v1','q61-goku-sounding-object-to-speaking-v1','q39-cloze-speak-chunk-goku-v1'].indexOf(meta.quiz_id) === -1;
    }), prefix);
  });
  const now = Date.parse('2026-12-14T12:00:00+08:00');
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
  assert.ok(read('group.html').indexOf('js/quiz-runner.js?v=20261221semai') !== -1);
  assert.ok(read('js/group.js').indexOf('data/manifest.json?v=20261221semai') !== -1);
  assert.ok(read('js/group.js').indexOf("file.indexOf('q45-') !== -1 && file.indexOf('object-description-to-meaning-') !== -1") !== -1);
  const how = read('README.md').split('\n').filter(function (line) {
    return line.indexOf('Q45 `' + QUIZ_ID + '`') === 0 && line.indexOf('點樣運作') !== -1;
  });
  assert.strictEqual(how.length, 1);
  assert.ok(how[0].indexOf('暫時下架') !== -1);
  assert.ok(how[0].indexOf('runner 仲喺') !== -1);
  assert.ok(how[0].indexOf('冇寫入 `data/manifest.json`') !== -1);
  assert.ok(how[0].indexOf('唔會出到呢個題型') !== -1);
  assert.ok(how[0].indexOf(PROMPT) !== -1);
  assert.ok(how[0].indexOf(FAIL) !== -1);
  assert.ok(how[0].indexOf(STEM) !== -1);
  assert.ok(how[0].indexOf(CACHE) !== -1);
  assert.ok(how[0].indexOf('冇「下一題」掣') !== -1);
  assert.ok(how[0].indexOf('抽樣例子') !== -1);
  assert.strictEqual(QuizRunner.OBJECT_DESCRIPTION_PROMPT, PROMPT);
  assert.strictEqual(QuizRunner.OBJECT_DESCRIPTION_FAIL_MESSAGE, FAIL);
  assert.strictEqual(QuizRunner.OBJECT_DESCRIPTION_SUBMIT_LABEL, '提交');
  assert.strictEqual(QuizRunner.OBJECT_DESCRIPTION_STEP_LABEL, 'Object Description → 詞Meaning');
});

test('each entry shows the locked short name and exactly three unique distractors', function () {
  const quiz = loadQuiz();
  const pool = {};
  quiz.distractor_pool.entries.forEach(function (item) {
    pool[item.option_display] = true;
  });
  const seenOrders = {};
  const seenSeats = {};
  let sawSame = false;
  let sawOther = false;
  let differedFromDemo = false;
  for (var i = 0; i < 80; i++) {
    const drawn = QuizRunner.sampleObjectDescriptionToMeaning(quiz);
    assert.strictEqual(drawn.k, 1);
    assert.strictEqual(drawn.distractor_count, 3);
    assert.strictEqual(drawn.options.length, 4);
    const optionText = drawn.options.map(function (item) { return item.option_display; });
    assert.deepStrictEqual(drawn.correct.map(function (item) { return item.option_display; }), ['極之']);
    assert.strictEqual(new Set(optionText).size, 4);
    drawn.distractors.forEach(function (item) {
      assert.strictEqual(pool[item.option_display], true, item.option_display);
      assert.notStrictEqual(item.option_display, '極之');
      assert.notStrictEqual(item.source_chunk, '極く');
      if (item.passage_group === 'goku_roji') sawSame = true;
      if (item.passage_group === 'other') sawOther = true;
    });
    seenOrders[optionText.join('\n')] = true;
    seenSeats[optionText.indexOf('極之')] = true;
    if (optionText.join('\n') !== DEMO.join('\n')) differedFromDemo = true;
  }
  assert.ok(Object.keys(seenOrders).length > 8);
  assert.strictEqual(Object.keys(seenSeats).length, 4);
  assert.strictEqual(differedFromDemo, true);
  assert.strictEqual(sawSame, true);
  assert.strictEqual(sawOther, true);
  const slides = QuizRunner.objectDescriptionToMeaningSlides(quiz);
  assert.strictEqual(slides.length, 1);
  assert.strictEqual(slides[0].type, 'object_description_to_meaning');
  assert.strictEqual(slides[0].stem, STEM);
  assert.strictEqual(slides[0].show_chunk_text, false);
  assert.strictEqual(slides[0].show_object_meaning_relation, false);
  assert.strictEqual(slides[0].instruction, PROMPT);
  assert.deepStrictEqual(slides[0].correct, ['極之']);
  assert.strictEqual(slides[0].options.length, 4);
  assert.strictEqual(slides[0].distractor_count, 3);
  assert.strictEqual(slides[0].reveal_answers, false);
  assert.strictEqual(slides[0].fail_message, FAIL);
  const report = QuizRunner.formatReport(quiz, {
    groupTitle: SENTENCE,
    groupSlug: 'goku-semai-roji',
    kind: 'chunk',
    chunkId: 1,
    chunkText: '極く',
  });
  assert.strictEqual(report.indexOf('極く'), -1);
  assert.strictEqual(report.indexOf(SENTENCE), -1);
  assert.ok(report.indexOf('Object Description → 詞Meaning') !== -1);
});

test('duplicate displayed wording is drawn once and own translations stay out', function () {
  const quiz = {
    chunk: { text: '極く' },
    correct_answer: { yifa_short: '極之' },
    correct_sampling_rule: { fixed_option_display: '極之' },
    excluded_own_translations: ['極之', '極', '極其', '非常'],
    distractor_pool: {
      entries: [
        { option_display: '叫', pool_id: 'a', notion_review_status: '已確認', source_chunk: 'お呼び', passage_group: 'other' },
        { option_display: '叫', pool_id: 'b', notion_review_status: '已確認', source_chunk: 'お呼び', passage_group: 'other' },
        { option_display: '請', pool_id: 'c', notion_review_status: '已確認', source_chunk: 'ください', passage_group: 'other' },
        { option_display: '請', pool_id: 'd', notion_review_status: '已確認', source_chunk: 'お呼び', passage_group: 'other' },
        { option_display: '窄（空間）', notion_review_status: '已確認', source_chunk: '狭い', passage_group: 'goku_roji' },
        { option_display: '極', notion_review_status: '已確認', source_chunk: '別處', passage_group: 'other' },
        { option_display: '極之', notion_review_status: '已確認', source_chunk: '別處', passage_group: 'other' },
        { option_display: '自己譯法', notion_review_status: '已確認', source_chunk: '極く', passage_group: 'goku_roji' },
        { option_display: '未確認', notion_review_status: '草稿', source_chunk: 'ある', passage_group: 'goku_roji' },
      ],
    },
  };
  for (var i = 0; i < 40; i++) {
    const drawn = QuizRunner.sampleObjectDescriptionToMeaning(quiz);
    const texts = drawn.options.map(function (item) { return item.option_display; });
    assert.strictEqual(drawn.distractor_count, 3);
    assert.strictEqual(new Set(texts).size, texts.length);
    assert.ok(texts.indexOf('極') === -1);
    assert.ok(texts.indexOf('自己譯法') === -1);
    assert.ok(texts.indexOf('未確認') === -1);
    assert.strictEqual(texts.filter(function (text) { return text === '叫'; }).length <= 1, true);
    assert.strictEqual(texts.filter(function (text) { return text === '請'; }).length <= 1, true);
    assert.ok(texts.indexOf('極之') !== -1);
  }
  assert.strictEqual(QuizRunner.gradeObjectDescriptionSelection('極之', '極之'), true);
  assert.strictEqual(QuizRunner.gradeObjectDescriptionSelection('叫', '極之'), false);
  assert.strictEqual(QuizRunner.gradeObjectDescriptionSelection('', '極之'), false);
});

test('a wrong submit shows 唔啱 and the correct submit goes to the next question', async function () {
  installDom();
  const quiz = loadQuiz();
  quiz._random = function () { return 0; };
  const expected = QuizRunner.objectDescriptionToMeaningSlides(quiz)[0];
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
  assert.strictEqual(stem.textContent, STEM);
  assert.strictEqual(instruction.textContent, PROMPT);
  assert.ok(status.textContent.indexOf('Object Description → 詞Meaning') !== -1);
  assert.ok(status.textContent.indexOf('步驟 1/1') !== -1);
  assert.deepStrictEqual(choices.map(function (node) { return node.textContent; }), expected.options);
  assert.strictEqual(choices.length, 4);
  assert.strictEqual(visibleText(rootNode).indexOf('極く'), -1);
  assert.strictEqual(visibleText(rootNode).indexOf(RELATION_LEAK), -1);
  assert.ok(!find(rootNode, function (node) { return node.tagName === 'BUTTON' && node.textContent === '下一題'; }));
  choices[0].click();
  choices[1].click();
  assert.strictEqual(choices.filter(function (node) { return node.classList.contains('selected'); }).length, 1);
  assert.ok(choices[1].classList.contains('selected'));
  choices[1].click();
  assert.strictEqual(choices.filter(function (node) { return node.classList.contains('selected'); }).length, 0);
  submit.click();
  assert.strictEqual(passed, 0);
  assert.strictEqual(feedback.textContent, FAIL);
  const wrong = choices.filter(function (node) {
    return expected.correct.indexOf(node.textContent) === -1;
  })[0];
  wrong.click();
  submit.click();
  assert.strictEqual(passed, 0);
  assert.strictEqual(feedback.textContent, FAIL);
  choices.forEach(function (node) {
    assert.strictEqual(String(node.className).indexOf('correct'), -1);
    assert.strictEqual(node.getAttribute('data-correct'), null);
  });
  assert.ok(!find(rootNode, function (node) { return node.tagName === 'BUTTON' && node.textContent === '下一題'; }));
  const right = choices.filter(function (node) { return node.textContent === '極之'; })[0];
  right.click();
  submit.click();
  await wait(500);
  assert.strictEqual(passed, 1);
  assert.ok(!find(rootNode, function (node) { return node.tagName === 'BUTTON' && node.textContent === '下一題'; }));
});

runQueue().then(function () {
  if (failed.length) {
    console.error(failed.length + ' failed');
    process.exit(1);
  }
});
