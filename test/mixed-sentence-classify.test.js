/**
 * Q37 mixed_sentence_to_yifa_classification for 極く.
 * One live quiz, q37-goku-mixed-classify-v1, chunk 1.
 * ある pronunciation-contrast-aru-v1 stays on the practice manifest.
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
  assert.strictEqual(meta.length, 1);
  assert.strictEqual(meta[0].objective, 'mixed_sentence_to_yifa_classification');
  assert.strictEqual(meta[0].kind, 'chunk');
  assert.strictEqual(meta[0].level, 1);
  assert.strictEqual(meta[0].variant, 1);
  assert.strictEqual(meta[0].chunk_id, 1);
  assert.strictEqual(meta[0].sentence, SENTENCE);
  assert.strictEqual(meta[0].file, 'data/quizzes/q37-goku-mixed-classify-v1.json');
  const aru = manifest.quizzes.filter(function (row) { return row.quiz_id === 'pronunciation-contrast-aru-v1'; });
  assert.strictEqual(aru.length, 1);
  assert.strictEqual(aru[0].objective, 'pronunciation_contrast');
  assert.strictEqual(aru[0].chunk_id, 6);
  assert.deepStrictEqual(schedule.chunk_schedule.mixed_sentence_to_yifa_classification, ['T01']);
  assert.ok(!schedule.passage_schedule.mixed_sentence_to_yifa_classification);
  assert.ok(!schedule.sentence_schedule.mixed_sentence_to_yifa_classification);
  assert.deepStrictEqual(schedule.chunk_schedule.pronunciation_contrast, ['T01']);
  assert.deepStrictEqual(Schedule.OBJECTIVE_PRACTICE_ORDER.slice(0, 2), [
    'mixed_sentence_to_yifa_classification',
    'yifa_to_yue_example',
  ]);
  assert.ok(Schedule.compareObjectives('mixed_sentence_to_yifa_classification', 'pronunciation_contrast') < 0);
  const now = Date.parse('2026-12-08T12:00:00+08:00');
  const fresh = { stageIndex: 0, lastCompletedAt: null };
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
  due.sort(function (a, b) { return Schedule.compareDueQueueItems({ meta: a }, { meta: b }); });
  assert.deepStrictEqual(due.map(function (row) { return row.quiz_id; }), [
    'q37-goku-mixed-classify-v1',
    'pronunciation-contrast-aru-v1',
  ]);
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

function finish() {
  if (failed.length) {
    console.error(failed.length + ' failed');
    process.exit(1);
  }
  console.log('all mixed-sentence-classify tests passed');
}

finish();
