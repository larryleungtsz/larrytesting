/**
 * Q58 passage 譯法 → 場景 for 極く.
 * Two slides. Slide 1 is 「極之」. Slide 2 is 4-choose-1, graded on 提交.
 * Q58 stays on disk and off the practice list. Q54, Q55, Q56, and Q57 stay off too.
 *   node test/passage-yifa-to-scene.test.js
 */
'use strict';

const assert = require('assert');
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const QuizRunner = require(path.join(root, 'js/quiz-runner.js'));
const Schedule = require(path.join(root, 'js/schedule.js'));

const QUIZ_ID = 'q58-goku-passage-yifa-to-scene-v1';
const Q54_ID = 'q54-goku-sounding-mnemonic-to-spoken-japanese-v1';
const Q55_ID = 'q55-goku-combined-image-to-sounding-short-bubbles-v1';
const Q56_ID = 'q56-goku-listen-sounding-pieces-combined-image-v1';
const Q57_ID = 'q57-goku-combined-image-to-sounding-object-v1';
const CACHE = '20261221semai';
const PREVIOUS_CACHE = '20261220q58';
const SENTENCE = '極く狭い路地の奥にひっそりとある店で、少しでも気を抜くと見落としてしまう。';
const TITLE = 'passage 譯法 → 場景';
const YIFA = '極之';
const REMEMBER = '我已經記好';
const INSTRUCTION = '揀啱既場景';
const CORRECT = '巨大溫度計紅液頂穿玻璃，噴出MAX紅旗';
const SUBMIT = '提交';
const FAIL = '錯 請再提交答案';
const OK_MARK = '啱';
const NEXT_LABEL = '下一題';
const POOL = [
  '兩面極近的混凝土牆，夾縫塞著壓扁的量尺',
  '復古金屬路牌繪高樓小巷，下掛鎖頭連結環',
  '深長木走廊模型，箭頭指向盡頭發光紅圓點',
  '戴黑口罩的石膏人頭雕像，唇前豎一根手指',
  '空掌向上攤開，掌心托住一件小物停住',
  '紅白遮陽棚小店模型，門口掛圓形定位針牌',
  '金屬滴管刻0.001ml，管口懸極小水珠',
  '張緊卻裂開鬆脫的粗麻繩，旁立垂頭草人像',
  '鏡片蒙厚灰的黑框眼鏡，前擺紅叉眼球圖騰',
];
const LIVE_ID = 'q59-goku-passage-yifa-to-yue-example-v1';
const MANIFEST_IDS = ['q51-goku-yifa-to-meaning-object-link-v1', 'q50-goku-combined-image-to-meaning-object-v1', 'q56-goku-listen-sounding-pieces-combined-image-v1', 'q49-goku-sounding-mnemonic-to-combined-image-v1', 'sounding-roji-1-v1', 'q52-goku-sounding-short-to-sounding-split-link-v1', 'example-listen-roji-1-v1', 'q44-hear-tap-goku-v1', 'pronunciation-contrast-goku-v1', 'shadow-025-roji-1-v1', 'shadow-05-roji-1-v1', 'q59-goku-passage-yifa-to-yue-example-v1', 'yifa-to-spoken-target-goku-v1', 'yifa-to-yue-example-goku-v1', 'q51-goku-yifa-to-meaning-object-link-v1', 'meaning-object-roji-1-v1', 'q50-goku-combined-image-to-meaning-object-v1', 'q57-goku-combined-image-to-sounding-object-v1', 'q56-goku-listen-sounding-pieces-combined-image-v1', 'q55-goku-combined-image-to-sounding-short-bubbles-v1', 'q49-goku-sounding-mnemonic-to-combined-image-v1', 'q53-goku-sounding-object-description-to-sounding-split-v1', 'sounding-roji-1-v1', 'q52-goku-sounding-short-to-sounding-split-link-v1', 'q54-goku-sounding-mnemonic-to-spoken-japanese-v1', 'example-listen-roji-1-v1', 'q44-hear-tap-goku-v1', 'pronunciation-contrast-goku-v1', 'shadow-025-roji-1-v1', 'shadow-05-roji-1-v1', 'q39-cloze-speak-chunk-goku-v1', 'q59-goku-passage-yifa-to-yue-example-v1', 'yifa-to-spoken-target-goku-v1', 'q51-goku-yifa-to-meaning-object-link-v1', 'q50-goku-combined-image-to-meaning-object-v1', 'q56-goku-listen-sounding-pieces-combined-image-v1', 'q49-goku-sounding-mnemonic-to-combined-image-v1', 'sounding-roji-1-v1', 'q52-goku-sounding-short-to-sounding-split-link-v1', 'example-listen-roji-1-v1', 'q44-hear-tap-goku-v1', 'pronunciation-contrast-goku-v1', 'shadow-025-roji-1-v1', 'shadow-05-roji-1-v1', 'q59-goku-passage-yifa-to-yue-example-v1', 'yifa-to-spoken-target-goku-v1', 'yifa-to-yue-example-goku-v1', 'meaning-object-roji-1-v1', 'q57-goku-combined-image-to-sounding-object-v1', 'q55-goku-combined-image-to-sounding-short-bubbles-v1', 'q53-goku-sounding-object-description-to-sounding-split-v1', 'q54-goku-sounding-mnemonic-to-spoken-japanese-v1', 'q39-cloze-speak-chunk-goku-v1', 'yifa-to-yue-example-goku-v1', 'meaning-object-roji-1-v1', 'q57-goku-combined-image-to-sounding-object-v1', 'q55-goku-combined-image-to-sounding-short-bubbles-v1', 'q53-goku-sounding-object-description-to-sounding-split-v1', 'q54-goku-sounding-mnemonic-to-spoken-japanese-v1', 'q39-cloze-speak-chunk-goku-v1', 'yifa-to-yue-example-goku-v1', 'meaning-object-roji-1-v1', 'q57-goku-combined-image-to-sounding-object-v1', 'q55-goku-combined-image-to-sounding-short-bubbles-v1', 'q53-goku-sounding-object-description-to-sounding-split-v1', 'q54-goku-sounding-mnemonic-to-spoken-japanese-v1', 'shadow-025-roji-1-v1', 'q44-hear-tap-goku-v1', 'q59-goku-passage-yifa-to-yue-example-v1', 'yifa-to-spoken-target-goku-v1', 'q60-goku-yifa-to-sounding-object-v1', 'q61-goku-sounding-object-to-speaking-v1', 'q39-cloze-speak-chunk-goku-v1', 'q60-goku-yifa-to-sounding-object-v1', 'q61-goku-sounding-object-to-speaking-v1', 'q39-cloze-speak-chunk-goku-v1'];
const OFF_IDS = [
  QUIZ_ID,
  Q54_ID,
  Q55_ID,
  Q56_ID,
  Q57_ID,
  'q47-goku-native-meaning-to-meaning-object-v1',
  'q49-goku-sounding-mnemonic-to-combined-image-v1',
  'q50-goku-combined-image-to-meaning-object-v1',
  'q52-goku-sounding-short-to-sounding-split-link-v1',
  'q53-goku-sounding-object-description-to-sounding-split-v1',
  'sounding-roji-1-v1',
  'pronunciation-contrast-aru-v1',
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
    if (node.hidden) return;
    if (node._text) parts.push(node._text);
  });
  return parts.join('\n');
}

function buttons(rootNode) {
  return findAll(rootNode, function (node) { return node.tagName === 'BUTTON'; });
}

function choiceButtons(rootNode) {
  return buttons(rootNode).filter(function (node) {
    return String(node.className).indexOf('q58-choice') !== -1;
  });
}

function failNode(rootNode) {
  return find(rootNode, function (node) {
    return String(node.className).indexOf('q58-fail') !== -1;
  });
}

function submitButton(rootNode) {
  return find(rootNode, function (node) {
    return node.tagName === 'BUTTON' && node._text === SUBMIT && !node.hidden;
  });
}

function rememberButton(rootNode) {
  return find(rootNode, function (node) {
    return node.tagName === 'BUTTON' && node._text === REMEMBER;
  });
}

function nextButtons(rootNode) {
  return findAll(rootNode, function (node) {
    return node.tagName === 'BUTTON' && node._text === NEXT_LABEL && !node.hidden;
  });
}

function okLine(rootNode) {
  return find(rootNode, function (node) {
    return String(node.className).indexOf('q58-ok') !== -1;
  });
}

function instructionNode(rootNode) {
  return find(rootNode, function (node) {
    return String(node.className).indexOf('instruction') !== -1;
  });
}

function mount() {
  installDom();
  const host = document.createElement('div');
  const passed = { n: 0 };
  const failedN = { n: 0 };
  QuizRunner.run(loadQuiz(), host, {
    context: {
      groupTitle: SENTENCE,
      groupSlug: 'goku-semai-roji',
      kind: 'chunk',
      chunkId: 1,
      chunkText: '極く',
    },
    onPass: function () { passed.n += 1; },
    onFail: function () { failedN.n += 1; },
  });
  return { host: host, passed: passed, failedN: failedN };
}

function goToSlide2(view) {
  rememberButton(view.host).click();
}

function pick(view, text) {
  const btn = choiceButtons(view.host).filter(function (node) { return node._text === text; })[0];
  assert.ok(btn, text);
  btn.click();
  return btn;
}

function wrongOption(view) {
  return choiceButtons(view.host).filter(function (node) { return node._text !== CORRECT; })[0]._text;
}

test('Q58 stays on disk off the list, and only Q59 極く is live', function () {
  const manifest = JSON.parse(read('data/manifest.json'));
  const schedule = JSON.parse(read('data/schedule.json'));
  const groups = JSON.parse(read('data/groups.json'));
  const quiz = loadQuiz();
  assert.strictEqual(groups.groups[0].slug, 'goku-semai-roji');
  assert.deepStrictEqual(manifest.quizzes.map(function (meta) { return meta.quiz_id; }), MANIFEST_IDS);
  assert.strictEqual(manifest.quizzes[0].quiz_id, 'q51-goku-yifa-to-meaning-object-link-v1');
  assert.strictEqual(manifest.quizzes[0].objective, 'yifa_to_meaning_object_link');
  assert.strictEqual(manifest.quizzes[0].file, 'data/quizzes/q51-goku-yifa-to-meaning-object-link-v1.json');
  assert.ok(fs.existsSync(path.join(root, 'data/quizzes/' + QUIZ_ID + '.json')));
  assert.ok(!manifest.quizzes.some(function (meta) { return meta.quiz_id === QUIZ_ID; }));
  OFF_IDS.forEach(function (id) {
    assert.ok(fs.existsSync(path.join(root, 'data/quizzes/' + id + '.json')), id);
    if (['q51-goku-yifa-to-meaning-object-link-v1','q50-goku-combined-image-to-meaning-object-v1','q56-goku-listen-sounding-pieces-combined-image-v1','q49-goku-sounding-mnemonic-to-combined-image-v1','sounding-roji-1-v1','q52-goku-sounding-short-to-sounding-split-link-v1','example-listen-roji-1-v1','q44-hear-tap-goku-v1','pronunciation-contrast-goku-v1','shadow-025-roji-1-v1','shadow-05-roji-1-v1','q59-goku-passage-yifa-to-yue-example-v1','yifa-to-spoken-target-goku-v1','yifa-to-yue-example-goku-v1','q51-goku-yifa-to-meaning-object-link-v1','meaning-object-roji-1-v1','q50-goku-combined-image-to-meaning-object-v1','q57-goku-combined-image-to-sounding-object-v1','q56-goku-listen-sounding-pieces-combined-image-v1','q55-goku-combined-image-to-sounding-short-bubbles-v1','q49-goku-sounding-mnemonic-to-combined-image-v1','q53-goku-sounding-object-description-to-sounding-split-v1','sounding-roji-1-v1','q52-goku-sounding-short-to-sounding-split-link-v1','q54-goku-sounding-mnemonic-to-spoken-japanese-v1','example-listen-roji-1-v1','q44-hear-tap-goku-v1','pronunciation-contrast-goku-v1','shadow-025-roji-1-v1','shadow-05-roji-1-v1','q39-cloze-speak-chunk-goku-v1','q59-goku-passage-yifa-to-yue-example-v1','yifa-to-spoken-target-goku-v1','q51-goku-yifa-to-meaning-object-link-v1','q50-goku-combined-image-to-meaning-object-v1','q56-goku-listen-sounding-pieces-combined-image-v1','q49-goku-sounding-mnemonic-to-combined-image-v1','sounding-roji-1-v1','q52-goku-sounding-short-to-sounding-split-link-v1','example-listen-roji-1-v1','q44-hear-tap-goku-v1','pronunciation-contrast-goku-v1','shadow-025-roji-1-v1','shadow-05-roji-1-v1','q59-goku-passage-yifa-to-yue-example-v1','yifa-to-spoken-target-goku-v1','yifa-to-yue-example-goku-v1','meaning-object-roji-1-v1','q57-goku-combined-image-to-sounding-object-v1','q55-goku-combined-image-to-sounding-short-bubbles-v1','q53-goku-sounding-object-description-to-sounding-split-v1','q54-goku-sounding-mnemonic-to-spoken-japanese-v1','q39-cloze-speak-chunk-goku-v1','yifa-to-yue-example-goku-v1','meaning-object-roji-1-v1','q57-goku-combined-image-to-sounding-object-v1','q55-goku-combined-image-to-sounding-short-bubbles-v1','q53-goku-sounding-object-description-to-sounding-split-v1','q54-goku-sounding-mnemonic-to-spoken-japanese-v1','q39-cloze-speak-chunk-goku-v1','yifa-to-yue-example-goku-v1','meaning-object-roji-1-v1','q57-goku-combined-image-to-sounding-object-v1','q55-goku-combined-image-to-sounding-short-bubbles-v1','q53-goku-sounding-object-description-to-sounding-split-v1','q54-goku-sounding-mnemonic-to-spoken-japanese-v1','shadow-025-roji-1-v1','q44-hear-tap-goku-v1','q59-goku-passage-yifa-to-yue-example-v1','yifa-to-spoken-target-goku-v1','q60-goku-yifa-to-sounding-object-v1','q61-goku-sounding-object-to-speaking-v1','q39-cloze-speak-chunk-goku-v1','q60-goku-yifa-to-sounding-object-v1','q61-goku-sounding-object-to-speaking-v1','q39-cloze-speak-chunk-goku-v1'].indexOf(id) === -1) assert.ok(!manifest.quizzes.some(function (meta) { return meta.quiz_id === id; }), id);
  });
  assert.strictEqual(quiz.q_number, 'Q58');
  assert.strictEqual(quiz.question_number, 58);
  assert.strictEqual(quiz.official_objective_id, null);
  assert.strictEqual(quiz.title, TITLE);
  assert.strictEqual(quiz.title_status, '未定');
  assert.strictEqual(quiz.direction, TITLE);
  assert.strictEqual(quiz.chunk.text, '極く');
  assert.strictEqual(quiz.chunk.show_on_question, false);
  assert.strictEqual(quiz.page_count, 2);
  assert.strictEqual(quiz.passage_yifa, YIFA);
  assert.strictEqual(quiz.slides[0].shown_text, YIFA);
  assert.strictEqual(quiz.slides[0].instruction, '');
  assert.strictEqual(quiz.slides[0].instruction_shown, false);
  assert.strictEqual(quiz.slides[0].button, REMEMBER);
  assert.strictEqual(quiz.slides[1].instruction, INSTRUCTION);
  assert.ok(quiz.slides[1].instruction.indexOf('既') !== -1);
  assert.strictEqual(quiz.slides[1].instruction.charCodeAt(2), 0x65E2);
  assert.strictEqual(quiz.slides[1].correct_option.text, CORRECT);
  assert.deepStrictEqual(quiz.slides[1].distractor_pool.map(function (item) { return item.text; }), POOL);
  quiz.slides[1].distractor_pool.forEach(function (item) {
    assert.notStrictEqual(item.chunk, '極く');
    assert.notStrictEqual(item.text, CORRECT);
  });
  assert.strictEqual(quiz.slides[1].submit_label, SUBMIT);
  assert.strictEqual(quiz.slides[1].feedback.wrong_message, FAIL);
  assert.strictEqual(quiz.slides[1].feedback.correct_mark, OK_MARK);
  assert.strictEqual(quiz.slides[1].feedback.correct_mark.charCodeAt(0), 0x5571);
  assert.strictEqual(quiz.slides[1].feedback.correct_button, NEXT_LABEL);
  assert.strictEqual(quiz.not_written_to_notion, true);
  assert.strictEqual(quiz.not_written_to_lucid, true);
  assert.strictEqual(quiz.not_written_to_miro, true);
  assert.ok(!quiz.draft_only);
  assert.deepStrictEqual(schedule.chunk_schedule.passage_yifa_to_scene, ['T01']);
  assert.deepStrictEqual(schedule.chunk_schedule.sounding_mnemonic_to_spoken_japanese, ['T01']);
  assert.deepStrictEqual(schedule.chunk_schedule.combined_image_to_sounding_short_bubbles, ['T01']);
  assert.deepStrictEqual(schedule.chunk_schedule.listen_sounding_pieces_combined_image, ['T01']);
  assert.deepStrictEqual(schedule.chunk_schedule.combined_image_to_sounding_object, ['T01']);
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
  assert.deepStrictEqual(presented.map(function (meta) { return meta.quiz_id; }), MANIFEST_IDS);
  assert.ok(Schedule.OBJECTIVE_PRACTICE_ORDER.indexOf('passage_yifa_to_scene') >
    Schedule.OBJECTIVE_PRACTICE_ORDER.indexOf('combined_image_to_sounding_object'));
  assert.ok(read('js/group.js').indexOf('data/manifest.json?v=' + CACHE) !== -1);
  assert.ok(read('js/group.js').indexOf("file.indexOf('q58-goku-passage-yifa-to-scene-') !== -1") !== -1);
  assert.ok(read('js/group.js').indexOf("quiz.objective === 'passage_yifa_to_scene'") !== -1);
  assert.ok(read('group.html').indexOf('js/quiz-runner.js?v=20261221piece') !== -1);
  assert.ok(read('group.html').indexOf(PREVIOUS_CACHE) === -1);
  assert.ok(read('index.html').indexOf('js/app.js?v=20261221okuni') !== -1);
  assert.strictEqual(QuizRunner.PASSAGE_YIFA_SCENE_STEP_LABEL, TITLE);
  assert.strictEqual(QuizRunner.PASSAGE_YIFA_SCENE_YIFA, YIFA);
  assert.strictEqual(QuizRunner.PASSAGE_YIFA_SCENE_REMEMBER_LABEL, REMEMBER);
  assert.strictEqual(QuizRunner.PASSAGE_YIFA_SCENE_INSTRUCTION, INSTRUCTION);
  assert.strictEqual(QuizRunner.PASSAGE_YIFA_SCENE_CORRECT, CORRECT);
  assert.strictEqual(QuizRunner.PASSAGE_YIFA_SCENE_FAIL_MESSAGE, FAIL);
  assert.strictEqual(QuizRunner.PASSAGE_YIFA_SCENE_OK_MARK, OK_MARK);
  assert.strictEqual(QuizRunner.PASSAGE_YIFA_SCENE_OK_MARK.charCodeAt(0), 0x5571);
  const how = read('README.md').split('\n').filter(function (line) {
    return line.indexOf('Q58 `' + QUIZ_ID + '`') === 0;
  });
  assert.strictEqual(how.length, 1);
  assert.ok(how[0].indexOf(YIFA) !== -1);
  assert.ok(how[0].indexOf(REMEMBER) !== -1);
  assert.ok(how[0].indexOf(INSTRUCTION) !== -1);
  assert.ok(how[0].indexOf(CORRECT) !== -1);
  assert.ok(how[0].indexOf(FAIL) !== -1);
  assert.ok(how[0].indexOf(OK_MARK) !== -1);
  assert.ok(how[0].indexOf(CACHE) !== -1);
  assert.ok(how[0].indexOf('題名未定') !== -1);
});

test('slide 1 shows only 極之, no instruction, and 我已經記好', function () {
  const view = mount();
  const text = visibleText(view.host);
  assert.ok(text.indexOf(YIFA) !== -1, text);
  assert.ok(text.indexOf(REMEMBER) !== -1, text);
  assert.ok(text.indexOf('極く') === -1, text);
  assert.ok(text.indexOf(SENTENCE) === -1, text);
  assert.ok(text.indexOf(INSTRUCTION) === -1, text);
  assert.strictEqual(instructionNode(view.host), null);
  assert.ok(rememberButton(view.host));
  assert.strictEqual(choiceButtons(view.host).length, 0);
  assert.strictEqual(submitButton(view.host), null);
  const report = QuizRunner.formatReport(loadQuiz(), {
    groupTitle: SENTENCE,
    groupSlug: 'goku-semai-roji',
    kind: 'chunk',
    chunkId: 1,
    chunkText: '極く',
  });
  assert.ok(report.indexOf('極く') === -1, report);
  assert.ok(report.indexOf(SENTENCE) === -1, report);
  assert.ok(report.indexOf(TITLE) !== -1, report);
});

test('slide 2 sampling draws 3 of 9 distractors and shuffles 4 options', function () {
  const quiz = loadQuiz();
  const seenCorrectSlots = {};
  const seenDistractors = {};
  for (let i = 0; i < 80; i++) {
    const drawn = QuizRunner.samplePassageYifaScene(quiz);
    assert.strictEqual(drawn.correct, CORRECT);
    assert.strictEqual(drawn.distractors.length, 3);
    assert.strictEqual(drawn.options.length, 4);
    assert.ok(drawn.options.indexOf(CORRECT) !== -1);
    drawn.distractors.forEach(function (text) {
      assert.ok(POOL.indexOf(text) !== -1, text);
      assert.notStrictEqual(text, CORRECT);
      seenDistractors[text] = true;
    });
    const unique = {};
    drawn.options.forEach(function (text) { unique[text] = true; });
    assert.strictEqual(Object.keys(unique).length, 4);
    seenCorrectSlots[drawn.options.indexOf(CORRECT)] = true;
  }
  assert.ok(Object.keys(seenCorrectSlots).length > 1);
  assert.ok(Object.keys(seenDistractors).length > 3);
  const slides = QuizRunner.passageYifaSceneSlides(quiz);
  assert.strictEqual(slides.length, 2);
  assert.strictEqual(slides[0].text, YIFA);
  assert.strictEqual(slides[0].instruction, '');
  assert.strictEqual(slides[0].button, REMEMBER);
  assert.strictEqual(slides[1].instruction, INSTRUCTION);
  assert.strictEqual(slides[1].options.length, 4);
  assert.ok(slides[1].options.indexOf(CORRECT) !== -1);
});

test('slide 2 unanswered shows instruction, 4 options, and 提交, without 極之', function () {
  const view = mount();
  goToSlide2(view);
  const text = visibleText(view.host);
  assert.ok(text.indexOf(INSTRUCTION) !== -1, text);
  assert.ok(text.indexOf(SUBMIT) !== -1, text);
  assert.ok(text.indexOf(YIFA) === -1, text);
  assert.ok(text.indexOf('極く') === -1, text);
  assert.ok(text.indexOf(SENTENCE) === -1, text);
  assert.strictEqual(choiceButtons(view.host).length, 4);
  assert.ok(choiceButtons(view.host).some(function (node) { return node._text === CORRECT; }));
  choiceButtons(view.host).forEach(function (node) {
    assert.ok(node._text === CORRECT || POOL.indexOf(node._text) !== -1, node._text);
  });
  assert.ok(submitButton(view.host));
  assert.strictEqual(failNode(view.host).hidden, true);
  assert.strictEqual(okLine(view.host), null);
  assert.strictEqual(nextButtons(view.host).length, 0);
});

test('choosing an option does not grade, and empty submit is not an answer', function () {
  const view = mount();
  goToSlide2(view);
  pick(view, CORRECT);
  assert.strictEqual(view.passed.n, 0);
  assert.strictEqual(view.failedN.n, 0);
  assert.strictEqual(failNode(view.host).hidden, true);
  assert.strictEqual(okLine(view.host), null);
  assert.ok(submitButton(view.host));
  pick(view, wrongOption(view));
  assert.strictEqual(view.failedN.n, 0);
  assert.strictEqual(failNode(view.host).hidden, true);
  const empty = mount();
  goToSlide2(empty);
  submitButton(empty.host).click();
  assert.strictEqual(empty.passed.n, 0);
  assert.strictEqual(empty.failedN.n, 0);
  assert.strictEqual(failNode(empty.host).hidden, true);
  assert.ok(submitButton(empty.host));
  assert.strictEqual(okLine(empty.host), null);
});

test('wrong submit shows 錯 請再提交答案 above 提交 and keeps it until the next submit', function () {
  const view = mount();
  goToSlide2(view);
  const wrong = wrongOption(view);
  pick(view, wrong);
  submitButton(view.host).click();
  const fail = failNode(view.host);
  assert.strictEqual(fail.hidden, false);
  assert.strictEqual(fail.textContent, FAIL);
  assert.ok(fail.textContent.indexOf('唔啱') === -1);
  assert.ok(fail.textContent.indexOf('錯咗') === -1);
  assert.strictEqual(view.failedN.n, 1);
  assert.strictEqual(view.passed.n, 0);
  const submit = submitButton(view.host);
  const order = [];
  walk(view.host, function (node) {
    if (node === fail || node === submit) order.push(node);
  });
  assert.strictEqual(order[0], fail);
  assert.strictEqual(order[1], submit);
  const text = visibleText(view.host);
  assert.ok(text.indexOf(CORRECT) !== -1, text);
  choiceButtons(view.host).forEach(function (node) {
    assert.ok(String(node.className).indexOf('correct') === -1);
    assert.ok(String(node.className).indexOf('q49-correct') === -1);
  });
  pick(view, CORRECT);
  assert.strictEqual(failNode(view.host).hidden, false);
  assert.strictEqual(failNode(view.host).textContent, FAIL);
  submitButton(view.host).click();
  assert.strictEqual(failNode(view.host).hidden, true);
  assert.ok(okLine(view.host));
});

test('correct submit shows 啱 above 下一題 and waits', function () {
  const view = mount();
  goToSlide2(view);
  pick(view, CORRECT);
  assert.strictEqual(okLine(view.host), null);
  submitButton(view.host).click();
  assert.strictEqual(view.passed.n, 0);
  const mark = okLine(view.host);
  assert.ok(mark);
  assert.strictEqual(mark.textContent, OK_MARK);
  assert.strictEqual(mark.textContent.charCodeAt(0), 0x5571);
  const next = nextButtons(view.host);
  assert.strictEqual(next.length, 1);
  assert.ok(next[0].textContent.indexOf(OK_MARK) === -1);
  const order = [];
  walk(view.host, function (node) {
    if (node === mark || node === next[0]) order.push(node);
  });
  assert.strictEqual(order[0], mark);
  assert.strictEqual(order[1], next[0]);
  assert.strictEqual(submitButton(view.host), null);
  next[0].click();
  assert.strictEqual(view.passed.n, 1);
});

runQueue().then(function () {
  if (failed.length) {
    console.error(failed.length + ' failed');
    process.exit(1);
  }
  console.log('all ok');
});
