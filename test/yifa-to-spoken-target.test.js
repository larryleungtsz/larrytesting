/**
 * Q34 yifa_to_spoken_target for 極く on the test site.
 * Self-check with no recording. The learner reads the drawn yifa, then
 * taps 播放正確答案 to hear the official 極く chunk. 下一題 advances.
 *   node test/yifa-to-spoken-target.test.js
 */
'use strict';

const assert = require('assert');
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const QuizRunner = require(path.join(root, 'js/quiz-runner.js'));
const Schedule = require(path.join(root, 'js/schedule.js'));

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

const SENTENCE = '極く狭い路地の奥にひっそりとある店で、少しでも気を抜くと見落としてしまう。';
const POOL = ['極之', '極', '極其', '非常'];
const NAME = '極く';
const HEADING = '譯法 → 讀出目標詞';
const INSTRUCTION = '請讀出上面\u261D\u{1F3FB}呢個意思嘅日文';
const HEAR = '播放正確答案';
const REPLAY = '重播';
const NEXT = '下一題';
const AUDIO = 'https://raw.githubusercontent.com/larryleungtsz/flashcard-app/03207c8ba3aaf48c0dc161abdc69d9c595a8fae0/audio/chunk-goku.mp3';
const CACHE = '20261221semai';
const MANIFEST_IDS = ['q51-goku-yifa-to-meaning-object-link-v1', 'q50-goku-combined-image-to-meaning-object-v1', 'q56-goku-listen-sounding-pieces-combined-image-v1', 'q49-goku-sounding-mnemonic-to-combined-image-v1', 'sounding-roji-1-v1', 'q52-goku-sounding-short-to-sounding-split-link-v1', 'example-listen-roji-1-v1', 'q44-hear-tap-goku-v1', 'pronunciation-contrast-goku-v1', 'shadow-025-roji-1-v1', 'shadow-05-roji-1-v1', 'q59-goku-passage-yifa-to-yue-example-v1', 'yifa-to-spoken-target-goku-v1', 'yifa-to-yue-example-goku-v1', 'q51-goku-yifa-to-meaning-object-link-v1', 'meaning-object-roji-1-v1', 'q50-goku-combined-image-to-meaning-object-v1', 'q57-goku-combined-image-to-sounding-object-v1', 'q56-goku-listen-sounding-pieces-combined-image-v1', 'q55-goku-combined-image-to-sounding-short-bubbles-v1', 'q49-goku-sounding-mnemonic-to-combined-image-v1', 'q53-goku-sounding-object-description-to-sounding-split-v1', 'sounding-roji-1-v1', 'q52-goku-sounding-short-to-sounding-split-link-v1', 'q54-goku-sounding-mnemonic-to-spoken-japanese-v1', 'example-listen-roji-1-v1', 'q44-hear-tap-goku-v1', 'pronunciation-contrast-goku-v1', 'shadow-025-roji-1-v1', 'shadow-05-roji-1-v1', 'q39-cloze-speak-chunk-goku-v1', 'q59-goku-passage-yifa-to-yue-example-v1', 'yifa-to-spoken-target-goku-v1', 'q51-goku-yifa-to-meaning-object-link-v1', 'q50-goku-combined-image-to-meaning-object-v1', 'q56-goku-listen-sounding-pieces-combined-image-v1', 'q49-goku-sounding-mnemonic-to-combined-image-v1', 'sounding-roji-1-v1', 'q52-goku-sounding-short-to-sounding-split-link-v1', 'example-listen-roji-1-v1', 'q44-hear-tap-goku-v1', 'pronunciation-contrast-goku-v1', 'shadow-025-roji-1-v1', 'shadow-05-roji-1-v1', 'q59-goku-passage-yifa-to-yue-example-v1', 'yifa-to-spoken-target-goku-v1', 'yifa-to-yue-example-goku-v1', 'meaning-object-roji-1-v1', 'q57-goku-combined-image-to-sounding-object-v1', 'q55-goku-combined-image-to-sounding-short-bubbles-v1', 'q53-goku-sounding-object-description-to-sounding-split-v1', 'q54-goku-sounding-mnemonic-to-spoken-japanese-v1', 'q39-cloze-speak-chunk-goku-v1', 'yifa-to-yue-example-goku-v1', 'meaning-object-roji-1-v1', 'q57-goku-combined-image-to-sounding-object-v1', 'q55-goku-combined-image-to-sounding-short-bubbles-v1', 'q53-goku-sounding-object-description-to-sounding-split-v1', 'q54-goku-sounding-mnemonic-to-spoken-japanese-v1', 'q39-cloze-speak-chunk-goku-v1', 'yifa-to-yue-example-goku-v1', 'meaning-object-roji-1-v1', 'q57-goku-combined-image-to-sounding-object-v1', 'q55-goku-combined-image-to-sounding-short-bubbles-v1', 'q53-goku-sounding-object-description-to-sounding-split-v1', 'q54-goku-sounding-mnemonic-to-spoken-japanese-v1', 'shadow-025-roji-1-v1', 'q44-hear-tap-goku-v1', 'q59-goku-passage-yifa-to-yue-example-v1', 'yifa-to-spoken-target-goku-v1', 'q60-goku-yifa-to-sounding-object-v1', 'q61-goku-sounding-object-to-speaking-v1', 'q39-cloze-speak-chunk-goku-v1', 'q60-goku-yifa-to-sounding-object-v1', 'q61-goku-sounding-object-to-speaking-v1', 'q39-cloze-speak-chunk-goku-v1'];
const INSTRUCTION_CPS = [
  0x8acb, 0x8b80, 0x51fa, 0x4e0a, 0x9762, 0x261d, 0x1f3fb,
  0x5462, 0x500b, 0x610f, 0x601d, 0x5605, 0x65e5, 0x6587,
];

function codePoints(text) {
  return Array.from(String(text)).map(function (ch) { return ch.codePointAt(0); });
}

function loadQuiz() {
  return JSON.parse(read('data/quizzes/yifa-to-spoken-target-goku-v1.json'));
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
    this.controls = false;
    this.src = '';
    this.preload = '';
    this.autoplay = false;
    this.loop = false;
    this.currentTime = 0;
    this._text = '';
    this._plays = 0;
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
    this._plays += 1;
    this.currentTime = 0;
    return Promise.resolve();
  };
  Node.prototype.pause = function () {};
  Node.prototype.load = function () {};
  function createElement(tag) { return new Node(tag); }
  global.document = {
    createElement: createElement,
    body: createElement('body'),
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
  return findAll(rootNode, function (node) {
    return node.tagName === 'BUTTON' && !node.hidden;
  });
}

function buttonByText(rootNode, text) {
  return buttons(rootNode).filter(function (node) { return node.textContent === text; })[0] || null;
}

function officialAudio(rootNode) {
  return find(rootNode, function (node) {
    return node.tagName === 'AUDIO' && node.getAttribute('data-official-chunk-audio') === '1';
  });
}

function runQuiz(quiz) {
  installDom();
  const host = document.createElement('div');
  const passed = { n: 0 };
  const prevRandom = Math.random;
  Math.random = function () { return 0.5; };
  try {
    QuizRunner.run(quiz, host, {
      onPass: function () { passed.n += 1; },
    });
  } finally {
    Math.random = prevRandom;
  }
  return { host: host, passed: passed };
}

test('the shipped Q34 quiz is a self-check with the confirmed sense pool', function () {
  const quiz = loadQuiz();
  const raw = read('data/quizzes/yifa-to-spoken-target-goku-v1.json');
  const manifest = JSON.parse(read('data/manifest.json'));
  const schedule = JSON.parse(read('data/schedule.json'));
  const groups = JSON.parse(read('data/groups.json'));
  const q54 = JSON.parse(read('data/quizzes/q54-goku-sounding-mnemonic-to-spoken-japanese-v1.json'));
  const q39 = JSON.parse(read('data/quizzes/q39-cloze-speak-chunk-goku-v1.json'));
  assert.strictEqual(quiz.quiz_id, 'yifa-to-spoken-target-goku-v1');
  assert.strictEqual(quiz.objective, 'yifa_to_spoken_target');
  assert.notStrictEqual(quiz.objective, 'mother_to_target_language');
  assert.strictEqual(quiz.q_number, 'Q34');
  assert.strictEqual(quiz.level, 1);
  assert.strictEqual(quiz.variant, 1);
  assert.strictEqual(quiz.total_pages, 1);
  assert.strictEqual(quiz.sentence, SENTENCE);
  assert.strictEqual(quiz.sentence, groups.groups[0].sentence);
  assert.strictEqual(quiz.chunk.id, 1);
  assert.strictEqual(quiz.chunk.text, NAME);
  assert.strictEqual(quiz.chunk.name, NAME);
  assert.strictEqual(quiz.chunk.audio_url, AUDIO);
  assert.strictEqual(q54.chunk.audio_url, AUDIO);
  assert.strictEqual(q39.chunk.audio_url, AUDIO);
  assert.ok(AUDIO.indexOf('chunk-goku.mp3') !== -1);
  assert.deepStrictEqual(quiz.yifa_short_name_pool, POOL);
  assert.deepStrictEqual(quiz.excluded_yifa, ['好']);
  assert.strictEqual(quiz.runtime_rules.prompt_shows, 'drawn_yifa_short_name_only');
  assert.strictEqual(quiz.runtime_rules.instruction, INSTRUCTION);
  assert.deepStrictEqual(codePoints(INSTRUCTION), INSTRUCTION_CPS);
  assert.strictEqual(INSTRUCTION.indexOf('\n'), -1);
  assert.strictEqual(INSTRUCTION.indexOf('感嘆號'), -1);
  assert.strictEqual(QuizRunner.YIFA_RECORD_INSTRUCTION, INSTRUCTION);
  assert.strictEqual(QuizRunner.YIFA_STEP_LABEL, HEADING);
  assert.strictEqual(QuizRunner.YIFA_HEAR_LABEL, HEAR);
  assert.strictEqual(QuizRunner.YIFA_HEAR_AGAIN_LABEL, REPLAY);
  assert.strictEqual(QuizRunner.YIFA_NEXT_LABEL, NEXT);
  assert.strictEqual(QuizRunner.YIFA_AUDIO_URL, AUDIO);
  assert.strictEqual(quiz.runtime_rules.autoplay, false);
  assert.strictEqual(quiz.runtime_rules.play_audio_on_prompt, false);
  assert.strictEqual(quiz.runtime_rules.show_name, false);
  assert.strictEqual(quiz.runtime_rules.recording, false);
  assert.strictEqual(quiz.runtime_rules.self_check, true);
  assert.strictEqual(quiz.runtime_rules.asr, false);
  assert.strictEqual(quiz.runtime_rules.scoring, false);
  assert.ok(!Object.prototype.hasOwnProperty.call(quiz, 'recording_retention'));
  assert.ok(!Object.prototype.hasOwnProperty.call(quiz.runtime_rules, 'name_peek'));
  assert.ok(raw.indexOf('可以㩒感嘆號') === -1);
  assert.ok(raw.indexOf('mother_to_target_language') === -1);
  assert.deepStrictEqual(manifest.quizzes.map(function (meta) { return meta.quiz_id; }), MANIFEST_IDS);
  assert.strictEqual(manifest.quizzes[12].quiz_id, 'yifa-to-spoken-target-goku-v1');
  assert.strictEqual(manifest.quizzes[12].objective, 'yifa_to_spoken_target');
  assert.strictEqual(manifest.quizzes[12].file, 'data/quizzes/yifa-to-spoken-target-goku-v1.json');
  assert.deepStrictEqual(schedule.chunk_schedule.yifa_to_spoken_target, ['T01']);
  assert.ok(!schedule.passage_schedule.yifa_to_spoken_target);
  assert.ok(!schedule.sentence_schedule.yifa_to_spoken_target);
});

test('the draw stays inside the confirmed pool and never uses 好', function () {
  const quiz = loadQuiz();
  const seen = {};
  [0, 0.24, 0.25, 0.49, 0.5, 0.74, 0.75, 0.99].forEach(function (value) {
    const name = QuizRunner.drawYifaShortName(quiz, function () { return value; });
    assert.ok(POOL.indexOf(name) !== -1, name);
    assert.notStrictEqual(name, '好');
    assert.notStrictEqual(name, NAME);
    seen[name] = true;
  });
  assert.deepStrictEqual(Object.keys(seen).sort(), POOL.slice().sort());
});

test('practice order is Q51, then Q59, then Q34, and schedule.json is unchanged', function () {
  const scheduleText = read('data/schedule.json');
  const mainSchedule = require('child_process').execFileSync(
    'git',
    ['show', 'main:data/schedule.json'],
    { cwd: root, encoding: 'utf8' }
  );
  assert.strictEqual(scheduleText, mainSchedule);
  assert.deepStrictEqual(Schedule.OBJECTIVE_PRACTICE_ORDER.slice(-3), [
    'passage_yifa_to_scene',
    'passage_yifa_to_yue_example',
    'yifa_to_spoken_target',
  ]);
  const manifest = JSON.parse(read('data/manifest.json'));
  const live = manifest.quizzes.map(function (meta) {
    return { meta: meta };
  });
  assert.deepStrictEqual(Schedule.fixedPracticeSequence(manifest.quizzes).map(function (meta) { return meta.quiz_id; }), MANIFEST_IDS);
  const now = Date.parse('2026-12-19T12:00:00+08:00');
  const due = manifest.quizzes.filter(function (meta) {
    return Schedule.dueStages({
      objective: meta.objective,
      kind: meta.kind,
      schedule: JSON.parse(scheduleText),
      chunkState: { stageIndex: 0, lastCompletedAt: null },
      completedStages: [],
      now: now,
      admitted: true,
      skipped: false,
    }).length > 0;
  });
  const presented = Schedule.fixedPracticeSequence(manifest.quizzes);
  assert.deepStrictEqual(presented.map(function (meta) { return meta.quiz_id; }), MANIFEST_IDS);
});

test('open screen shows the yifa prompt, 播放正確答案, and no peek or recorder', function () {
  const quiz = loadQuiz();
  const view = runQuiz(quiz);
  const label = find(view.host, function (node) { return node.className === 'yifa-sense-label'; });
  const prompt = find(view.host, function (node) {
    return String(node.className).indexOf('yifa-prompt') !== -1;
  });
  const instruction = find(view.host, function (node) { return node.className === 'yifa-instruction'; });
  assert.strictEqual(label.textContent, QuizRunner.YIFA_SENSE_LABEL);
  assert.ok(POOL.indexOf(prompt.textContent) !== -1, prompt.textContent);
  assert.strictEqual(instruction.textContent, INSTRUCTION);
  assert.ok(buttonByText(view.host, HEAR));
  assert.ok(!buttonByText(view.host, REPLAY));
  assert.ok(!buttonByText(view.host, NEXT));
  assert.ok(!find(view.host, function (node) { return String(node.className).indexOf('yifa-name-peek') !== -1; }));
  assert.ok(!find(view.host, function (node) { return node.className === 'record-box'; }));
  const page = visibleText(view.host);
  assert.strictEqual(page.indexOf(NAME), -1, page);
  assert.strictEqual(page.indexOf(SENTENCE), -1, page);
  assert.strictEqual(page.indexOf('開始錄音'), -1, page);
  assert.strictEqual(page.indexOf('停止錄音'), -1, page);
  assert.strictEqual(page.indexOf('重錄'), -1, page);
  assert.strictEqual(page.indexOf('再錄一次'), -1, page);
  assert.strictEqual(page.indexOf('提交'), -1, page);
  assert.strictEqual(page.indexOf('完成'), -1, page);
  assert.strictEqual(page.indexOf('重聽自己'), -1, page);
  assert.strictEqual(page.indexOf('跳過'), -1, page);
  assert.strictEqual(page.indexOf('！'), -1, page);
  const audio = officialAudio(view.host);
  assert.ok(audio);
  assert.strictEqual(audio.src, AUDIO);
  assert.strictEqual(audio.autoplay, false);
  assert.strictEqual(audio._plays, 0);
  assert.strictEqual(view.passed.n, 0);
});

test('播放正確答案 plays official audio, becomes 重播, and shows 下一題 immediately', function () {
  const quiz = loadQuiz();
  const view = runQuiz(quiz);
  const hear = buttonByText(view.host, HEAR);
  hear.click();
  const audio = officialAudio(view.host);
  assert.strictEqual(audio._plays, 1);
  assert.strictEqual(audio.src, AUDIO);
  assert.ok(buttonByText(view.host, REPLAY));
  assert.ok(!buttonByText(view.host, HEAR));
  const next = buttonByText(view.host, NEXT);
  assert.ok(next);
  assert.strictEqual(next.hidden, false);
  const wrap = find(view.host, function (node) {
    return String(node.className).indexOf('yifa-after-hear') !== -1;
  });
  assert.ok(wrap);
  const visible = wrap.children.filter(function (node) {
    return node.tagName === 'BUTTON' && !node.hidden;
  }).map(function (node) { return node.textContent; });
  assert.deepStrictEqual(visible, [REPLAY, NEXT]);
  assert.strictEqual(view.passed.n, 0);
  const page = visibleText(view.host);
  assert.strictEqual(page.indexOf(NAME), -1, page);
  buttonByText(view.host, REPLAY).click();
  assert.strictEqual(audio._plays, 2);
  assert.ok(buttonByText(view.host, REPLAY));
  assert.ok(buttonByText(view.host, NEXT));
  assert.strictEqual(view.passed.n, 0);
  buttonByText(view.host, NEXT).click();
  assert.strictEqual(view.passed.n, 1);
});

test('cache params, heading, and README describe the self-check', function () {
  assert.ok(read('group.html').indexOf('js/quiz-runner.js?v=20261221piece') !== -1);
  assert.ok(read('group.html').indexOf('css/app.css?v=' + CACHE) !== -1);
  assert.ok(read('js/group.js').indexOf('data/manifest.json?v=' + CACHE) !== -1);
  assert.ok(read('js/group.js').indexOf("file.indexOf('yifa-to-spoken-target-') !== -1") !== -1);
  assert.ok(read('js/group.js').indexOf(HEADING) !== -1);
  assert.ok(read('js/group.js').indexOf("objectiveLabel === 'yifa_to_spoken_target'") !== -1);
  const runner = read('js/quiz-runner.js');
  assert.ok(runner.indexOf(HEAR) !== -1);
  assert.ok(runner.indexOf(AUDIO) !== -1);
  const readme = read('README.md');
  const q34How = readme.split('\n').filter(function (line) {
    return line.indexOf('yifa-to-spoken-target-goku-v1') !== -1 && line.indexOf('點樣運作') !== -1;
  });
  assert.strictEqual(q34How.length, 1);
  assert.ok(q34How[0].indexOf(QuizRunner.YIFA_SENSE_LABEL) !== -1);
  assert.ok(q34How[0].indexOf(INSTRUCTION) !== -1);
  assert.ok(q34How[0].indexOf(HEAR) !== -1);
  assert.ok(q34How[0].indexOf(REPLAY) !== -1);
  assert.ok(q34How[0].indexOf(NEXT) !== -1);
  assert.ok(q34How[0].indexOf(AUDIO) !== -1);
  assert.ok(q34How[0].indexOf('冇錄音') !== -1);
  assert.ok(q34How[0].indexOf(CACHE) !== -1);
  assert.strictEqual(q34How[0].indexOf('可以㩒感嘆號'), -1);
  assert.ok(readme.indexOf('練習組登記 Q51') !== -1);
  assert.ok(readme.indexOf('Q34 `yifa-to-spoken-target-goku-v1`') !== -1);
});

function finish() {
  if (failed.length) {
    console.error(failed.length + ' failed');
    process.exit(1);
  }
  console.log('all yifa-to-spoken-target tests passed');
}

runQueue().then(finish, function (err) {
  console.error(err && err.stack ? err.stack : err);
  process.exit(1);
});
