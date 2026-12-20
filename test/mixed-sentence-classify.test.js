/**
 * Q37 mixed_sentence_to_yifa_classification.
 * The ten quiz JSON files stay on disk. None of them are in the practice
 * manifest, so goku-semai-roji does not serve Q37 classify. The ten
 * yifa_to_mixed_sentence_pick quizzes also stay on disk and out of the
 * manifest. The schedule still lists mixed_sentence_to_yifa_classification
 * at chunk T01.
 * pronunciation-contrast-aru-v1 stays on the practice manifest.
 *   node test/mixed-sentence-classify.test.js
 */
'use strict';

const assert = require('assert');
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const QuizRunner = require(path.join(root, 'js/quiz-runner.js'));
const Schedule = require(path.join(root, 'js/schedule.js'));

const failed = [];

function test(name, fn) {
  try {
    const result = fn();
    if (result && typeof result.then === 'function') {
      return result.then(function () {
        console.log('ok  ' + name);
      }, function (err) {
        failed.push(name);
        console.error('FAIL ' + name);
        console.error(err && err.stack ? err.stack : err);
      });
    }
    console.log('ok  ' + name);
  } catch (err) {
    failed.push(name);
    console.error('FAIL ' + name);
    console.error(err && err.stack ? err.stack : err);
  }
  return Promise.resolve();
}

function read(rel) {
  return fs.readFileSync(path.join(root, rel), 'utf8');
}

const SENTENCE = '極く狭い路地の奥にひっそりとある店で、少しでも気を抜くと見落としてしまう。';
const TITLE = '廣日混合句 → 分類去唔同譯法';
const INSTRUCTION = '以下混合句分去啱嘅譯法';
const BIN_KEI = '極其';
const BIN_JI = '極之';
const ITEM_JI_E3 = '呢種情況喺呢一行其實極く罕見，好多老行尊都未遇過。';
const ITEM_JI_E2 = '門口得塊極く細嘅招牌，夜晚燈光暗少少都未必望到。';
const ITEM_KEI_E2 = '兩個版本之間嘅差別其實極く細微，唔拍埋睇好難察覺。';
const FULL_HIDDEN = [
  '呢種情況喺呢一行其實極之罕見，好多老行尊都未遇過。',
  '門口得塊極之細嘅招牌，夜晚燈光暗少少都未必望到。',
  '兩個版本之間嘅差別其實極其細微，唔拍埋睇好難察覺。',
];

function loadQuiz() {
  return JSON.parse(read('data/quizzes/q37-goku-mixed-classify-v1.json'));
}

function installNavigator(onMic) {
  Object.defineProperty(global, 'navigator', {
    configurable: true,
    writable: true,
    value: {
      mediaDevices: {
        getUserMedia: function () {
          if (onMic) onMic();
          throw new Error('mic');
        },
      },
    },
  });
}

function installDom() {
  function Node(tag) {
    this.tagName = String(tag || 'div').toUpperCase();
    this.className = '';
    this.id = '';
    this.hidden = false;
    this.type = '';
    this.value = '';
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
  Node.prototype.removeEventListener = function (type, fn) {
    const list = this.listeners[type] || [];
    const at = list.indexOf(fn);
    if (at !== -1) list.splice(at, 1);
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
  Node.prototype.insertBefore = function (child, ref) {
    if (child.parentNode && child.parentNode.children) {
      const old = child.parentNode.children;
      const at = old.indexOf(child);
      if (at !== -1) old.splice(at, 1);
    }
    child.parentNode = this;
    if (!ref) {
      this.children.push(child);
      return child;
    }
    const idx = this.children.indexOf(ref);
    if (idx === -1) this.children.push(child);
    else this.children.splice(idx, 0, child);
    return child;
  };
  function createElement(tag) { return new Node(tag); }
  global.document = {
    createElement: createElement,
    body: createElement('body'),
    addEventListener: function () {},
    removeEventListener: function () {},
  };
}

function walk(node, fn) {
  fn(node);
  (node.children || []).forEach(function (child) { walk(child, fn); });
}

function find(root, pred) {
  let found = null;
  walk(root, function (node) {
    if (!found && pred(node)) found = node;
  });
  return found;
}

function findAll(root, pred) {
  const found = [];
  walk(root, function (node) {
    if (pred(node)) found.push(node);
  });
  return found;
}

function click(node) {
  (node.listeners.click || []).forEach(function (fn) {
    fn({ type: 'click', preventDefault: function () {}, stopPropagation: function () {} });
  });
}

function bodyText(root) {
  const body = find(root, function (node) { return node.className === 'quiz-body'; });
  const parts = [];
  walk(body, function (node) {
    if (node._text) parts.push(node._text);
  });
  return parts.join('\n');
}

function feedbackText(root) {
  const node = find(root, function (nodeItem) {
    return nodeItem.className && nodeItem.className.indexOf('quiz-feedback') !== -1;
  });
  return node ? node.textContent : '';
}

function statusText(root) {
  return find(root, function (node) { return node.className === 'quiz-status'; }).textContent;
}

function cards(root) {
  return findAll(root, function (node) {
    return node.className && node.className.indexOf('contrast-card') !== -1;
  });
}

function cardWith(root, sentence) {
  return cards(root).filter(function (card) {
    return find(card, function (node) {
      return node.className === 'contrast-mixed-sentence' && node.textContent === sentence;
    });
  })[0];
}

function binNamed(root, label) {
  return findAll(root, function (node) { return node.className === 'contrast-bin'; }).filter(function (bin) {
    return find(bin, function (node) {
      return node.className === 'contrast-bin-heading' && node.textContent === label;
    });
  })[0];
}

function place(root, sentence, binLabel) {
  const card = cardWith(root, sentence);
  const bin = binNamed(root, binLabel);
  assert.ok(card, sentence);
  assert.ok(bin, binLabel);
  click(card);
  click(bin);
  assert.ok(find(bin, function (node) { return node === card; }), sentence + ' → ' + binLabel);
}

function cardMarked(root, sentence) {
  const card = cardWith(root, sentence);
  return !!find(card, function (node) { return node.className === 'contrast-mark' && node.textContent === '啱'; });
}

function binMarked(root, label) {
  const bin = binNamed(root, label);
  return !!find(bin, function (node) { return node.className === 'contrast-bin-mark' && node.textContent === '啱'; });
}

function submit(root) {
  click(find(root, function (node) { return node.textContent === '提交'; }));
}

test('the shipped Q37 quiz keeps the draft draw and stays off the hidden Cantonese', function () {
  const quiz = loadQuiz();
  const raw = read('data/quizzes/q37-goku-mixed-classify-v1.json');
  const manifest = JSON.parse(read('data/manifest.json'));
  const schedule = JSON.parse(read('data/schedule.json'));
  assert.strictEqual(quiz.quiz_id, 'q37-goku-mixed-classify-v1');
  assert.strictEqual(quiz.objective, 'mixed_sentence_to_yifa_classification');
  assert.strictEqual(quiz.q_number, 'Q37');
  assert.strictEqual(quiz.title, TITLE);
  assert.strictEqual(quiz.instruction, INSTRUCTION);
  assert.strictEqual(quiz.level, 1);
  assert.strictEqual(quiz.variant, 1);
  assert.strictEqual(quiz.sentence, SENTENCE);
  assert.strictEqual(quiz.chunk.id, 1);
  assert.strictEqual(quiz.chunk.text, '極く');
  assert.strictEqual(quiz.classification.submit_label, '提交');
  assert.strictEqual(quiz.classification.fail_message, '分類不對');
  assert.strictEqual(quiz.classification.success_message, '啱');
  assert.strictEqual(quiz.classification.retry_allowed, true);
  assert.strictEqual(quiz.classification.reveal_correct_bin_on_fail, false);
  assert.strictEqual(quiz.classification.shuffle_bins, false);
  assert.strictEqual(quiz.classification.slides.length, 1);
  const slide = quiz.classification.slides[0];
  assert.deepStrictEqual(slide.bins.map(function (bin) { return bin.label; }), [BIN_KEI, BIN_JI]);
  assert.deepStrictEqual(slide.bins.map(function (bin) { return bin.id; }), ['yifa_gik_kei', 'yifa_gik_ji']);
  assert.deepStrictEqual(slide.items.map(function (item) { return item.mixed_sentence; }), [
    ITEM_JI_E3,
    ITEM_JI_E2,
    ITEM_KEI_E2,
  ]);
  assert.deepStrictEqual(slide.items.map(function (item) { return item.correct_bin; }), [
    'yifa_gik_ji',
    'yifa_gik_ji',
    'yifa_gik_kei',
  ]);
  slide.items.forEach(function (item) {
    assert.strictEqual(item.stimulus_type, 'jyut_jp_mixed_sentence');
    assert.ok(item.mixed_sentence.indexOf('極く') !== -1);
    assert.ok(!Object.prototype.hasOwnProperty.call(item, 'full_cantonese_not_shown'));
  });
  assert.strictEqual(raw.indexOf('full_cantonese_not_shown'), -1);
  assert.strictEqual(raw.indexOf('"_notes"'), -1);
  assert.strictEqual(raw.indexOf('"status"'), -1);
  FULL_HIDDEN.forEach(function (line) {
    assert.strictEqual(raw.indexOf(line), -1, line);
  });
  const meta = manifest.quizzes.filter(function (row) { return row.quiz_id === quiz.quiz_id; });
  assert.strictEqual(meta.length, 0);
  assert.ok(!manifest.quizzes.some(function (row) {
    return row.quiz_id === quiz.quiz_id ||
      row.file === 'data/quizzes/q37-goku-mixed-classify-v1.json' ||
      row.objective === 'mixed_sentence_to_yifa_classification';
  }));
  const live = manifest.quizzes.filter(function (row) { return row.quiz_id === 'q59-goku-passage-yifa-to-yue-example-v1'; });
  assert.strictEqual(live.length, 4);
  assert.strictEqual(live[0].objective, 'passage_yifa_to_yue_example');
  assert.strictEqual(live[0].chunk_id, 1);
  assert.ok(fs.existsSync(path.join(root, 'data/quizzes/pronunciation-contrast-aru-v1.json')));
  assert.ok(!manifest.quizzes.some(function (row) { return row.quiz_id === 'pronunciation-contrast-aru-v1'; }));
  assert.deepStrictEqual(schedule.chunk_schedule.mixed_sentence_to_yifa_classification, ['T01']);
  assert.ok(!schedule.passage_schedule.mixed_sentence_to_yifa_classification);
  assert.ok(!schedule.sentence_schedule.mixed_sentence_to_yifa_classification);
  assert.deepStrictEqual(schedule.chunk_schedule.pronunciation_contrast, ['T01']);
  assert.deepStrictEqual(Schedule.OBJECTIVE_PRACTICE_ORDER.slice(0, 3), [
    'yifa_to_mixed_sentence_pick',
    'mixed_sentence_to_yifa_classification',
    'yifa_to_yue_example',
  ]);
  assert.ok(Schedule.compareObjectives('mixed_sentence_to_yifa_classification', 'pronunciation_contrast') < 0);
  const now = Date.parse('2026-12-08T12:00:00+08:00');
  const fresh = { stageIndex: 0, lastCompletedAt: null };
  assert.deepStrictEqual(Schedule.dueStages({
    objective: 'mixed_sentence_to_yifa_classification',
    kind: 'chunk',
    schedule: schedule,
    chunkState: fresh,
    completedStages: [],
    now: now,
    admitted: true,
    skipped: false,
  }), ['T01']);
  const due = manifest.quizzes.filter(function (row) {
    return Schedule.dueStages({
      objective: row.objective,
      kind: row.kind,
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
  [
    'q37-goku-mixed-classify-v1',
    'q37-semai-mixed-classify-v1',
    'q37-rojino-mixed-classify-v1',
    'q37-okuni-mixed-classify-v1',
    'q37-hissorito-mixed-classify-v1',
    'q37-aru-mixed-classify-v1',
    'q37-misede-mixed-classify-v1',
    'q37-sukoshidemo-mixed-classify-v1',
    'q37-kiwonukuto-mixed-classify-v1',
    'q37-miotoshiteshimau-mixed-classify-v1',
  ].forEach(function (id) {
    assert.ok(fs.existsSync(path.join(root, 'data/quizzes/' + id + '.json')), id);
    assert.ok(!due.some(function (row) { return row.quiz_id === id; }), id);
    if (['q51-goku-yifa-to-meaning-object-link-v1','q50-goku-combined-image-to-meaning-object-v1','q56-goku-listen-sounding-pieces-combined-image-v1','q49-goku-sounding-mnemonic-to-combined-image-v1','sounding-roji-1-v1','q52-goku-sounding-short-to-sounding-split-link-v1','example-listen-roji-1-v1','q44-hear-tap-goku-v1','pronunciation-contrast-goku-v1','shadow-025-roji-1-v1','shadow-05-roji-1-v1','q59-goku-passage-yifa-to-yue-example-v1','yifa-to-spoken-target-goku-v1','yifa-to-yue-example-goku-v1','q51-goku-yifa-to-meaning-object-link-v1','meaning-object-roji-1-v1','q50-goku-combined-image-to-meaning-object-v1','q57-goku-combined-image-to-sounding-object-v1','q56-goku-listen-sounding-pieces-combined-image-v1','q55-goku-combined-image-to-sounding-short-bubbles-v1','q49-goku-sounding-mnemonic-to-combined-image-v1','q53-goku-sounding-object-description-to-sounding-split-v1','sounding-roji-1-v1','q52-goku-sounding-short-to-sounding-split-link-v1','q54-goku-sounding-mnemonic-to-spoken-japanese-v1','example-listen-roji-1-v1','q44-hear-tap-goku-v1','pronunciation-contrast-goku-v1','shadow-025-roji-1-v1','shadow-05-roji-1-v1','q39-cloze-speak-chunk-goku-v1','q59-goku-passage-yifa-to-yue-example-v1','yifa-to-spoken-target-goku-v1','q51-goku-yifa-to-meaning-object-link-v1','q50-goku-combined-image-to-meaning-object-v1','q56-goku-listen-sounding-pieces-combined-image-v1','q49-goku-sounding-mnemonic-to-combined-image-v1','sounding-roji-1-v1','q52-goku-sounding-short-to-sounding-split-link-v1','example-listen-roji-1-v1','q44-hear-tap-goku-v1','pronunciation-contrast-goku-v1','shadow-025-roji-1-v1','shadow-05-roji-1-v1','q59-goku-passage-yifa-to-yue-example-v1','yifa-to-spoken-target-goku-v1','yifa-to-yue-example-goku-v1','meaning-object-roji-1-v1','q57-goku-combined-image-to-sounding-object-v1','q55-goku-combined-image-to-sounding-short-bubbles-v1','q53-goku-sounding-object-description-to-sounding-split-v1','q54-goku-sounding-mnemonic-to-spoken-japanese-v1','q39-cloze-speak-chunk-goku-v1','yifa-to-yue-example-goku-v1','meaning-object-roji-1-v1','q57-goku-combined-image-to-sounding-object-v1','q55-goku-combined-image-to-sounding-short-bubbles-v1','q53-goku-sounding-object-description-to-sounding-split-v1','q54-goku-sounding-mnemonic-to-spoken-japanese-v1','q39-cloze-speak-chunk-goku-v1','yifa-to-yue-example-goku-v1','meaning-object-roji-1-v1','q57-goku-combined-image-to-sounding-object-v1','q55-goku-combined-image-to-sounding-short-bubbles-v1','q53-goku-sounding-object-description-to-sounding-split-v1','q54-goku-sounding-mnemonic-to-spoken-japanese-v1','shadow-025-roji-1-v1','q44-hear-tap-goku-v1','q59-goku-passage-yifa-to-yue-example-v1','yifa-to-spoken-target-goku-v1','q60-goku-yifa-to-sounding-object-v1','q61-goku-sounding-object-to-speaking-v1','q39-cloze-speak-chunk-goku-v1','q60-goku-yifa-to-sounding-object-v1','q61-goku-sounding-object-to-speaking-v1','q39-cloze-speak-chunk-goku-v1'].indexOf(id) === -1) assert.ok(!manifest.quizzes.some(function (row) { return row.quiz_id === id; }), id);
  });
  [
    'q37-goku-mixed-pick-v2',
    'q37-semai-mixed-pick-v2',
    'q37-rojino-mixed-pick-v2',
    'q37-okuni-mixed-pick-v2',
    'q37-hissorito-mixed-pick-v2',
    'q37-aru-mixed-pick-v2',
    'q37-misede-mixed-pick-v2',
    'q37-sukoshidemo-mixed-pick-v2',
    'q37-kiwonukuto-mixed-pick-v2',
    'q37-miotoshiteshimau-mixed-pick-v2',
  ].forEach(function (id) {
    assert.ok(fs.existsSync(path.join(root, 'data/quizzes/' + id + '.json')), id);
    assert.ok(!due.some(function (row) { return row.quiz_id === id; }), id);
    if (['q51-goku-yifa-to-meaning-object-link-v1','q50-goku-combined-image-to-meaning-object-v1','q56-goku-listen-sounding-pieces-combined-image-v1','q49-goku-sounding-mnemonic-to-combined-image-v1','sounding-roji-1-v1','q52-goku-sounding-short-to-sounding-split-link-v1','example-listen-roji-1-v1','q44-hear-tap-goku-v1','pronunciation-contrast-goku-v1','shadow-025-roji-1-v1','shadow-05-roji-1-v1','q59-goku-passage-yifa-to-yue-example-v1','yifa-to-spoken-target-goku-v1','yifa-to-yue-example-goku-v1','q51-goku-yifa-to-meaning-object-link-v1','meaning-object-roji-1-v1','q50-goku-combined-image-to-meaning-object-v1','q57-goku-combined-image-to-sounding-object-v1','q56-goku-listen-sounding-pieces-combined-image-v1','q55-goku-combined-image-to-sounding-short-bubbles-v1','q49-goku-sounding-mnemonic-to-combined-image-v1','q53-goku-sounding-object-description-to-sounding-split-v1','sounding-roji-1-v1','q52-goku-sounding-short-to-sounding-split-link-v1','q54-goku-sounding-mnemonic-to-spoken-japanese-v1','example-listen-roji-1-v1','q44-hear-tap-goku-v1','pronunciation-contrast-goku-v1','shadow-025-roji-1-v1','shadow-05-roji-1-v1','q39-cloze-speak-chunk-goku-v1','q59-goku-passage-yifa-to-yue-example-v1','yifa-to-spoken-target-goku-v1','q51-goku-yifa-to-meaning-object-link-v1','q50-goku-combined-image-to-meaning-object-v1','q56-goku-listen-sounding-pieces-combined-image-v1','q49-goku-sounding-mnemonic-to-combined-image-v1','sounding-roji-1-v1','q52-goku-sounding-short-to-sounding-split-link-v1','example-listen-roji-1-v1','q44-hear-tap-goku-v1','pronunciation-contrast-goku-v1','shadow-025-roji-1-v1','shadow-05-roji-1-v1','q59-goku-passage-yifa-to-yue-example-v1','yifa-to-spoken-target-goku-v1','yifa-to-yue-example-goku-v1','meaning-object-roji-1-v1','q57-goku-combined-image-to-sounding-object-v1','q55-goku-combined-image-to-sounding-short-bubbles-v1','q53-goku-sounding-object-description-to-sounding-split-v1','q54-goku-sounding-mnemonic-to-spoken-japanese-v1','q39-cloze-speak-chunk-goku-v1','yifa-to-yue-example-goku-v1','meaning-object-roji-1-v1','q57-goku-combined-image-to-sounding-object-v1','q55-goku-combined-image-to-sounding-short-bubbles-v1','q53-goku-sounding-object-description-to-sounding-split-v1','q54-goku-sounding-mnemonic-to-spoken-japanese-v1','q39-cloze-speak-chunk-goku-v1','yifa-to-yue-example-goku-v1','meaning-object-roji-1-v1','q57-goku-combined-image-to-sounding-object-v1','q55-goku-combined-image-to-sounding-short-bubbles-v1','q53-goku-sounding-object-description-to-sounding-split-v1','q54-goku-sounding-mnemonic-to-spoken-japanese-v1','shadow-025-roji-1-v1','q44-hear-tap-goku-v1','q59-goku-passage-yifa-to-yue-example-v1','yifa-to-spoken-target-goku-v1','q60-goku-yifa-to-sounding-object-v1','q61-goku-sounding-object-to-speaking-v1','q39-cloze-speak-chunk-goku-v1','q60-goku-yifa-to-sounding-object-v1','q61-goku-sounding-object-to-speaking-v1','q39-cloze-speak-chunk-goku-v1'].indexOf(id) === -1) assert.ok(!manifest.quizzes.some(function (row) { return row.quiz_id === id; }), id);
  });
  assert.ok(!manifest.quizzes.some(function (row) {
    return row.objective === 'yifa_to_mixed_sentence_pick';
  }));
});

test('bins stay 極其 then 極之 and cards are the three mixed sentences', function () {
  const quiz = loadQuiz();
  const seen = {};
  [0, 0.2, 0.5, 0.9].forEach(function (value) {
    const prev = Math.random;
    Math.random = function () { return value; };
    try {
      const slides = QuizRunner.mixedSentenceClassifySlides(quiz);
      assert.strictEqual(slides.length, 1);
      assert.strictEqual(slides[0].type, 'contrast_classify');
      assert.strictEqual(slides[0].shuffle_bins, false);
      assert.strictEqual(slides[0].recording, false);
      assert.strictEqual(slides[0].success_message, '啱');
      assert.strictEqual(slides[0].fail_message, '分類不對');
      assert.strictEqual(slides[0].instruction, INSTRUCTION);
      assert.deepStrictEqual(slides[0].bins.map(function (bin) { return bin.label; }), [BIN_KEI, BIN_JI]);
      const sentences = slides[0].clips.map(function (clip) { return clip.mixed_sentence; });
      sentences.forEach(function (line) {
        assert.ok(line.indexOf('極く') !== -1, line);
        seen[line] = true;
      });
      assert.deepStrictEqual(sentences.slice().sort(), [ITEM_JI_E2, ITEM_JI_E3, ITEM_KEI_E2].sort());
      slides[0].clips.forEach(function (clip) {
        assert.strictEqual(clip.stimulus_type, 'jyut_jp_mixed_sentence');
        assert.ok(!clip.audio);
        assert.ok(!clip.full_cantonese_not_shown);
        if (clip.mixed_sentence === ITEM_KEI_E2) assert.strictEqual(clip.correct_bin, 'yifa_gik_kei');
        else assert.strictEqual(clip.correct_bin, 'yifa_gik_ji');
      });
    } finally {
      Math.random = prev;
    }
  });
  assert.strictEqual(Object.keys(seen).length, 3);
  const aru = JSON.parse(read('data/quizzes/pronunciation-contrast-aru-v1.json'));
  const contrast = QuizRunner.pronunciationContrastSlides(aru);
  assert.strictEqual(contrast[0].type, 'contrast_classify');
  assert.ok(contrast[0].clips[0].audio);
  assert.ok(!contrast[0].clips[0].mixed_sentence);
  assert.ok(!contrast[0].success_message);
  assert.strictEqual(QuizRunner.CONTRAST_DONE_MESSAGE, '答啱！');
});

test('a wrong placement shows 分類不對, marks only what is already right, and a full pass shows 啱', function () {
  installDom();
  const calls = [];
  installNavigator(function () { calls.push('mic'); });
  const quiz = loadQuiz();
  const prevTimeout = global.setTimeout;
  const prevRandom = Math.random;
  Math.random = function () { return 0; };
  const queued = [];
  global.setTimeout = function (fn, ms) {
    queued.push({ fn: fn, ms: ms });
    return queued.length;
  };
  try {
    const root = document.createElement('div');
    let passed = 0;
    let skipped = 0;
    QuizRunner.run(quiz, root, {
      onPass: function () { passed += 1; },
      onSkip: function () { skipped += 1; },
    });
    assert.ok(statusText(root).indexOf(TITLE) !== -1, statusText(root));
    assert.ok(statusText(root).indexOf('1/1') !== -1, statusText(root));
    assert.strictEqual(find(root, function (node) {
      return node.className === 'instruction' && node.textContent === INSTRUCTION;
    }) != null, true);
    assert.deepStrictEqual(findAll(root, function (node) {
      return node.className === 'contrast-bin-heading';
    }).map(function (node) { return node.textContent; }), [BIN_KEI, BIN_JI]);
    assert.strictEqual(findAll(root, function (node) { return node.tagName === 'AUDIO'; }).length, 0);
    assert.ok(!find(root, function (node) { return node.textContent === '播放'; }));
    assert.ok(!find(root, function (node) { return node.textContent === '開始錄音'; }));
    const text = bodyText(root);
    [ITEM_JI_E3, ITEM_JI_E2, ITEM_KEI_E2].forEach(function (line) {
      assert.ok(text.indexOf(line) !== -1, line);
    });
    FULL_HIDDEN.forEach(function (line) {
      assert.strictEqual(text.indexOf(line), -1, line);
    });
    assert.strictEqual(text.indexOf('yifa_gik'), -1);
    submit(root);
    assert.strictEqual(feedbackText(root), '分類不對');
    assert.strictEqual(passed, 0);
    assert.strictEqual(cardMarked(root, ITEM_KEI_E2), false);
    place(root, ITEM_KEI_E2, BIN_KEI);
    place(root, ITEM_JI_E3, BIN_KEI);
    submit(root);
    assert.strictEqual(feedbackText(root), '分類不對');
    assert.strictEqual(feedbackText(root).indexOf('應該'), -1);
    assert.strictEqual(cardMarked(root, ITEM_KEI_E2), true);
    assert.strictEqual(cardMarked(root, ITEM_JI_E3), false);
    assert.strictEqual(cardMarked(root, ITEM_JI_E2), false);
    assert.strictEqual(binMarked(root, BIN_KEI), false);
    assert.strictEqual(binMarked(root, BIN_JI), false);
    assert.strictEqual(passed, 0);
    place(root, ITEM_JI_E3, BIN_JI);
    assert.strictEqual(feedbackText(root), '');
    assert.strictEqual(cardMarked(root, ITEM_KEI_E2), false);
    place(root, ITEM_JI_E2, BIN_JI);
    submit(root);
    assert.strictEqual(feedbackText(root), '啱');
    assert.notStrictEqual(feedbackText(root), '答啱！');
    assert.strictEqual(passed, 0);
    assert.strictEqual(skipped, 0);
    assert.strictEqual(queued.length, 1);
    assert.strictEqual(queued[0].ms, 400);
    queued.shift().fn();
    assert.strictEqual(passed, 1);
    assert.strictEqual(calls.length, 0);
    assert.strictEqual(skipped, 0);
  } finally {
    global.setTimeout = prevTimeout;
    Math.random = prevRandom;
  }
});

test('跳過 leaves the quiz without a pass and without opening a microphone', function () {
  installDom();
  let mic = 0;
  installNavigator(function () { mic += 1; });
  const root = document.createElement('div');
  let passed = 0;
  let skipped = 0;
  QuizRunner.run(loadQuiz(), root, {
    onPass: function () { passed += 1; },
    onSkip: function () { skipped += 1; },
  });
  click(find(root, function (node) { return node.textContent === '跳過'; }));
  assert.strictEqual(skipped, 1);
  assert.strictEqual(passed, 0);
  assert.strictEqual(mic, 0);
});

const NINE = [
  {
    quiz_id: 'q37-semai-mixed-classify-v1',
    chunk_id: 2,
    text: '狭い',
    bins: [['yifa_zaak_space', '窄（空間）'], ['yifa_bik', '逼']],
    hidden: '架細車後座坐三個大人有啲逼，行高速公路會坐得好辛苦。',
    items: [
      ['S1-T3-E3', 'yifa_bik', '架細車後座坐三個大人有啲狭い，行高速公路會坐得好辛苦。'],
      ['S1-T3-E2', 'yifa_bik', '廉航經濟位前後距離好狭い，坐長途機對腳完全伸唔直。'],
      ['S1-T1-E3', 'yifa_zaak_space', '張書枱同幅牆之間條罅咁狭い，跌咗支筆落去好難撈返出嚟。'],
      ['S1-T3-E1', 'yifa_bik', '舊式大廈部𨋢好狭い，企滿四個人加部買餸車已經郁唔到。'],
    ],
  },
  {
    quiz_id: 'q37-rojino-mixed-classify-v1',
    chunk_id: 3,
    text: '路地の',
    bins: [['yifa_hongzai_ge', '巷仔嘅'], ['yifa_waanghong_ge', '橫巷嘅']],
    hidden: '一到返工時間，橫巷嘅兩邊成日泊滿送貨電單車。',
    items: [
      ['S1-T2-E3', 'yifa_waanghong_ge', '一到返工時間，路地の兩邊成日泊滿送貨電單車。'],
      ['S1-T2-E2', 'yifa_waanghong_ge', '夜晚路地の街燈壞咗兩支，行入去之前要開定手機電筒。'],
      ['S1-T2-E1', 'yifa_waanghong_ge', '主街塞死晒，司機叫我哋喺前面落車行路地の捷徑過去。'],
      ['S1-T1-E3', 'yifa_hongzai_ge', '攝影師好鍾意影路地の舊鐵閘同晾衫竹，覺得最有社區味道。'],
    ],
  },
  {
    quiz_id: 'q37-okuni-mixed-classify-v1',
    chunk_id: 4,
    text: '奥に',
    bins: [['yifa_zeoi_yap_min', '…最入面'], ['yifa_yap_min', '…入面']],
    hidden: '超市凍櫃最入面嗰排鮮奶，到期日通常比前面嗰排遲幾日。',
    items: [
      ['S1-T2-E1', 'yifa_zeoi_yap_min', '超市凍櫃奥に嗰排鮮奶，到期日通常比前面嗰排遲幾日。'],
      ['S1-T3-E2', 'yifa_yap_min', '佢話隻右耳奥に隱隱作痛，決定下晝去睇耳鼻喉科。'],
      ['S1-T3-E3', 'yifa_yap_min', '張書枱抽屜奥に卡住咗把間尺，搞到成個櫃桶拉唔實。'],
    ],
  },
  {
    quiz_id: 'q37-hissorito-mixed-classify-v1',
    chunk_id: 5,
    text: 'ひっそりと',
    bins: [['yifa_zingzingdei', '靜靜地'], ['yifa_zingjingjing', '靜英英']],
    hidden: '放咗暑假之後，成間學校靜英英，同平時小息吵到拆天完全唔同。',
    items: [
      ['S1-T2-E1', 'yifa_zingjingjing', '放咗暑假之後，成間學校ひっそりと，同平時小息吵到拆天完全唔同。'],
      ['S1-T1-E2', 'yifa_zingzingdei', '半夜開始落大雪，成條山村ひっそりと，連狗吠聲都聽唔到。'],
    ],
  },
  {
    quiz_id: 'q37-aru-mixed-classify-v1',
    chunk_id: 6,
    text: 'ある',
    bins: [['yifa_jau_existence', '有（存在）'], ['yifa_hai', '喺']],
    hidden: '間郵政局喺醫院正門對面，過條馬路就行到。',
    items: [
      ['S1-T1-E2', 'yifa_hai', '間郵政局ある醫院正門對面，過條馬路就行到。'],
      ['S1-T2-E1', 'yifa_jau_existence', '屋苑樓下ある一間廿四小時自助洗衣場，幾夜洗衫都方便。'],
    ],
  },
  {
    quiz_id: 'q37-misede-mixed-classify-v1',
    chunk_id: 7,
    text: '店で',
    bins: [['yifa_hai_gaan_pou', '喺間舖'], ['yifa_hai_pou_tau', '喺舖頭']],
    hidden: '我上星期喺間舖換咗塊手機電池，半個鐘就整好，幾快手。',
    items: [
      ['S1-T2-E1', 'yifa_hai_gaan_pou', '我上星期店で換咗塊手機電池，半個鐘就整好，幾快手。'],
      ['S1-T1-E2', 'yifa_hai_pou_tau', '佢讀大學嗰幾年週末都會店で做兼職，儲咗唔少生活費。'],
    ],
  },
  {
    quiz_id: 'q37-sukoshidemo-mixed-classify-v1',
    chunk_id: 8,
    text: '少しでも',
    bins: [['yifa_ziyiu_siusiu', '只要…少少'], ['yifa_napaa_siusiu', '哪怕…少少']],
    hidden: '只要仲有希望，哪怕有機會康復少少，屋企人都會陪佢試到底。',
    items: [
      ['S1-T1-E2', 'yifa_ziyiu_siusiu', '過數輸入戶口號碼，少しでも打錯就會轉帳失敗甚至過錯俾人。'],
      ['S1-T3-E3', 'yifa_napaa_siusiu', '只要仲有希望，少しでも有機會康復，屋企人都會陪佢試到底。'],
    ],
  },
  {
    quiz_id: 'q37-kiwonukuto-mixed-classify-v1',
    chunk_id: 9,
    text: '気を抜くと',
    bins: [['yifa_jat_sunghaai', '一鬆懈就'], ['yifa_jat_m_lausan', '一唔留神就']],
    hidden: '新買把菜刀開晒鋒好利，切薑絲嗰陣一唔留神就好易𠝹傷手指公。',
    items: [
      ['S1-T2-E3', 'yifa_jat_m_lausan', '新買把菜刀開晒鋒好利，切薑絲嗰陣気を抜くと好易𠝹傷手指公。'],
      ['S1-T1-E2', 'yifa_jat_sunghaai', '考專業牌照範圍咁廣，溫書期間気を抜くと進度會即刻落後。'],
      ['S1-T2-E2', 'yifa_jat_m_lausan', '落大雨夜晚揸車行山路，気を抜くと架車好易踩過隔離行車線。'],
      ['S1-T1-E1', 'yifa_jat_sunghaai', '打羽毛球對住強手，気を抜くと好快連輸幾分俾對手拉開距離。'],
    ],
  },
  {
    quiz_id: 'q37-miotoshiteshimau-mixed-classify-v1',
    chunk_id: 10,
    text: '見落としてしまう',
    bins: [['yifa_wui_m_siusam_tailau', '會唔小心睇漏'], ['yifa_m_siusam_zaulau_ngaan', '唔小心走漏眼']],
    hidden: '臨飛之前執喼執得太倉卒，插喺牆腳插座個叉電器成日唔小心走漏眼。',
    items: [
      ['S1-T2-E2', 'yifa_m_siusam_zaulau_ngaan', '臨飛之前執喼執得太倉卒，插喺牆腳插座個叉電器成日見落としてしまう。'],
      ['S1-T1-E3', 'yifa_wui_m_siusam_tailau', '工作群組一日彈幾百條訊息，最緊要嗰句改期通知見落としてしまう都唔出奇。'],
      ['S1-T2-E1', 'yifa_m_siusam_zaulau_ngaan', '印刷廠趕住出貨嗰陣，對版對得太急，頁腳有細微污漬都好易見落としてしまう。'],
    ],
  },
];

test('the other nine Q37 quizzes keep the draft draw, left passage-group bin, and hidden Cantonese', function () {
  const manifest = JSON.parse(read('data/manifest.json'));
  const goku = manifest.quizzes.filter(function (row) { return row.quiz_id === 'q37-goku-mixed-classify-v1'; });
  assert.strictEqual(goku.length, 0);
  assert.ok(fs.existsSync(path.join(root, 'data/quizzes/q37-goku-mixed-classify-v1.json')));
  NINE.forEach(function (spec) {
    const rel = 'data/quizzes/' + spec.quiz_id + '.json';
    const raw = read(rel);
    const quiz = JSON.parse(raw);
    assert.strictEqual(quiz.quiz_id, spec.quiz_id);
    assert.strictEqual(quiz.objective, 'mixed_sentence_to_yifa_classification');
    assert.strictEqual(quiz.q_number, 'Q37');
    assert.strictEqual(quiz.title, TITLE);
    assert.strictEqual(quiz.instruction, INSTRUCTION);
    assert.strictEqual(quiz.level, 1);
    assert.strictEqual(quiz.variant, 1);
    assert.strictEqual(quiz.sentence, SENTENCE);
    assert.strictEqual(quiz.chunk.id, spec.chunk_id);
    assert.strictEqual(quiz.chunk.text, spec.text);
    assert.strictEqual(quiz.chunk.name, spec.text);
    assert.strictEqual(quiz.classification.shuffle_bins, false);
    assert.strictEqual(quiz.classification.retry_allowed, true);
    assert.strictEqual(quiz.classification.reveal_correct_bin_on_fail, false);
    assert.strictEqual(quiz.classification.fail_message, '分類不對');
    assert.strictEqual(quiz.classification.success_message, '啱');
    assert.strictEqual(quiz.classification.submit_label, '提交');
    assert.strictEqual(quiz.classification.slides.length, 1);
    const slide = quiz.classification.slides[0];
    assert.deepStrictEqual(slide.bins.map(function (bin) { return [bin.id, bin.label]; }), spec.bins);
    assert.deepStrictEqual(slide.items.map(function (item) {
      return [item.item_id, item.correct_bin, item.mixed_sentence];
    }), spec.items);
    slide.items.forEach(function (item) {
      assert.strictEqual(item.stimulus_type, 'jyut_jp_mixed_sentence');
      assert.strictEqual(item.target_writing, spec.text);
      assert.ok(item.mixed_sentence.indexOf(spec.text) !== -1, item.item_id);
      assert.ok(!Object.prototype.hasOwnProperty.call(item, 'full_cantonese_not_shown'));
    });
    assert.strictEqual(raw.indexOf('full_cantonese_not_shown'), -1);
    assert.strictEqual(raw.indexOf('"_notes"'), -1);
    assert.strictEqual(raw.indexOf('"status"'), -1);
    assert.strictEqual(raw.indexOf(spec.hidden), -1, spec.hidden);
    const meta = manifest.quizzes.filter(function (row) { return row.quiz_id === spec.quiz_id; });
    assert.strictEqual(meta.length, 0);
    assert.ok(!manifest.quizzes.some(function (row) {
      return row.quiz_id === spec.quiz_id ||
        row.file === rel ||
        row.objective === 'mixed_sentence_to_yifa_classification';
    }));
    const prev = Math.random;
    Math.random = function () { return 0; };
    try {
      const slides = QuizRunner.mixedSentenceClassifySlides(quiz);
      assert.strictEqual(slides.length, 1);
      assert.strictEqual(slides[0].shuffle_bins, false);
      assert.strictEqual(slides[0].recording, false);
      assert.strictEqual(slides[0].success_message, '啱');
      assert.strictEqual(slides[0].fail_message, '分類不對');
      assert.deepStrictEqual(slides[0].bins.map(function (bin) { return bin.label; }), spec.bins.map(function (bin) {
        return bin[1];
      }));
      const sentences = slides[0].clips.map(function (clip) { return clip.mixed_sentence; }).slice().sort();
      assert.deepStrictEqual(sentences, spec.items.map(function (item) { return item[2]; }).slice().sort());
      slides[0].clips.forEach(function (clip) {
        assert.ok(!clip.audio);
        assert.ok(!clip.full_cantonese_not_shown);
        assert.strictEqual(clip.stimulus_type, 'jyut_jp_mixed_sentence');
      });
    } finally {
      Math.random = prev;
    }
  });
  const sukoshi = JSON.parse(read('data/quizzes/q37-sukoshidemo-mixed-classify-v1.json'));
  const kept = sukoshi.classification.slides[0].items.filter(function (item) {
    return item.mixed_sentence.indexOf('只要仲有希望') === 0;
  });
  assert.strictEqual(kept.length, 1);
  assert.strictEqual(kept[0].correct_bin, 'yifa_napaa_siusiu');
  assert.strictEqual(kept[0].item_id, 'S1-T3-E3');
});

test('狭い text bins stay 窄（空間） then 逼 and a full pass shows 啱', function () {
  installDom();
  const calls = [];
  installNavigator(function () { calls.push('mic'); });
  const quiz = JSON.parse(read('data/quizzes/q37-semai-mixed-classify-v1.json'));
  const prevTimeout = global.setTimeout;
  const prevRandom = Math.random;
  Math.random = function () { return 0; };
  const queued = [];
  global.setTimeout = function (fn, ms) {
    queued.push({ fn: fn, ms: ms });
    return queued.length;
  };
  const zaak = '張書枱同幅牆之間條罅咁狭い，跌咗支筆落去好難撈返出嚟。';
  const bik = [
    '架細車後座坐三個大人有啲狭い，行高速公路會坐得好辛苦。',
    '廉航經濟位前後距離好狭い，坐長途機對腳完全伸唔直。',
    '舊式大廈部𨋢好狭い，企滿四個人加部買餸車已經郁唔到。',
  ];
  try {
    const root = document.createElement('div');
    let passed = 0;
    QuizRunner.run(quiz, root, { onPass: function () { passed += 1; } });
    assert.deepStrictEqual(findAll(root, function (node) {
      return node.className === 'contrast-bin-heading';
    }).map(function (node) { return node.textContent; }), ['窄（空間）', '逼']);
    assert.strictEqual(findAll(root, function (node) { return node.tagName === 'AUDIO'; }).length, 0);
    const text = bodyText(root);
    assert.ok(text.indexOf(zaak) !== -1);
    bik.forEach(function (line) { assert.ok(text.indexOf(line) !== -1, line); });
    assert.strictEqual(text.indexOf('架細車後座坐三個大人有啲逼，行高速公路會坐得好辛苦。'), -1);
    submit(root);
    assert.strictEqual(feedbackText(root), '分類不對');
    place(root, zaak, '窄（空間）');
    bik.forEach(function (line) { place(root, line, '逼'); });
    submit(root);
    assert.strictEqual(feedbackText(root), '啱');
    assert.strictEqual(passed, 0);
    queued.shift().fn();
    assert.strictEqual(passed, 1);
    assert.strictEqual(calls.length, 0);
  } finally {
    global.setTimeout = prevTimeout;
    Math.random = prevRandom;
  }
});

function finish() {
  if (failed.length) {
    console.error(failed.length + ' failed');
    process.exit(1);
  }
  console.log('all mixed-sentence-classify tests passed');
}

finish();
