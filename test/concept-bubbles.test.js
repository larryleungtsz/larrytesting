/**
 * Q43 concept_bubbles on the test site.
 * Ten chunk quizzes, 極く through 見落としてしまう.
 * Slide 1 draws that chunk's palace hotspot. Slide 2 is the bubbles.
 * Off goku-semai-roji: the two-slide JSON and the runner stay, the manifest does not.
 * pronunciation-contrast-aru-v1 stays registered.
 *   node test/concept-bubbles.test.js
 */
'use strict';

const assert = require('assert');
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const QuizRunner = require(path.join(root, 'js/quiz-runner.js'));
const Schedule = require(path.join(root, 'js/schedule.js'));

const SENTENCE = '極く狭い路地の奥にひっそりとある店で、少しでも気を抜くと見落としてしまう。';
const PREVIEW = '邊個bubble同呢個相關？';
const NEXT = '下一步';
const PALACE = 'https://raw.githubusercontent.com/larryleungtsz/flashcard-app/main/images/palace-roji.png';
const INSTRUCTION = '請撳相關嘅概念';
const FAIL = '唔啱';
const JOINED = 'ひっそりとある';
const CACHE = '20261216q7step';
const PREVIOUS_CACHE = '20261213q43';
const HOTSPOTS = {
  goku: { left: 5, top: 5, width: 15, height: 94 },
  semai: { left: 42, top: 38, width: 4, height: 27 },
  rojino: { left: 84, top: 6, width: 15, height: 50 },
  okuni: { left: 22, top: 22, width: 14, height: 28 },
  hissorito: { left: 34, top: 42, width: 8, height: 24 },
  aru: { left: 50, top: 69, width: 15, height: 14 },
  misede: { left: 53, top: 12, width: 22, height: 32 },
  sukoshidemo: { left: 78, top: 46, width: 9, height: 18 },
  kiwonukuto: { left: 65, top: 36, width: 14, height: 60 },
  miotoshiteshimau: { left: 79, top: 67, width: 21, height: 14 },
};
const ADDED_TRANSLATION = {
  goku: { text: '係一間…舖，', source_chunk: '店で', source_chunk_id: 7 },
  semai: { text: '喺', source_chunk: 'ある', source_chunk_id: 6 },
  rojino: { text: '一唔留神就', source_chunk: '気を抜くと', source_chunk_id: 9 },
  okuni: { text: '只要…少少', source_chunk: '少しでも', source_chunk_id: 8 },
  hissorito: { text: '極之', source_chunk: '極く', source_chunk_id: 1 },
  aru: { text: '靜靜地', source_chunk: 'ひっそりと', source_chunk_id: 5 },
  misede: { text: '一唔留神就', source_chunk: '気を抜くと', source_chunk_id: 9 },
  sukoshidemo: { text: '係一間…舖，', source_chunk: '店で', source_chunk_id: 7 },
  kiwonukuto: { text: '…最入面', source_chunk: '奥に', source_chunk_id: 4 },
  miotoshiteshimau: { text: '靜靜地', source_chunk: 'ひっそりと', source_chunk_id: 5 },
};
const CHUNKS = [
  ['goku', 1, '極く'],
  ['semai', 2, '狭い'],
  ['rojino', 3, '路地の'],
  ['okuni', 4, '奥に'],
  ['hissorito', 5, 'ひっそりと'],
  ['aru', 6, 'ある'],
  ['misede', 7, '店で'],
  ['sukoshidemo', 8, '少しでも'],
  ['kiwonukuto', 9, '気を抜くと'],
  ['miotoshiteshimau', 10, '見落としてしまう'],
];
const Q43_IDS = CHUNKS.map(function (row) { return 'q43-concept-bubbles-' + row[0] + '-v1'; });
const LIVE_IDS = ['q51-goku-yifa-to-meaning-object-link-v1', 'q50-goku-combined-image-to-meaning-object-v1', 'q56-goku-listen-sounding-pieces-combined-image-v1', 'q49-goku-sounding-mnemonic-to-combined-image-v1', 'sounding-roji-1-v1', 'q52-goku-sounding-short-to-sounding-split-link-v1', 'example-listen-roji-1-v1', 'q44-hear-tap-goku-v1', 'pronunciation-contrast-goku-v1', 'shadow-025-roji-1-v1', 'shadow-05-roji-1-v1', 'q59-goku-passage-yifa-to-yue-example-v1', 'yifa-to-spoken-target-goku-v1', 'yifa-to-yue-example-goku-v1', 'q51-goku-yifa-to-meaning-object-link-v1', 'meaning-object-roji-1-v1', 'q50-goku-combined-image-to-meaning-object-v1', 'q57-goku-combined-image-to-sounding-object-v1', 'q56-goku-listen-sounding-pieces-combined-image-v1', 'q55-goku-combined-image-to-sounding-short-bubbles-v1', 'q49-goku-sounding-mnemonic-to-combined-image-v1', 'q53-goku-sounding-object-description-to-sounding-split-v1', 'sounding-roji-1-v1', 'q52-goku-sounding-short-to-sounding-split-link-v1', 'q54-goku-sounding-mnemonic-to-spoken-japanese-v1', 'example-listen-roji-1-v1', 'q44-hear-tap-goku-v1', 'pronunciation-contrast-goku-v1', 'shadow-025-roji-1-v1', 'shadow-05-roji-1-v1', 'q39-cloze-speak-chunk-goku-v1', 'q59-goku-passage-yifa-to-yue-example-v1', 'yifa-to-spoken-target-goku-v1', 'q51-goku-yifa-to-meaning-object-link-v1', 'q50-goku-combined-image-to-meaning-object-v1', 'q56-goku-listen-sounding-pieces-combined-image-v1', 'q49-goku-sounding-mnemonic-to-combined-image-v1', 'sounding-roji-1-v1', 'q52-goku-sounding-short-to-sounding-split-link-v1', 'example-listen-roji-1-v1', 'q44-hear-tap-goku-v1', 'pronunciation-contrast-goku-v1', 'shadow-025-roji-1-v1', 'shadow-05-roji-1-v1', 'q59-goku-passage-yifa-to-yue-example-v1', 'yifa-to-spoken-target-goku-v1', 'yifa-to-yue-example-goku-v1', 'meaning-object-roji-1-v1', 'q57-goku-combined-image-to-sounding-object-v1', 'q55-goku-combined-image-to-sounding-short-bubbles-v1', 'q53-goku-sounding-object-description-to-sounding-split-v1', 'q54-goku-sounding-mnemonic-to-spoken-japanese-v1', 'q39-cloze-speak-chunk-goku-v1', 'yifa-to-yue-example-goku-v1', 'meaning-object-roji-1-v1', 'q57-goku-combined-image-to-sounding-object-v1', 'q55-goku-combined-image-to-sounding-short-bubbles-v1', 'q53-goku-sounding-object-description-to-sounding-split-v1', 'q54-goku-sounding-mnemonic-to-spoken-japanese-v1', 'q39-cloze-speak-chunk-goku-v1', 'yifa-to-yue-example-goku-v1', 'meaning-object-roji-1-v1', 'q57-goku-combined-image-to-sounding-object-v1', 'q55-goku-combined-image-to-sounding-short-bubbles-v1', 'q53-goku-sounding-object-description-to-sounding-split-v1', 'q54-goku-sounding-mnemonic-to-spoken-japanese-v1', 'shadow-025-roji-1-v1', 'q44-hear-tap-goku-v1', 'q59-goku-passage-yifa-to-yue-example-v1', 'yifa-to-spoken-target-goku-v1', 'q60-goku-yifa-to-sounding-object-v1', 'q61-goku-sounding-object-to-speaking-v1', 'q39-cloze-speak-chunk-goku-v1', 'q60-goku-yifa-to-sounding-object-v1', 'q61-goku-sounding-object-to-speaking-v1', 'q39-cloze-speak-chunk-goku-v1'];
const DUE_IDS = ['q51-goku-yifa-to-meaning-object-link-v1', 'q50-goku-combined-image-to-meaning-object-v1', 'q56-goku-listen-sounding-pieces-combined-image-v1', 'q49-goku-sounding-mnemonic-to-combined-image-v1', 'sounding-roji-1-v1', 'q52-goku-sounding-short-to-sounding-split-link-v1', 'example-listen-roji-1-v1', 'q44-hear-tap-goku-v1', 'pronunciation-contrast-goku-v1', 'shadow-025-roji-1-v1', 'shadow-05-roji-1-v1', 'q59-goku-passage-yifa-to-yue-example-v1', 'yifa-to-spoken-target-goku-v1', 'yifa-to-yue-example-goku-v1', 'q51-goku-yifa-to-meaning-object-link-v1', 'meaning-object-roji-1-v1', 'q50-goku-combined-image-to-meaning-object-v1', 'q57-goku-combined-image-to-sounding-object-v1', 'q56-goku-listen-sounding-pieces-combined-image-v1', 'q55-goku-combined-image-to-sounding-short-bubbles-v1', 'q49-goku-sounding-mnemonic-to-combined-image-v1', 'q53-goku-sounding-object-description-to-sounding-split-v1', 'sounding-roji-1-v1', 'q52-goku-sounding-short-to-sounding-split-link-v1', 'q54-goku-sounding-mnemonic-to-spoken-japanese-v1', 'example-listen-roji-1-v1', 'q44-hear-tap-goku-v1', 'pronunciation-contrast-goku-v1', 'shadow-025-roji-1-v1', 'shadow-05-roji-1-v1', 'q39-cloze-speak-chunk-goku-v1', 'q59-goku-passage-yifa-to-yue-example-v1', 'yifa-to-spoken-target-goku-v1', 'q51-goku-yifa-to-meaning-object-link-v1', 'q50-goku-combined-image-to-meaning-object-v1', 'q56-goku-listen-sounding-pieces-combined-image-v1', 'q49-goku-sounding-mnemonic-to-combined-image-v1', 'sounding-roji-1-v1', 'q52-goku-sounding-short-to-sounding-split-link-v1', 'example-listen-roji-1-v1', 'q44-hear-tap-goku-v1', 'pronunciation-contrast-goku-v1', 'shadow-025-roji-1-v1', 'shadow-05-roji-1-v1', 'q59-goku-passage-yifa-to-yue-example-v1', 'yifa-to-spoken-target-goku-v1', 'yifa-to-yue-example-goku-v1', 'meaning-object-roji-1-v1', 'q57-goku-combined-image-to-sounding-object-v1', 'q55-goku-combined-image-to-sounding-short-bubbles-v1', 'q53-goku-sounding-object-description-to-sounding-split-v1', 'q54-goku-sounding-mnemonic-to-spoken-japanese-v1', 'q39-cloze-speak-chunk-goku-v1', 'yifa-to-yue-example-goku-v1', 'meaning-object-roji-1-v1', 'q57-goku-combined-image-to-sounding-object-v1', 'q55-goku-combined-image-to-sounding-short-bubbles-v1', 'q53-goku-sounding-object-description-to-sounding-split-v1', 'q54-goku-sounding-mnemonic-to-spoken-japanese-v1', 'q39-cloze-speak-chunk-goku-v1', 'yifa-to-yue-example-goku-v1', 'meaning-object-roji-1-v1', 'q57-goku-combined-image-to-sounding-object-v1', 'q55-goku-combined-image-to-sounding-short-bubbles-v1', 'q53-goku-sounding-object-description-to-sounding-split-v1', 'q54-goku-sounding-mnemonic-to-spoken-japanese-v1', 'shadow-025-roji-1-v1', 'q44-hear-tap-goku-v1', 'q59-goku-passage-yifa-to-yue-example-v1', 'yifa-to-spoken-target-goku-v1', 'q60-goku-yifa-to-sounding-object-v1', 'q61-goku-sounding-object-to-speaking-v1', 'q39-cloze-speak-chunk-goku-v1', 'q60-goku-yifa-to-sounding-object-v1', 'q61-goku-sounding-object-to-speaking-v1', 'q39-cloze-speak-chunk-goku-v1'];
const OFF = [
  'q39-cloze-speak-chunk-goku-v1',
  'q40-goku-mixed-chunk-meaning-v1',
  'q41-sounding-to-meaning-goku-v1',
  'q42-sounding-to-sounding-mnemonic-goku-v1',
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

function loadQuiz(id) {
  return JSON.parse(read('data/quizzes/' + id + '.json'));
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

function bubbleButtons(rootNode) {
  return buttons(rootNode).filter(function (node) {
    return String(node.className).indexOf('concept-bubble') !== -1;
  });
}

function visibleBubbles(rootNode) {
  return bubbleButtons(rootNode).filter(function (node) { return !node.hidden; });
}

function bubbleSlide(quiz) {
  return quiz.slides.filter(function (slide) { return slide.type === 'concept_bubbles'; })[0];
}

function previewSlide(quiz) {
  return quiz.slides.filter(function (slide) { return slide.type === 'palace_hotspot_preview'; })[0];
}

function goToBubbles(ui) {
  const next = buttons(ui.host).filter(function (node) { return node.textContent === NEXT; })[0];
  assert.ok(next, '下一步');
  next.click();
  return ui;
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
      chunkId: quiz.chunk.id,
      chunkText: quiz.chunk.text,
    },
    onPass: function () { passed.n += 1; },
  });
  return { host: host, passed: passed };
}

test('ten Q43 quizzes stay on disk and off the practice group', function () {
  const manifest = JSON.parse(read('data/manifest.json'));
  const schedule = JSON.parse(read('data/schedule.json'));
  const groups = JSON.parse(read('data/groups.json'));
  assert.strictEqual(groups.groups[0].slug, 'goku-semai-roji');
  assert.deepStrictEqual(manifest.quizzes.map(function (meta) { return meta.quiz_id; }), LIVE_IDS);
  assert.deepStrictEqual(schedule.chunk_schedule.concept_bubbles, ['T01']);
  assert.ok(!schedule.passage_schedule.concept_bubbles);
  assert.ok(!schedule.sentence_schedule.concept_bubbles);
  assert.deepStrictEqual(Schedule.OBJECTIVE_PRACTICE_ORDER, [
    'yifa_to_mixed_sentence_pick',
    'mixed_sentence_to_yifa_classification',
    'yifa_to_yue_example',
    'pronunciation_contrast',
    'sounding_mnemonic_to_combined_image',
    'combined_image_to_meaning_object',
    'yifa_to_meaning_object_link',
    'sounding_short_to_sounding_split_link',
    'sounding_object_description_to_sounding_split',
    'sounding_mnemonic_to_spoken_japanese',
    'combined_image_to_sounding_short_bubbles',
    'listen_sounding_pieces_combined_image',
    'combined_image_to_sounding_object',
    'passage_yifa_to_scene',
    'passage_yifa_to_yue_example',
    'yifa_to_spoken_target',
  ]);
  Q43_IDS.forEach(function (id) {
    assert.ok(fs.existsSync(path.join(root, 'data/quizzes/' + id + '.json')), id);
    const quiz = loadQuiz(id);
    assert.strictEqual(quiz.slides.length, 2);
    assert.strictEqual(quiz.slides[0].type, 'palace_hotspot_preview');
    assert.strictEqual(quiz.slides[1].type, 'concept_bubbles');
    if (['q51-goku-yifa-to-meaning-object-link-v1','q50-goku-combined-image-to-meaning-object-v1','q56-goku-listen-sounding-pieces-combined-image-v1','q49-goku-sounding-mnemonic-to-combined-image-v1','sounding-roji-1-v1','q52-goku-sounding-short-to-sounding-split-link-v1','example-listen-roji-1-v1','q44-hear-tap-goku-v1','pronunciation-contrast-goku-v1','shadow-025-roji-1-v1','shadow-05-roji-1-v1','q59-goku-passage-yifa-to-yue-example-v1','yifa-to-spoken-target-goku-v1','yifa-to-yue-example-goku-v1','q51-goku-yifa-to-meaning-object-link-v1','meaning-object-roji-1-v1','q50-goku-combined-image-to-meaning-object-v1','q57-goku-combined-image-to-sounding-object-v1','q56-goku-listen-sounding-pieces-combined-image-v1','q55-goku-combined-image-to-sounding-short-bubbles-v1','q49-goku-sounding-mnemonic-to-combined-image-v1','q53-goku-sounding-object-description-to-sounding-split-v1','sounding-roji-1-v1','q52-goku-sounding-short-to-sounding-split-link-v1','q54-goku-sounding-mnemonic-to-spoken-japanese-v1','example-listen-roji-1-v1','q44-hear-tap-goku-v1','pronunciation-contrast-goku-v1','shadow-025-roji-1-v1','shadow-05-roji-1-v1','q39-cloze-speak-chunk-goku-v1','q59-goku-passage-yifa-to-yue-example-v1','yifa-to-spoken-target-goku-v1','q51-goku-yifa-to-meaning-object-link-v1','q50-goku-combined-image-to-meaning-object-v1','q56-goku-listen-sounding-pieces-combined-image-v1','q49-goku-sounding-mnemonic-to-combined-image-v1','sounding-roji-1-v1','q52-goku-sounding-short-to-sounding-split-link-v1','example-listen-roji-1-v1','q44-hear-tap-goku-v1','pronunciation-contrast-goku-v1','shadow-025-roji-1-v1','shadow-05-roji-1-v1','q59-goku-passage-yifa-to-yue-example-v1','yifa-to-spoken-target-goku-v1','yifa-to-yue-example-goku-v1','meaning-object-roji-1-v1','q57-goku-combined-image-to-sounding-object-v1','q55-goku-combined-image-to-sounding-short-bubbles-v1','q53-goku-sounding-object-description-to-sounding-split-v1','q54-goku-sounding-mnemonic-to-spoken-japanese-v1','q39-cloze-speak-chunk-goku-v1','yifa-to-yue-example-goku-v1','meaning-object-roji-1-v1','q57-goku-combined-image-to-sounding-object-v1','q55-goku-combined-image-to-sounding-short-bubbles-v1','q53-goku-sounding-object-description-to-sounding-split-v1','q54-goku-sounding-mnemonic-to-spoken-japanese-v1','q39-cloze-speak-chunk-goku-v1','yifa-to-yue-example-goku-v1','meaning-object-roji-1-v1','q57-goku-combined-image-to-sounding-object-v1','q55-goku-combined-image-to-sounding-short-bubbles-v1','q53-goku-sounding-object-description-to-sounding-split-v1','q54-goku-sounding-mnemonic-to-spoken-japanese-v1','shadow-025-roji-1-v1','q44-hear-tap-goku-v1','q59-goku-passage-yifa-to-yue-example-v1','yifa-to-spoken-target-goku-v1','q60-goku-yifa-to-sounding-object-v1','q61-goku-sounding-object-to-speaking-v1','q39-cloze-speak-chunk-goku-v1','q60-goku-yifa-to-sounding-object-v1','q61-goku-sounding-object-to-speaking-v1','q39-cloze-speak-chunk-goku-v1'].indexOf(id) === -1) assert.ok(!manifest.quizzes.some(function (row) { return row.quiz_id === id; }), id);
  });
  assert.ok(!manifest.quizzes.some(function (row) { return row.objective === 'concept_bubbles'; }));
  const live = manifest.quizzes.filter(function (row) { return row.quiz_id === 'q59-goku-passage-yifa-to-yue-example-v1'; });
  assert.strictEqual(live.length, 4);
  assert.strictEqual(live[0].objective, 'passage_yifa_to_yue_example');
  assert.strictEqual(live[0].chunk_id, 1);
  assert.ok(fs.existsSync(path.join(root, 'data/quizzes/pronunciation-contrast-aru-v1.json')));
  assert.ok(!manifest.quizzes.some(function (row) { return row.quiz_id === 'pronunciation-contrast-aru-v1'; }));
  OFF.forEach(function (id) {
    assert.ok(fs.existsSync(path.join(root, 'data/quizzes/' + id + '.json')), id);
    if (['q51-goku-yifa-to-meaning-object-link-v1','q50-goku-combined-image-to-meaning-object-v1','q56-goku-listen-sounding-pieces-combined-image-v1','q49-goku-sounding-mnemonic-to-combined-image-v1','sounding-roji-1-v1','q52-goku-sounding-short-to-sounding-split-link-v1','example-listen-roji-1-v1','q44-hear-tap-goku-v1','pronunciation-contrast-goku-v1','shadow-025-roji-1-v1','shadow-05-roji-1-v1','q59-goku-passage-yifa-to-yue-example-v1','yifa-to-spoken-target-goku-v1','yifa-to-yue-example-goku-v1','q51-goku-yifa-to-meaning-object-link-v1','meaning-object-roji-1-v1','q50-goku-combined-image-to-meaning-object-v1','q57-goku-combined-image-to-sounding-object-v1','q56-goku-listen-sounding-pieces-combined-image-v1','q55-goku-combined-image-to-sounding-short-bubbles-v1','q49-goku-sounding-mnemonic-to-combined-image-v1','q53-goku-sounding-object-description-to-sounding-split-v1','sounding-roji-1-v1','q52-goku-sounding-short-to-sounding-split-link-v1','q54-goku-sounding-mnemonic-to-spoken-japanese-v1','example-listen-roji-1-v1','q44-hear-tap-goku-v1','pronunciation-contrast-goku-v1','shadow-025-roji-1-v1','shadow-05-roji-1-v1','q39-cloze-speak-chunk-goku-v1','q59-goku-passage-yifa-to-yue-example-v1','yifa-to-spoken-target-goku-v1','q51-goku-yifa-to-meaning-object-link-v1','q50-goku-combined-image-to-meaning-object-v1','q56-goku-listen-sounding-pieces-combined-image-v1','q49-goku-sounding-mnemonic-to-combined-image-v1','sounding-roji-1-v1','q52-goku-sounding-short-to-sounding-split-link-v1','example-listen-roji-1-v1','q44-hear-tap-goku-v1','pronunciation-contrast-goku-v1','shadow-025-roji-1-v1','shadow-05-roji-1-v1','q59-goku-passage-yifa-to-yue-example-v1','yifa-to-spoken-target-goku-v1','yifa-to-yue-example-goku-v1','meaning-object-roji-1-v1','q57-goku-combined-image-to-sounding-object-v1','q55-goku-combined-image-to-sounding-short-bubbles-v1','q53-goku-sounding-object-description-to-sounding-split-v1','q54-goku-sounding-mnemonic-to-spoken-japanese-v1','q39-cloze-speak-chunk-goku-v1','yifa-to-yue-example-goku-v1','meaning-object-roji-1-v1','q57-goku-combined-image-to-sounding-object-v1','q55-goku-combined-image-to-sounding-short-bubbles-v1','q53-goku-sounding-object-description-to-sounding-split-v1','q54-goku-sounding-mnemonic-to-spoken-japanese-v1','q39-cloze-speak-chunk-goku-v1','yifa-to-yue-example-goku-v1','meaning-object-roji-1-v1','q57-goku-combined-image-to-sounding-object-v1','q55-goku-combined-image-to-sounding-short-bubbles-v1','q53-goku-sounding-object-description-to-sounding-split-v1','q54-goku-sounding-mnemonic-to-spoken-japanese-v1','shadow-025-roji-1-v1','q44-hear-tap-goku-v1','q59-goku-passage-yifa-to-yue-example-v1','yifa-to-spoken-target-goku-v1','q60-goku-yifa-to-sounding-object-v1','q61-goku-sounding-object-to-speaking-v1','q39-cloze-speak-chunk-goku-v1','q60-goku-yifa-to-sounding-object-v1','q61-goku-sounding-object-to-speaking-v1','q39-cloze-speak-chunk-goku-v1'].indexOf(id) === -1) assert.ok(!manifest.quizzes.some(function (row) { return row.quiz_id === id; }), id);
  });
  ['mixed_stem_to_chunk_meaning', 'sounding_to_meaning', 'sounding_to_sounding_mnemonic'].forEach(function (objective) {
    assert.ok(!manifest.quizzes.some(function (row) { return row.objective === objective; }), objective);
  });
  const now = Date.parse('2026-12-13T04:00:00.000Z');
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
  assert.strictEqual(due[0].quiz_id, 'q51-goku-yifa-to-meaning-object-link-v1');
});

test('stored slides match the reviewed v2 drafts', function () {
  const locked = JSON.parse(read('test/fixtures/q43-v2-locked.json'));
  CHUNKS.forEach(function (row) {
    const id = 'q43-concept-bubbles-' + row[0] + '-v1';
    const quiz = loadQuiz(id);
    const raw = read('data/quizzes/' + id + '.json');
    const draft = locked[id];
    assert.ok(draft, id);
    assert.deepStrictEqual(quiz.slides, draft.slides);
    assert.deepStrictEqual(quiz.screen, draft.screen);
    assert.strictEqual(quiz.instruction, draft.instruction);
    assert.strictEqual(quiz.excluded_joined_chunk, draft.excluded_joined_chunk);
    assert.deepStrictEqual(quiz.distractor_selection, draft.distractor_selection);
    assert.strictEqual(quiz.quiz_id, id);
    assert.strictEqual(quiz.status, 'test_site');
    assert.strictEqual(quiz.draft_only, false);
    assert.strictEqual(quiz.not_published_test_site, false);
    assert.strictEqual(quiz.not_published_prod_site, true);
    assert.strictEqual(quiz.not_written_to_notion, true);
    assert.strictEqual(quiz.not_written_to_lucid, true);
    assert.strictEqual(quiz.q_number, 'Q43');
    assert.strictEqual(quiz.objective, 'concept_bubbles');
    assert.strictEqual(quiz.official_objective_id, null);
    assert.strictEqual(quiz.chunk.id, row[1]);
    assert.strictEqual(quiz.chunk.text, row[2]);
    assert.strictEqual(quiz.instruction, INSTRUCTION);
    assert.strictEqual(quiz.excluded_joined_chunk, JOINED);
    assert.strictEqual(quiz.screen.layout, 'two_slides');
    assert.strictEqual(quiz.screen.show_chunk, false);
    assert.strictEqual(quiz.unit, 'one_chunk_one_question');
    assert.strictEqual(quiz.slides.length, 2);
    const preview = previewSlide(quiz);
    assert.strictEqual(preview.slide, 1);
    assert.strictEqual(preview.instruction, PREVIEW);
    assert.strictEqual(preview.button, NEXT);
    assert.strictEqual(preview.image, PALACE);
    assert.strictEqual(preview.learner_taps_hotspot, false);
    assert.strictEqual(preview.hotspot_already_drawn, true);
    assert.strictEqual(preview.show_chunk_text, false);
    assert.strictEqual(preview.show_chunk, false);
    assert.strictEqual(preview.hotspot.unit, 'percent');
    assert.deepStrictEqual({
      left: preview.hotspot.left,
      top: preview.hotspot.top,
      width: preview.hotspot.width,
      height: preview.hotspot.height,
    }, HOTSPOTS[row[0]]);
    assert.deepStrictEqual(preview.locus.hotspot, preview.hotspot);
    assert.strictEqual(preview.locus.chunk, row[2]);
    const slide = bubbleSlide(quiz);
    assert.strictEqual(slide.slide, 2);
    assert.strictEqual(slide.type, 'concept_bubbles');
    assert.strictEqual(slide.instruction, INSTRUCTION);
    assert.strictEqual(slide.shuffle, true);
    assert.strictEqual(slide.order_fixed, false);
    assert.strictEqual(slide.interaction.check_timing, 'immediate_on_tap');
    assert.strictEqual(slide.interaction.submit_button, false);
    assert.strictEqual(slide.interaction.on_correct_tap, 'bubble_disappears');
    assert.strictEqual(slide.interaction.on_all_correct_tapped, 'go_to_next_question');
    assert.strictEqual(slide.interaction.on_wrong_tap, 'bubble_stays');
    assert.strictEqual(slide.interaction.wrong_message, FAIL);
    assert.strictEqual(slide.interaction.wrong_message_placement, 'floating_at_bottom');
    assert.strictEqual(slide.interaction.on_wrong_do_not_reveal_answer, true);
    assert.strictEqual(raw.indexOf(JOINED) !== -1, true);
    const texts = slide.bubbles.map(function (bubble) { return bubble.text; });
    assert.ok(texts.indexOf(JOINED) === -1, id);
    assert.ok(texts.indexOf(row[2]) === -1, id);
    assert.strictEqual(new Set(texts).size, texts.length);
    assert.strictEqual(slide.bubbles.length, slide.bubble_count);
    const correct = slide.bubbles.filter(function (bubble) { return bubble.correct === true; });
    const wrong = slide.bubbles.filter(function (bubble) { return bubble.correct === false; });
    assert.strictEqual(correct.length, slide.correct_count);
    assert.strictEqual(wrong.length, slide.distractor_count);
    correct.forEach(function (bubble) {
      assert.strictEqual(bubble.source_chunk, row[2]);
      assert.strictEqual(bubble.source_chunk_id, row[1]);
      assert.ok(bubble.role === 'correct_concept' || bubble.role === 'correct_passage_translation');
    });
    const translations = correct.filter(function (bubble) { return bubble.role === 'correct_passage_translation'; });
    assert.strictEqual(translations.length, 1);
    assert.strictEqual(translations[0].source, "this chunk's locked passage contextual translation short name");
    const added = ADDED_TRANSLATION[row[0]];
    const addedBubbles = wrong.filter(function (bubble) { return bubble.role === 'distractor_passage_translation'; });
    assert.strictEqual(addedBubbles.length, 1);
    assert.strictEqual(addedBubbles[0].text, added.text);
    assert.strictEqual(addedBubbles[0].correct, false);
    assert.strictEqual(addedBubbles[0].source_chunk, added.source_chunk);
    assert.strictEqual(addedBubbles[0].source_chunk_id, added.source_chunk_id);
    assert.strictEqual(addedBubbles[0].source, "another chunk's locked passage contextual translation short name");
    assert.notStrictEqual(addedBubbles[0].source_chunk_id, row[1]);
    wrong.filter(function (bubble) { return bubble.role === 'distractor'; }).forEach(function (bubble) {
      assert.notStrictEqual(bubble.source_chunk_id, row[1]);
      assert.ok(String(bubble.source).indexOf('場合譯法') === -1, bubble.text);
      assert.strictEqual(bubble.source, 'accepted short-concept cut of another chunk in the same passage');
    });
    const prepared = QuizRunner.conceptBubbleSlides(quiz);
    assert.strictEqual(prepared.length, 2);
    assert.strictEqual(prepared[0].type, 'palace_hotspot_preview');
    assert.strictEqual(prepared[0].instruction, PREVIEW);
    assert.strictEqual(prepared[0].button, NEXT);
    assert.strictEqual(prepared[0].image, PALACE);
    assert.strictEqual(prepared[0].learner_taps_hotspot, false);
    assert.strictEqual(prepared[0].show_chunk_text, false);
    assert.deepStrictEqual({
      left: prepared[0].hotspot.left,
      top: prepared[0].hotspot.top,
      width: prepared[0].hotspot.width,
      height: prepared[0].hotspot.height,
    }, HOTSPOTS[row[0]]);
    assert.deepStrictEqual(prepared[1].bubbles.map(function (bubble) { return bubble.text; }), texts);
    assert.deepStrictEqual(prepared[1].bubbles.map(function (bubble) { return bubble.correct; }), slide.bubbles.map(function (bubble) { return bubble.correct; }));
    assert.deepStrictEqual(prepared[1].bubbles.map(function (bubble) { return bubble.source; }), slide.bubbles.map(function (bubble) { return bubble.source; }));
    assert.strictEqual(prepared[1].instruction, INSTRUCTION);
    assert.strictEqual(prepared[1].shuffle, true);
    assert.strictEqual(prepared[1].submit_button, false);
    assert.strictEqual(QuizRunner.prepareSlides(quiz).length, 2);
  });
});

test('極く shows the drawn hotspot, then shuffles bubbles and checks each tap', function () {
  const quiz = loadQuiz('q43-concept-bubbles-goku-v1');
  const bubbles = bubbleSlide(quiz);
  const writing = bubbles.bubbles.map(function (bubble) { return bubble.text; });
  const correctTexts = bubbles.bubbles.filter(function (bubble) { return bubble.correct; }).map(function (bubble) { return bubble.text; });
  const wrongTexts = bubbles.bubbles.filter(function (bubble) { return !bubble.correct; }).map(function (bubble) { return bubble.text; });
  const prev = Math.random;
  Math.random = function () { return 0; };
  let ui;
  try {
    ui = runQuiz(quiz);
    const opening = joinedText(ui.host);
    assert.ok(opening.indexOf(PREVIEW) !== -1);
    assert.strictEqual(opening.indexOf(INSTRUCTION), -1);
    assert.strictEqual(opening.indexOf(quiz.chunk.text), -1);
    assert.strictEqual(opening.indexOf(SENTENCE), -1);
    assert.strictEqual(opening.indexOf(JOINED), -1);
    assert.strictEqual(visibleBubbles(ui.host).length, 0);
    const imgs = findAll(ui.host, function (node) { return node.tagName === 'IMG'; });
    assert.strictEqual(imgs.length, 1);
    assert.strictEqual(imgs[0].getAttribute('src'), PALACE);
    assert.strictEqual(imgs[0].getAttribute('alt'), '');
    assert.ok(!imgs[0].listeners || !imgs[0].listeners.click);
    imgs[0].click();
    const box = findAll(ui.host, function (node) { return String(node.className).indexOf('q43-hotspot') !== -1; })[0];
    assert.ok(box);
    assert.strictEqual(box.style.left, '5%');
    assert.strictEqual(box.style.top, '5%');
    assert.strictEqual(box.style.width, '15%');
    assert.strictEqual(box.style.height, '94%');
    box.click();
    assert.strictEqual(ui.passed.n, 0);
    assert.ok(joinedText(ui.host).indexOf(PREVIEW) !== -1);
    const openingStatus = findAll(ui.host, function (node) { return String(node.className).indexOf('quiz-status') !== -1; })[0];
    assert.strictEqual(openingStatus.textContent, '概念 Bubbles · Level 1 · 步驟 1/2');
    goToBubbles(ui);
  } finally {
    Math.random = prev;
  }
  const host = ui.host;
  const blob = joinedText(host);
  assert.ok(blob.indexOf(INSTRUCTION) !== -1);
  assert.strictEqual(blob.indexOf(PREVIEW), -1);
  assert.strictEqual(blob.indexOf(quiz.chunk.text), -1);
  assert.strictEqual(blob.indexOf(SENTENCE), -1);
  assert.strictEqual(blob.indexOf(JOINED), -1);
  assert.ok(blob.indexOf(ADDED_TRANSLATION.goku.text) !== -1);
  assert.strictEqual(findAll(host, function (node) { return node.tagName === 'IMG'; }).length, 0);
  assert.ok(!buttons(host).some(function (node) { return node.textContent === '提交' || node.textContent === '確認' || node.textContent === NEXT; }));
  const shown = visibleBubbles(host).map(function (node) { return node.textContent; });
  assert.deepStrictEqual(shown.slice().sort(), writing.slice().sort());
  assert.notDeepStrictEqual(shown, writing);
  assert.deepStrictEqual(shown, writing.slice(1).concat(writing.slice(0, 1)));
  const status = findAll(host, function (node) { return String(node.className).indexOf('quiz-status') !== -1; })[0];
  assert.strictEqual(status.textContent, '概念 Bubbles · Level 1 · 步驟 2/2');
  assert.strictEqual(status.textContent.indexOf('concept_bubbles'), -1);
  const report = QuizRunner.formatReport(quiz, {
    groupTitle: SENTENCE,
    groupSlug: 'goku-semai-roji',
    kind: 'chunk',
    chunkId: 1,
    chunkText: '極く',
  });
  assert.ok(report.indexOf('題型: 概念 Bubbles') !== -1);
  assert.strictEqual(report.indexOf('題型: 概念 Bubbles（'), -1);
  assert.strictEqual(report.indexOf('極く'), -1);
  assert.strictEqual(report.indexOf(SENTENCE), -1);
  const wrongBtn = visibleBubbles(host).filter(function (node) { return node.textContent === wrongTexts[0]; })[0];
  wrongBtn.click();
  assert.strictEqual(wrongBtn.hidden, false);
  assert.strictEqual(ui.passed.n, 0);
  const fail = findAll(host, function (node) { return String(node.className).indexOf('q43-fail') !== -1; })[0];
  assert.ok(fail);
  assert.strictEqual(fail.textContent, FAIL);
  assert.ok(String(fail.className).indexOf('bad') !== -1);
  correctTexts.forEach(function (text) {
    assert.strictEqual(fail.textContent.indexOf(text), -1);
  });
  const firstCorrect = visibleBubbles(host).filter(function (node) { return node.textContent === correctTexts[0]; })[0];
  firstCorrect.click();
  assert.strictEqual(firstCorrect.hidden, true);
  assert.strictEqual(ui.passed.n, 0);
  assert.ok(visibleBubbles(host).some(function (node) { return node.textContent === wrongTexts[0]; }));
  correctTexts.slice(1).forEach(function (text) {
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

test('a fixed random leaves writing order, and a wrong tap does not remove that bubble', function () {
  const quiz = loadQuiz('q43-concept-bubbles-semai-v1');
  const writing = bubbleSlide(quiz).bubbles.map(function (bubble) { return bubble.text; });
  const prev = Math.random;
  Math.random = function () { return 0.999; };
  let ui;
  try {
    ui = runQuiz(quiz);
    assert.strictEqual(visibleBubbles(ui.host).length, 0);
    goToBubbles(ui);
  } finally {
    Math.random = prev;
  }
  assert.deepStrictEqual(visibleBubbles(ui.host).map(function (node) { return node.textContent; }), writing);
  assert.ok(writing.indexOf(ADDED_TRANSLATION.semai.text) !== -1);
  const wrong = bubbleSlide(quiz).bubbles.filter(function (bubble) { return bubble.correct === false; })[0];
  const btn = visibleBubbles(ui.host).filter(function (node) { return node.textContent === wrong.text; })[0];
  btn.click();
  btn.click();
  assert.strictEqual(btn.hidden, false);
  assert.strictEqual(ui.passed.n, 0);
  assert.strictEqual(visibleBubbles(ui.host).length, writing.length);
});

test('iPhone Chrome cache, tap target, and floating 唔啱 style are in the practice page', function () {
  const groupHtml = read('group.html');
  const css = read('css/app.css');
  const groupJs = read('js/group.js');
  assert.ok(groupHtml.indexOf('viewport-fit=cover') !== -1);
  assert.ok(groupHtml.indexOf('js/quiz-runner.js?v=20261221semai') !== -1);
  assert.ok(groupHtml.indexOf('css/app.css?v=20261221semai') !== -1);
  assert.ok(groupHtml.indexOf(PREVIOUS_CACHE) === -1);
  assert.ok(groupJs.indexOf('data/manifest.json?v=20261221semai') !== -1);
  assert.ok(groupJs.indexOf("file.indexOf('q43-concept-bubbles-') !== -1") !== -1);
  assert.ok(groupJs.indexOf("quiz.objective === 'concept_bubbles'") !== -1);
  assert.ok(groupJs.indexOf("firstObjective === 'concept_bubbles'") !== -1);
  const bubbleCss = css.slice(css.indexOf('.concept-bubble'));
  assert.ok(bubbleCss.indexOf('min-height: 44px') !== -1 && bubbleCss.indexOf('min-height: 44px') < 400);
  assert.ok(bubbleCss.indexOf('touch-action: manipulation') !== -1 && bubbleCss.indexOf('touch-action: manipulation') < 500);
  assert.ok(css.indexOf('.quiz-feedback.q43-fail') !== -1);
  const failCss = css.slice(css.indexOf('.quiz-feedback.q42-fail'));
  assert.ok(failCss.indexOf('position: fixed') !== -1 && failCss.indexOf('position: fixed') < 200);
  assert.ok(failCss.indexOf('border-radius: 999px') !== -1 && failCss.indexOf('border-radius: 999px') < 400);
  assert.ok(failCss.indexOf('left: 50%') !== -1);
  const runner = read('js/quiz-runner.js');
  const branch = runner.slice(runner.indexOf("type === 'concept_bubbles'"));
  assert.ok(branch.indexOf("addEventListener('click'") !== -1 && branch.indexOf("addEventListener('click'") < 1800);
  assert.ok(branch.indexOf("addEventListener('touchend'") === -1 || branch.indexOf("addEventListener('touchend'") > 1800);
  const previewAt = runner.indexOf("var previewWrap = el('div', 'tap-wrap q43-palace-preview')");
  const previewBranch = runner.slice(previewAt, previewAt + 1600);
  assert.ok(previewBranch.indexOf("addEventListener('click'") !== -1);
  assert.ok(previewBranch.indexOf("addEventListener('touchend'") === -1);
  assert.ok(previewBranch.indexOf('q43-hotspot') !== -1);
  assert.ok(css.indexOf('.q43-hotspot') !== -1);
  assert.ok(css.indexOf('.q43-next') !== -1);
  assert.ok(css.indexOf('pointer-events: none') !== -1);
  const how = read('README.md').split('\n').filter(function (line) {
    return line.indexOf('Q43 `q43-concept-bubbles-goku-v1`') === 0 && line.indexOf('點樣運作') !== -1;
  });
  assert.strictEqual(how.length, 1);
  assert.ok(how[0].indexOf(PREVIEW) !== -1);
  assert.ok(how[0].indexOf(NEXT) !== -1);
  assert.ok(how[0].indexOf(PALACE) !== -1);
  assert.ok(how[0].indexOf(INSTRUCTION) !== -1);
  assert.ok(how[0].indexOf(FAIL) !== -1);
  assert.ok(how[0].indexOf(CACHE) !== -1);
  assert.ok(how[0].indexOf(PREVIOUS_CACHE) === -1);
  assert.ok(how[0].indexOf('冇提交') !== -1);
  assert.ok(how[0].indexOf(JOINED) !== -1);
});

runQueue().then(function () {
  if (failed.length) {
    console.error(failed.length + ' failed');
    process.exit(1);
  }
});
