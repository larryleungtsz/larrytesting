/**
 * Q51 passage 譯法 → Meaning object 連線 for 極く.
 * One question. Left translations connect to shortened meaning objects.
 * pronunciation-contrast-aru-v1, Q49, and Q50 stay. Q47 stays off the list.
 *   node test/yifa-to-meaning-object-link.test.js
 */
'use strict';

const assert = require('assert');
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const QuizRunner = require(path.join(root, 'js/quiz-runner.js'));
const Schedule = require(path.join(root, 'js/schedule.js'));

const QUIZ_ID = 'q51-goku-yifa-to-meaning-object-link-v1';
const Q49_ID = 'q49-goku-sounding-mnemonic-to-combined-image-v1';
const Q50_ID = 'q50-goku-combined-image-to-meaning-object-v1';
const Q47_ID = 'q47-goku-native-meaning-to-meaning-object-v1';
const CACHE = '20261220q57';
const PREVIOUS_CACHE = '20261218q50';
const SENTENCE = '極く狭い路地の奥にひっそりとある店で、少しでも気を抜くと見落としてしまう。';
const TITLE = 'passage 譯法 → Meaning object 連線';
const SUBMIT = '提交';
const CHUNKS = ['極く', '狭い', '路地の', '奥に', 'ひっそりと', 'ある', '店で', '少しでも', '気を抜くと', '見落としてしまう'];
const PAIRS = [
  ['goku', '極く', '極之', '巨大溫度計紅液頂穿玻璃，噴出MAX紅旗', true],
  ['semai', '狭い', '窄（空間）', '兩面極近的混凝土牆，夾縫塞著壓扁的量尺', false],
  ['rojino', '路地の', '巷仔嘅', '復古金屬路牌繪高樓小巷，下掛鎖頭連結環', false],
  ['okuni', '奥に', '…最入面', '深長木走廊模型，箭頭指向盡頭發光紅圓點', false],
  ['hissorito', 'ひっそりと', '靜靜地', '戴黑口罩的石膏人頭雕像，唇前豎一根手指', false],
  ['aru', 'ある', '喺', '空掌向上攤開，掌心托住一件小物停住', false],
  ['misede', '店で', '係一間…舖，', '紅白遮陽棚小店模型，門口掛圓形定位針牌', false],
  ['sukoshidemo', '少しでも', '只要…少少', '金屬滴管刻0.001ml，管口懸極小水珠', false],
  ['kiwonukuto', '気を抜くと', '一唔留神就', '張緊卻裂開鬆脫的粗麻繩，旁立垂頭草人像', false],
  ['miotoshiteshimau', '見落としてしまう', '會唔小心睇漏', '鏡片蒙厚灰的黑框眼鏡，前擺紅叉眼球圖騰', false],
];
const MANIFEST_IDS = [
  'q54-goku-sounding-mnemonic-to-spoken-japanese-v1',
  'q55-goku-combined-image-to-sounding-short-bubbles-v1',
  'q56-goku-listen-sounding-pieces-combined-image-v1',
  'q57-goku-combined-image-to-sounding-object-v1',
];
const DUE_IDS = [
  'q54-goku-sounding-mnemonic-to-spoken-japanese-v1',
  'q55-goku-combined-image-to-sounding-short-bubbles-v1',
  'q56-goku-listen-sounding-pieces-combined-image-v1',
  'q57-goku-combined-image-to-sounding-object-v1',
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

test('極く Q51 stays on disk and off the practice group beside Q54', function () {
  const manifest = JSON.parse(read('data/manifest.json'));
  const schedule = JSON.parse(read('data/schedule.json'));
  const groups = JSON.parse(read('data/groups.json'));
  const quiz = loadQuiz();
  assert.strictEqual(groups.groups[0].slug, 'goku-semai-roji');
  assert.deepStrictEqual(manifest.quizzes.map(function (meta) { return meta.quiz_id; }), MANIFEST_IDS);
  assert.ok(fs.existsSync(path.join(root, 'data/quizzes/' + Q47_ID + '.json')));
  assert.ok(!manifest.quizzes.some(function (meta) {
    return meta.quiz_id === Q47_ID || meta.objective === 'native_meaning_to_meaning_object';
  }));
  assert.ok(fs.existsSync(path.join(root, 'data/quizzes/' + QUIZ_ID + '.json')));
  assert.ok(!manifest.quizzes.some(function (meta) {
    return meta.quiz_id === QUIZ_ID || meta.objective === 'yifa_to_meaning_object_link';
  }));
  const row = manifest.quizzes[0];
  assert.strictEqual(row.quiz_id, 'q54-goku-sounding-mnemonic-to-spoken-japanese-v1');
  assert.strictEqual(row.objective, 'sounding_mnemonic_to_spoken_japanese');
  assert.strictEqual(row.chunk_id, 1);
  assert.strictEqual(row.kind, 'chunk');
  assert.strictEqual(row.file, 'data/quizzes/q54-goku-sounding-mnemonic-to-spoken-japanese-v1.json');
  assert.ok(fs.existsSync(path.join(root, 'data/quizzes/' + Q49_ID + '.json')));
  assert.ok(!manifest.quizzes.some(function (meta) { return meta.quiz_id === Q49_ID; }));
  assert.ok(fs.existsSync(path.join(root, 'data/quizzes/' + Q50_ID + '.json')));
  assert.ok(!manifest.quizzes.some(function (meta) { return meta.quiz_id === Q50_ID; }));
  assert.strictEqual(quiz.q_number, 'Q51');
  assert.strictEqual(quiz.question_number, 51);
  assert.strictEqual(quiz.official_objective_id, null);
  assert.strictEqual(quiz.title, TITLE);
  assert.strictEqual(quiz.direction, TITLE);
  assert.strictEqual(quiz.chunk.text, '極く');
  assert.strictEqual(quiz.chunk.show_on_question, false);
  assert.strictEqual(quiz.instruction, '');
  assert.strictEqual(quiz.submit_label, SUBMIT);
  assert.deepStrictEqual(quiz.group_counts, [4, 5, 6]);
  assert.strictEqual(quiz.not_written_to_notion, true);
  assert.strictEqual(quiz.not_written_to_lucid, true);
  assert.strictEqual(quiz.not_written_to_miro, true);
  assert.strictEqual(quiz.pairs.length, 10);
  quiz.pairs.forEach(function (pair, index) {
    assert.strictEqual(pair.id, PAIRS[index][0], pair.id);
    assert.strictEqual(pair.chunk, PAIRS[index][1], pair.chunk);
    assert.strictEqual(pair.left, PAIRS[index][2], pair.left);
    assert.strictEqual(pair.right, PAIRS[index][3], pair.right);
    assert.strictEqual(pair.required, PAIRS[index][4], pair.id);
    assert.ok(CHUNKS.indexOf(pair.chunk) !== -1, pair.chunk);
  });
  assert.strictEqual(quiz.sentence, SENTENCE);
  assert.deepStrictEqual(schedule.chunk_schedule.yifa_to_meaning_object_link, ['T01']);
  assert.ok(!schedule.passage_schedule.yifa_to_meaning_object_link);
  assert.ok(!schedule.sentence_schedule.yifa_to_meaning_object_link);
  assert.deepStrictEqual(schedule.chunk_schedule.combined_image_to_meaning_object, ['T01']);
  assert.deepStrictEqual(schedule.chunk_schedule.sounding_mnemonic_to_combined_image, ['T01']);
  const now = Date.parse('2026-12-18T12:00:00+08:00');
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
  due.sort(function (a, b) { return Schedule.compareDueQueueItems({ meta: a }, { meta: b }); });
  assert.deepStrictEqual(due.map(function (meta) { return meta.quiz_id; }), DUE_IDS);
  const q51Files = fs.readdirSync(path.join(root, 'data/quizzes')).filter(function (name) {
    return name.indexOf('q51-') === 0;
  });
  assert.deepStrictEqual(q51Files, [QUIZ_ID + '.json']);
  assert.ok(read('js/group.js').indexOf('data/manifest.json?v=' + CACHE) !== -1);
  assert.ok(read('js/group.js').indexOf('data/manifest.json?v=' + PREVIOUS_CACHE) === -1);
  assert.ok(read('js/group.js').indexOf("file.indexOf('q51-goku-yifa-to-meaning-object-link-') !== -1") !== -1);
  assert.ok(read('js/group.js').indexOf("quiz.objective === 'yifa_to_meaning_object_link'") !== -1);
  assert.ok(read('js/group.js').indexOf("firstObjective === 'yifa_to_meaning_object_link'") !== -1);
  assert.ok(read('group.html').indexOf('js/quiz-runner.js?v=' + CACHE) !== -1);
  assert.ok(read('group.html').indexOf('js/quiz-runner.js?v=' + PREVIOUS_CACHE) === -1);
  assert.ok(read('group.html').indexOf('css/app.css?v=' + CACHE) !== -1);
  assert.ok(read('index.html').indexOf('js/app.js?v=' + CACHE) !== -1);
  assert.strictEqual(QuizRunner.YIFA_LINK_STEP_LABEL, TITLE);
  assert.strictEqual(QuizRunner.YIFA_LINK_SUBMIT_LABEL, SUBMIT);
  const how = read('README.md').split('\n').filter(function (line) {
    return line.indexOf('Q51 `' + QUIZ_ID + '`') === 0;
  });
  assert.strictEqual(how.length, 1);
  assert.ok(how[0].indexOf(TITLE) !== -1);
  assert.ok(how[0].indexOf(SUBMIT) !== -1);
  assert.ok(how[0].indexOf(CACHE) !== -1);
  assert.ok(how[0].indexOf('說明留空') !== -1);
  assert.ok(how[0].indexOf('唔顯示 chunk 寫法「極く」') !== -1);
  assert.ok(how[0].indexOf('冇寫 Miro') !== -1);
  assert.ok(how[0].indexOf('Q47') !== -1);
  PAIRS.forEach(function (pair) {
    assert.ok(how[0].indexOf(pair[2]) !== -1, pair[2]);
    assert.ok(how[0].indexOf(pair[3]) !== -1, pair[3]);
  });
});

test('each visit draws 4, 5, or 6 pairs, always keeps 極く, and shuffles the columns separately', function () {
  const quiz = loadQuiz();
  const seen = { 4: 0, 5: 0, 6: 0 };
  [0, 0.4, 0.9].forEach(function (first) {
    const drawn = QuizRunner.sampleYifaMeaningLink(quiz, fixedRandom([first, 0.999]));
    assert.ok(drawn.group_count === 4 || drawn.group_count === 5 || drawn.group_count === 6);
    seen[drawn.group_count] += 1;
    assert.ok(drawn.pairs.some(function (pair) { return pair.id === 'goku' && pair.left === '極之'; }));
    const ids = drawn.pairs.map(function (pair) { return pair.id; });
    assert.strictEqual(new Set(ids).size, ids.length);
    drawn.pairs.forEach(function (pair) {
      assert.ok(CHUNKS.indexOf(pair.chunk) !== -1, pair.chunk);
    });
    assert.deepStrictEqual(drawn.left.map(function (pair) { return pair.id; }).slice().sort(), ids.slice().sort());
    assert.deepStrictEqual(drawn.right.map(function (pair) { return pair.id; }).slice().sort(), ids.slice().sort());
  });
  assert.deepStrictEqual(seen, { 4: 1, 5: 1, 6: 1 });
  const stable = QuizRunner.sampleYifaMeaningLink(quiz, fixedRandom([0].concat(new Array(11).fill(0.999)).concat([0, 0, 0])));
  assert.strictEqual(stable.group_count, 4);
  assert.deepStrictEqual(stable.pairs.map(function (pair) { return pair.id; }), ['goku', 'semai', 'rojino', 'okuni']);
  assert.deepStrictEqual(stable.left.map(function (pair) { return pair.id; }), ['goku', 'semai', 'rojino', 'okuni']);
  assert.notDeepStrictEqual(
    stable.left.map(function (pair) { return pair.id; }),
    stable.right.map(function (pair) { return pair.id; })
  );
  const slide = QuizRunner.yifaMeaningLinkSlides(quiz, fixedRandom([0].concat(new Array(20).fill(0.999))))[0];
  assert.strictEqual(slide.type, 'yifa_meaning_link');
  assert.strictEqual(slide.instruction, '');
  assert.strictEqual(slide.submit_label, SUBMIT);
  assert.strictEqual(slide.left.length, 4);
  assert.strictEqual(slide.right.length, 4);
});

test('the question leaves the instruction empty and does not show 「極く」', function () {
  const quiz = loadQuiz();
  quiz._random = fixedRandom([0].concat(new Array(20).fill(0.999)));
  const view = runQuiz(quiz);
  const instruction = findAll(view.host, function (node) {
    return String(node.className).indexOf('instruction') !== -1;
  });
  assert.strictEqual(instruction.length, 1);
  assert.strictEqual(instruction[0].textContent, '');
  const left = sideButtons(view.host, 'left').map(function (node) { return node.textContent; });
  const right = sideButtons(view.host, 'right').map(function (node) { return node.textContent; });
  assert.deepStrictEqual(left, ['極之', '窄（空間）', '巷仔嘅', '…最入面']);
  assert.deepStrictEqual(right, ['巨大溫度計紅液頂穿玻璃，噴出MAX紅旗', '兩面極近的混凝土牆，夾縫塞著壓扁的量尺', '復古金屬路牌繪高樓小巷，下掛鎖頭連結環', '深長木走廊模型，箭頭指向盡頭發光紅圓點']);
  const submit = buttons(view.host).filter(function (node) { return node.textContent === SUBMIT; });
  assert.strictEqual(submit.length, 1);
  assert.strictEqual(submit[0].disabled, true);
  assert.ok(!buttons(view.host).some(function (node) { return node.textContent === '下一題'; }));
  const visible = joinedText(view.host);
  assert.strictEqual(visible.indexOf('極く'), -1);
  assert.strictEqual(visible.indexOf('啱'), -1);
  assert.strictEqual(visible.indexOf('請連'), -1);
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
});

test('submit does not grade until every pair is connected', function () {
  const quiz = loadQuiz();
  quiz._random = fixedRandom([0].concat(new Array(20).fill(0.999)));
  const view = runQuiz(quiz);
  const submit = buttons(view.host).filter(function (node) { return node.textContent === SUBMIT; })[0];
  connect(view.host, 'goku', 'goku');
  connect(view.host, 'semai', 'okuni');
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

test('a wrong submit marks those lines, names the left translation, and can be redone', function () {
  const quiz = loadQuiz();
  quiz._random = fixedRandom([0].concat(new Array(20).fill(0.999)));
  const view = runQuiz(quiz);
  connect(view.host, 'goku', 'semai');
  connect(view.host, 'semai', 'goku');
  connect(view.host, 'rojino', 'rojino');
  connect(view.host, 'okuni', 'okuni');
  const submit = buttons(view.host).filter(function (node) { return node.textContent === SUBMIT; })[0];
  assert.strictEqual(submit.disabled, false);
  submit.click();
  assert.strictEqual(view.passed.n, 0);
  const wrongLines = lines(view.host).filter(function (line) {
    return String(line.getAttribute('class')).indexOf('q51-wrong') !== -1;
  });
  assert.deepStrictEqual(wrongLines.map(function (line) { return line.getAttribute('data-link-left'); }).sort(), ['goku', 'semai']);
  const names = findAll(view.host, function (node) {
    return String(node.className).indexOf('q51-wrong-names') !== -1;
  })[0];
  assert.strictEqual(names.hidden, false);
  assert.strictEqual(names.textContent, '極之\n窄（空間）');
  assert.strictEqual(names.textContent.indexOf('巨大溫度計'), -1);
  assert.strictEqual(names.textContent.indexOf('兩面極近'), -1);
  assert.strictEqual(joinedText(view.host).indexOf('啱'), -1);
  assert.ok(buttonById(view.host, 'left', 'goku').classList.contains('q51-wrong'));
  assert.ok(!buttonById(view.host, 'left', 'rojino').classList.contains('q51-wrong'));
  buttonById(view.host, 'right', 'goku').click();
  buttonById(view.host, 'left', 'goku').click();
  connect(view.host, 'semai', 'semai');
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
  assert.strictEqual(ids.length, 6);
  assert.ok(ids.indexOf('goku') !== -1);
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
  buttonById(view.host, 'right', 'semai').click();
  buttonById(view.host, 'left', 'goku').click();
  let link = lines(view.host)[0];
  assert.strictEqual(link.getAttribute('data-link-left'), 'goku');
  assert.strictEqual(link.getAttribute('data-link-right'), 'semai');
  connect(view.host, 'goku', 'goku');
  link = lines(view.host)[0];
  assert.strictEqual(link.getAttribute('data-link-left'), 'goku');
  assert.strictEqual(link.getAttribute('data-link-right'), 'goku');
  connect(view.host, 'semai', 'goku');
  const after = lines(view.host);
  assert.strictEqual(after.length, 1);
  assert.strictEqual(after[0].getAttribute('data-link-left'), 'semai');
  assert.strictEqual(after[0].getAttribute('data-link-right'), 'goku');
  const graded = QuizRunner.gradeYifaMeaningLinks({ goku: 'semai' }, ['goku', 'semai']);
  assert.strictEqual(graded.complete, false);
  const full = QuizRunner.gradeYifaMeaningLinks({ goku: 'semai', semai: 'goku' }, ['goku', 'semai']);
  assert.strictEqual(full.complete, true);
  assert.strictEqual(full.correct, false);
  assert.deepStrictEqual(full.wrongIds, ['goku', 'semai']);
});

runQueue().then(function () {
  if (failed.length) {
    console.error(failed.length + ' failed');
    process.exit(1);
  }
});
