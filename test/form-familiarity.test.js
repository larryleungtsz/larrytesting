/**
 * Q32 form_familiarity highlight runner. The live catalog registers none of
 * these quizzes. The ten JSON files stay on disk. These cases run
 * form-familiarity-goku-v1.
 * Page 1 shows the Name and 記住咗. Page 2 highlights one passage.
 * The selected string must equal 極く. Offsets are not the answer.
 * Page 2 grades only when the submit button is pressed.
 * 提交 uses the last in-passage highlight if the phone has already
 * dismissed the native selection.
 *   node test/form-familiarity.test.js
 */
'use strict';

const assert = require('assert');
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const QuizRunner = require(path.join(root, 'js/quiz-runner.js'));
const Schedule = require(path.join(root, 'js/schedule.js'));

const failed = [];
const NAME = '極く';
const HELP_LABEL_CPS = [0x8aaa, 0x660e];
const HELP_LINE1_CPS = [0x55ba, 0x624b, 0x6a5f, 0x6309, 0x5be6, 0x518d, 0x63c0, 0x55f0, 0x500b, 0x8a5e, 0x5c31, 0x5f97, 0x3002];
const HELP_LINE2_CPS = [0x96fb, 0x8166, 0x5c31, 0x6309, 0x4f4f, 0x6ed1, 0x9f20, 0x5de6, 0x9375, 0x518d, 0x62c9, 0x5c31, 0x53ef, 0x4ee5, 0x35ce, 0x5566, 0x3002];
const HELP_LINE3_CPS = [0x63c0, 0x597d, 0x4e4b, 0x5f8c, 0x64b3, 0x300c, 0x63d0, 0x4ea4, 0x300d, 0x3002];
const SUBMIT_CPS = [0x63d0, 0x4ea4];
const WRONG_CPS = [0x7bc4, 0x570d, 0x4e0d, 0x5c0d];
function fromCodePoints(cps) {
  return cps.map(function (cp) { return String.fromCodePoint(cp); }).join('');
}
function codepoints(text) {
  return Array.from(text).map(function (ch) { return ch.codePointAt(0); });
}
const HELP_LABEL = fromCodePoints(HELP_LABEL_CPS);
const HELP_LINE1 = fromCodePoints(HELP_LINE1_CPS);
const HELP_LINE2 = fromCodePoints(HELP_LINE2_CPS);
const HELP_LINE3 = fromCodePoints(HELP_LINE3_CPS);
const SUBMIT_LABEL = fromCodePoints(SUBMIT_CPS);
const WRONG_LABEL = fromCodePoints(WRONG_CPS);
const OLD_DEMO_LABEL = String.fromCodePoint(0x793a, 0x7bc4);
const HELP_SKIP_LABEL = "跳過";
const HELP_CLOSE_LABEL = "關閉";

const SENTENCE = '極く狭い路地の奥にひっそりとある店で、少しでも気を抜くと見落としてしまう。';
const PASSAGE_SHA256 = [
  'c2ea0d114494c3a4a9fb989e2656c8badf608507f5e4c376201fc91e6b2bf395',
  'e79a693922e65fd59065537c62e671532e21df471b0972c572ab4bbd52c20b27',
  '53104e9d5b11418cd5ced9caef9e7af5e9a92a3e6434097266ef6526f6a04f30',
];

function test(name, fn) {
  try {
    fn();
    console.log('ok  ' + name);
  } catch (err) {
    failed.push(name);
    console.error('FAIL ' + name);
    console.error(err && err.stack ? err.stack : err);
  }
}

function read(rel) {
  return fs.readFileSync(path.join(root, rel), 'utf8');
}

function loadQuiz() {
  return JSON.parse(read('data/quizzes/form-familiarity-goku-v1.json'));
}

function Node(tag) {
  const rawTag = String(tag || 'div');
  this.tagName = rawTag === '#text' ? '#text' : rawTag.toUpperCase();
  this.className = '';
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
Node.prototype.focus = function () {};
Node.prototype.removeAttribute = function (name) {
  delete this.attributes[name];
};

const pending = [];
const selection = {
  collapsed: true,
  range: null,
};

function installDom() {
  function createElement(tag) {
    return new Node(tag);
  }
  const doc = {
    listeners: {},
    addEventListener: function (type, fn) {
      if (!this.listeners[type]) this.listeners[type] = [];
      this.listeners[type].push(fn);
    },
    removeEventListener: function (type, fn) {
      const list = this.listeners[type] || [];
      const at = list.indexOf(fn);
      if (at !== -1) list.splice(at, 1);
    },
    createElement: createElement,
    createTextNode: function (text) {
      const node = new Node('#text');
      node._text = text == null ? '' : String(text);
      return node;
    },
    getSelection: function () {
      return {
        isCollapsed: selection.collapsed || !selection.range,
        rangeCount: selection.range && !selection.collapsed ? 1 : 0,
        getRangeAt: function () { return selection.range; },
      };
    },
  };
  doc.body = createElement('body');
  global.document = doc;
}

function walk(node, fn) {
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
  const out = [];
  walk(rootNode, function (node) {
    if (pred(node)) out.push(node);
  });
  return out;
}

function fire(target, type, evt) {
  const list = ((target && target.listeners && target.listeners[type]) || []).slice();
  list.forEach(function (fn) { fn(evt || {}); });
}

function flushTimers() {
  const batch = pending.splice(0, pending.length);
  batch.forEach(function (item) {
    if (!item.cleared) item.fn();
  });
}

function textNodeContaining(rootNode, needle) {
  return find(rootNode, function (node) {
    return node.tagName === '#text' && node._text.indexOf(needle) !== -1;
  });
}

function setSelection(text, startNode, endNode) {
  if (!text) {
    selection.collapsed = true;
    selection.range = null;
    return;
  }
  selection.collapsed = false;
  selection.range = {
    startContainer: startNode,
    endContainer: endNode || startNode,
    startOffset: 0,
    endOffset: 0,
    toString: function () { return text; },
  };
}

function passageOf(rootNode) {
  return find(rootNode, function (node) { return node.className === 'highlight-passage'; });
}

function feedbackOf(rootNode) {
  return find(rootNode, function (node) {
    return node.className && String(node.className).indexOf('quiz-feedback') !== -1;
  });
}

function buttons(rootNode) {
  return findAll(rootNode, function (node) { return node.tagName === 'BUTTON'; }).map(function (node) {
    return node.textContent;
  });
}

installDom();
const origSetTimeout = global.setTimeout;
const origClearTimeout = global.clearTimeout;
global.setTimeout = function (fn) {
  const item = { fn: fn, cleared: false };
  pending.push(item);
  return item;
};
global.clearTimeout = function (id) {
  if (id) id.cleared = true;
};

test('highlight grading is exact string equality and ignores offsets', function () {
  assert.strictEqual(QuizRunner.gradeHighlightSelection(NAME, NAME), true);
  assert.strictEqual(QuizRunner.gradeHighlightSelection('極', NAME), false);
  assert.strictEqual(QuizRunner.gradeHighlightSelection('極く限', NAME), false);
  assert.strictEqual(QuizRunner.gradeHighlightSelection('の極く', NAME), false);
  assert.strictEqual(QuizRunner.gradeHighlightSelection('極く ', NAME), false);
  assert.strictEqual(QuizRunner.gradeHighlightSelection(' 極く', NAME), false);
  assert.strictEqual(QuizRunner.gradeHighlightSelection('ごく', NAME), false);
  assert.strictEqual(QuizRunner.gradeHighlightSelection('', NAME), false);
  assert.strictEqual(QuizRunner.gradeHighlightSelection(NAME, ''), false);
  const quiz = loadQuiz();
  assert.strictEqual(QuizRunner.highlightExpectedText(quiz, quiz.slides[1]), NAME);
  const src = read('js/quiz-runner.js');
  const start = src.indexOf('function gradeHighlightSelection');
  const mountStart = src.indexOf('function mountHighlightSlide');
  const end = src.indexOf('function run(quiz, root, hooks)');
  const helpers = src.slice(start, src.indexOf('function gradeOrderText'));
  const mount = src.slice(mountStart, end);
  assert.ok(start !== -1 && mountStart > start && end > mountStart);
  assert.ok(helpers.indexOf('startOffset') === -1);
  assert.ok(helpers.indexOf('endOffset') === -1);
  assert.ok(mount.indexOf('startOffset') === -1);
  assert.ok(mount.indexOf('endOffset') === -1);
  assert.ok(mount.indexOf('selfCheckBar') === -1);
  assert.ok(mount.indexOf('FORM_SUBMIT_LABEL') !== -1);
  assert.ok(mount.indexOf('highlightChecksOnSubmit') !== -1);
  assert.ok(mount.indexOf('form-highlight-submit') !== -1);
  assert.ok(mount.indexOf('selectionchange') !== -1);
  assert.ok(mount.indexOf('pointerdown') !== -1);
  assert.ok(mount.indexOf('touchstart') !== -1);
  assert.ok(mount.indexOf('mousedown') !== -1);
  assert.ok(mount.indexOf('pointerup') === -1);
  assert.ok(mount.indexOf('mouseup') === -1);
  assert.ok(mount.indexOf('touchend') === -1);
  assert.ok(mount.indexOf('scheduleGrade') === -1);
  assert.strictEqual(QuizRunner.FORM_SUBMIT_LABEL, SUBMIT_LABEL);
  assert.deepStrictEqual(codepoints(QuizRunner.FORM_SUBMIT_LABEL), SUBMIT_CPS);
});

test('the shipped quiz keeps the gold Name, prompts, passages, and code points', function () {
  const quiz = loadQuiz();
  const manifest = JSON.parse(read('data/manifest.json'));
  const groups = JSON.parse(read('data/groups.json'));
  const schedule = JSON.parse(read('data/schedule.json'));
  assert.strictEqual(quiz.quiz_id, 'form-familiarity-goku-v1');
  assert.strictEqual(quiz.objective, 'form_familiarity');
  assert.strictEqual(quiz.chunk.text, NAME);
  assert.deepStrictEqual([quiz.chunk.text.charCodeAt(0), quiz.chunk.text.charCodeAt(1)], [0x6975, 0x304f]);
  assert.strictEqual(quiz.sentence, SENTENCE);
  assert.strictEqual(quiz.slides[0].instruction, '請記住呢個詞嘅寫法。');
  assert.strictEqual(quiz.slides[0].button_label, '記住咗');
  assert.strictEqual(quiz.slides[0].name, NAME);
  assert.strictEqual(quiz.slides[0].show_name, true);
  assert.strictEqual(quiz.slides[0].recording, false);
  assert.strictEqual(quiz.slides[0].self_check, false);
  assert.strictEqual(quiz.slides[1].instruction, '請喺段文入面劃出剛才嗰個詞。');
  assert.strictEqual(quiz.slides[1].show_name, false);
  assert.strictEqual(quiz.slides[1].recording, false);
  assert.strictEqual(quiz.slides[1].self_check, false);
  assert.strictEqual(quiz.slides[1].submit_button, true);
  assert.strictEqual(quiz.slides[1].check_while_selecting, false);
  assert.strictEqual(quiz.slides[1].check_timing, 'on_submit');
  assert.ok(!Object.prototype.hasOwnProperty.call(quiz.slides[1], 'selection_end'));
  assert.ok(read('data/quizzes/form-familiarity-goku-v1.json').indexOf('on_selection_end') === -1);
  assert.ok(read('data/quizzes/form-familiarity-goku-v1.json').indexOf('pointer_release_or_end_of_selection') === -1);
  assert.ok(read('data/quizzes/form-familiarity-goku-v1.json').indexOf('"selection_end"') === -1);
  assert.strictEqual(quiz.slides[1].feedback_wrong, '範圍不對');
  assert.strictEqual(quiz.slides[1].answer.expected_text, NAME);
  assert.strictEqual(quiz.slides[1].answer.match, 'exact_string_equals_name');
  assert.strictEqual(quiz.slides[1].answer.allow_partial_or_extra, false);
  assert.strictEqual(quiz.slides[1].passage_selection.mode, 'random_one_per_attempt');
  assert.strictEqual(quiz.slides[1].passage_selection.retry_keeps_same_passage, true);
  assert.strictEqual(quiz.slides[1].passages.length, 3);
  quiz.slides[1].passages.forEach(function (passage, i) {
    const hash = crypto.createHash('sha256').update(Buffer.from(passage.text, 'utf8')).digest('hex');
    assert.strictEqual(hash, PASSAGE_SHA256[i], 'passage ' + (i + 1));
    assert.strictEqual(passage.text.split(NAME).length, 2);
  });
  const p1 = quiz.slides[1].passages[0].text;
  const p2 = quiz.slides[1].passages[1].text;
  assert.strictEqual(p1.split('<br />').length, 3);
  assert.strictEqual(p2.charCodeAt(p2.indexOf('軈')), 0x8ec8);
  assert.strictEqual(p2.charCodeAt(p2.indexOf('懐')), 0x61d0);
  assert.ok(p2.indexOf('軈て') !== -1);
  assert.ok(p2.indexOf('懐中') !== -1);
  assert.ok(p2.indexOf('\u61f7') === -1);
  const formCatalog = [
    'form-familiarity-goku-v1',
    'form-familiarity-semai-v1',
    'form-familiarity-rojino-v1',
    'form-familiarity-okuni-v1',
    'form-familiarity-hissorito-v1',
    'form-familiarity-aru-v1',
    'form-familiarity-misede-v1',
    'form-familiarity-sukoshidemo-v1',
    'form-familiarity-kiwonukuto-v1',
    'form-familiarity-miotoshiteshimau-v1',
  ];
  assert.strictEqual(manifest.quizzes.filter(function (q) {
    return q.objective === 'form_familiarity';
  }).length, 0);
  assert.ok(!manifest.quizzes.some(function (q) { return q.objective === 'handwriting_shadowing'; }));
  formCatalog.forEach(function (id) {
    const rel = 'data/quizzes/' + id + '.json';
    assert.ok(fs.existsSync(path.join(root, rel)), id);
    const onDisk = JSON.parse(read(rel));
    assert.strictEqual(onDisk.quiz_id, id);
    assert.strictEqual(onDisk.objective, 'form_familiarity');
    assert.strictEqual(onDisk.sentence, groups.groups[0].sentence);
    assert.ok(!manifest.quizzes.some(function (q) {
      return q.quiz_id === id || q.file === rel;
    }), id);
  });
  assert.deepStrictEqual(schedule.chunk_schedule.form_familiarity, ['T01']);
  const now = Date.parse('2026-12-05T12:00:00+08:00');
  assert.deepStrictEqual(Schedule.dueStages({
    objective: 'form_familiarity',
    kind: 'chunk',
    schedule: schedule,
    chunkState: { stageIndex: 0, lastCompletedAt: null },
    completedStages: [],
    now: now,
    admitted: true,
    skipped: false,
  }), ['T01']);
  const chunk1 = manifest.quizzes.filter(function (q) { return q.chunk_id === 1; });
  assert.ok(chunk1.every(function (q) {
    return q.objective !== 'form_familiarity' && q.objective !== 'handwriting_shadowing';
  }));
  assert.strictEqual(chunk1.length, 6);
  assert.strictEqual(chunk1[0].quiz_id, 'q49-goku-sounding-mnemonic-to-combined-image-v1');
  assert.strictEqual(chunk1[1].quiz_id, 'q50-goku-combined-image-to-meaning-object-v1');
  assert.strictEqual(chunk1[2].quiz_id, 'q51-goku-yifa-to-meaning-object-link-v1');
  assert.strictEqual(chunk1[3].quiz_id, 'q52-goku-sounding-short-to-sounding-split-link-v1');
  assert.strictEqual(chunk1[4].quiz_id, 'q53-goku-sounding-object-description-to-sounding-split-v1');
  assert.strictEqual(chunk1[5].quiz_id, 'q54-goku-sounding-mnemonic-to-spoken-japanese-v1');
  assert.ok(fs.existsSync(path.join(root, 'data/quizzes/shadow-05-roji-1-v1.json')));
  assert.ok(!manifest.quizzes.some(function (q) {
    return q.quiz_id === 'shadow-05-roji-1-v1' || q.objective === 'tone_shadowing_05';
  }));
  assert.ok(fs.existsSync(path.join(root, 'data/quizzes/q9-goku-type3-v1.json')));
  assert.ok(!manifest.quizzes.some(function (q) {
    return q.quiz_id === 'q9-goku-type3-v1' || q.objective === 'type3_same_utterance';
  }));
  assert.ok(fs.existsSync(path.join(root, 'data/quizzes/q44-hear-tap-goku-v1.json')));
  assert.ok(!manifest.quizzes.some(function (q) {
    return q.quiz_id === 'q44-hear-tap-goku-v1' || q.objective === 'hear_and_tap';
  }));
  assert.ok(fs.existsSync(path.join(root, 'data/quizzes/q43-concept-bubbles-goku-v1.json')));
  assert.ok(!manifest.quizzes.some(function (q) {
    return q.quiz_id === 'q43-concept-bubbles-goku-v1' ||
      q.objective === 'concept_bubbles';
  }));
  assert.ok(fs.existsSync(path.join(root, 'data/quizzes/q42-sounding-to-sounding-mnemonic-goku-v1.json')));
  assert.ok(!manifest.quizzes.some(function (q) {
    return q.quiz_id === 'q42-sounding-to-sounding-mnemonic-goku-v1' ||
      q.objective === 'sounding_to_sounding_mnemonic';
  }));
  assert.ok(fs.existsSync(path.join(root, 'data/quizzes/q41-sounding-to-meaning-goku-v1.json')));
  assert.ok(!manifest.quizzes.some(function (q) {
    return q.quiz_id === 'q41-sounding-to-meaning-goku-v1' ||
      q.objective === 'sounding_to_meaning';
  }));
  assert.ok(fs.existsSync(path.join(root, 'data/quizzes/q40-goku-mixed-chunk-meaning-v1.json')));
  assert.ok(!manifest.quizzes.some(function (q) {
    return q.quiz_id === 'q40-goku-mixed-chunk-meaning-v1' ||
      q.objective === 'mixed_stem_to_chunk_meaning';
  }));
  assert.ok(fs.existsSync(path.join(root, 'data/quizzes/q39-cloze-speak-chunk-goku-v1.json')));
  assert.ok(!manifest.quizzes.some(function (q) {
    return q.quiz_id === 'q39-cloze-speak-chunk-goku-v1' || q.objective === 'cloze_speak_chunk';
  }));
  assert.ok(fs.existsSync(path.join(root, 'data/quizzes/q38-goku-yifa-grid-palace-v1.json')));
  assert.ok(!manifest.quizzes.some(function (q) {
    return q.quiz_id === 'q38-goku-yifa-grid-palace-v1' ||
      q.objective === 'yifa_grid_memory_palace';
  }));
  assert.ok(fs.existsSync(path.join(root, 'data/quizzes/q37-goku-mixed-pick-v2.json')));
  assert.ok(!manifest.quizzes.some(function (q) {
    return q.quiz_id === 'q37-goku-mixed-pick-v2' ||
      q.objective === 'yifa_to_mixed_sentence_pick';
  }));
  assert.ok(fs.existsSync(path.join(root, 'data/quizzes/q37-goku-mixed-classify-v1.json')));
  assert.ok(!manifest.quizzes.some(function (q) {
    return q.quiz_id === 'q37-goku-mixed-classify-v1' ||
      q.objective === 'mixed_sentence_to_yifa_classification';
  }));
  assert.ok(fs.existsSync(path.join(root, 'data/quizzes/yifa-to-yue-example-goku-v1.json')));
  assert.ok(!manifest.quizzes.some(function (q) {
    return q.quiz_id === 'yifa-to-yue-example-goku-v1' ||
      q.objective === 'yifa_to_yue_example';
  }));
  assert.ok(!chunk1.some(function (q) { return q.objective === 'pronunciation_contrast'; }));
  assert.ok(!manifest.quizzes.some(function (q) {
    return q.objective === 'name_to_spoken_target' ||
      q.quiz_id === 'name-to-spoken-target-goku-v1';
  }));
  assert.ok(fs.existsSync(path.join(root, 'data/quizzes/name-to-spoken-target-goku-v1.json')));
  assert.ok(!manifest.quizzes.some(function (q) {
    return q.quiz_id === 'yifa-to-spoken-target-goku-v1' ||
      q.objective === 'yifa_to_spoken_target';
  }));
  assert.ok(fs.existsSync(path.join(root, 'data/quizzes/yifa-to-spoken-target-goku-v1.json')));
  assert.ok(read('js/group.js').indexOf("quiz.objective === 'form_familiarity'") !== -1);
});

test('the report hides the Name and the passage sentence', function () {
  const quiz = loadQuiz();
  const lines = QuizRunner.reportLines(quiz, {
    groupTitle: SENTENCE,
    groupSlug: 'goku-semai-roji',
    kind: 'chunk',
    chunkId: 1,
    chunkText: NAME,
  });
  assert.strictEqual(lines[0].value, '詞形熟悉（form_familiarity）');
  const report = QuizRunner.formatReport(quiz, {
    groupTitle: SENTENCE,
    groupSlug: 'goku-semai-roji',
    kind: 'chunk',
    chunkId: 1,
    chunkText: NAME,
  });
  assert.ok(report.indexOf(NAME) === -1);
  assert.ok(report.indexOf(SENTENCE) === -1);
});

function memoryStorage() {
  const data = Object.create(null);
  return {
    getItem: function (key) {
      return Object.prototype.hasOwnProperty.call(data, key) ? data[key] : null;
    },
    setItem: function (key, value) {
      data[key] = String(value);
    },
    removeItem: function (key) {
      delete data[key];
    },
  };
}

function ensureStorage() {
  if (!global.localStorage) global.localStorage = memoryStorage();
}

function startQuiz(randomValues, opts) {
  opts = opts || {};
  installDom();
  pending.splice(0, pending.length);
  setSelection('');
  ensureStorage();
  if (opts.demo === 'fresh') global.localStorage.removeItem(QuizRunner.FORM_HELP_SEEN_KEY);
  else if (opts.demo !== 'keep') global.localStorage.setItem(QuizRunner.FORM_HELP_SEEN_KEY, '1');
  const rolls = randomValues.slice();
  Math.random = function () {
    return rolls.length ? rolls.shift() : 0;
  };
  const quiz = opts.quiz || loadQuiz();
  const rootEl = document.createElement('div');
  let passed = 0;
  let holds = 0;
  let releases = 0;
  QuizRunner.run(quiz, rootEl, {
    onPass: function () { passed += 1; },
    onPracticeHold: function () { holds += 1; },
    onPracticeRelease: function () { releases += 1; },
  });
  return {
    rootEl: rootEl,
    passed: function () { return passed; },
    rollsLeft: function () { return rolls.length; },
    holds: function () { return holds; },
    releases: function () { return releases; },
  };
}

function demoButton(rootNode) {
  return find(rootNode, function (node) {
    return node.tagName === 'BUTTON' && node.textContent === HELP_LABEL;
  });
}

function demoOverlay() {
  return find(document.body, function (node) {
    return node.className === 'form-demo-overlay';
  });
}

function press(node) {
  assert.ok(node);
  fire(node, 'click');
}

function remember(session) {
  const button = find(session.rootEl, function (node) {
    return node.tagName === 'BUTTON' && node.textContent === '記住咗';
  });
  assert.ok(button);
  fire(button, 'click');
}

function submitButton(rootNode) {
  return find(rootNode, function (node) {
    return node.tagName === 'BUTTON' && node.className.indexOf('form-highlight-submit') !== -1;
  });
}

function clickSubmit(rootNode) {
  const button = submitButton(rootNode);
  assert.ok(button);
  assert.strictEqual(button.textContent, SUBMIT_LABEL);
  assert.deepStrictEqual(codepoints(button.textContent), SUBMIT_CPS);
  assert.strictEqual(button.disabled, false);
  fire(button, 'click');
  flushTimers();
  return button;
}

function releaseSelection(rootNode) {
  fire(document, 'pointerdown');
  fire(document, 'pointerup');
  fire(document, 'pointercancel');
  fire(document, 'mouseup');
  fire(document, 'touchend');
  fire(document, 'touchcancel');
  fire(document, 'selectionchange');
  flushTimers();
  flushTimers();
  assert.strictEqual(feedbackOf(rootNode).textContent, '');
  return feedbackOf(rootNode);
}

test('page 1 shows the Name, the prompt, 記住咗, and no help button', function () {
  const session = startQuiz([0]);
  const rootEl = session.rootEl;
  const instruction = find(rootEl, function (node) { return node.className === 'instruction'; });
  const name = find(rootEl, function (node) { return node.className === 'writing-target form-name'; });
  assert.strictEqual(instruction.textContent, '請記住呢個詞嘅寫法。');
  assert.strictEqual(name.textContent, NAME);
  assert.ok(!demoButton(rootEl));
  assert.strictEqual(instruction.parentNode.className, 'quiz-body');
  assert.ok(!find(rootEl, function (node) { return node.className === 'form-prompt-row'; }));
  assert.ok(buttons(rootEl).indexOf('記住咗') !== -1);
  assert.ok(buttons(rootEl).indexOf('？') === -1);
  assert.ok(!demoOverlay());
  assert.strictEqual(session.holds(), 0);
  assert.ok(!find(rootEl, function (node) { return node.tagName === 'INPUT'; }));
  assert.ok(!find(rootEl, function (node) { return node.tagName === 'CANVAS'; }));
  assert.ok(!find(rootEl, function (node) { return node.className === 'self-check'; }));
  assert.ok(!find(rootEl, function (node) { return node.className === 'highlight-passage'; }));
  assert.ok(!submitButton(rootEl));
  assert.ok(buttons(rootEl).indexOf(SUBMIT_LABEL) === -1);
  assert.ok(buttons(rootEl).indexOf('確認') === -1);
  assert.ok(buttons(rootEl).indexOf('✓ 通過') === -1);
  assert.ok(buttons(rootEl).indexOf('✗ 再試') === -1);
  assert.strictEqual(session.passed(), 0);
  assert.strictEqual(session.rollsLeft(), 1);
});

test('page 2 renders one passage, turns <br /> into line breaks, and keeps 軈 and 懐', function () {
  const session = startQuiz([0]);
  remember(session);
  const passage = passageOf(session.rootEl);
  assert.ok(passage);
  assert.strictEqual(passage.getAttribute('data-segment'), '1');
  assert.ok(!find(session.rootEl, function (node) { return node.className === 'writing-target form-name'; }));
  assert.ok(!find(session.rootEl, function (node) { return node.className && node.className.indexOf('writing-target') !== -1; }));
  const instruction = find(session.rootEl, function (node) { return node.className === 'instruction'; });
  assert.strictEqual(instruction.textContent, '請喺段文入面劃出剛才嗰個詞。');
  const demo = demoButton(session.rootEl);
  assert.ok(demo);
  assert.deepStrictEqual(codepoints(demo.textContent), HELP_LABEL_CPS);
  assert.strictEqual(demo.parentNode.className, 'form-prompt-row');
  assert.strictEqual(instruction.parentNode, demo.parentNode);
  assert.ok(!demoOverlay());
  const submit = submitButton(session.rootEl);
  assert.ok(submit);
  assert.strictEqual(submit.textContent, SUBMIT_LABEL);
  assert.deepStrictEqual(codepoints(submit.textContent), SUBMIT_CPS);
  assert.strictEqual(submit.disabled, false);
  assert.strictEqual(submit.parentNode.className, 'form-highlight-actions');
  assert.notStrictEqual(submit.parentNode, demo.parentNode);
  const bodyKids = passage.parentNode.children;
  assert.ok(bodyKids.indexOf(passage) < bodyKids.indexOf(submit.parentNode));
  assert.ok(buttons(session.rootEl).indexOf(SUBMIT_LABEL) !== -1);
  const breaks = findAll(passage, function (node) { return node.tagName === 'BR'; });
  assert.strictEqual(breaks.length, 2);
  const texts = findAll(passage, function (node) { return node.tagName === '#text'; });
  assert.ok(texts.every(function (node) { return node._text.indexOf('<br') === -1; }));
  assert.strictEqual(texts.map(function (node) { return node._text; }).join('\n'), loadQuiz().slides[1].passages[0].text.split('<br />').join('\n'));
  assert.ok(buttons(session.rootEl).indexOf('記住咗') === -1);
  assert.strictEqual(session.rollsLeft(), 0);

  const second = startQuiz([0.5]);
  remember(second);
  const passage2 = passageOf(second.rootEl);
  assert.strictEqual(passage2.getAttribute('data-segment'), '2');
  const shown = findAll(passage2, function (node) { return node.tagName === '#text'; }).map(function (node) {
    return node._text;
  }).join('');
  const atYagate = shown.indexOf('軈');
  const atFutokoro = shown.indexOf('懐');
  assert.strictEqual(shown.charCodeAt(atYagate), 0x8ec8);
  assert.strictEqual(shown.charCodeAt(atYagate + 1), 'て'.charCodeAt(0));
  assert.strictEqual(shown.charCodeAt(atFutokoro), 0x61d0);
  assert.strictEqual(shown.charCodeAt(atFutokoro + 1), '中'.charCodeAt(0));
  assert.ok(shown.indexOf('\u61f7') === -1);
});

test('releasing a selection does not grade; submit with nothing or a wrong span shows the miss and stays', function () {
  const session = startQuiz([0, 0.99]);
  remember(session);
  const passage = passageOf(session.rootEl);
  const host = textNodeContaining(passage, NAME);
  assert.strictEqual(passage.getAttribute('data-segment'), '1');
  assert.ok(submitButton(session.rootEl));
  assert.strictEqual(submitButton(session.rootEl).disabled, false);

  setSelection('', host);
  releaseSelection(session.rootEl);
  assert.strictEqual(session.passed(), 0);
  assert.strictEqual(passageOf(session.rootEl), passage);

  clickSubmit(session.rootEl);
  let feedback = feedbackOf(session.rootEl);
  assert.strictEqual(feedback.textContent, WRONG_LABEL);
  assert.deepStrictEqual(codepoints(feedback.textContent), WRONG_CPS);
  assert.strictEqual(feedback.className, 'quiz-feedback bad');
  assert.strictEqual(passageOf(session.rootEl), passage);
  assert.strictEqual(passage.getAttribute('data-segment'), '1');
  assert.strictEqual(session.rollsLeft(), 1);
  assert.strictEqual(session.passed(), 0);
  assert.strictEqual(submitButton(session.rootEl).disabled, false);

  setSelection('極', host);
  fire(document, 'pointerdown');
  fire(document, 'pointerup');
  fire(document, 'mouseup');
  fire(document, 'touchend');
  flushTimers();
  flushTimers();
  assert.strictEqual(feedbackOf(session.rootEl).textContent, WRONG_LABEL);
  assert.strictEqual(session.passed(), 0);
  fire(document, 'selectionchange');
  flushTimers();
  flushTimers();
  assert.strictEqual(feedbackOf(session.rootEl).textContent, '');
  assert.strictEqual(session.passed(), 0);
  assert.strictEqual(passageOf(session.rootEl), passage);
  clickSubmit(session.rootEl);
  assert.strictEqual(feedbackOf(session.rootEl).textContent, WRONG_LABEL);
  assert.strictEqual(submitButton(session.rootEl).disabled, false);
  assert.strictEqual(passageOf(session.rootEl).getAttribute('data-segment'), '1');

  setSelection('極く限', host);
  releaseDoesNotClear(session);
  clickSubmit(session.rootEl);
  assert.strictEqual(feedbackOf(session.rootEl).textContent, WRONG_LABEL);
  assert.strictEqual(passageOf(session.rootEl), passage);

  setSelection('極く ', host);
  clickSubmit(session.rootEl);
  assert.strictEqual(feedbackOf(session.rootEl).textContent, WRONG_LABEL);

  const outside = document.createTextNode(NAME);
  setSelection(NAME, outside);
  fire(document, 'pointerup');
  fire(document, 'selectionchange');
  flushTimers();
  assert.strictEqual(session.passed(), 0);
  clickSubmit(session.rootEl);
  assert.strictEqual(feedbackOf(session.rootEl).textContent, WRONG_LABEL);
  assert.strictEqual(passageOf(session.rootEl), passage);

  setSelection('', host);
  clickSubmit(session.rootEl);
  assert.strictEqual(feedbackOf(session.rootEl).textContent, WRONG_LABEL);
  assert.strictEqual(session.passed(), 0);
  assert.strictEqual(submitButton(session.rootEl).disabled, false);

  const spilledEnd = document.createTextNode('限');
  setSelection('の極く', host, spilledEnd);
  fire(document, 'pointerup');
  flushTimers();
  assert.strictEqual(session.passed(), 0);
  clickSubmit(session.rootEl);
  assert.strictEqual(feedbackOf(session.rootEl).textContent, WRONG_LABEL);
  assert.strictEqual(session.passed(), 0);
  assert.strictEqual(passageOf(session.rootEl), passage);
  assert.strictEqual(session.rollsLeft(), 1);
});

function releaseDoesNotClear(session) {
  const before = feedbackOf(session.rootEl).textContent;
  fire(document, 'pointerdown');
  fire(document, 'pointerup');
  flushTimers();
  flushTimers();
  assert.strictEqual(feedbackOf(session.rootEl).textContent, before);
  assert.strictEqual(session.passed(), 0);
  fire(document, 'selectionchange');
  flushTimers();
  assert.strictEqual(feedbackOf(session.rootEl).textContent, '');
  assert.strictEqual(session.passed(), 0);
}

test('an exact highlight passes only when submit is pressed, and the next attempt can roll a different passage', function () {
  const session = startQuiz([0, 0.99]);
  remember(session);
  const passage = passageOf(session.rootEl);
  const host = textNodeContaining(passage, NAME);
  // Offsets that would slice the Name out of passage 1 must not pass when the
  // highlighted string itself is only the first character.
  setSelection('極', host);
  selection.range.startOffset = 11;
  selection.range.endOffset = 13;
  fire(document, 'pointerdown');
  fire(document, 'pointerup');
  fire(document, 'selectionchange');
  flushTimers();
  flushTimers();
  assert.strictEqual(feedbackOf(session.rootEl).textContent, '');
  assert.strictEqual(session.passed(), 0);
  clickSubmit(session.rootEl);
  assert.strictEqual(feedbackOf(session.rootEl).textContent, WRONG_LABEL);
  assert.strictEqual(session.passed(), 0);
  assert.strictEqual(passageOf(session.rootEl), passage);
  assert.strictEqual(submitButton(session.rootEl).disabled, false);

  setSelection(NAME, host);
  selection.range.startOffset = 0;
  selection.range.endOffset = 1;
  fire(document, 'pointerup');
  fire(document, 'mouseup');
  fire(document, 'touchend');
  flushTimers();
  flushTimers();
  assert.strictEqual(feedbackOf(session.rootEl).textContent, WRONG_LABEL);
  assert.strictEqual(session.passed(), 0);
  fire(document, 'selectionchange');
  flushTimers();
  flushTimers();
  assert.strictEqual(feedbackOf(session.rootEl).textContent, '');
  assert.strictEqual(session.passed(), 0);
  assert.strictEqual(passageOf(session.rootEl), passage);
  const submit = submitButton(session.rootEl);
  clickSubmit(session.rootEl);
  assert.strictEqual(feedbackOf(session.rootEl).textContent, '正確！');
  flushTimers();
  assert.strictEqual(session.passed(), 1);
  assert.strictEqual(session.rollsLeft(), 1);
  fire(submit, 'click');
  flushTimers();
  flushTimers();
  assert.strictEqual(session.passed(), 1);

  const again = startQuiz([0.99]);
  remember(again);
  assert.strictEqual(passageOf(again.rootEl).getAttribute('data-segment'), '3');
  assert.ok(submitButton(again.rootEl));
  assert.ok(buttons(again.rootEl).indexOf(SUBMIT_LABEL) !== -1);
  const host3 = textNodeContaining(passageOf(again.rootEl), NAME);
  setSelection(NAME, host3);
  fire(document, 'pointerdown');
  fire(document, 'selectionchange');
  flushTimers();
  assert.strictEqual(again.passed(), 0);
  assert.strictEqual(feedbackOf(again.rootEl).textContent, '');
  fire(document, 'pointerup');
  flushTimers();
  flushTimers();
  assert.strictEqual(again.passed(), 0);
  assert.strictEqual(feedbackOf(again.rootEl).textContent, '');
  clickSubmit(again.rootEl);
  flushTimers();
  assert.strictEqual(again.passed(), 1);
});

function passagePlain(passage) {
  return findAll(passage, function (node) {
    return node.tagName === '#text';
  }).map(function (node) { return node._text; }).join('');
}

function markText(passage) {
  const mark = find(passage, function (node) { return node.className === 'form-highlight-mark'; });
  if (!mark) return '';
  return findAll(mark, function (node) { return node.tagName === '#text'; }).map(function (node) {
    return node._text;
  }).join('');
}

test('submit grades the saved in-passage highlight after the phone clears the selection', function () {
  const session = startQuiz([0]);
  remember(session);
  const passage = passageOf(session.rootEl);
  const plain = passagePlain(passage);
  const brs = findAll(passage, function (node) { return node.tagName === 'BR'; }).length;
  assert.strictEqual(plain, loadQuiz().slides[1].passages[0].text.split('<br />').join(''));
  assert.strictEqual(brs, 2);

  clickSubmit(session.rootEl);
  assert.strictEqual(feedbackOf(session.rootEl).textContent, WRONG_LABEL);
  assert.strictEqual(feedbackOf(session.rootEl).className, 'quiz-feedback bad');
  assert.strictEqual(passageOf(session.rootEl), passage);
  assert.strictEqual(session.passed(), 0);
  assert.strictEqual(submitButton(session.rootEl).disabled, false);

  let host = textNodeContaining(passage, NAME);
  setSelection('極', host);
  fire(document, 'pointerup');
  fire(document, 'selectionchange');
  flushTimers();
  flushTimers();
  assert.strictEqual(session.passed(), 0);
  assert.strictEqual(feedbackOf(session.rootEl).textContent, '');
  clickSubmit(session.rootEl);
  assert.strictEqual(feedbackOf(session.rootEl).textContent, WRONG_LABEL);
  assert.strictEqual(passageOf(session.rootEl), passage);
  assert.strictEqual(passage.getAttribute('data-segment'), '1');
  assert.strictEqual(submitButton(session.rootEl).disabled, false);
  assert.strictEqual(session.passed(), 0);

  host = textNodeContaining(passage, NAME);
  fire(document, 'pointerdown', { target: host });
  fire(document, 'mousedown', { target: host });
  fire(document, 'touchstart', { target: host });
  assert.strictEqual(feedbackOf(session.rootEl).textContent, '');
  assert.strictEqual(session.passed(), 0);
  assert.strictEqual(markText(passage), '');

  host = textNodeContaining(passage, NAME);
  setSelection(NAME, host);
  fire(document, 'selectionchange');
  flushTimers();
  assert.strictEqual(session.passed(), 0);
  assert.strictEqual(markText(passage), '');
  setSelection('', host);
  fire(document, 'selectionchange');
  fire(document, 'pointerup');
  fire(document, 'mouseup');
  fire(document, 'touchend');
  flushTimers();
  flushTimers();
  assert.strictEqual(session.passed(), 0);
  assert.strictEqual(feedbackOf(session.rootEl).textContent, '');
  assert.strictEqual(markText(passage), NAME);
  assert.strictEqual(passagePlain(passage), plain);
  assert.strictEqual(findAll(passage, function (node) { return node.tagName === 'BR'; }).length, brs);
  assert.ok(passagePlain(passage).indexOf('<br') === -1);
  clickSubmit(session.rootEl);
  flushTimers();
  assert.strictEqual(feedbackOf(session.rootEl).textContent, '正確！');
  assert.strictEqual(session.passed(), 1);

  const stay = startQuiz([0]);
  remember(stay);
  const stayPassage = passageOf(stay.rootEl);
  const stayHost = textNodeContaining(stayPassage, NAME);
  setSelection(NAME, stayHost);
  fire(document, 'selectionchange');
  flushTimers();
  flushTimers();
  assert.strictEqual(stay.passed(), 0);
  assert.strictEqual(feedbackOf(stay.rootEl).textContent, '');
  clickSubmit(stay.rootEl);
  flushTimers();
  assert.strictEqual(feedbackOf(stay.rootEl).textContent, '正確！');
  assert.strictEqual(stay.passed(), 1);

  const early = startQuiz([0]);
  remember(early);
  const earlyPassage = passageOf(early.rootEl);
  const earlyHost = textNodeContaining(earlyPassage, NAME);
  const earlyPlain = passagePlain(earlyPassage);
  setSelection(NAME, earlyHost);
  const button = submitButton(early.rootEl);
  fire(document, 'pointerdown', { target: button });
  fire(document, 'touchstart', { target: button });
  fire(document, 'mousedown', { target: button });
  assert.strictEqual(early.passed(), 0);
  assert.strictEqual(markText(earlyPassage), '');
  setSelection('', earlyHost);
  fire(document, 'selectionchange');
  fire(document, 'pointerup');
  flushTimers();
  flushTimers();
  assert.strictEqual(early.passed(), 0);
  assert.strictEqual(markText(earlyPassage), NAME);
  assert.strictEqual(passagePlain(earlyPassage), earlyPlain);
  clickSubmit(early.rootEl);
  flushTimers();
  assert.strictEqual(feedbackOf(early.rootEl).textContent, '正確！');
  assert.strictEqual(early.passed(), 1);
  assert.strictEqual(passagePlain(earlyPassage), earlyPlain);
});

test('a leftover selection_end field does not grade, and submit follows the check fields', function () {
  const quiz = loadQuiz();
  const copy = JSON.parse(JSON.stringify(quiz));
  copy.slides[1].check_timing = 'on_selection_end';
  copy.slides[1].submit_button = false;
  copy.slides[1].check_while_selecting = false;
  copy.slides[1].selection_end = 'pointer_release_or_end_of_selection';
  const session = startQuiz([0], { quiz: copy, demo: 'keep' });
  remember(session);
  assert.ok(!submitButton(session.rootEl));
  assert.ok(buttons(session.rootEl).indexOf(SUBMIT_LABEL) === -1);
  const passage = passageOf(session.rootEl);
  const host = textNodeContaining(passage, NAME);
  setSelection(NAME, host);
  fire(document, 'pointerup');
  fire(document, 'mouseup');
  fire(document, 'touchend');
  fire(document, 'selectionchange');
  flushTimers();
  flushTimers();
  assert.strictEqual(session.passed(), 0);
  assert.strictEqual(feedbackOf(session.rootEl).textContent, '');
  assert.strictEqual(passageOf(session.rootEl), passage);
});

test('slide 2 auto-opens text help once, and closing or skipping marks it seen', function () {
  const progressKey = 'website-manager-progress-v2-test';
  const oldKey = 'website-manager-q32-demo-seen-v1-test';
  const previousHelpKey = 'website-manager-q32-help-seen-v1-test';
  ensureStorage();
  global.localStorage.setItem(progressKey, '{"quizzes":{"keep":true}}');
  global.localStorage.setItem(oldKey, 'legacy');
  global.localStorage.setItem(previousHelpKey, '1');
  const session = startQuiz([0], { demo: 'fresh' });
  const slide1 = loadQuiz().slides[0];
  const slide2 = loadQuiz().slides[1];
  assert.ok(!demoOverlay());
  assert.ok(!demoButton(session.rootEl));
  assert.strictEqual(session.holds(), 0);
  assert.strictEqual(session.passed(), 0);
  assert.strictEqual(global.localStorage.getItem(QuizRunner.FORM_HELP_SEEN_KEY), null);
  assert.strictEqual(global.localStorage.getItem(previousHelpKey), '1');
  assert.strictEqual(global.localStorage.getItem(oldKey), 'legacy');
  assert.strictEqual(
    find(session.rootEl, function (node) { return node.className === 'instruction'; }).textContent,
    slide1.instruction
  );
  assert.ok(buttons(session.rootEl).indexOf(slide1.button_label) !== -1);
  assert.ok(!submitButton(session.rootEl));
  assert.ok(buttons(session.rootEl).indexOf(SUBMIT_LABEL) === -1);

  remember(session);
  const overlay = demoOverlay();
  assert.ok(overlay);
  assert.strictEqual(overlay.getAttribute('role'), 'dialog');
  assert.strictEqual(overlay.getAttribute('aria-modal'), 'true');
  assert.strictEqual(overlay.getAttribute('aria-label'), HELP_LABEL);
  assert.strictEqual(session.rootEl.inert, true);
  assert.strictEqual(session.rootEl.getAttribute('inert'), '');
  assert.ok(!find(overlay, function (node) { return node.tagName === 'VIDEO'; }));
  assert.ok(!find(document.body, function (node) { return node.tagName === 'VIDEO'; }));
  const lines = findAll(overlay, function (node) { return node.className === 'form-demo-line'; });
  assert.strictEqual(lines.length, 3);
  assert.strictEqual(lines[0].tagName, 'P');
  assert.strictEqual(lines[1].tagName, 'P');
  assert.strictEqual(lines[2].tagName, 'P');
  assert.strictEqual(lines[0].parentNode.className, 'form-demo-help');
  assert.strictEqual(lines[0].parentNode, lines[1].parentNode);
  assert.strictEqual(lines[1].parentNode, lines[2].parentNode);
  assert.notStrictEqual(lines[0], lines[1]);
  assert.notStrictEqual(lines[1], lines[2]);
  assert.strictEqual(lines[0].textContent, HELP_LINE1);
  assert.strictEqual(lines[1].textContent, HELP_LINE2);
  assert.strictEqual(lines[2].textContent, HELP_LINE3);
  assert.deepStrictEqual(codepoints(lines[0].textContent), HELP_LINE1_CPS);
  assert.deepStrictEqual(codepoints(lines[1].textContent), HELP_LINE2_CPS);
  assert.deepStrictEqual(codepoints(lines[2].textContent), HELP_LINE3_CPS);
  assert.strictEqual(lines[1].textContent.codePointAt(14), 0x35ce);
  assert.strictEqual(lines[2].textContent.codePointAt(4), 0x64b3);
  assert.ok(lines[0].textContent.indexOf(HELP_LINE2) === -1);
  assert.ok(lines[1].textContent.indexOf(HELP_LINE1) === -1);
  assert.ok(lines[2].textContent.indexOf(HELP_LINE1) === -1);
  assert.ok(lines[2].textContent.indexOf(HELP_LINE2) === -1);
  assert.ok(demoButton(session.rootEl));
  assert.deepStrictEqual(codepoints(demoButton(session.rootEl).textContent), HELP_LABEL_CPS);
  assert.strictEqual(global.localStorage.getItem(QuizRunner.FORM_HELP_SEEN_KEY), null);
  assert.strictEqual(global.localStorage.getItem(previousHelpKey), '1');
  assert.strictEqual(global.localStorage.getItem(oldKey), 'legacy');
  assert.strictEqual(global.localStorage.getItem(progressKey), '{"quizzes":{"keep":true}}');
  assert.strictEqual(session.holds(), 1);
  assert.strictEqual(session.releases(), 0);
  assert.strictEqual(session.passed(), 0);
  assert.strictEqual(
    find(session.rootEl, function (node) { return node.className === 'instruction'; }).textContent,
    slide2.instruction
  );
  assert.ok(buttons(session.rootEl).indexOf(slide1.button_label) === -1);
  assert.ok(submitButton(session.rootEl));
  const passage = passageOf(session.rootEl);
  const host = textNodeContaining(passage, NAME);
  setSelection(NAME, host);
  fire(document, 'pointerdown');
  fire(document, 'pointerup');
  fire(document, 'selectionchange');
  flushTimers();
  flushTimers();
  assert.strictEqual(session.passed(), 0);
  assert.strictEqual(feedbackOf(session.rootEl).textContent, '');
  const underlay = submitButton(session.rootEl);
  fire(underlay, 'click', { target: overlay });
  flushTimers();
  flushTimers();
  fire(underlay, 'click');
  flushTimers();
  flushTimers();
  assert.strictEqual(session.passed(), 0);
  assert.strictEqual(feedbackOf(session.rootEl).textContent, '');
  assert.strictEqual(passageOf(session.rootEl), passage);
  assert.strictEqual(underlay.disabled, false);
  setSelection('', host);

  const skipBtn = find(overlay, function (node) {
    return node.tagName === 'BUTTON' && node.className.indexOf('form-demo-skip') !== -1;
  });
  const closeBtn = find(overlay, function (node) {
    return node.tagName === 'BUTTON' && node.className.indexOf('form-demo-close') !== -1;
  });
  assert.strictEqual(skipBtn.textContent, HELP_SKIP_LABEL);
  assert.strictEqual(closeBtn.textContent, HELP_CLOSE_LABEL);
  press(skipBtn);
  assert.ok(!demoOverlay());
  assert.strictEqual(session.rootEl.inert, false);
  assert.strictEqual(session.rootEl.getAttribute('inert'), null);
  assert.strictEqual(session.releases(), 1);
  assert.strictEqual(session.passed(), 0);
  assert.strictEqual(global.localStorage.getItem(QuizRunner.FORM_HELP_SEEN_KEY), '1');
  assert.strictEqual(global.localStorage.getItem(previousHelpKey), '1');
  assert.strictEqual(global.localStorage.getItem(oldKey), 'legacy');
  assert.strictEqual(
    find(session.rootEl, function (node) { return node.className === 'instruction'; }).textContent,
    slide2.instruction
  );
  assert.ok(demoButton(session.rootEl));

  const again = startQuiz([0], { demo: 'keep' });
  assert.ok(!demoOverlay());
  assert.ok(!demoButton(again.rootEl));
  assert.strictEqual(again.holds(), 0);
  assert.strictEqual(again.passed(), 0);
  remember(again);
  assert.ok(!demoOverlay());
  assert.strictEqual(again.holds(), 0);
  assert.ok(demoButton(again.rootEl));
  press(demoButton(again.rootEl));
  const replay = demoOverlay();
  assert.ok(replay);
  assert.strictEqual(again.holds(), 1);
  const replayLines = findAll(replay, function (node) { return node.className === 'form-demo-line'; });
  assert.deepStrictEqual(replayLines.map(function (node) { return node.textContent; }), [HELP_LINE1, HELP_LINE2, HELP_LINE3]);
  assert.ok(!find(replay, function (node) { return node.tagName === 'VIDEO'; }));
  press(demoButton(again.rootEl));
  assert.strictEqual(again.holds(), 1);
  assert.strictEqual(again.passed(), 0);
  assert.strictEqual(
    find(again.rootEl, function (node) { return node.className === 'instruction'; }).textContent,
    slide2.instruction
  );
  press(find(replay, function (node) {
    return node.tagName === 'BUTTON' && node.className.indexOf('form-demo-close') !== -1;
  }));
  assert.ok(!demoOverlay());
  assert.strictEqual(again.releases(), 1);
  assert.strictEqual(again.passed(), 0);
  assert.strictEqual(global.localStorage.getItem(QuizRunner.FORM_HELP_SEEN_KEY), '1');

  press(demoButton(again.rootEl));
  assert.strictEqual(again.holds(), 2);
  fire(document, 'keydown', { key: 'Escape' });
  assert.ok(!demoOverlay());
  assert.strictEqual(again.releases(), 2);
  assert.strictEqual(again.passed(), 0);
  assert.strictEqual(global.localStorage.getItem(QuizRunner.FORM_HELP_SEEN_KEY), '1');

  press(demoButton(again.rootEl));
  const backdrop = demoOverlay();
  assert.strictEqual(again.holds(), 3);
  fire(backdrop, 'click', { target: backdrop });
  assert.ok(!demoOverlay());
  assert.strictEqual(again.releases(), 3);
  assert.strictEqual(again.passed(), 0);
  assert.strictEqual(
    find(again.rootEl, function (node) { return node.className === 'instruction'; }).textContent,
    slide2.instruction
  );

  const Progress = require(path.join(root, 'js/progress.js'));
  assert.strictEqual(Progress.KEY, progressKey);
  Progress.resetAll();
  assert.strictEqual(global.localStorage.getItem(progressKey), null);
  assert.strictEqual(global.localStorage.getItem(QuizRunner.FORM_HELP_SEEN_KEY), '1');
  assert.strictEqual(global.localStorage.getItem(previousHelpKey), '1');
  assert.strictEqual(global.localStorage.getItem(oldKey), 'legacy');
  const afterClear = startQuiz([0], { demo: 'keep' });
  assert.ok(!demoOverlay());
  assert.ok(!demoButton(afterClear.rootEl));
  remember(afterClear);
  assert.ok(!demoOverlay());
  assert.ok(demoButton(afterClear.rootEl));
  assert.strictEqual(afterClear.holds(), 0);
  assert.ok(read('js/group.js').indexOf('onPracticeHold') !== -1);
  assert.ok(read('js/group.js').indexOf('onPracticeRelease') !== -1);
  const quizJson = read('data/quizzes/form-familiarity-goku-v1.json');
  assert.ok(quizJson.indexOf(OLD_DEMO_LABEL) === -1);
  assert.ok(quizJson.indexOf('q32-form-familiarity-demo') === -1);
  const manifest = JSON.parse(read('data/manifest.json'));
  assert.ok(!manifest.quizzes.some(function (quiz) { return quiz.objective === 'handwriting_shadowing'; }));
});

test('an open help panel does not grade, and closing it leaves the same passage', function () {
  const session = startQuiz([0]);
  remember(session);
  const passage = passageOf(session.rootEl);
  const host = textNodeContaining(passage, NAME);
  press(demoButton(session.rootEl));
  const overlay = demoOverlay();
  assert.ok(overlay);
  assert.strictEqual(session.holds(), 1);
  setSelection(NAME, host);
  fire(document, 'pointerdown');
  fire(document, 'pointerup');
  fire(document, 'selectionchange');
  flushTimers();
  flushTimers();
  const underlay = submitButton(session.rootEl);
  fire(underlay, 'click', { target: overlay });
  fire(underlay, 'click');
  flushTimers();
  flushTimers();
  assert.strictEqual(session.passed(), 0);
  assert.strictEqual(feedbackOf(session.rootEl).textContent, '');
  assert.strictEqual(underlay.disabled, false);
  assert.strictEqual(passageOf(session.rootEl), passage);
  press(find(demoOverlay(), function (node) {
    return node.tagName === 'BUTTON' && node.textContent === '關閉';
  }));
  assert.ok(!demoOverlay());
  assert.strictEqual(session.releases(), 1);
  assert.strictEqual(session.passed(), 0);
  assert.strictEqual(passageOf(session.rootEl).getAttribute('data-segment'), '1');
  setSelection(NAME, host);
  fire(document, 'pointerdown');
  fire(document, 'pointerup');
  fire(document, 'selectionchange');
  flushTimers();
  flushTimers();
  assert.strictEqual(feedbackOf(session.rootEl).textContent, '');
  assert.strictEqual(session.passed(), 0);
  clickSubmit(session.rootEl);
  flushTimers();
  assert.strictEqual(feedbackOf(session.rootEl).textContent, '正確！');
  assert.strictEqual(session.passed(), 1);
});

test('keyboard selection does not grade until submit', function () {
  const session = startQuiz([0.99]);
  remember(session);
  const passage = passageOf(session.rootEl);
  assert.strictEqual(passage.getAttribute('data-segment'), '3');
  const host = textNodeContaining(passage, NAME);
  setSelection(NAME, host);
  fire(document, 'selectionchange');
  flushTimers();
  flushTimers();
  assert.strictEqual(session.passed(), 0);
  assert.strictEqual(feedbackOf(session.rootEl).textContent, '');
  clickSubmit(session.rootEl);
  flushTimers();
  assert.strictEqual(session.passed(), 1);
});


test('locked Q32 help copy is in the runner and the demo video is gone', function () {
  assert.deepStrictEqual(QuizRunner.FORM_HELP_LINES, [HELP_LINE1, HELP_LINE2, HELP_LINE3]);
  assert.strictEqual(QuizRunner.FORM_HELP_LABEL, HELP_LABEL);
  assert.strictEqual(QuizRunner.FORM_SUBMIT_LABEL, SUBMIT_LABEL);
  assert.deepStrictEqual(codepoints(QuizRunner.FORM_SUBMIT_LABEL), SUBMIT_CPS);
  assert.deepStrictEqual(codepoints(QuizRunner.FORM_HELP_LINES[2]), HELP_LINE3_CPS);
  assert.strictEqual(QuizRunner.FORM_HELP_LINES[2].codePointAt(4), 0x64b3);
  assert.strictEqual(QuizRunner.FORM_HELP_SEEN_KEY, 'website-manager-q32-help-seen-v2-test');
  assert.strictEqual(QuizRunner.FORM_DEMO_SRC, undefined);
  assert.strictEqual(QuizRunner.FORM_DEMO_SEEN_KEY, undefined);
  const runnerBuf = fs.readFileSync(path.join(root, 'js/quiz-runner.js'));
  function hasBytes(buf, text) {
    return buf.indexOf(Buffer.from(text, 'utf8')) !== -1;
  }
  assert.ok(hasBytes(runnerBuf, HELP_LABEL));
  assert.ok(hasBytes(runnerBuf, HELP_LINE1));
  assert.ok(hasBytes(runnerBuf, HELP_LINE2));
  assert.ok(!hasBytes(runnerBuf, HELP_LINE1 + HELP_LINE2));
  assert.ok(hasBytes(runnerBuf, '0x63c0, 0x597d, 0x4e4b, 0x5f8c, 0x64b3, 0x300c, 0x63d0, 0x4ea4, 0x300d, 0x3002'));
  assert.ok(hasBytes(runnerBuf, '0x63d0, 0x4ea4'));
  assert.ok(!hasBytes(runnerBuf, '0x64b2'));
  assert.ok(!hasBytes(runnerBuf, '0x3a52'));
  assert.ok(!hasBytes(runnerBuf, '0x64bf'));
  assert.ok(!hasBytes(runnerBuf, 'q32-form-familiarity-demo'));
  assert.ok(!hasBytes(runnerBuf, 'website-manager-q32-demo-seen-v1-test'));
  assert.ok(!hasBytes(runnerBuf, 'website-manager-q32-help-seen-v1-test'));
  assert.ok(hasBytes(runnerBuf, 'website-manager-q32-help-seen-v2-test'));
  assert.ok(!hasBytes(runnerBuf, "createElement('video')"));
  assert.ok(!hasBytes(runnerBuf, OLD_DEMO_LABEL));
  ['FORM_DEMO_SRC', 'FORM_DEMO_SEEN_KEY', 'FORM_DEMO_PLAY_SRC', 'FORM_DEMO_LABEL', 'form-demo-video'].forEach(function (token) {
    assert.ok(!hasBytes(runnerBuf, token), token);
  });
  assert.ok(!fs.existsSync(path.join(root, 'media/q32-form-familiarity-demo.mp4')));
  const html = read('group.html');
  const scripts = html.match(/<script src="[^"]+"><\/script>/g);
  assert.ok(scripts && scripts.length);
  assert.ok(scripts.some(function (tag) { return tag.indexOf('js/quiz-runner.js?v=20261219q54') !== -1; }));
  assert.ok(html.indexOf('js/quiz-runner.js?v=20261208q37pickv2') === -1);
  assert.ok(html.indexOf('js/quiz-runner.js?v=20261208q37mixed') === -1);
  assert.ok(html.indexOf('js/quiz-runner.js?v=20261208q36blank') === -1);
  assert.ok(html.indexOf('css/app.css?v=20261219q54') !== -1);
  assert.ok(html.indexOf('css/app.css?v=20261208q37pickv2') === -1);
  assert.ok(html.indexOf('css/app.css?v=20261208q37mixed') === -1);
  assert.ok(html.indexOf('css/app.css?v=20261211q34marks') === -1);
  assert.ok(html.indexOf('q32help') === -1);
  scripts.forEach(function (tag) {
    assert.strictEqual(tag.indexOf('q32-form-familiarity-demo'), -1, tag);
    assert.strictEqual(tag.indexOf('.mp4'), -1, tag);
    assert.strictEqual(tag.indexOf(OLD_DEMO_LABEL), -1, tag);
    assert.strictEqual(tag.indexOf('highlight5s'), -1, tag);
  });
  const css = read('css/app.css');
  assert.ok(css.indexOf('.form-demo-line') !== -1);
  assert.ok(css.indexOf('.form-demo-video') === -1);
  assert.ok(/\.form-demo-line \{[^}]*display:\s*block/.test(css));
  assert.ok(css.indexOf('.form-demo-line:last-child') !== -1);
  assert.ok(css.indexOf('.form-demo-line + .form-demo-line') === -1);
  assert.ok(css.indexOf('.form-highlight-submit') !== -1);
  assert.ok(css.indexOf('.form-highlight-mark') !== -1);
  const readme = read('README.md');
  assert.ok(readme.indexOf('website-manager-q32-help-seen-v2-test') !== -1);
  assert.ok(readme.indexOf('website-manager-q32-help-seen-v1-test') !== -1);
  assert.ok(readme.indexOf('website-manager-progress-v2-test') !== -1);
  assert.ok(readme.indexOf(HELP_LABEL) !== -1);
  assert.ok(readme.indexOf(HELP_LINE1) !== -1);
  assert.ok(readme.indexOf(HELP_LINE2) !== -1);
  assert.ok(readme.indexOf(HELP_LINE3) !== -1);
  assert.ok(readme.indexOf(SUBMIT_LABEL) !== -1);
  assert.ok(readme.indexOf('原生選取') !== -1);
  assert.ok(readme.indexOf('放手先檢查') === -1);
  assert.ok(readme.indexOf('冇「' + SUBMIT_LABEL + '」按鈕') === -1);
  assert.ok(readme.indexOf('website-manager-q32-demo-seen-v1-test') === -1);
  assert.ok(readme.indexOf(OLD_DEMO_LABEL) === -1);
  assert.ok(readme.indexOf('q32-form-familiarity-demo') === -1);
  function walk(dir, out) {
    fs.readdirSync(dir).forEach(function (name) {
      if (name === '.git' || name === 'node_modules') return;
      const full = path.join(dir, name);
      if (fs.statSync(full).isDirectory()) walk(full, out);
      else out.push(full);
    });
  }
  const files = [];
  walk(root, files);
  files.forEach(function (full) {
    assert.ok(!full.endsWith('.mp4'), full);
    if (full === __filename) return;
    if (!/\.(js|html|css|md|json)$/.test(full)) return;
    const buf = fs.readFileSync(full);
    assert.ok(buf.indexOf(Buffer.from('q32-form-familiarity-demo')) === -1, full);
    assert.ok(buf.indexOf(Buffer.from('website-manager-q32-demo-seen-v1-test')) === -1, full);
  });
});

test('the 10 form_familiarity JSON files stay on disk, stay unregistered, and still pass an exact highlight', function () {
  const manifest = JSON.parse(read('data/manifest.json'));
  const ids = [
    'form-familiarity-goku-v1',
    'form-familiarity-semai-v1',
    'form-familiarity-rojino-v1',
    'form-familiarity-okuni-v1',
    'form-familiarity-hissorito-v1',
    'form-familiarity-aru-v1',
    'form-familiarity-misede-v1',
    'form-familiarity-sukoshidemo-v1',
    'form-familiarity-kiwonukuto-v1',
    'form-familiarity-miotoshiteshimau-v1',
  ];
  assert.strictEqual(manifest.quizzes.filter(function (quiz) {
    return quiz.objective === 'form_familiarity';
  }).length, 0);
  assert.ok(!manifest.quizzes.some(function (quiz) { return quiz.objective === 'handwriting_shadowing'; }));
  const gold = loadQuiz();
  ids.forEach(function (id, i) {
    const file = 'data/quizzes/' + id + '.json';
    assert.ok(fs.existsSync(path.join(root, file)), id);
    assert.ok(!manifest.quizzes.some(function (quiz) {
      return quiz.quiz_id === id || quiz.file === file;
    }), id);
    const quiz = JSON.parse(read(file));
    assert.strictEqual(quiz.quiz_id, id);
    assert.strictEqual(quiz.objective, 'form_familiarity');
    assert.strictEqual(quiz.chunk.id, i + 1);
    const name = quiz.slides[0].name;
    assert.strictEqual(quiz.chunk.text, name);
    assert.strictEqual(quiz.chunk.id, i + 1);
    assert.strictEqual(quiz.sentence, SENTENCE);
    assert.deepStrictEqual(codepoints(quiz.slides[0].button_label), [0x8a18, 0x4f4f, 0x5497]);
    assert.strictEqual(quiz.slides[0].instruction, gold.slides[0].instruction);
    assert.strictEqual(quiz.slides[1].instruction, gold.slides[1].instruction);
    assert.strictEqual(quiz.slides[1].feedback_wrong, gold.slides[1].feedback_wrong);
    assert.deepStrictEqual(codepoints(quiz.slides[1].feedback_wrong), WRONG_CPS);
    assert.strictEqual(quiz.slides[1].answer.expected_text, name);
    assert.strictEqual(quiz.slides[1].check_timing, 'on_submit');
    assert.strictEqual(quiz.slides[1].submit_button, true);
    assert.strictEqual(quiz.slides[1].check_while_selecting, false);
    assert.ok(!Object.prototype.hasOwnProperty.call(quiz.slides[1], 'selection_end'));
    const raw = read(file);
    assert.ok(raw.indexOf('on_selection_end') === -1, id);
    assert.ok(raw.indexOf('pointer_release_or_end_of_selection') === -1, id);
    assert.ok(raw.indexOf('"selection_end"') === -1, id);
    const session = startQuiz([0], { quiz: quiz, demo: 'keep' });
    const shown = find(session.rootEl, function (node) { return node.className === 'writing-target form-name'; });
    assert.strictEqual(shown.textContent, name, id);
    const button = find(session.rootEl, function (node) {
      return node.tagName === 'BUTTON' && node.textContent === quiz.slides[0].button_label;
    });
    assert.ok(button, id);
    assert.ok(!demoButton(session.rootEl));
    assert.ok(!submitButton(session.rootEl), id);
    fire(button, 'click');
    const passage = passageOf(session.rootEl);
    assert.ok(passage, id);
    assert.ok(submitButton(session.rootEl), id);
    const host = textNodeContaining(passage, name);
    assert.ok(host, id);
    setSelection(name, host);
    fire(document, 'pointerdown');
    fire(document, 'pointerup');
    fire(document, 'selectionchange');
    flushTimers();
    flushTimers();
    assert.strictEqual(session.passed(), 0, id);
    assert.strictEqual(feedbackOf(session.rootEl).textContent, '', id);
    clickSubmit(session.rootEl);
    flushTimers();
    assert.strictEqual(feedbackOf(session.rootEl).textContent, '正確！', id);
    assert.strictEqual(session.passed(), 1, id);
  });
});

global.setTimeout = origSetTimeout;
global.clearTimeout = origClearTimeout;

if (failed.length) {
  console.error(failed.length + ' failed');
  process.exit(1);
}
console.log('all form-familiarity tests passed');
