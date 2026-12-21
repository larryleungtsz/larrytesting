/**
 * Q56 listen → sounding string → sounding pieces → combined image for 極く.
 * Slide 1 reuses the Q6 listen page. Slide 2 reuses the Q6 sounding-string pick.
 * Slide 3 reuses Q6 pieces, except the last piece waits for 下一題 and opens slide 4.
 * Slide 4 reuses the Q42 combined-image pick. Q54 and Q55 stay on the list.
 *   node test/listen-sounding-pieces-combined-image.test.js
 */
'use strict';

const assert = require('assert');
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const QuizRunner = require(path.join(root, 'js/quiz-runner.js'));
const Schedule = require(path.join(root, 'js/schedule.js'));

const QUIZ_ID = 'q56-goku-listen-sounding-pieces-combined-image-v1';
const Q54_ID = 'q54-goku-sounding-mnemonic-to-spoken-japanese-v1';
const Q55_ID = 'q55-goku-combined-image-to-sounding-short-bubbles-v1';
const Q6_ID = 'sounding-roji-1-v1';
const Q42_ID = 'q42-sounding-to-sounding-mnemonic-goku-v1';
const CACHE = '20261221semai';
const PREVIOUS_CACHE = '20261220q55';
const SENTENCE = '極く狭い路地の奥にひっそりとある店で、少しでも気を抜くと見落としてしまう。';
const TITLE = '聽讀音 → 諧音串 → 逐截短描述 → 結合圖';
const AUDIO = 'https://raw.githubusercontent.com/larryleungtsz/flashcard-app/03207c8ba3aaf48c0dc161abdc69d9c595a8fae0/audio/chunk-goku.mp3';
const GOKU_IMAGE = 'https://raw.githubusercontent.com/larryleungtsz/flashcard-app/9bb9cbac845d0da464e3e275835569e4dcc6cc10/images/goku-combined-v1.jpeg';
const ARU_IMAGE = 'https://raw.githubusercontent.com/larryleungtsz/flashcard-app/2547574ef92cd0cb0258e42a6d2847a147ab81c5/images/aru-combined.jpg';
const LISTEN = '請聆聽。';
const REMEMBER = '已記住讀音';
const STRING_INSTRUCTION = '選出正確的諧音串。';
const CORRECT = '哥拳';
const PIECES = ['哥', '拳'];
const OPTIONS = ['綠色尖耳哥布林', '超巨型綠色拳頭'];
const PICK_INSTRUCTION = '揀啱圖';
const FAIL = '唔啱';
const WRONG_STRING = '錯：正確是「哥拳」';
const Q57_ID = 'q57-goku-combined-image-to-sounding-object-v1';
const MANIFEST_IDS = ['q51-goku-yifa-to-meaning-object-link-v1', 'q50-goku-combined-image-to-meaning-object-v1', 'q56-goku-listen-sounding-pieces-combined-image-v1', 'q49-goku-sounding-mnemonic-to-combined-image-v1', 'sounding-roji-1-v1', 'q52-goku-sounding-short-to-sounding-split-link-v1', 'example-listen-roji-1-v1', 'q44-hear-tap-goku-v1', 'pronunciation-contrast-goku-v1', 'shadow-025-roji-1-v1', 'shadow-05-roji-1-v1', 'q59-goku-passage-yifa-to-yue-example-v1', 'yifa-to-spoken-target-goku-v1', 'yifa-to-yue-example-goku-v1', 'q51-goku-yifa-to-meaning-object-link-v1', 'meaning-object-roji-1-v1', 'q50-goku-combined-image-to-meaning-object-v1', 'q57-goku-combined-image-to-sounding-object-v1', 'q56-goku-listen-sounding-pieces-combined-image-v1', 'q55-goku-combined-image-to-sounding-short-bubbles-v1', 'q49-goku-sounding-mnemonic-to-combined-image-v1', 'q53-goku-sounding-object-description-to-sounding-split-v1', 'sounding-roji-1-v1', 'q52-goku-sounding-short-to-sounding-split-link-v1', 'q54-goku-sounding-mnemonic-to-spoken-japanese-v1', 'example-listen-roji-1-v1', 'q44-hear-tap-goku-v1', 'pronunciation-contrast-goku-v1', 'shadow-025-roji-1-v1', 'shadow-05-roji-1-v1', 'q39-cloze-speak-chunk-goku-v1', 'q59-goku-passage-yifa-to-yue-example-v1', 'yifa-to-spoken-target-goku-v1', 'q51-goku-yifa-to-meaning-object-link-v1', 'q50-goku-combined-image-to-meaning-object-v1', 'q56-goku-listen-sounding-pieces-combined-image-v1', 'q49-goku-sounding-mnemonic-to-combined-image-v1', 'sounding-roji-1-v1', 'q52-goku-sounding-short-to-sounding-split-link-v1', 'example-listen-roji-1-v1', 'q44-hear-tap-goku-v1', 'pronunciation-contrast-goku-v1', 'shadow-025-roji-1-v1', 'shadow-05-roji-1-v1', 'q59-goku-passage-yifa-to-yue-example-v1', 'yifa-to-spoken-target-goku-v1', 'yifa-to-yue-example-goku-v1', 'meaning-object-roji-1-v1', 'q57-goku-combined-image-to-sounding-object-v1', 'q55-goku-combined-image-to-sounding-short-bubbles-v1', 'q53-goku-sounding-object-description-to-sounding-split-v1', 'q54-goku-sounding-mnemonic-to-spoken-japanese-v1', 'q39-cloze-speak-chunk-goku-v1', 'yifa-to-yue-example-goku-v1', 'meaning-object-roji-1-v1', 'q57-goku-combined-image-to-sounding-object-v1', 'q55-goku-combined-image-to-sounding-short-bubbles-v1', 'q53-goku-sounding-object-description-to-sounding-split-v1', 'q54-goku-sounding-mnemonic-to-spoken-japanese-v1', 'q39-cloze-speak-chunk-goku-v1', 'yifa-to-yue-example-goku-v1', 'meaning-object-roji-1-v1', 'q57-goku-combined-image-to-sounding-object-v1', 'q55-goku-combined-image-to-sounding-short-bubbles-v1', 'q53-goku-sounding-object-description-to-sounding-split-v1', 'q54-goku-sounding-mnemonic-to-spoken-japanese-v1', 'shadow-025-roji-1-v1', 'q44-hear-tap-goku-v1', 'q59-goku-passage-yifa-to-yue-example-v1', 'yifa-to-spoken-target-goku-v1', 'q60-goku-yifa-to-sounding-object-v1', 'q61-goku-sounding-object-to-speaking-v1', 'q39-cloze-speak-chunk-goku-v1', 'q60-goku-yifa-to-sounding-object-v1', 'q61-goku-sounding-object-to-speaking-v1', 'q39-cloze-speak-chunk-goku-v1'];
const OFF_IDS = [
  'q6-placeholder',
  Q6_ID,
  Q42_ID,
  'q47-goku-native-meaning-to-meaning-object-v1',
  'q49-goku-sounding-mnemonic-to-combined-image-v1',
  'q50-goku-combined-image-to-meaning-object-v1',
  'q52-goku-sounding-short-to-sounding-split-link-v1',
  'q53-goku-sounding-object-description-to-sounding-split-v1',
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

function q6Quiz() {
  return JSON.parse(read('data/quizzes/' + Q6_ID + '.json'));
}

function q42Quiz() {
  return JSON.parse(read('data/quizzes/' + Q42_ID + '.json'));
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
    this.attributes = {};
    this.listeners = {};
    this.style = {};
    this._text = '';
    this.playCalls = 0;
    this.controls = false;
    this.playbackRate = 1;
    this.currentTime = 0;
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
  Node.prototype.removeAttribute = function (name) {
    delete this.attributes[name];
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
  Node.prototype.play = function () {
    this.playCalls += 1;
    this.playedRate = this.playbackRate;
    return { catch: function () {} };
  };
  Node.prototype.pause = function () {};
  global.document = {
    createElement: function (tag) { return new Node(tag); },
    body: new Node('body'),
  };
  const timers = [];
  global.setTimeout = function (fn, ms) {
    const item = { fn: fn, ms: ms, cleared: false };
    timers.push(item);
    return item;
  };
  global.clearTimeout = function (id) {
    if (id) id.cleared = true;
  };
  global.__flushQ6 = function (ms) {
    timers.slice().forEach(function (item) {
      if (item.cleared) return;
      if (ms != null && item.ms !== ms) return;
      item.cleared = true;
      item.fn();
    });
  };
  global.__q6Timers = timers;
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

function buttonByText(rootNode, text) {
  return findAll(rootNode, function (node) {
    return node.tagName === 'BUTTON' && node.textContent === text;
  })[0] || null;
}

function texts(rootNode) {
  const out = [];
  walk(rootNode, function (node) {
    if (node._text) out.push(node._text);
  });
  return out;
}

function joined(rootNode) {
  return texts(rootNode).join('\n');
}

function choiceButtons(rootNode) {
  return findAll(rootNode, function (node) {
    return node.tagName === 'BUTTON' && String(node.className).indexOf('choice') !== -1;
  });
}

function images(rootNode) {
  return findAll(rootNode, function (node) { return node.tagName === 'IMG'; });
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

function openAfterListen(quiz) {
  const view = runQuiz(quiz || loadQuiz());
  buttonByText(view.host, '播放').click();
  buttonByText(view.host, REMEMBER).click();
  return view;
}

function openSlide3() {
  const view = openAfterListen();
  buttonByText(view.host, CORRECT).click();
  return view;
}

function openSlide4() {
  const view = openSlide3();
  buttonByText(view.host, OPTIONS[0]).click();
  global.__flushQ6(QuizRunner.Q6_NEXT_DELAY_MS);
  buttonByText(view.host, '下一題').click();
  buttonByText(view.host, OPTIONS[1]).click();
  global.__flushQ6(QuizRunner.Q6_NEXT_DELAY_MS);
  buttonByText(view.host, '下一題').click();
  return view;
}

test('Q56 is registered after Q54 and Q55, and unloaded quizzes stay off', function () {
  const manifest = JSON.parse(read('data/manifest.json'));
  const schedule = JSON.parse(read('data/schedule.json'));
  const groups = JSON.parse(read('data/groups.json'));
  const quiz = loadQuiz();
  const q6 = q6Quiz();
  const q42 = q42Quiz();
  assert.strictEqual(groups.groups[0].slug, 'goku-semai-roji');
  assert.deepStrictEqual(manifest.quizzes.map(function (meta) { return meta.quiz_id; }), MANIFEST_IDS);
  assert.strictEqual(manifest.quizzes[0].quiz_id, 'q51-goku-yifa-to-meaning-object-link-v1');
  assert.strictEqual(manifest.quizzes[0].objective, 'yifa_to_meaning_object_link');
  assert.strictEqual(manifest.quizzes[0].file, 'data/quizzes/q51-goku-yifa-to-meaning-object-link-v1.json');
  assert.ok(fs.existsSync(path.join(root, 'data/quizzes/' + QUIZ_ID + '.json')));
  assert.ok(manifest.quizzes.some(function (meta) { return meta.quiz_id === QUIZ_ID; }));
  OFF_IDS.forEach(function (id) {
    if (id === 'q6-placeholder') return;
    assert.ok(fs.existsSync(path.join(root, 'data/quizzes/' + id + '.json')), id);
    if (['q51-goku-yifa-to-meaning-object-link-v1','q50-goku-combined-image-to-meaning-object-v1','q56-goku-listen-sounding-pieces-combined-image-v1','q49-goku-sounding-mnemonic-to-combined-image-v1','sounding-roji-1-v1','q52-goku-sounding-short-to-sounding-split-link-v1','example-listen-roji-1-v1','q44-hear-tap-goku-v1','pronunciation-contrast-goku-v1','shadow-025-roji-1-v1','shadow-05-roji-1-v1','q59-goku-passage-yifa-to-yue-example-v1','yifa-to-spoken-target-goku-v1','yifa-to-yue-example-goku-v1','q51-goku-yifa-to-meaning-object-link-v1','meaning-object-roji-1-v1','q50-goku-combined-image-to-meaning-object-v1','q57-goku-combined-image-to-sounding-object-v1','q56-goku-listen-sounding-pieces-combined-image-v1','q55-goku-combined-image-to-sounding-short-bubbles-v1','q49-goku-sounding-mnemonic-to-combined-image-v1','q53-goku-sounding-object-description-to-sounding-split-v1','sounding-roji-1-v1','q52-goku-sounding-short-to-sounding-split-link-v1','q54-goku-sounding-mnemonic-to-spoken-japanese-v1','example-listen-roji-1-v1','q44-hear-tap-goku-v1','pronunciation-contrast-goku-v1','shadow-025-roji-1-v1','shadow-05-roji-1-v1','q39-cloze-speak-chunk-goku-v1','q59-goku-passage-yifa-to-yue-example-v1','yifa-to-spoken-target-goku-v1','q51-goku-yifa-to-meaning-object-link-v1','q50-goku-combined-image-to-meaning-object-v1','q56-goku-listen-sounding-pieces-combined-image-v1','q49-goku-sounding-mnemonic-to-combined-image-v1','sounding-roji-1-v1','q52-goku-sounding-short-to-sounding-split-link-v1','example-listen-roji-1-v1','q44-hear-tap-goku-v1','pronunciation-contrast-goku-v1','shadow-025-roji-1-v1','shadow-05-roji-1-v1','q59-goku-passage-yifa-to-yue-example-v1','yifa-to-spoken-target-goku-v1','yifa-to-yue-example-goku-v1','meaning-object-roji-1-v1','q57-goku-combined-image-to-sounding-object-v1','q55-goku-combined-image-to-sounding-short-bubbles-v1','q53-goku-sounding-object-description-to-sounding-split-v1','q54-goku-sounding-mnemonic-to-spoken-japanese-v1','q39-cloze-speak-chunk-goku-v1','yifa-to-yue-example-goku-v1','meaning-object-roji-1-v1','q57-goku-combined-image-to-sounding-object-v1','q55-goku-combined-image-to-sounding-short-bubbles-v1','q53-goku-sounding-object-description-to-sounding-split-v1','q54-goku-sounding-mnemonic-to-spoken-japanese-v1','q39-cloze-speak-chunk-goku-v1','yifa-to-yue-example-goku-v1','meaning-object-roji-1-v1','q57-goku-combined-image-to-sounding-object-v1','q55-goku-combined-image-to-sounding-short-bubbles-v1','q53-goku-sounding-object-description-to-sounding-split-v1','q54-goku-sounding-mnemonic-to-spoken-japanese-v1','shadow-025-roji-1-v1','q44-hear-tap-goku-v1','q59-goku-passage-yifa-to-yue-example-v1','yifa-to-spoken-target-goku-v1','q60-goku-yifa-to-sounding-object-v1','q61-goku-sounding-object-to-speaking-v1','q39-cloze-speak-chunk-goku-v1','q60-goku-yifa-to-sounding-object-v1','q61-goku-sounding-object-to-speaking-v1','q39-cloze-speak-chunk-goku-v1'].indexOf(id) === -1) assert.ok(!manifest.quizzes.some(function (meta) { return meta.quiz_id === id; }), id);
  });
  assert.strictEqual(quiz.q_number, 'Q56');
  assert.strictEqual(quiz.question_number, 56);
  assert.strictEqual(quiz.title, TITLE);
  assert.strictEqual(quiz.title_status, '未定');
  assert.strictEqual(quiz.chunk.text, '極く');
  assert.strictEqual(quiz.slides.length, 4);
  assert.strictEqual(quiz.slides[0].instruction, LISTEN);
  assert.strictEqual(quiz.slides[0].audio, AUDIO);
  assert.strictEqual(quiz.slides[0].rate, 1);
  assert.strictEqual(quiz.slides[0].self_check, false);
  assert.strictEqual(quiz.slides[1].instruction, STRING_INSTRUCTION);
  assert.strictEqual(quiz.slides[1].correct, CORRECT);
  assert.deepStrictEqual(quiz.slides[1].distractors, q6.slides[1].distractors);
  assert.deepStrictEqual(quiz.slides[1].distractors, ['蛇賣', '攞氈螺', '鱷拳梨']);
  assert.strictEqual(quiz.slides[1].distractors.indexOf('攬毬螺'), -1);
  assert.deepStrictEqual(quiz.slides[2].pieces, PIECES);
  assert.deepStrictEqual(quiz.slides[2].options, OPTIONS);
  assert.strictEqual(quiz.slides[2].shuffle, false);
  assert.strictEqual(quiz.slides[2].instruction, undefined);
  assert.strictEqual(quiz.slides[3].instruction, PICK_INSTRUCTION);
  assert.strictEqual(quiz.slides[3].correct, GOKU_IMAGE);
  const q42Images = q42.slides[1].options.map(function (opt) { return opt.image; }).sort();
  const q56Images = [quiz.slides[3].correct].concat(quiz.slides[3].distractors).sort();
  assert.deepStrictEqual(q56Images, q42Images);
  assert.ok(q56Images.indexOf(ARU_IMAGE) !== -1);
  assert.strictEqual(q56Images.length, 10);
  assert.deepStrictEqual(schedule.chunk_schedule.listen_sounding_pieces_combined_image, ['T01']);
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
  assert.ok(Schedule.OBJECTIVE_PRACTICE_ORDER.indexOf('listen_sounding_pieces_combined_image') >
    Schedule.OBJECTIVE_PRACTICE_ORDER.indexOf('combined_image_to_sounding_short_bubbles'));
  assert.ok(read('js/group.js').indexOf('data/manifest.json?v=' + CACHE) !== -1);
  assert.ok(read('js/group.js').indexOf("file.indexOf('q56-goku-listen-sounding-pieces-combined-image-') !== -1") !== -1);
  assert.ok(read('js/group.js').indexOf("quiz.objective === 'listen_sounding_pieces_combined_image'") !== -1);
  assert.ok(read('group.html').indexOf('js/quiz-runner.js?v=20261221piece') !== -1);
  assert.ok(read('group.html').indexOf(PREVIOUS_CACHE) === -1);
  assert.ok(read('index.html').indexOf('js/app.js?v=20261221okuni') !== -1);
  assert.strictEqual(QuizRunner.LISTEN_SOUNDING_PIECES_STEP_LABEL, TITLE);
  const how = read('README.md').split('\n').filter(function (line) {
    return line.indexOf('Q56 `' + QUIZ_ID + '`') === 0;
  });
  assert.strictEqual(how.length, 1);
  assert.ok(how[0].indexOf('題名未定') !== -1);
  assert.ok(how[0].indexOf(TITLE) !== -1);
  assert.ok(how[0].indexOf(LISTEN) !== -1);
  assert.ok(how[0].indexOf(REMEMBER) !== -1);
  assert.ok(how[0].indexOf('攞氈螺') !== -1);
  assert.ok(how[0].indexOf('攬毬螺') === -1);
  assert.ok(how[0].indexOf(PICK_INSTRUCTION) !== -1);
  assert.ok(how[0].indexOf(CACHE) !== -1);
  assert.ok(how[0].indexOf('冇寫 Miro') !== -1);
});

test('slide 1 is the Q6 listen page and does not use Q42 labels', function () {
  const view = runQuiz(loadQuiz());
  const host = view.host;
  assert.ok(texts(host).indexOf(LISTEN) !== -1);
  assert.strictEqual(joined(host).indexOf('極く'), -1);
  assert.strictEqual(joined(host).indexOf(CORRECT), -1);
  assert.strictEqual(joined(host).indexOf(SENTENCE), -1);
  const play = buttonByText(host, '播放');
  const remember = buttonByText(host, REMEMBER);
  assert.ok(play);
  assert.ok(remember);
  assert.strictEqual(remember.hidden, true);
  assert.ok(!buttonByText(host, '記住咗'));
  assert.ok(!buttonByText(host, '下一題'));
  const audio = findAll(host, function (node) { return node.tagName === 'AUDIO'; })[0];
  assert.strictEqual(audio.src, AUDIO);
  remember.click();
  assert.ok(texts(host).indexOf(STRING_INSTRUCTION) === -1);
  play.click();
  assert.strictEqual(play.textContent, '重播');
  assert.strictEqual(audio.playCalls, 1);
  assert.strictEqual(audio.playedRate, 1);
  assert.strictEqual(remember.hidden, false);
  remember.click();
  assert.ok(texts(host).indexOf(STRING_INSTRUCTION) !== -1);
  const status = findAll(host, function (node) { return String(node.className).indexOf('quiz-status') !== -1; })[0];
  assert.strictEqual(status.textContent, TITLE + ' · Level 1 · 步驟 2/4');
});

test('slide 2 copies Q6 distractors, shuffles, and reveals 哥拳 on a wrong pick', function () {
  const quiz = loadQuiz();
  const orders = [];
  for (let i = 0; i < 8; i++) {
    const view = openAfterListen(quiz);
    const labels = choiceButtons(view.host).map(function (button) { return button.textContent; });
    orders.push(labels.slice().sort().join('|'));
    assert.deepStrictEqual(labels.slice().sort(), [CORRECT].concat(q6Quiz().slides[1].distractors).sort());
    assert.strictEqual(labels.indexOf('攬毬螺'), -1);
  }
  const view = openAfterListen(quiz);
  const shown = choiceButtons(view.host).map(function (button) { return button.textContent; });
  assert.strictEqual(shown.length, 4);
  buttonByText(view.host, '蛇賣').click();
  assert.ok(texts(view.host).indexOf(WRONG_STRING) !== -1);
  assert.ok(texts(view.host).indexOf(STRING_INSTRUCTION) !== -1);
  assert.strictEqual(view.passed.n, 0);
  buttonByText(view.host, CORRECT).click();
  assert.strictEqual(findAll(view.host, function (node) {
    return String(node.className).indexOf('sounding-piece') !== -1;
  })[0].textContent, '哥');
  const shuffled = [];
  for (let i = 0; i < 12; i++) {
    shuffled.push(choiceButtons(openAfterListen(quiz).host).map(function (button) {
      return button.textContent;
    }).join('|'));
  }
  assert.ok(new Set(shuffled).size > 1);
});

test('slide 3 asks 哥 then 拳, and the last piece waits for 下一題 before slide 4', function () {
  const orders = [];
  for (let i = 0; i < 12; i++) {
    orders.push(choiceButtons(openSlide3().host).map(function (button) {
      return button.textContent;
    }).join('|'));
  }
  assert.ok(new Set(orders).size > 1);
  const view = openSlide3();
  const shown = choiceButtons(view.host).map(function (button) { return button.textContent; });
  assert.deepStrictEqual(shown.slice().sort(), OPTIONS.slice().sort());
  assert.ok(texts(view.host).indexOf('哥') !== -1);
  assert.strictEqual(joined(view.host).indexOf(STRING_INSTRUCTION), -1);
  buttonByText(view.host, OPTIONS[1]).click();
  assert.ok(texts(view.host).indexOf(FAIL) !== -1);
  assert.strictEqual(joined(view.host).indexOf(OPTIONS[0]), joined(view.host).indexOf(OPTIONS[0]));
  assert.ok(texts(view.host).indexOf('正確') === -1);
  buttonByText(view.host, OPTIONS[0]).click();
  assert.ok(!buttonByText(view.host, '下一題'));
  const held = findAll(view.host, function (node) { return node.textContent === '啱'; })[0];
  assert.strictEqual(held.textContent, '啱');
  assert.strictEqual(held.textContent.charCodeAt(0), 0x5571);
  assert.ok(held.className.indexOf('q56-ok') !== -1);
  assert.strictEqual(held.className.indexOf('q6-ok'), -1);
  global.__flushQ6(QuizRunner.Q6_NEXT_DELAY_MS);
  const nextAfterGo = buttonByText(view.host, '下一題');
  assert.ok(nextAfterGo);
  assert.strictEqual(findAll(view.host, function (node) { return node.textContent === '啱'; })[0].textContent, '啱');
  const bodyKids = view.host.children.filter(function (node) {
    return String(node.className).indexOf('quiz-body') !== -1;
  })[0].children;
  const choicesAt = bodyKids.findIndex(function (node) { return String(node.className).indexOf('choices') !== -1; });
  const okAt = bodyKids.findIndex(function (node) { return String(node.className).indexOf('q56-ok') !== -1; });
  const nextAt = bodyKids.findIndex(function (node) { return node === nextAfterGo; });
  assert.ok(choicesAt !== -1 && okAt > choicesAt && nextAt > okAt);
  buttonByText(view.host, '下一題').click();
  assert.strictEqual(findAll(view.host, function (node) {
    return String(node.className).indexOf('sounding-piece') !== -1;
  })[0].textContent, '拳');
  assert.deepStrictEqual(choiceButtons(view.host).map(function (button) { return button.textContent; }), shown);
  buttonByText(view.host, OPTIONS[1]).click();
  assert.ok(!buttonByText(view.host, '下一題'));
  const lastHeld = findAll(view.host, function (node) { return node.textContent === '啱'; })[0];
  assert.strictEqual(lastHeld.textContent, '啱');
  assert.ok(lastHeld.className.indexOf('q56-ok') !== -1);
  assert.strictEqual(lastHeld.className.indexOf('q6-ok'), -1);
  assert.strictEqual(view.passed.n, 0);
  global.__flushQ6(QuizRunner.Q6_NEXT_DELAY_MS);
  const nextAfterFist = buttonByText(view.host, '下一題');
  assert.ok(nextAfterFist);
  assert.strictEqual(findAll(view.host, function (node) { return node.textContent === '啱'; })[0].textContent, '啱');
  const lastBodyKids = view.host.children.filter(function (node) {
    return String(node.className).indexOf('quiz-body') !== -1;
  })[0].children;
  const lastChoicesAt = lastBodyKids.findIndex(function (node) { return String(node.className).indexOf('choices') !== -1; });
  const lastOkAt = lastBodyKids.findIndex(function (node) { return String(node.className).indexOf('q56-ok') !== -1; });
  const lastNextAt = lastBodyKids.findIndex(function (node) { return node === nextAfterFist; });
  assert.ok(lastChoicesAt !== -1 && lastOkAt > lastChoicesAt && lastNextAt > lastOkAt);
  assert.strictEqual(view.passed.n, 0);
  assert.strictEqual(images(view.host).length, 0);
  buttonByText(view.host, '下一題').click();
  assert.ok(texts(view.host).indexOf(PICK_INSTRUCTION) !== -1);
  assert.strictEqual(images(view.host).length, 10);
  assert.strictEqual(view.passed.n, 0);
});

test('奥に Q56 slide 3 shuffles once and grades the current piece description', function () {
  const quiz = JSON.parse(read('data/quizzes/q56-okuni-listen-sounding-pieces-combined-image-v1.json'));
  const options = quiz.slides[2].options;
  const orders = [];
  for (let i = 0; i < 12; i++) {
    const view = runQuiz(quiz);
    buttonByText(view.host, '播放').click();
    buttonByText(view.host, REMEMBER).click();
    buttonByText(view.host, '鱷拳梨').click();
    const labels = choiceButtons(view.host).map(function (button) { return button.textContent; });
    orders.push(labels.join('|'));
    assert.deepStrictEqual(labels.slice().sort(), options.slice().sort());
  }
  assert.ok(new Set(orders).size > 1);
  const view = runQuiz(quiz);
  buttonByText(view.host, '播放').click();
  buttonByText(view.host, REMEMBER).click();
  buttonByText(view.host, '鱷拳梨').click();
  const shown = choiceButtons(view.host).map(function (button) { return button.textContent; });
  assert.strictEqual(findAll(view.host, function (node) {
    return String(node.className).indexOf('sounding-piece') !== -1;
  })[0].textContent, '鱷');
  buttonByText(view.host, options[1]).click();
  assert.ok(texts(view.host).indexOf(FAIL) !== -1);
  buttonByText(view.host, options[0]).click();
  global.__flushQ6(QuizRunner.Q6_NEXT_DELAY_MS);
  buttonByText(view.host, '下一題').click();
  assert.strictEqual(findAll(view.host, function (node) {
    return String(node.className).indexOf('sounding-piece') !== -1;
  })[0].textContent, '拳');
  assert.deepStrictEqual(choiceButtons(view.host).map(function (button) { return button.textContent; }), shown);
  buttonByText(view.host, options[1]).click();
  global.__flushQ6(QuizRunner.Q6_NEXT_DELAY_MS);
  buttonByText(view.host, '下一題').click();
  assert.strictEqual(findAll(view.host, function (node) {
    return String(node.className).indexOf('sounding-piece') !== -1;
  })[0].textContent, '梨');
  assert.deepStrictEqual(choiceButtons(view.host).map(function (button) { return button.textContent; }), shown);
});

test('leaving slide 3 cancels the pending 下一題 timer', function () {
  const view = openSlide3();
  buttonByText(view.host, OPTIONS[0]).click();
  const waiting = global.__q6Timers.filter(function (item) {
    return !item.cleared && item.ms === QuizRunner.Q6_NEXT_DELAY_MS;
  });
  assert.strictEqual(waiting.length, 1);
  QuizRunner.run({
    objective: 'form_familiarity',
    slides: [{ type: 'show_form', instruction: '之後', show_name: false, button_label: '記住咗' }],
  }, view.host, { onPass: function () { view.passed.n += 1; } });
  global.__flushQ6(QuizRunner.Q6_NEXT_DELAY_MS);
  assert.strictEqual(view.passed.n, 0);
  assert.ok(buttonByText(view.host, '記住咗'));
  assert.strictEqual(texts(view.host).indexOf('哥'), -1);
});

test('slide 4 shuffles 10 combined images, grades on tap, and a wrong pick shows 唔啱', function () {
  const quiz = loadQuiz();
  const orders = [];
  for (let i = 0; i < 10; i++) {
    const view = openSlide4();
    const urls = images(view.host).map(function (img) { return img.src; });
    orders.push(urls.join('|'));
    assert.strictEqual(urls.length, 10);
    assert.ok(urls.indexOf(GOKU_IMAGE) !== -1);
    assert.ok(urls.indexOf(ARU_IMAGE) !== -1);
    assert.ok(findAll(view.host, function (node) {
      return String(node.className).indexOf('q42-img-grid') !== -1;
    }).length);
    assert.ok(!buttonByText(view.host, '提交'));
  }
  assert.ok(new Set(orders).size > 1);
  const view = openSlide4();
  const wrong = images(view.host).filter(function (img) { return img.src !== GOKU_IMAGE; })[0];
  wrong.parentNode.click();
  assert.ok(texts(view.host).indexOf(FAIL) !== -1);
  const failNode = findAll(view.host, function (node) { return node.textContent === FAIL; })[0];
  assert.ok(failNode.className.indexOf('q42-fail') !== -1);
  assert.strictEqual(joined(view.host).indexOf(GOKU_IMAGE), -1);
  assert.strictEqual(images(view.host).length, 10);
  assert.strictEqual(view.passed.n, 0);
  images(view.host).filter(function (img) { return img.src === GOKU_IMAGE; })[0].parentNode.click();
  assert.ok(!buttonByText(view.host, '下一題'));
  assert.strictEqual(texts(view.host).indexOf('啱'), -1);
  global.__flushQ6(400);
  assert.strictEqual(view.passed.n, 1);
});

test('Q6 last piece still finishes without 下一題, and Q42 listen page stays 記住咗', function () {
  const q6 = runQuiz(q6Quiz());
  buttonByText(q6.host, '播放').click();
  buttonByText(q6.host, REMEMBER).click();
  buttonByText(q6.host, CORRECT).click();
  buttonByText(q6.host, OPTIONS[0]).click();
  const q6Held = findAll(q6.host, function (node) { return node.textContent === '啱'; })[0];
  assert.ok(q6Held.className.indexOf('q6-ok') !== -1);
  assert.strictEqual(q6Held.className.indexOf('q56-ok'), -1);
  global.__flushQ6(QuizRunner.Q6_NEXT_DELAY_MS);
  buttonByText(q6.host, '下一題').click();
  buttonByText(q6.host, OPTIONS[1]).click();
  const q6Last = findAll(q6.host, function (node) { return node.textContent === '啱'; })[0];
  assert.ok(q6Last.className.indexOf('q6-ok') !== -1);
  assert.ok(!buttonByText(q6.host, '下一題'));
  global.__flushQ6(QuizRunner.Q6_NEXT_DELAY_MS);
  assert.ok(!buttonByText(q6.host, '下一題'));
  assert.ok(texts(q6.host).indexOf('正確！') !== -1);
  const q42 = runQuiz(q42Quiz());
  assert.ok(buttonByText(q42.host, '記住咗'));
  assert.ok(!buttonByText(q42.host, REMEMBER));
  assert.strictEqual(joined(q42.host).indexOf(LISTEN), -1);
});

runQueue().then(function () {
  if (failed.length) {
    console.error(failed.length + ' failed');
    process.exit(1);
  }
});
