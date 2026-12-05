/**
 * Q32 form_familiarity highlight runner. The gold case is
 * form-familiarity-goku-v1. The live catalog is that quiz plus the nine
 * chunk 2–10 quizzes. Page 1 shows the Name and 記住咗. Page 2 highlights
 * one passage. The selected string must equal the official Name. Offsets
 * are not the answer.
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

function fire(target, type) {
  const list = ((target && target.listeners && target.listeners[type]) || []).slice();
  list.forEach(function (fn) { fn({}); });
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
  assert.ok(mount.indexOf('提交') === -1);
  assert.ok(mount.indexOf('selfCheckBar') === -1);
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
  assert.strictEqual(quiz.slides[1].submit_button, false);
  assert.strictEqual(quiz.slides[1].check_while_selecting, false);
  assert.strictEqual(quiz.slides[1].check_timing, 'on_selection_end');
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
  const formIds = manifest.quizzes.filter(function (q) { return q.objective === 'form_familiarity'; });
  assert.strictEqual(formIds.length, 10);
  assert.strictEqual(formIds[0].quiz_id, 'form-familiarity-goku-v1');
  assert.strictEqual(formIds[0].chunk_id, 1);
  assert.deepStrictEqual(formIds.map(function (q) { return q.chunk_id; }), [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
  assert.strictEqual(formIds[0].kind, 'chunk');
  assert.strictEqual(formIds[0].sentence, groups.groups[0].sentence);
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
  chunk1.sort(function (a, b) { return a.objective.localeCompare(b.objective); });
  assert.strictEqual(chunk1.length, 1);
  assert.strictEqual(chunk1[0].quiz_id, 'form-familiarity-goku-v1');
  assert.ok(read('js/group.js').indexOf("quiz.objective === 'form_familiarity'") !== -1);
});

const NINE = [
  {
    quiz_id: 'form-familiarity-semai-v1',
    chunk_id: 2,
    name: '狭い',
    codes: [0x72ed, 0x3044],
    passages: [
      '3a6d354199fc86cf597907944c25ba731ffcb7abeeed5ae602bdaa0c65323979',
      'd2d776ce0274e8eb0d6339e5925ab546b1cbe9ff45f3fd93409aea9c683d38bc',
      '9093aeac33180d436cd2c30a46ae0214f03feda773c1de38bc9634654acaa916',
    ],
  },
  {
    quiz_id: 'form-familiarity-rojino-v1',
    chunk_id: 3,
    name: '路地の',
    codes: [0x8def, 0x5730, 0x306e],
    passages: [
      'bee02415d85d80891aa789b7fbae5c2c18f62ff8bae61060feb4f0428b73cb77',
      '5ba6d2f218c447261fffef5c5b0e71d2bc0d598bc68305103edb2333d0d3ca2b',
      '28a46c2dfc9da1fb91924ea10c7d951575b33e652e5b3296f23af126173d128f',
    ],
  },
  {
    quiz_id: 'form-familiarity-okuni-v1',
    chunk_id: 4,
    name: '奥に',
    codes: [0x5965, 0x306b],
    passages: [
      '5dfb36f760e977c7eda07ce5f8044b50bf059d71a065e47ec6910a1af1fb123d',
      '1320a77af4dc882670fe6151cf737f05021d73de484dc907a37d4c645ea66b7c',
      '69d04cad9823944c70b2f24982b7f46bc0643e6eb3a2f63a8776cd8a5e118c20',
    ],
  },
  {
    quiz_id: 'form-familiarity-hissorito-v1',
    chunk_id: 5,
    name: 'ひっそりと',
    codes: [0x3072, 0x3063, 0x305d, 0x308a, 0x3068],
    passages: [
      'f74d296b844b156db89e4a37d2494e69cd13a54d1c1e27062b2f1d8d59235e76',
      '7c02e14304364319d6a8d2b212147f4eefa8a56a6dce5784ad039b42e445e3dd',
      'fd75a4655051a94a1330b5891a85bad56498aeb625a87d092d79711270361ba9',
    ],
  },
  {
    quiz_id: 'form-familiarity-aru-v1',
    chunk_id: 6,
    name: 'ある',
    codes: [0x3042, 0x308b],
    passages: [
      'fe75978b43a36deb902edd45254a2c42389cde9696444c95cd2476c06bc6ba12',
      '827152f88d016e8666f13906566799dc0403b8381417aac5c1c4761406a85cc9',
      'e045eff8e0cd765cdabcca5f4e129b906443a2e3f7435f4af3071bf8c60a9600',
    ],
  },
  {
    quiz_id: 'form-familiarity-misede-v1',
    chunk_id: 7,
    name: '店で',
    codes: [0x5e97, 0x3067],
    passages: [
      'adfe48ed379c2162f50f5b0b08feb8813861c868c5645ee63e93ac52ab8d9c07',
      '668971fb3928678b9d0ca819b915f6641f41f020dfcfb999b100ad57842fdd4d',
      'd58112c98b83a6e50e4b023f77221c6d0350baedb611aa8888fe26ec60c0c699',
    ],
  },
  {
    quiz_id: 'form-familiarity-sukoshidemo-v1',
    chunk_id: 8,
    name: '少しでも',
    codes: [0x5c11, 0x3057, 0x3067, 0x3082],
    passages: [
      'f8630e8e8b0904c30ca6e94fe268ebc5e06401d7a181eea189ceff7abe2e7c91',
      'c40a9f80d901dcbfaddfad990ea52b0ad72e9a1d949d5512da7d75d1174aae80',
      'da3f633dc2062121d038b26617e8962a8209d7200164b0728c87dc9cf29104c0',
    ],
  },
  {
    quiz_id: 'form-familiarity-kiwonukuto-v1',
    chunk_id: 9,
    name: '気を抜くと',
    codes: [0x6c17, 0x3092, 0x629c, 0x304f, 0x3068],
    passages: [
      '6cced2ab1692826175e75d8ada18ebcf73bf6c0d3e14ccfb6562800ca907d73d',
      '7708f63b515f8309fb56a95fb8a935f7dd085edb0ed0f7fad36713bf92d0bf35',
      '5c597537d35ad38141e17d6fa18f697c7289272113a3221774be3941122031b1',
    ],
  },
  {
    quiz_id: 'form-familiarity-miotoshiteshimau-v1',
    chunk_id: 10,
    name: '見落としてしまう',
    codes: [0x898b, 0x843d, 0x3068, 0x3057, 0x3066, 0x3057, 0x307e, 0x3046],
    passages: [
      '0a35a1c6eaba6654e91a4c24c567a2d32dc48d0763f86fabcfb61341a4482376',
      'bee21b78deb622919cbdcd5a0ef927731b3b5bc74cc2177a896a56f07b1e2979',
      'f028306a6e772c45ef5c144ada55f1851005d82c8ef64e8162e8a0195165b3e7',
    ],
  },
];

test('the nine chunk quizzes keep the shipped shape, Names, and passage text', function () {
  const highlight = '請喺段文入面劃出剛才嗰個詞。';
  assert.strictEqual(highlight.charCodeAt(highlight.indexOf('嗰')), 0x55f0);
  assert.strictEqual(highlight.indexOf('啲'), -1);
  NINE.forEach(function (spec) {
    const quiz = JSON.parse(read('data/quizzes/' + spec.quiz_id + '.json'));
    assert.strictEqual(quiz.quiz_id, spec.quiz_id);
    assert.strictEqual(quiz.objective, 'form_familiarity');
    assert.strictEqual(quiz.level, 1);
    assert.strictEqual(quiz.variant, 1);
    assert.strictEqual(quiz.sentence, SENTENCE);
    assert.strictEqual(quiz.chunk.id, spec.chunk_id);
    assert.strictEqual(quiz.chunk.text, spec.name);
    assert.deepStrictEqual(
      Array.from(quiz.chunk.text).map(function (ch) { return ch.codePointAt(0); }),
      spec.codes
    );
    assert.strictEqual(quiz.slides[0].type, 'show_form');
    assert.strictEqual(quiz.slides[0].name, spec.name);
    assert.strictEqual(quiz.slides[0].button_label, '記住咗');
    assert.strictEqual(quiz.slides[1].instruction, highlight);
    assert.ok(!Object.prototype.hasOwnProperty.call(quiz.slides[1], 'name'));
    assert.strictEqual(quiz.slides[1].answer.expected_text, spec.name);
    assert.strictEqual(quiz.slides[1].passages.length, 3);
    quiz.slides[1].passages.forEach(function (passage, i) {
      const hash = crypto.createHash('sha256').update(Buffer.from(passage.text, 'utf8')).digest('hex');
      assert.strictEqual(hash, spec.passages[i], spec.quiz_id + ' passage ' + (i + 1));
      assert.deepStrictEqual(Object.keys(passage), ['segment', 'text']);
      assert.strictEqual(passage.text.split(spec.name).length, 2);
    });
  });
  const aru = JSON.parse(read('data/quizzes/form-familiarity-aru-v1.json'));
  const ellipsis = aru.slides[1].passages[2].text;
  assert.strictEqual(ellipsis.charCodeAt(ellipsis.indexOf('…')), 0x2026);
  const misede = JSON.parse(read('data/quizzes/form-familiarity-misede-v1.json'));
  const bar = misede.slides[1].passages[0].text;
  assert.strictEqual(bar.charCodeAt(bar.indexOf('―')), 0x2015);
  const ki = JSON.parse(read('data/quizzes/form-familiarity-kiwonukuto-v1.json'));
  const kilo = ki.slides[1].passages[2].text;
  assert.strictEqual(kilo.charCodeAt(kilo.indexOf('㎏')), 0x338f);
  assert.ok(ki.chunk.text.indexOf('ぬ') === -1);
  const mio = JSON.parse(read('data/quizzes/form-familiarity-miotoshiteshimau-v1.json'));
  const paren = mio.slides[1].passages[1].text;
  assert.strictEqual(paren.charCodeAt(paren.indexOf('（')), 0xff08);
  assert.strictEqual(paren.charCodeAt(paren.indexOf('）')), 0xff09);
  assert.ok(mio.chunk.text.indexOf('と') !== -1);
  assert.ok(mio.chunk.text !== '見落してしまう');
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

function startQuiz(randomValues) {
  installDom();
  pending.splice(0, pending.length);
  setSelection('');
  const rolls = randomValues.slice();
  Math.random = function () {
    return rolls.length ? rolls.shift() : 0;
  };
  const quiz = loadQuiz();
  const rootEl = document.createElement('div');
  let passed = 0;
  QuizRunner.run(quiz, rootEl, {
    onPass: function () { passed += 1; },
  });
  return {
    rootEl: rootEl,
    passed: function () { return passed; },
    rollsLeft: function () { return rolls.length; },
  };
}

function remember(session) {
  const button = find(session.rootEl, function (node) {
    return node.tagName === 'BUTTON' && node.textContent === '記住咗';
  });
  assert.ok(button);
  fire(button, 'click');
}

test('page 1 shows only the Name, the prompt, and 記住咗', function () {
  const session = startQuiz([0]);
  const rootEl = session.rootEl;
  const instruction = find(rootEl, function (node) { return node.className === 'instruction'; });
  const name = find(rootEl, function (node) { return node.className === 'writing-target form-name'; });
  assert.strictEqual(instruction.textContent, '請記住呢個詞嘅寫法。');
  assert.strictEqual(name.textContent, NAME);
  assert.ok(!find(rootEl, function (node) { return node.tagName === 'INPUT'; }));
  assert.ok(!find(rootEl, function (node) { return node.tagName === 'CANVAS'; }));
  assert.ok(!find(rootEl, function (node) { return node.className === 'self-check'; }));
  assert.ok(!find(rootEl, function (node) { return node.className === 'highlight-passage'; }));
  assert.ok(buttons(rootEl).indexOf('提交') === -1);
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
  const breaks = findAll(passage, function (node) { return node.tagName === 'BR'; });
  assert.strictEqual(breaks.length, 2);
  const texts = findAll(passage, function (node) { return node.tagName === '#text'; });
  assert.ok(texts.every(function (node) { return node._text.indexOf('<br') === -1; }));
  assert.strictEqual(texts.map(function (node) { return node._text; }).join('\n'), loadQuiz().slides[1].passages[0].text.split('<br />').join('\n'));
  assert.ok(buttons(session.rootEl).indexOf('提交') === -1);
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

function gradePassage(rootEl) {
  fire(document, 'pointerup');
  flushTimers();
  return feedbackOf(rootEl);
}

test('a drag does not grade until the pointer is released, and a miss stays on the same passage', function () {
  const session = startQuiz([0, 0.99]);
  remember(session);
  const passage = passageOf(session.rootEl);
  const host = textNodeContaining(passage, NAME);
  setSelection('極', host);
  fire(document, 'pointerdown');
  fire(document, 'selectionchange');
  flushTimers();
  assert.strictEqual(feedbackOf(session.rootEl).textContent, '');
  assert.strictEqual(passage.getAttribute('data-segment'), '1');

  fire(document, 'pointerup');
  fire(document, 'pointerdown');
  flushTimers();
  assert.strictEqual(feedbackOf(session.rootEl).textContent, '');

  fire(document, 'pointerup');
  flushTimers();
  const feedback = feedbackOf(session.rootEl);
  assert.strictEqual(feedback.textContent, '範圍不對');
  assert.strictEqual(feedback.className, 'quiz-feedback bad');
  assert.strictEqual(passageOf(session.rootEl).getAttribute('data-segment'), '1');
  assert.strictEqual(session.rollsLeft(), 1);
  assert.strictEqual(session.passed(), 0);
  assert.ok(buttons(session.rootEl).indexOf('提交') === -1);

  setSelection('極く限', host);
  fire(document, 'pointerdown');
  fire(document, 'pointerup');
  flushTimers();
  assert.strictEqual(feedbackOf(session.rootEl).textContent, '範圍不對');
  assert.strictEqual(passageOf(session.rootEl).getAttribute('data-segment'), '1');
  assert.strictEqual(session.rollsLeft(), 1);

  setSelection('極く ', host);
  fire(document, 'pointerdown');
  fire(document, 'pointerup');
  flushTimers();
  assert.strictEqual(feedbackOf(session.rootEl).textContent, '範圍不對');

  const outside = document.createTextNode(NAME);
  setSelection(NAME, outside);
  fire(document, 'pointerdown');
  fire(document, 'pointerup');
  flushTimers();
  assert.strictEqual(feedbackOf(session.rootEl).textContent, '範圍不對');
  assert.strictEqual(session.passed(), 0);
  assert.strictEqual(passageOf(session.rootEl).getAttribute('data-segment'), '1');

  setSelection('', host);
  fire(document, 'pointerdown');
  fire(document, 'pointerup');
  flushTimers();
  assert.strictEqual(session.passed(), 0);

  const spilledEnd = document.createTextNode('限');
  setSelection('の極く', host, spilledEnd);
  fire(document, 'pointerdown');
  fire(document, 'pointerup');
  flushTimers();
  assert.strictEqual(feedbackOf(session.rootEl).textContent, '範圍不對');
  assert.strictEqual(session.passed(), 0);
});

test('an exact 極く highlight passes, and the next attempt can roll a different passage', function () {
  const session = startQuiz([0, 0.99]);
  remember(session);
  const passage = passageOf(session.rootEl);
  const host = textNodeContaining(passage, NAME);
  // Offsets that would slice 極く out of passage 1 must not pass when the
  // highlighted string itself is only 極.
  setSelection('極', host);
  selection.range.startOffset = 11;
  selection.range.endOffset = 13;
  fire(document, 'pointerdown');
  fire(document, 'pointerup');
  flushTimers();
  assert.strictEqual(feedbackOf(session.rootEl).textContent, '範圍不對');
  assert.strictEqual(session.passed(), 0);
  assert.strictEqual(passageOf(session.rootEl), passage);

  setSelection(NAME, host);
  selection.range.startOffset = 0;
  selection.range.endOffset = 1;
  fire(document, 'pointerdown');
  fire(document, 'pointerup');
  flushTimers();
  assert.strictEqual(feedbackOf(session.rootEl).textContent, '正確！');
  flushTimers();
  assert.strictEqual(session.passed(), 1);
  assert.strictEqual(session.rollsLeft(), 1);

  const again = startQuiz([0.99]);
  remember(again);
  assert.strictEqual(passageOf(again.rootEl).getAttribute('data-segment'), '3');
  const host3 = textNodeContaining(passageOf(again.rootEl), NAME);
  setSelection(NAME, host3);
  fire(document, 'pointerdown');
  fire(document, 'selectionchange');
  flushTimers();
  assert.strictEqual(again.passed(), 0);
  fire(document, 'pointerup');
  flushTimers();
  flushTimers();
  assert.strictEqual(again.passed(), 1);
});

test('keyboard selection grades only after the pointer is up', function () {
  const session = startQuiz([0.99]);
  remember(session);
  const passage = passageOf(session.rootEl);
  assert.strictEqual(passage.getAttribute('data-segment'), '3');
  const host = textNodeContaining(passage, NAME);
  setSelection(NAME, host);
  fire(document, 'selectionchange');
  flushTimers();
  flushTimers();
  assert.strictEqual(session.passed(), 1);
});

global.setTimeout = origSetTimeout;
global.clearTimeout = origClearTimeout;

if (failed.length) {
  console.error(failed.length + ' failed');
  process.exit(1);
}
console.log('all form-familiarity tests passed');
