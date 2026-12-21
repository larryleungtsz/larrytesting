/**
 * Q52 sounding 短描述 → sounding split 連線 for 極く.
 * One question. Left short descriptions connect to sounding split pieces.
 * The four live quizzes stay. Q47 stays off the list. Q51 instruction stays empty.
 *   node test/sounding-short-to-sounding-split-link.test.js
 */
'use strict';

const assert = require('assert');
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const QuizRunner = require(path.join(root, 'js/quiz-runner.js'));
const Schedule = require(path.join(root, 'js/schedule.js'));

const QUIZ_ID = 'q52-goku-sounding-short-to-sounding-split-link-v1';
const Q49_ID = 'q49-goku-sounding-mnemonic-to-combined-image-v1';
const Q50_ID = 'q50-goku-combined-image-to-meaning-object-v1';
const Q51_ID = 'q51-goku-yifa-to-meaning-object-link-v1';
const Q47_ID = 'q47-goku-native-meaning-to-meaning-object-v1';
const CACHE = '20261221semai';
const PREVIOUS_CACHE = '20261218q51';
const SENTENCE = '極く狭い路地の奥にひっそりとある店で、少しでも気を抜くと見落としてしまう。';
const TITLE = 'sounding 短描述 → sounding split 連線';
const INSTRUCTION = '左邊連去右邊';
const SUBMIT = '提交';
const ELIGIBLE = ['狭い', '路地の', 'ひっそりと', 'ある', '店で', '少しでも', '気を抜くと', '見落としてしまう'];
const CHUNKS = [
  ['goku', '極く', true, false, [
    ['goku-goblin', '綠色尖耳哥布林', '哥'],
    ['goku-fist', '超巨型綠色拳頭', '拳'],
  ]],
  ['semai', '狭い', false, false, [
    ['semai-snake', '盤起身體、抬高頭的蛇', '蛇'],
    ['semai-shop', '掛牆小型木製雜貨檔', '賣'],
  ]],
  ['rojino', '路地の', false, false, [
    ['rojino-grab', '伸手向高處抓取的動作', '攞'],
    ['rojino-felt', '向外垂下的流蘇長氈', '氈'],
    ['rojino-snail', '仰頭向上望的卡通螺', '螺'],
  ]],
  ['okuni', '奥に', false, true, [
    ['okuni-croc', '站在走廊模型旁的鱷魚', '鱷'],
    ['okuni-fist', '戴住拳套、握實揮出的拳頭', '拳'],
    ['okuni-pear', '表情暈眩、身體後傾的卡通梨', '梨'],
  ]],
  ['hissorito', 'ひっそりと', false, false, [
    ['hissorito-heatlock', '蹲在明火 gas 爐旁、手持鎖鏈的人形', 'Heat鎖'],
    ['hissorito-camel', '身體出現裂紋的駱駝', '裂駝'],
  ]],
  ['aru', 'ある', false, false, [
    ['aru-roller', '輾過路面的重型壓路機', '壓路'],
  ]],
  ['misede', '店で', false, false, [
    ['misede-meat', '一塊未煮的生牛扒', 'meat'],
    ['misede-snake', '盤在石路上、張開嘴的大蛇', '蛇'],
    ['misede-throw', '拋向店鋪、停在半空的投擲動作', '掟'],
  ]],
  ['sukoshidemo', '少しでも', false, false, [
    ['sukoshidemo-squat', '屈膝下蹲的深蹲姿勢', 'squat'],
    ['sukoshidemo-lion', '一隻獅子', '獅'],
    ['sukoshidemo-nail', '垂直豎立、正被敲打的一粒釘', '釘'],
    ['sukoshidemo-mill', '放在木座上的石製豆腐磨機', '磨'],
  ]],
  ['kiwonukuto', '気を抜くと', false, false, [
    ['kiwonukuto-penguin', '一隻黑白身軀的企鵝', '企鵝'],
    ['kiwonukuto-roll', '在冰面上不停翻滾滑動的動作', '碌cool'],
    ['kiwonukuto-bowl', '一碗丼飯', '丼'],
  ]],
  ['miotoshiteshimau', '見落としてしまう', false, false, [
    ['miotoshiteshimau-ricegoose', '全身羽毛變成米粒的鵝', '米鵝'],
    ['miotoshiteshimau-dog', '一隻站立的狗', 'dog'],
    ['miotoshiteshimau-stud', '嘴前端的一粒銀色圓珠', '舌釘'],
    ['miotoshiteshimau-hybrid', '皮膚偏黑、獅上身馬下身、背部融合光頭男上身的動物', '獅馬烏'],
  ]],
];
const Q53_ID = 'q53-goku-sounding-object-description-to-sounding-split-v1';
const Q54_ID = 'q54-goku-sounding-mnemonic-to-spoken-japanese-v1';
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

function sideButtons(rootNode, side) {
  return buttons(rootNode).filter(function (node) {
    return node.getAttribute && node.getAttribute('data-side') === side;
  });
}

function buttonById(rootNode, side, id) {
  return sideButtons(rootNode, side).filter(function (node) {
    return node.getAttribute('data-pair-id') === id;
  })[0];
}

function lines(rootNode) {
  return findAll(rootNode, function (node) {
    return node.getAttribute && node.getAttribute('data-link-left');
  });
}

function joinedText(rootNode) {
  const out = [];
  walk(rootNode, function (node) {
    if (node._text) out.push(node._text);
  });
  return out.join('\n');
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

function connect(host, leftId, rightId) {
  buttonById(host, 'left', leftId).click();
  buttonById(host, 'right', rightId).click();
}

function pieceMap() {
  const map = {};
  CHUNKS.forEach(function (chunk) {
    chunk[4].forEach(function (piece) {
      map[piece[0]] = { chunk: chunk[1], left: piece[1], right: piece[2] };
    });
  });
  return map;
}

test('極く Q52 stays on disk and off the practice group beside Q54', function () {
  const manifest = JSON.parse(read('data/manifest.json'));
  const schedule = JSON.parse(read('data/schedule.json'));
  const groups = JSON.parse(read('data/groups.json'));
  const quiz = loadQuiz();
  const q51 = JSON.parse(read('data/quizzes/' + Q51_ID + '.json'));
  assert.strictEqual(groups.groups[0].slug, 'goku-semai-roji');
  assert.deepStrictEqual(manifest.quizzes.map(function (meta) { return meta.quiz_id; }), MANIFEST_IDS);
  assert.ok(fs.existsSync(path.join(root, 'data/quizzes/' + Q47_ID + '.json')));
  assert.ok(!manifest.quizzes.some(function (meta) {
    return meta.quiz_id === Q47_ID || meta.objective === 'native_meaning_to_meaning_object';
  }));
  assert.ok(fs.existsSync(path.join(root, 'data/quizzes/' + QUIZ_ID + '.json')));
  assert.ok(manifest.quizzes.some(function (meta) {
    return meta.quiz_id === QUIZ_ID && meta.objective === 'sounding_short_to_sounding_split_link';
  }));
  const row = manifest.quizzes[0];
  assert.strictEqual(row.quiz_id, 'q51-goku-yifa-to-meaning-object-link-v1');
  assert.strictEqual(row.objective, 'yifa_to_meaning_object_link');
  assert.strictEqual(row.chunk_id, 1);
  assert.strictEqual(row.kind, 'chunk');
  assert.strictEqual(row.file, 'data/quizzes/q51-goku-yifa-to-meaning-object-link-v1.json');
  assert.ok(fs.existsSync(path.join(root, 'data/quizzes/' + Q54_ID + '.json')));
  assert.ok(manifest.quizzes.some(function (meta) { return meta.quiz_id === Q54_ID; }));
  assert.strictEqual(quiz.q_number, 'Q52');
  assert.strictEqual(quiz.question_number, 52);
  assert.strictEqual(quiz.official_objective_id, null);
  assert.strictEqual(quiz.title, TITLE);
  assert.strictEqual(quiz.direction, TITLE);
  assert.strictEqual(quiz.chunk.text, '極く');
  assert.strictEqual(quiz.chunk.show_on_question, false);
  assert.strictEqual(quiz.instruction, INSTRUCTION);
  assert.strictEqual(quiz.instruction.indexOf('「'), -1);
  assert.strictEqual(quiz.instruction.indexOf('」'), -1);
  assert.strictEqual(quiz.submit_label, SUBMIT);
  assert.deepStrictEqual(quiz.extra_chunk_counts, [1, 2]);
  assert.strictEqual(quiz.not_written_to_notion, true);
  assert.strictEqual(quiz.not_written_to_lucid, true);
  assert.strictEqual(quiz.not_written_to_miro, true);
  assert.strictEqual(quiz.chunks.length, 10);
  quiz.chunks.forEach(function (chunk, index) {
    assert.strictEqual(chunk.id, CHUNKS[index][0], chunk.id);
    assert.strictEqual(chunk.chunk, CHUNKS[index][1], chunk.chunk);
    assert.strictEqual(chunk.required, CHUNKS[index][2], chunk.id);
    assert.strictEqual(chunk.never_draw, CHUNKS[index][3], chunk.id);
    assert.strictEqual(chunk.pieces.length, CHUNKS[index][4].length, chunk.id);
    chunk.pieces.forEach(function (piece, pieceIndex) {
      assert.strictEqual(piece.id, CHUNKS[index][4][pieceIndex][0], piece.id);
      assert.strictEqual(piece.left, CHUNKS[index][4][pieceIndex][1], piece.left);
      assert.strictEqual(piece.right, CHUNKS[index][4][pieceIndex][2], piece.right);
    });
  });
  assert.strictEqual(JSON.stringify(quiz).indexOf('攢'), -1);
  assert.strictEqual(JSON.stringify(quiz).indexOf('毠'), -1);
  assert.strictEqual(JSON.stringify(quiz).indexOf('店舖'), -1);
  assert.strictEqual(q51.instruction, '');
  assert.strictEqual(quiz.sentence, SENTENCE);
  assert.deepStrictEqual(schedule.chunk_schedule.sounding_short_to_sounding_split_link, ['T01']);
  assert.ok(!schedule.passage_schedule.sounding_short_to_sounding_split_link);
  assert.ok(!schedule.sentence_schedule.sounding_short_to_sounding_split_link);
  assert.deepStrictEqual(schedule.chunk_schedule.yifa_to_meaning_object_link, ['T01']);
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
  const q52Files = fs.readdirSync(path.join(root, 'data/quizzes')).filter(function (name) {
    return name.indexOf('q52-') === 0;
  });
  assert.deepStrictEqual(q52Files.slice().sort(), [QUIZ_ID + '.json', 'q52-semai-sounding-short-to-sounding-split-link-v1.json', 'q52-rojino-sounding-short-to-sounding-split-link-v1.json', 'q52-okuni-sounding-short-to-sounding-split-link-v1.json'].sort());
  assert.ok(read('js/group.js').indexOf('data/manifest.json?v=' + CACHE) !== -1);
  assert.ok(read('js/group.js').indexOf('data/manifest.json?v=' + PREVIOUS_CACHE) === -1);
  assert.ok(read('js/group.js').indexOf("file.indexOf('q52-goku-sounding-short-to-sounding-split-link-') !== -1") !== -1);
  assert.ok(read('js/group.js').indexOf("quiz.objective === 'sounding_short_to_sounding_split_link'") !== -1);
  assert.ok(read('js/group.js').indexOf("firstObjective === 'sounding_short_to_sounding_split_link'") !== -1);
  assert.ok(read('group.html').indexOf('js/quiz-runner.js?v=20261221piece') !== -1);
  assert.ok(read('group.html').indexOf('js/quiz-runner.js?v=' + PREVIOUS_CACHE) === -1);
  assert.ok(read('group.html').indexOf('css/app.css?v=' + CACHE) !== -1);
  assert.ok(read('index.html').indexOf('js/app.js?v=20261221okuni') !== -1);
  assert.strictEqual(QuizRunner.SOUNDING_SPLIT_LINK_STEP_LABEL, TITLE);
  assert.strictEqual(QuizRunner.SOUNDING_SPLIT_LINK_INSTRUCTION, INSTRUCTION);
  assert.strictEqual(QuizRunner.SOUNDING_SPLIT_LINK_SUBMIT_LABEL, SUBMIT);
  const how = read('README.md').split('\n').filter(function (line) {
    return line.indexOf('Q52 `' + QUIZ_ID + '`') === 0;
  });
  assert.strictEqual(how.length, 1);
  assert.ok(how[0].indexOf(TITLE) !== -1);
  assert.ok(how[0].indexOf(INSTRUCTION) !== -1);
  assert.ok(how[0].indexOf(SUBMIT) !== -1);
  assert.ok(how[0].indexOf(CACHE) !== -1);
  assert.ok(how[0].indexOf('唔顯示 chunk 寫法「極く」') !== -1);
  assert.ok(how[0].indexOf('冇寫 Miro') !== -1);
  assert.ok(how[0].indexOf('Q47') !== -1);
  assert.ok(how[0].indexOf('奥に') !== -1);
  CHUNKS.forEach(function (chunk) {
    chunk[4].forEach(function (piece) {
      assert.ok(how[0].indexOf(piece[1]) !== -1, piece[1]);
      assert.ok(how[0].indexOf(piece[2]) !== -1, piece[2]);
    });
  });
});

test('each visit keeps both 極く pieces, draws 1 or 2 extra chunks, and never draws 奥に', function () {
  const quiz = loadQuiz();
  const seen = { 1: 0, 2: 0 };
  [0, 0.9].forEach(function (first) {
    const drawn = QuizRunner.sampleSoundingSplitLink(quiz, fixedRandom([first, 0.999]));
    assert.ok(drawn.extra_count === 1 || drawn.extra_count === 2);
    seen[drawn.extra_count] += 1;
    assert.ok(drawn.pairs.some(function (pair) { return pair.id === 'goku-goblin'; }));
    assert.ok(drawn.pairs.some(function (pair) { return pair.id === 'goku-fist'; }));
    assert.ok(drawn.extra_chunks.indexOf('奥に') === -1);
    assert.ok(drawn.extra_chunks.indexOf('極く') === -1);
    drawn.extra_chunks.forEach(function (chunk) {
      assert.ok(ELIGIBLE.indexOf(chunk) !== -1, chunk);
    });
    if (drawn.extra_chunks.indexOf('狭い') !== -1) {
      assert.ok(drawn.extra_chunks.indexOf('店で') === -1);
    }
    const ids = drawn.pairs.map(function (pair) { return pair.id; });
    assert.strictEqual(new Set(ids).size, ids.length);
    drawn.pairs.forEach(function (pair) {
      assert.notStrictEqual(pair.chunk, '奥に');
    });
    assert.deepStrictEqual(drawn.left.map(function (pair) { return pair.id; }).slice().sort(), ids.slice().sort());
    assert.deepStrictEqual(drawn.right.map(function (pair) { return pair.id; }).slice().sort(), ids.slice().sort());
  });
  assert.deepStrictEqual(seen, { 1: 1, 2: 1 });

  const one = QuizRunner.sampleSoundingSplitLink(quiz, fixedRandom([0].concat(new Array(20).fill(0.999))));
  assert.strictEqual(one.extra_count, 1);
  assert.deepStrictEqual(one.extra_chunks, ['狭い']);
  assert.deepStrictEqual(one.pairs.map(function (pair) { return pair.id; }), [
    'goku-goblin',
    'goku-fist',
    'semai-snake',
    'semai-shop',
  ]);

  let conflictSeen = 0;
  for (let n = 0; n < 80; n += 1) {
    const drawn = QuizRunner.sampleSoundingSplitLink(quiz, Math.random);
    assert.ok(drawn.extra_count === 1 || drawn.extra_count === 2);
    assert.strictEqual(drawn.extra_chunks.length, drawn.extra_count);
    assert.ok(drawn.pairs.some(function (pair) { return pair.id === 'goku-goblin' && pair.right === '哥'; }));
    assert.ok(drawn.pairs.some(function (pair) { return pair.id === 'goku-fist' && pair.right === '拳'; }));
    assert.ok(!drawn.pairs.some(function (pair) { return pair.chunk === '奥に'; }));
    const chunks = {};
    drawn.pairs.forEach(function (pair) { chunks[pair.chunk] = (chunks[pair.chunk] || 0) + 1; });
    drawn.extra_chunks.forEach(function (chunk) {
      const row = CHUNKS.filter(function (item) { return item[1] === chunk; })[0];
      assert.strictEqual(chunks[chunk], row[4].length, chunk);
    });
    if (drawn.extra_chunks.indexOf('狭い') !== -1 && drawn.extra_chunks.indexOf('店で') !== -1) {
      conflictSeen += 1;
    }
  }
  assert.strictEqual(conflictSeen, 0);

  const slide = QuizRunner.soundingSplitLinkSlides(quiz, fixedRandom([0].concat(new Array(20).fill(0.999))))[0];
  assert.strictEqual(slide.type, 'sounding_split_link');
  assert.strictEqual(slide.instruction, INSTRUCTION);
  assert.strictEqual(slide.submit_label, SUBMIT);
  assert.ok(slide.left.length >= 3);
  assert.strictEqual(slide.left.length, slide.right.length);
});

test('the question shows 左邊連去右邊 in large type and does not show 「極く」', function () {
  const quiz = loadQuiz();
  quiz._random = fixedRandom([0].concat(new Array(20).fill(0.999)));
  const view = runQuiz(quiz);
  const instruction = findAll(view.host, function (node) {
    return String(node.className).indexOf('q52-instruction') !== -1;
  });
  assert.strictEqual(instruction.length, 1);
  assert.strictEqual(instruction[0].textContent, INSTRUCTION);
  const left = sideButtons(view.host, 'left').map(function (node) { return node.textContent; });
  const right = sideButtons(view.host, 'right').map(function (node) { return node.textContent; });
  assert.ok(left.indexOf('綠色尖耳哥布林') !== -1);
  assert.ok(left.indexOf('超巨型綠色拳頭') !== -1);
  assert.ok(right.indexOf('哥') !== -1);
  assert.ok(right.indexOf('拳') !== -1);
  const submit = buttons(view.host).filter(function (node) { return node.textContent === SUBMIT; });
  assert.strictEqual(submit.length, 1);
  assert.strictEqual(submit[0].disabled, true);
  assert.ok(!buttons(view.host).some(function (node) { return node.textContent === '下一題'; }));
  const visible = joinedText(view.host);
  assert.strictEqual(visible.indexOf('極く'), -1);
  assert.strictEqual(visible.indexOf('啱'), -1);
  assert.strictEqual(visible.indexOf('「左邊連去右邊」'), -1);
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
  assert.ok(css.indexOf('.q52-instruction') !== -1);
  assert.ok(css.indexOf('font-size: 1.35rem') !== -1);
  assert.ok(css.indexOf('header h1 { font-size: 1.35rem; margin: 0; }') !== -1);
});

test('submit does not grade until every pair is connected', function () {
  const quiz = loadQuiz();
  quiz._random = fixedRandom([0].concat(new Array(20).fill(0.999)));
  const view = runQuiz(quiz);
  const submit = buttons(view.host).filter(function (node) { return node.textContent === SUBMIT; })[0];
  connect(view.host, 'goku-goblin', 'goku-goblin');
  assert.strictEqual(submit.disabled, true);
  submit.click();
  assert.strictEqual(view.passed.n, 0);
  assert.strictEqual(lines(view.host).some(function (line) {
    return String(line.getAttribute('class')).indexOf('q51-wrong') !== -1;
  }), false);
  const names = findAll(view.host, function (node) {
    return String(node.className).indexOf('q51-wrong-names') !== -1;
  })[0];
  assert.strictEqual(names.hidden, true);
  assert.strictEqual(names.textContent, '');
  assert.strictEqual(joinedText(view.host).indexOf('啱'), -1);
});

test('a wrong submit marks those lines, names the left short description, and can be redone', function () {
  const quiz = loadQuiz();
  quiz._random = fixedRandom([0].concat(new Array(20).fill(0.999)));
  const view = runQuiz(quiz);
  const ids = sideButtons(view.host, 'left').map(function (node) { return node.getAttribute('data-pair-id'); });
  connect(view.host, 'goku-goblin', 'goku-fist');
  connect(view.host, 'goku-fist', 'goku-goblin');
  ids.forEach(function (id) {
    if (id === 'goku-goblin' || id === 'goku-fist') return;
    connect(view.host, id, id);
  });
  const submit = buttons(view.host).filter(function (node) { return node.textContent === SUBMIT; })[0];
  assert.strictEqual(submit.disabled, false);
  submit.click();
  assert.strictEqual(view.passed.n, 0);
  const wrongLines = lines(view.host).filter(function (line) {
    return String(line.getAttribute('class')).indexOf('q51-wrong') !== -1;
  });
  assert.deepStrictEqual(wrongLines.map(function (line) { return line.getAttribute('data-link-left'); }).sort(), ['goku-fist', 'goku-goblin']);
  const names = findAll(view.host, function (node) {
    return String(node.className).indexOf('q51-wrong-names') !== -1;
  })[0];
  assert.strictEqual(names.hidden, false);
  const named = names.textContent.split('\n').sort();
  assert.deepStrictEqual(named, ['綠色尖耳哥布林', '超巨型綠色拳頭'].sort());
  assert.strictEqual(names.textContent.indexOf('Heat鎖'), -1);
  assert.strictEqual(names.textContent.indexOf('壓路'), -1);
  assert.strictEqual(joinedText(view.host).indexOf('啱'), -1);
  assert.ok(buttonById(view.host, 'left', 'goku-goblin').classList.contains('q51-wrong'));
  connect(view.host, 'goku-goblin', 'goku-goblin');
  connect(view.host, 'goku-fist', 'goku-fist');
  assert.strictEqual(names.hidden, true);
  submit.click();
  assert.strictEqual(view.passed.n, 1);
  assert.strictEqual(joinedText(view.host).indexOf('啱'), -1);
  assert.ok(!buttons(view.host).some(function (node) { return node.textContent === '下一題'; }));
  assert.strictEqual(findAll(view.host, function (node) {
    return node.className === 'quiz-feedback ok' || node._text === '正確！';
  }).length, 0);
});

test('a fully correct submit goes straight to the next question', function () {
  const quiz = loadQuiz();
  quiz._random = fixedRandom([0.9].concat(new Array(40).fill(0.999)));
  const view = runQuiz(quiz);
  const ids = sideButtons(view.host, 'left').map(function (node) { return node.getAttribute('data-pair-id'); });
  assert.ok(ids.indexOf('goku-goblin') !== -1);
  assert.ok(ids.indexOf('goku-fist') !== -1);
  ids.forEach(function (id) { connect(view.host, id, id); });
  buttons(view.host).filter(function (node) { return node.textContent === SUBMIT; })[0].click();
  assert.strictEqual(view.passed.n, 1);
  assert.strictEqual(joinedText(view.host).indexOf('啱'), -1);
  assert.ok(!buttons(view.host).some(function (node) { return node.textContent === '下一題'; }));
});

test('either column can be tapped first, and a taken item can be reconnected', function () {
  const quiz = loadQuiz();
  quiz._random = fixedRandom([0].concat(new Array(20).fill(0.999)));
  const view = runQuiz(quiz);
  buttonById(view.host, 'right', 'goku-fist').click();
  buttonById(view.host, 'left', 'goku-goblin').click();
  let link = lines(view.host)[0];
  assert.strictEqual(link.getAttribute('data-link-left'), 'goku-goblin');
  assert.strictEqual(link.getAttribute('data-link-right'), 'goku-fist');
  connect(view.host, 'goku-goblin', 'goku-goblin');
  link = lines(view.host)[0];
  assert.strictEqual(link.getAttribute('data-link-left'), 'goku-goblin');
  assert.strictEqual(link.getAttribute('data-link-right'), 'goku-goblin');
  const graded = QuizRunner.gradeYifaMeaningLinks({ 'goku-goblin': 'goku-fist' }, ['goku-goblin', 'goku-fist']);
  assert.strictEqual(graded.complete, false);
  const full = QuizRunner.gradeYifaMeaningLinks({ 'goku-goblin': 'goku-fist', 'goku-fist': 'goku-goblin' }, ['goku-goblin', 'goku-fist']);
  assert.strictEqual(full.complete, true);
  assert.strictEqual(full.correct, false);
  assert.deepStrictEqual(full.wrongIds, ['goku-goblin', 'goku-fist']);
  const pieces = pieceMap();
  assert.strictEqual(pieces['rojino-grab'].right, '攞');
  assert.strictEqual(pieces['misede-throw'].left, '拋向店鋪、停在半空的投擲動作');
});

runQueue().then(function () {
  if (failed.length) {
    console.error(failed.length + ' failed');
    process.exit(1);
  }
});
