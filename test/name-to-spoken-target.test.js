/**
 * Q35 name_to_spoken_target on the test site.
 * One page. The prompt is the Chunk Lexicon Name. The recorder, 5s cap,
 * status copy, and completion relay are the Q34 ones. 完成 posts the
 * current take. Stop, auto-stop, and retake do not download or post.
 * The ten quiz JSON files stay on disk. None of them are in the practice
 * manifest, so goku-semai-roji does not serve Q35. Q34 stays unregistered.
 * Five earlier Q33 quizzes and the ten Q36 quizzes stay on disk and out
 * of the manifest. Q37 pick and Q37 classify stay on disk and out of
 * the manifest. The practice group serves one Q33:
 * pronunciation-contrast-aru-v1 for ある.
 *   node test/name-to-spoken-target.test.js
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
const NAME = '極く';
const HEADING = '目標語 → 讀返個詞';
const INSTRUCTION = '請讀出上面\u261D\u{1F3FB}呢個日文';
const INSTRUCTION_CPS = [
  0x8acb, 0x8b80, 0x51fa, 0x4e0a, 0x9762, 0x261d, 0x1f3fb,
  0x5462, 0x500b, 0x65e5, 0x6587,
];
const LABEL = '\u{1F1EF}\u{1F1F5} 日文';

function codePoints(text) {
  return Array.from(String(text)).map(function (ch) { return ch.codePointAt(0); });
}

function loadQuiz() {
  return JSON.parse(read('data/quizzes/name-to-spoken-target-goku-v1.json'));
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
    this.download = '';
    this.href = '';
    this.rel = '';
    this.children = [];
    this.parentNode = null;
    this.style = {};
    this.listeners = {};
    this.attributes = {};
    this._text = '';
    this.controls = false;
    this.src = '';
    this.autoplay = false;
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
    if (name === 'download') this.download = this.attributes[name];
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
  Node.prototype.click = function () {
    (this.listeners.click || []).slice().forEach(function (fn) {
      fn({ type: 'click', preventDefault: function () {} });
    });
  };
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
    if (node._text) parts.push(node._text);
  });
  return parts.join('\n');
}

function click(node) {
  node.click();
}

function byClass(rootNode, className) {
  return find(rootNode, function (node) {
    return node.className === className;
  });
}

function hasClass(node, className) {
  return !!node && String(node.className || '').split(/\s+/).indexOf(className) !== -1;
}

function uiOf(rootNode) {
  const box = byClass(rootNode, 'record-box');
  const body = byClass(rootNode, 'quiz-body');
  return {
    body: body,
    label: byClass(rootNode, 'yifa-sense-label'),
    prompt: find(rootNode, function (node) { return hasClass(node, 'yifa-prompt'); }),
    instruction: byClass(rootNode, 'yifa-instruction'),
    box: box,
    status: box ? find(box, function (node) { return node.className === 'record-status'; }) : null,
    record: box ? find(box, function (node) { return node.tagName === 'BUTTON'; }) : null,
    playback: box ? byClass(box, 'record-playback') : null,
    done: find(rootNode, function (node) {
      return node.tagName === 'BUTTON' && node.textContent === '完成';
    }),
    step: byClass(rootNode, 'quiz-status'),
  };
}

function assertNoSavedCopy(text) {
  assert.ok(String(text).indexOf('唔會儲存') === -1, text);
  assert.ok(String(text).indexOf('可以照跟讀，然後完成。') === -1, text);
  assert.ok(String(text).indexOf('撲') === -1, text);
  assert.ok(String(text).indexOf('擒') === -1, text);
  assert.ok(String(text).indexOf('着番') === -1, text);
}

function assertFace(rootNode, ui) {
  assert.ok(ui.label);
  assert.strictEqual(ui.label.textContent, LABEL);
  assert.strictEqual(ui.label.textContent, QuizRunner.NAME_SPOKEN_PROMPT_LABEL);
  assert.strictEqual(ui.label.textContent, QuizRunner.YIFA_JP_FLAG + ' 日文');
  assert.notStrictEqual(ui.label.textContent, QuizRunner.YIFA_JP_FLAG);
  assert.ok(ui.label.textContent.indexOf('譯法') === -1);
  assert.ok(ui.prompt);
  assert.strictEqual(ui.prompt.textContent, NAME);
  assert.strictEqual(ui.prompt.className, 'prompt yifa-prompt');
  assert.ok(!hasClass(ui.prompt, 'yifa-name-writing'));
  assert.strictEqual(ui.instruction.textContent, INSTRUCTION);
  assert.strictEqual(ui.instruction.textContent, QuizRunner.NAME_SPOKEN_INSTRUCTION);
  assert.strictEqual(ui.instruction.textContent.indexOf('\n'), -1);
  assert.deepStrictEqual(codePoints(ui.instruction.textContent), INSTRUCTION_CPS);
  assert.strictEqual(ui.instruction.textContent.indexOf('\uFE0F'), -1);
  assert.strictEqual(ui.instruction.textContent.indexOf('\u{1F44D}'), -1);
  assert.ok(!byClass(rootNode, 'yifa-instruction-row'));
  assert.ok(!find(rootNode, function (node) { return hasClass(node, 'yifa-name-peek'); }));
  assert.ok(!byClass(rootNode, 'yifa-name-reveal'));
  assert.ok(!find(rootNode, function (node) { return node.textContent === '！'; }));
  const page = visibleText(rootNode);
  assert.ok(page.indexOf(QuizRunner.YIFA_HK_FLAG) === -1, page);
  assert.ok(page.indexOf(QuizRunner.YIFA_SENSE_LABEL) === -1, page);
  assert.ok(page.indexOf('譯法') === -1, page);
  assert.ok(page.indexOf('諧音') === -1, page);
  assert.ok(page.indexOf(SENTENCE) === -1, page);
  assert.strictEqual(ui.step.textContent, HEADING + ' · Level 1 · 步驟 1/1');
  assert.strictEqual(ui.step.textContent.indexOf('name_to_spoken_target'), -1);
  assertNoSavedCopy(page);
  assert.strictEqual(ui.body.children.length, 5);
  assert.strictEqual(ui.body.children[0], ui.label);
  assert.strictEqual(ui.body.children[1], ui.prompt);
  assert.strictEqual(ui.body.children[2], ui.instruction);
  assert.strictEqual(ui.body.children[3], ui.box);
  assert.strictEqual(ui.body.children[4], ui.done);
}

function assertIdle(ui) {
  assert.strictEqual(ui.box.children.length, 3);
  assert.strictEqual(findAll(ui.box, function (node) { return node.tagName === 'BUTTON'; }).length, 1);
  assert.strictEqual(ui.record.textContent, '開始錄音');
  assert.strictEqual(ui.record.className, 'btn btn-primary');
  assert.strictEqual(ui.status.textContent, '錄完唔會評分。撳「完成」之後會寄去分析。');
  assert.strictEqual(ui.status.textContent, QuizRunner.YIFA_IDLE_STATUS);
  assert.strictEqual(ui.playback.children.length, 0);
  assert.strictEqual(ui.done.hidden, true);
  assert.strictEqual(ui.done.textContent, '完成');
}

function installRecorder(getUserMedia) {
  function FakeRecorder(stream, opts) {
    this.stream = stream;
    this.mimeType = (opts && opts.mimeType) || '';
    this.state = 'inactive';
    this.ondataavailable = null;
    this.onstop = null;
  }
  FakeRecorder.isTypeSupported = function (type) { return type === 'audio/webm'; };
  FakeRecorder.prototype.start = function () {
    this.state = 'recording';
    if (this.mimeType === 'audio/webm') this.mimeType = 'audio/webm;codecs=opus';
  };
  FakeRecorder.prototype.stop = function () {
    this.state = 'inactive';
    const blob = new Blob(['take'], { type: 'audio/webm' });
    if (this.ondataavailable) this.ondataavailable({ data: blob });
    if (this.onstop) this.onstop();
  };
  global.MediaRecorder = FakeRecorder;
  Object.defineProperty(global, 'navigator', {
    configurable: true,
    writable: true,
    value: {
      mediaDevices: {
        getUserMedia: getUserMedia || function () {
          return Promise.resolve({
            getTracks: function () { return [{ stop: function () {} }]; },
          });
        },
      },
    },
  });
  if (typeof URL.createObjectURL !== 'function') {
    URL.createObjectURL = function () { return 'blob:q35-take'; };
  }
  if (typeof URL.revokeObjectURL !== 'function') {
    URL.revokeObjectURL = function () {};
  }
}

function installClock(startMs) {
  const Real = Date;
  let now = startMs;
  function FakeDate(a, b, c, d, e, f, g) {
    if (!(this instanceof FakeDate)) return Real();
    if (arguments.length === 0) return new Real(now);
    if (arguments.length === 1) return new Real(a);
    return new Real(a, b, c, d, e, f, g);
  }
  FakeDate.prototype = Real.prototype;
  FakeDate.now = function () { return now; };
  FakeDate.parse = Real.parse;
  FakeDate.UTC = Real.UTC;
  global.Date = FakeDate;
  return {
    advance: function (ms) { now += ms; },
    restore: function () { global.Date = Real; },
  };
}

function installTimerCapture() {
  const timers = [];
  const origSet = global.setTimeout;
  const origClear = global.clearTimeout;
  global.setTimeout = function (fn, ms) {
    timers.push({ fn: fn, ms: ms, cleared: false });
    return timers.length;
  };
  global.clearTimeout = function (id) {
    const entry = timers[id - 1];
    if (entry) entry.cleared = true;
  };
  return {
    restore: function () {
      global.setTimeout = origSet;
      global.clearTimeout = origClear;
    },
    pending: function (ms) {
      return timers.filter(function (entry) { return entry.ms === ms && !entry.cleared; });
    },
  };
}

function flush() {
  return new Promise(function (resolve) { setImmediate(resolve); });
}

test('the shipped Q35 quiz keeps the locked name, instruction, and filename', function () {
  const quiz = loadQuiz();
  const raw = read('data/quizzes/name-to-spoken-target-goku-v1.json');
  const manifest = JSON.parse(read('data/manifest.json'));
  const schedule = JSON.parse(read('data/schedule.json'));
  const groups = JSON.parse(read('data/groups.json'));
  assert.strictEqual(quiz.quiz_id, 'name-to-spoken-target-goku-v1');
  assert.strictEqual(quiz.objective, 'name_to_spoken_target');
  assert.strictEqual(quiz.q_number, 'Q35');
  assert.strictEqual(quiz.not_written_to_chunk_quiz_objectives, true);
  assert.strictEqual(quiz.level, 1);
  assert.strictEqual(quiz.variant, 1);
  assert.strictEqual(quiz.total_pages, 1);
  assert.strictEqual(quiz.sentence, SENTENCE);
  assert.strictEqual(quiz.sentence, groups.groups[0].sentence);
  assert.strictEqual(quiz.chunk.id, 1);
  assert.strictEqual(quiz.chunk.text, NAME);
  assert.strictEqual(quiz.chunk.name, NAME);
  assert.strictEqual(quiz.chunk.spoken_target, NAME);
  assert.strictEqual(quiz.pages.length, 1);
  assert.strictEqual(quiz.pages[0].kind, 'name_prompt_and_record');
  assert.strictEqual(quiz.pages[0].prompt_label, LABEL);
  assert.strictEqual(quiz.pages[0].instruction, INSTRUCTION);
  assert.strictEqual(quiz.runtime_rules.instruction, INSTRUCTION);
  assert.strictEqual(quiz.runtime_rules.prompt_label, LABEL);
  assert.strictEqual(quiz.runtime_rules.prompt_shows, 'chunk_name_only');
  assert.strictEqual(quiz.runtime_rules.name_display, 'large');
  assert.strictEqual(quiz.runtime_rules.show_name, true);
  assert.strictEqual(quiz.runtime_rules.show_reading, false);
  assert.strictEqual(quiz.runtime_rules.show_yifa, false);
  assert.strictEqual(quiz.runtime_rules.show_sounding, false);
  assert.strictEqual(quiz.runtime_rules.autoplay, false);
  assert.strictEqual(quiz.runtime_rules.play_audio_on_prompt, false);
  assert.strictEqual(quiz.runtime_rules.play_official_chunk_audio_after_recording, false);
  assert.strictEqual(quiz.runtime_rules.asr, false);
  assert.strictEqual(quiz.runtime_rules.scoring, false);
  assert.strictEqual(quiz.recording_ui.instruction_copy, INSTRUCTION);
  assert.strictEqual(quiz.recording_ui.mic_permission_error, '未開到咪。');
  assert.strictEqual(quiz.recording_ui.status_idle, QuizRunner.YIFA_IDLE_STATUS);
  assert.strictEqual(quiz.recording_ui.status_after_take, QuizRunner.YIFA_AFTER_STATUS);
  assert.strictEqual(quiz.recording_ui.status_recording_follows_q34, QuizRunner.YIFA_RECORDING_STATUS);
  assert.strictEqual(quiz.recording_ui.max_recording_seconds, 5);
  assert.strictEqual(quiz.recording_ui.local_download, false);
  assert.strictEqual(quiz.recording_ui.send_only_on_press_complete, true);
  assert.deepStrictEqual(quiz.recording_ui.record_button_states, ['開始錄音', '停止錄音', '再錄一次']);
  assert.strictEqual(
    quiz.recording_retention.filename_pattern,
    'Q35_{chunk_name}_{yyyyMMdd-HHmmss}_HKT.{ext}'
  );
  assert.ok(!Object.prototype.hasOwnProperty.call(quiz, 'yifa_short_name_pool'));
  assert.ok(!Object.prototype.hasOwnProperty.call(quiz, 'confirmed_senses'));
  assert.ok(!Object.prototype.hasOwnProperty.call(quiz, 'slides'));
  assert.ok(raw.indexOf('極之') === -1);
  assert.ok(raw.indexOf('極其') === -1);
  assert.ok(raw.indexOf('\uFE0F') === -1);
  assert.ok(raw.indexOf('\u{1F44D}') === -1);
  assert.deepStrictEqual(codePoints(INSTRUCTION), INSTRUCTION_CPS);
  assert.strictEqual(QuizRunner.NAME_SPOKEN_INSTRUCTION, INSTRUCTION);
  assert.strictEqual(QuizRunner.NAME_SPOKEN_STEP_LABEL, HEADING);
  assert.strictEqual(QuizRunner.NAME_SPOKEN_PROMPT_LABEL, LABEL);
  assert.ok(fs.existsSync(path.join(root, 'data/quizzes/name-to-spoken-target-goku-v1.json')));
  assert.ok(!manifest.quizzes.some(function (row) {
    return row.quiz_id === quiz.quiz_id ||
      row.objective === 'name_to_spoken_target' ||
      String(row.quiz_id).indexOf('name-to-spoken-target-') === 0;
  }));
  assert.ok(manifest.quizzes.some(function (row) {
    return row.quiz_id === 'yifa-to-spoken-target-goku-v1' && row.objective === 'yifa_to_spoken_target';
  }));
  assert.deepStrictEqual(schedule.chunk_schedule.name_to_spoken_target, ['T01']);
  assert.ok(!schedule.passage_schedule.name_to_spoken_target);
  assert.ok(!schedule.sentence_schedule.name_to_spoken_target);
  assert.deepStrictEqual(schedule.chunk_schedule.yifa_to_spoken_target, ['T01']);
  assert.deepStrictEqual(manifest.quizzes.filter(function (row) {
    return row.objective === 'pronunciation_contrast';
  }).map(function (row) { return row.quiz_id; }), ['pronunciation-contrast-goku-v1', 'pronunciation-contrast-goku-v1', 'pronunciation-contrast-goku-v1']);
  assert.deepStrictEqual(manifest.quizzes.map(function (row) { return row.quiz_id; }), ['q51-goku-yifa-to-meaning-object-link-v1', 'q50-goku-combined-image-to-meaning-object-v1', 'q56-goku-listen-sounding-pieces-combined-image-v1', 'q49-goku-sounding-mnemonic-to-combined-image-v1', 'sounding-roji-1-v1', 'q52-goku-sounding-short-to-sounding-split-link-v1', 'example-listen-roji-1-v1', 'q44-hear-tap-goku-v1', 'pronunciation-contrast-goku-v1', 'shadow-025-roji-1-v1', 'shadow-05-roji-1-v1', 'q59-goku-passage-yifa-to-yue-example-v1', 'yifa-to-spoken-target-goku-v1', 'yifa-to-yue-example-goku-v1', 'q51-goku-yifa-to-meaning-object-link-v1', 'meaning-object-roji-1-v1', 'q50-goku-combined-image-to-meaning-object-v1', 'q57-goku-combined-image-to-sounding-object-v1', 'q56-goku-listen-sounding-pieces-combined-image-v1', 'q55-goku-combined-image-to-sounding-short-bubbles-v1', 'q49-goku-sounding-mnemonic-to-combined-image-v1', 'q53-goku-sounding-object-description-to-sounding-split-v1', 'sounding-roji-1-v1', 'q52-goku-sounding-short-to-sounding-split-link-v1', 'q54-goku-sounding-mnemonic-to-spoken-japanese-v1', 'example-listen-roji-1-v1', 'q44-hear-tap-goku-v1', 'pronunciation-contrast-goku-v1', 'shadow-025-roji-1-v1', 'shadow-05-roji-1-v1', 'q39-cloze-speak-chunk-goku-v1', 'q59-goku-passage-yifa-to-yue-example-v1', 'yifa-to-spoken-target-goku-v1', 'q51-goku-yifa-to-meaning-object-link-v1', 'q50-goku-combined-image-to-meaning-object-v1', 'q56-goku-listen-sounding-pieces-combined-image-v1', 'q49-goku-sounding-mnemonic-to-combined-image-v1', 'sounding-roji-1-v1', 'q52-goku-sounding-short-to-sounding-split-link-v1', 'example-listen-roji-1-v1', 'q44-hear-tap-goku-v1', 'pronunciation-contrast-goku-v1', 'shadow-025-roji-1-v1', 'shadow-05-roji-1-v1', 'q59-goku-passage-yifa-to-yue-example-v1', 'yifa-to-spoken-target-goku-v1', 'yifa-to-yue-example-goku-v1', 'meaning-object-roji-1-v1', 'q57-goku-combined-image-to-sounding-object-v1', 'q55-goku-combined-image-to-sounding-short-bubbles-v1', 'q53-goku-sounding-object-description-to-sounding-split-v1', 'q54-goku-sounding-mnemonic-to-spoken-japanese-v1', 'q39-cloze-speak-chunk-goku-v1', 'yifa-to-yue-example-goku-v1', 'meaning-object-roji-1-v1', 'q57-goku-combined-image-to-sounding-object-v1', 'q55-goku-combined-image-to-sounding-short-bubbles-v1', 'q53-goku-sounding-object-description-to-sounding-split-v1', 'q54-goku-sounding-mnemonic-to-spoken-japanese-v1', 'q39-cloze-speak-chunk-goku-v1', 'yifa-to-yue-example-goku-v1', 'meaning-object-roji-1-v1', 'q57-goku-combined-image-to-sounding-object-v1', 'q55-goku-combined-image-to-sounding-short-bubbles-v1', 'q53-goku-sounding-object-description-to-sounding-split-v1', 'q54-goku-sounding-mnemonic-to-spoken-japanese-v1', 'shadow-025-roji-1-v1', 'q44-hear-tap-goku-v1', 'q59-goku-passage-yifa-to-yue-example-v1', 'yifa-to-spoken-target-goku-v1', 'q60-goku-yifa-to-sounding-object-v1', 'q61-goku-sounding-object-to-speaking-v1', 'q39-cloze-speak-chunk-goku-v1', 'q60-goku-yifa-to-sounding-object-v1', 'q61-goku-sounding-object-to-speaking-v1', 'q39-cloze-speak-chunk-goku-v1']);
  [
    'pronunciation-contrast-goku-v1',
    'pronunciation-contrast-semai-v1',
    'pronunciation-contrast-rojino-v1',
    'pronunciation-contrast-okuni-v1',
    'pronunciation-contrast-kiwonukuto-v1',
  ].forEach(function (id) {
    assert.ok(fs.existsSync(path.join(root, 'data/quizzes/' + id + '.json')), id);
    if (['q51-goku-yifa-to-meaning-object-link-v1','q50-goku-combined-image-to-meaning-object-v1','q56-goku-listen-sounding-pieces-combined-image-v1','q49-goku-sounding-mnemonic-to-combined-image-v1','sounding-roji-1-v1','q52-goku-sounding-short-to-sounding-split-link-v1','example-listen-roji-1-v1','q44-hear-tap-goku-v1','pronunciation-contrast-goku-v1','shadow-025-roji-1-v1','shadow-05-roji-1-v1','q59-goku-passage-yifa-to-yue-example-v1','yifa-to-spoken-target-goku-v1','yifa-to-yue-example-goku-v1','q51-goku-yifa-to-meaning-object-link-v1','meaning-object-roji-1-v1','q50-goku-combined-image-to-meaning-object-v1','q57-goku-combined-image-to-sounding-object-v1','q56-goku-listen-sounding-pieces-combined-image-v1','q55-goku-combined-image-to-sounding-short-bubbles-v1','q49-goku-sounding-mnemonic-to-combined-image-v1','q53-goku-sounding-object-description-to-sounding-split-v1','sounding-roji-1-v1','q52-goku-sounding-short-to-sounding-split-link-v1','q54-goku-sounding-mnemonic-to-spoken-japanese-v1','example-listen-roji-1-v1','q44-hear-tap-goku-v1','pronunciation-contrast-goku-v1','shadow-025-roji-1-v1','shadow-05-roji-1-v1','q39-cloze-speak-chunk-goku-v1','q59-goku-passage-yifa-to-yue-example-v1','yifa-to-spoken-target-goku-v1','q51-goku-yifa-to-meaning-object-link-v1','q50-goku-combined-image-to-meaning-object-v1','q56-goku-listen-sounding-pieces-combined-image-v1','q49-goku-sounding-mnemonic-to-combined-image-v1','sounding-roji-1-v1','q52-goku-sounding-short-to-sounding-split-link-v1','example-listen-roji-1-v1','q44-hear-tap-goku-v1','pronunciation-contrast-goku-v1','shadow-025-roji-1-v1','shadow-05-roji-1-v1','q59-goku-passage-yifa-to-yue-example-v1','yifa-to-spoken-target-goku-v1','yifa-to-yue-example-goku-v1','meaning-object-roji-1-v1','q57-goku-combined-image-to-sounding-object-v1','q55-goku-combined-image-to-sounding-short-bubbles-v1','q53-goku-sounding-object-description-to-sounding-split-v1','q54-goku-sounding-mnemonic-to-spoken-japanese-v1','q39-cloze-speak-chunk-goku-v1','yifa-to-yue-example-goku-v1','meaning-object-roji-1-v1','q57-goku-combined-image-to-sounding-object-v1','q55-goku-combined-image-to-sounding-short-bubbles-v1','q53-goku-sounding-object-description-to-sounding-split-v1','q54-goku-sounding-mnemonic-to-spoken-japanese-v1','q39-cloze-speak-chunk-goku-v1','yifa-to-yue-example-goku-v1','meaning-object-roji-1-v1','q57-goku-combined-image-to-sounding-object-v1','q55-goku-combined-image-to-sounding-short-bubbles-v1','q53-goku-sounding-object-description-to-sounding-split-v1','q54-goku-sounding-mnemonic-to-spoken-japanese-v1','shadow-025-roji-1-v1','q44-hear-tap-goku-v1','q59-goku-passage-yifa-to-yue-example-v1','yifa-to-spoken-target-goku-v1','q60-goku-yifa-to-sounding-object-v1','q61-goku-sounding-object-to-speaking-v1','q39-cloze-speak-chunk-goku-v1','q60-goku-yifa-to-sounding-object-v1','q61-goku-sounding-object-to-speaking-v1','q39-cloze-speak-chunk-goku-v1'].indexOf(id) === -1) assert.ok(!manifest.quizzes.some(function (row) { return row.quiz_id === id; }), id);
  });
  const now = Date.parse('2026-12-07T12:00:00+08:00');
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
    if (['q51-goku-yifa-to-meaning-object-link-v1','q50-goku-combined-image-to-meaning-object-v1','q56-goku-listen-sounding-pieces-combined-image-v1','q49-goku-sounding-mnemonic-to-combined-image-v1','sounding-roji-1-v1','q52-goku-sounding-short-to-sounding-split-link-v1','example-listen-roji-1-v1','q44-hear-tap-goku-v1','pronunciation-contrast-goku-v1','shadow-025-roji-1-v1','shadow-05-roji-1-v1','q59-goku-passage-yifa-to-yue-example-v1','yifa-to-spoken-target-goku-v1','yifa-to-yue-example-goku-v1','q51-goku-yifa-to-meaning-object-link-v1','meaning-object-roji-1-v1','q50-goku-combined-image-to-meaning-object-v1','q57-goku-combined-image-to-sounding-object-v1','q56-goku-listen-sounding-pieces-combined-image-v1','q55-goku-combined-image-to-sounding-short-bubbles-v1','q49-goku-sounding-mnemonic-to-combined-image-v1','q53-goku-sounding-object-description-to-sounding-split-v1','sounding-roji-1-v1','q52-goku-sounding-short-to-sounding-split-link-v1','q54-goku-sounding-mnemonic-to-spoken-japanese-v1','example-listen-roji-1-v1','q44-hear-tap-goku-v1','pronunciation-contrast-goku-v1','shadow-025-roji-1-v1','shadow-05-roji-1-v1','q39-cloze-speak-chunk-goku-v1','q59-goku-passage-yifa-to-yue-example-v1','yifa-to-spoken-target-goku-v1','q51-goku-yifa-to-meaning-object-link-v1','q50-goku-combined-image-to-meaning-object-v1','q56-goku-listen-sounding-pieces-combined-image-v1','q49-goku-sounding-mnemonic-to-combined-image-v1','sounding-roji-1-v1','q52-goku-sounding-short-to-sounding-split-link-v1','example-listen-roji-1-v1','q44-hear-tap-goku-v1','pronunciation-contrast-goku-v1','shadow-025-roji-1-v1','shadow-05-roji-1-v1','q59-goku-passage-yifa-to-yue-example-v1','yifa-to-spoken-target-goku-v1','yifa-to-yue-example-goku-v1','meaning-object-roji-1-v1','q57-goku-combined-image-to-sounding-object-v1','q55-goku-combined-image-to-sounding-short-bubbles-v1','q53-goku-sounding-object-description-to-sounding-split-v1','q54-goku-sounding-mnemonic-to-spoken-japanese-v1','q39-cloze-speak-chunk-goku-v1','yifa-to-yue-example-goku-v1','meaning-object-roji-1-v1','q57-goku-combined-image-to-sounding-object-v1','q55-goku-combined-image-to-sounding-short-bubbles-v1','q53-goku-sounding-object-description-to-sounding-split-v1','q54-goku-sounding-mnemonic-to-spoken-japanese-v1','q39-cloze-speak-chunk-goku-v1','yifa-to-yue-example-goku-v1','meaning-object-roji-1-v1','q57-goku-combined-image-to-sounding-object-v1','q55-goku-combined-image-to-sounding-short-bubbles-v1','q53-goku-sounding-object-description-to-sounding-split-v1','q54-goku-sounding-mnemonic-to-spoken-japanese-v1','shadow-025-roji-1-v1','q44-hear-tap-goku-v1','q59-goku-passage-yifa-to-yue-example-v1','yifa-to-spoken-target-goku-v1','q60-goku-yifa-to-sounding-object-v1','q61-goku-sounding-object-to-speaking-v1','q39-cloze-speak-chunk-goku-v1','q60-goku-yifa-to-sounding-object-v1','q61-goku-sounding-object-to-speaking-v1','q39-cloze-speak-chunk-goku-v1'].indexOf(id) === -1) assert.ok(!manifest.quizzes.some(function (row) { return row.quiz_id === id; }), id);
    if (['yifa-to-yue-example-goku-v1'].indexOf(id) === -1) assert.ok(!due.some(function (row) { return row.quiz_id === id; }), id);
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
    if (['q51-goku-yifa-to-meaning-object-link-v1','q50-goku-combined-image-to-meaning-object-v1','q56-goku-listen-sounding-pieces-combined-image-v1','q49-goku-sounding-mnemonic-to-combined-image-v1','sounding-roji-1-v1','q52-goku-sounding-short-to-sounding-split-link-v1','example-listen-roji-1-v1','q44-hear-tap-goku-v1','pronunciation-contrast-goku-v1','shadow-025-roji-1-v1','shadow-05-roji-1-v1','q59-goku-passage-yifa-to-yue-example-v1','yifa-to-spoken-target-goku-v1','yifa-to-yue-example-goku-v1','q51-goku-yifa-to-meaning-object-link-v1','meaning-object-roji-1-v1','q50-goku-combined-image-to-meaning-object-v1','q57-goku-combined-image-to-sounding-object-v1','q56-goku-listen-sounding-pieces-combined-image-v1','q55-goku-combined-image-to-sounding-short-bubbles-v1','q49-goku-sounding-mnemonic-to-combined-image-v1','q53-goku-sounding-object-description-to-sounding-split-v1','sounding-roji-1-v1','q52-goku-sounding-short-to-sounding-split-link-v1','q54-goku-sounding-mnemonic-to-spoken-japanese-v1','example-listen-roji-1-v1','q44-hear-tap-goku-v1','pronunciation-contrast-goku-v1','shadow-025-roji-1-v1','shadow-05-roji-1-v1','q39-cloze-speak-chunk-goku-v1','q59-goku-passage-yifa-to-yue-example-v1','yifa-to-spoken-target-goku-v1','q51-goku-yifa-to-meaning-object-link-v1','q50-goku-combined-image-to-meaning-object-v1','q56-goku-listen-sounding-pieces-combined-image-v1','q49-goku-sounding-mnemonic-to-combined-image-v1','sounding-roji-1-v1','q52-goku-sounding-short-to-sounding-split-link-v1','example-listen-roji-1-v1','q44-hear-tap-goku-v1','pronunciation-contrast-goku-v1','shadow-025-roji-1-v1','shadow-05-roji-1-v1','q59-goku-passage-yifa-to-yue-example-v1','yifa-to-spoken-target-goku-v1','yifa-to-yue-example-goku-v1','meaning-object-roji-1-v1','q57-goku-combined-image-to-sounding-object-v1','q55-goku-combined-image-to-sounding-short-bubbles-v1','q53-goku-sounding-object-description-to-sounding-split-v1','q54-goku-sounding-mnemonic-to-spoken-japanese-v1','q39-cloze-speak-chunk-goku-v1','yifa-to-yue-example-goku-v1','meaning-object-roji-1-v1','q57-goku-combined-image-to-sounding-object-v1','q55-goku-combined-image-to-sounding-short-bubbles-v1','q53-goku-sounding-object-description-to-sounding-split-v1','q54-goku-sounding-mnemonic-to-spoken-japanese-v1','q39-cloze-speak-chunk-goku-v1','yifa-to-yue-example-goku-v1','meaning-object-roji-1-v1','q57-goku-combined-image-to-sounding-object-v1','q55-goku-combined-image-to-sounding-short-bubbles-v1','q53-goku-sounding-object-description-to-sounding-split-v1','q54-goku-sounding-mnemonic-to-spoken-japanese-v1','shadow-025-roji-1-v1','q44-hear-tap-goku-v1','q59-goku-passage-yifa-to-yue-example-v1','yifa-to-spoken-target-goku-v1','q60-goku-yifa-to-sounding-object-v1','q61-goku-sounding-object-to-speaking-v1','q39-cloze-speak-chunk-goku-v1','q60-goku-yifa-to-sounding-object-v1','q61-goku-sounding-object-to-speaking-v1','q39-cloze-speak-chunk-goku-v1'].indexOf(id) === -1) assert.ok(!manifest.quizzes.some(function (row) { return row.quiz_id === id; }), id);
    if (['yifa-to-yue-example-goku-v1'].indexOf(id) === -1) assert.ok(!due.some(function (row) { return row.quiz_id === id; }), id);
  });
  assert.ok(!due.some(function (row) { return row.objective === 'yifa_to_mixed_sentence_pick'; }));
  [
    'yifa-to-yue-example-goku-v1',
    'yifa-to-yue-example-semai-v1',
    'yifa-to-yue-example-rojino-v1',
    'yifa-to-yue-example-okuni-v1',
    'yifa-to-yue-example-hissorito-v1',
    'yifa-to-yue-example-aru-v1',
    'yifa-to-yue-example-misede-v1',
    'yifa-to-yue-example-sukoshidemo-v1',
    'yifa-to-yue-example-kiwonukuto-v1',
    'yifa-to-yue-example-miotoshiteshimau-v1',
  ].forEach(function (id) {
    assert.ok(fs.existsSync(path.join(root, 'data/quizzes/' + id + '.json')), id);
    if (id === 'q59-goku-passage-yifa-to-yue-example-v1') {
      assert.ok(manifest.quizzes.some(function (row) { return row.quiz_id === id; }), id);
      assert.ok(due.some(function (row) { return row.quiz_id === id; }), id);
      return;
    }
    if (['q51-goku-yifa-to-meaning-object-link-v1','q50-goku-combined-image-to-meaning-object-v1','q56-goku-listen-sounding-pieces-combined-image-v1','q49-goku-sounding-mnemonic-to-combined-image-v1','sounding-roji-1-v1','q52-goku-sounding-short-to-sounding-split-link-v1','example-listen-roji-1-v1','q44-hear-tap-goku-v1','pronunciation-contrast-goku-v1','shadow-025-roji-1-v1','shadow-05-roji-1-v1','q59-goku-passage-yifa-to-yue-example-v1','yifa-to-spoken-target-goku-v1','yifa-to-yue-example-goku-v1','q51-goku-yifa-to-meaning-object-link-v1','meaning-object-roji-1-v1','q50-goku-combined-image-to-meaning-object-v1','q57-goku-combined-image-to-sounding-object-v1','q56-goku-listen-sounding-pieces-combined-image-v1','q55-goku-combined-image-to-sounding-short-bubbles-v1','q49-goku-sounding-mnemonic-to-combined-image-v1','q53-goku-sounding-object-description-to-sounding-split-v1','sounding-roji-1-v1','q52-goku-sounding-short-to-sounding-split-link-v1','q54-goku-sounding-mnemonic-to-spoken-japanese-v1','example-listen-roji-1-v1','q44-hear-tap-goku-v1','pronunciation-contrast-goku-v1','shadow-025-roji-1-v1','shadow-05-roji-1-v1','q39-cloze-speak-chunk-goku-v1','q59-goku-passage-yifa-to-yue-example-v1','yifa-to-spoken-target-goku-v1','q51-goku-yifa-to-meaning-object-link-v1','q50-goku-combined-image-to-meaning-object-v1','q56-goku-listen-sounding-pieces-combined-image-v1','q49-goku-sounding-mnemonic-to-combined-image-v1','sounding-roji-1-v1','q52-goku-sounding-short-to-sounding-split-link-v1','example-listen-roji-1-v1','q44-hear-tap-goku-v1','pronunciation-contrast-goku-v1','shadow-025-roji-1-v1','shadow-05-roji-1-v1','q59-goku-passage-yifa-to-yue-example-v1','yifa-to-spoken-target-goku-v1','yifa-to-yue-example-goku-v1','meaning-object-roji-1-v1','q57-goku-combined-image-to-sounding-object-v1','q55-goku-combined-image-to-sounding-short-bubbles-v1','q53-goku-sounding-object-description-to-sounding-split-v1','q54-goku-sounding-mnemonic-to-spoken-japanese-v1','q39-cloze-speak-chunk-goku-v1','yifa-to-yue-example-goku-v1','meaning-object-roji-1-v1','q57-goku-combined-image-to-sounding-object-v1','q55-goku-combined-image-to-sounding-short-bubbles-v1','q53-goku-sounding-object-description-to-sounding-split-v1','q54-goku-sounding-mnemonic-to-spoken-japanese-v1','q39-cloze-speak-chunk-goku-v1','yifa-to-yue-example-goku-v1','meaning-object-roji-1-v1','q57-goku-combined-image-to-sounding-object-v1','q55-goku-combined-image-to-sounding-short-bubbles-v1','q53-goku-sounding-object-description-to-sounding-split-v1','q54-goku-sounding-mnemonic-to-spoken-japanese-v1','shadow-025-roji-1-v1','q44-hear-tap-goku-v1','q59-goku-passage-yifa-to-yue-example-v1','yifa-to-spoken-target-goku-v1','q60-goku-yifa-to-sounding-object-v1','q61-goku-sounding-object-to-speaking-v1','q39-cloze-speak-chunk-goku-v1','q60-goku-yifa-to-sounding-object-v1','q61-goku-sounding-object-to-speaking-v1','q39-cloze-speak-chunk-goku-v1'].indexOf(id) === -1) assert.ok(!manifest.quizzes.some(function (row) { return row.quiz_id === id; }), id);
    if (['yifa-to-yue-example-goku-v1'].indexOf(id) === -1) assert.ok(!due.some(function (row) { return row.quiz_id === id; }), id);
  });
  assert.ok(!due.some(function (row) { return row.objective === 'name_to_spoken_target'; }));
  assert.strictEqual(
    QuizRunner.yifaRecordingFilename({
      qNumber: 'Q35',
      chunkName: NAME,
      shortName: '極之',
      nameOnly: true,
      at: Date.parse('2026-12-07T05:17:00.000Z'),
      ext: 'webm',
    }),
    'Q35_極く_20261207-131700_HKT.webm'
  );
  assert.strictEqual(
    QuizRunner.yifaRecordingFilename({
      qNumber: 'Q34',
      chunkName: NAME,
      shortName: '極其',
      at: Date.parse('2026-12-07T07:30:45.000Z'),
      mimeType: 'audio/webm',
    }),
    'Q34_極く_極其_20261207-153045_HKT.webm'
  );
});

test('the prompt face is the name only, with one instruction and the shared recorder', function () {
  installDom();
  const quiz = loadQuiz();
  const rootNode = document.createElement('div');
  QuizRunner.run(quiz, rootNode, { onPass: function () {} });
  const ui = uiOf(rootNode);
  assertFace(rootNode, ui);
  assertIdle(ui);
  assert.ok(!find(rootNode, function (node) { return node.tagName === 'AUDIO'; }));
  assert.ok(!find(rootNode, function (node) { return node.textContent === '播放'; }));
  assert.ok(!find(rootNode, function (node) { return node.textContent === '完成跟讀'; }));
  const lines = QuizRunner.reportLines(quiz, {
    groupTitle: SENTENCE,
    groupSlug: 'goku-semai-roji',
    kind: 'chunk',
    chunkId: 1,
    chunkText: NAME,
  });
  assert.strictEqual(lines[0].value, HEADING + '（name_to_spoken_target）');
  assert.ok(lines[1].value.indexOf(SENTENCE) === -1);
  const groupJs = read('js/group.js');
  assert.ok(groupJs.indexOf("quiz.objective === 'name_to_spoken_target'") !== -1);
  assert.ok(groupJs.indexOf(HEADING) !== -1);
  assert.ok(/\.yifa-prompt\s*\{[^}]*font-size:\s*2rem/.test(read('css/app.css')));
});

test('a denied microphone keeps 開始錄音 and 未開到咪。, and 跳過 leaves without posting', async function () {
  installDom();
  installRecorder(function () { return Promise.reject(new Error('denied')); });
  const downloads = [];
  const calls = [];
  const origAppend = document.body.appendChild;
  document.body.appendChild = function (child) {
    if (child && child.download) downloads.push(child.download);
    return origAppend.call(this, child);
  };
  global.fetch = function (url, init) {
    calls.push({ url: url, init: init });
    return Promise.resolve({ ok: true, status: 200 });
  };
  const quiz = loadQuiz();
  const rootNode = document.createElement('div');
  let passed = 0;
  let skipped = 0;
  const groupJs = read('js/group.js');
  const onSkip = groupJs.slice(groupJs.indexOf('onSkip()'), groupJs.indexOf('onPracticeHold()'));
  assert.ok(onSkip.indexOf('leaveQuiz()') !== -1);
  assert.ok(onSkip.indexOf('afterPass') === -1);
  assert.ok(onSkip.indexOf('markPassed') === -1);
  try {
    QuizRunner.run(quiz, rootNode, {
      onPass: function () { passed += 1; },
      onSkip: function () { skipped += 1; },
    });
    const ui = uiOf(rootNode);
    assert.ok(!find(rootNode, function (node) {
      return node.tagName === 'BUTTON' && node.textContent === '跳過';
    }));
    click(ui.done);
    assert.strictEqual(passed, 0);
    assert.strictEqual(skipped, 0);
    click(ui.record);
    await flush();
    assert.strictEqual(passed, 0);
    assert.strictEqual(skipped, 0);
    assert.strictEqual(ui.status.textContent, '未開到咪。');
    assert.strictEqual(ui.record.textContent, '開始錄音');
    assert.strictEqual(ui.record.className, 'btn btn-primary');
    assert.strictEqual(ui.done.hidden, true);
    assertNoSavedCopy(ui.status.textContent);
    assert.ok(!find(rootNode, function (node) { return node.tagName === 'AUDIO'; }));
    const skip = find(rootNode, function (node) {
      return node.tagName === 'BUTTON' && node.textContent === '跳過';
    });
    assert.ok(skip);
    assert.notStrictEqual(skip, ui.record);
    click(skip);
    await flush();
    assert.strictEqual(skipped, 1);
    assert.strictEqual(passed, 0);
    assert.strictEqual(calls.length, 0);
    assert.strictEqual(downloads.length, 0);
    assert.strictEqual(ui.status.textContent, '未開到咪。');
    assert.strictEqual(ui.record.textContent, '開始錄音');
  } finally {
    document.body.appendChild = origAppend;
    delete global.fetch;
  }
});

test('a take stops at 5 seconds; 完成 posts only that take to the Q34 relay', async function () {
  installDom();
  installRecorder();
  let n = 0;
  global.MediaRecorder.prototype.stop = function () {
    this.state = 'inactive';
    n += 1;
    const blob = new Blob(['take-' + n], { type: 'audio/webm' });
    if (this.ondataavailable) this.ondataavailable({ data: blob });
    if (this.onstop) this.onstop();
  };
  const clock = installTimerCapture();
  const hkt = installClock(Date.parse('2026-12-07T07:30:45.000Z'));
  const downloads = [];
  const calls = [];
  const origAppend = document.body.appendChild;
  document.body.appendChild = function (child) {
    if (child && child.download) downloads.push(child.download);
    return origAppend.call(this, child);
  };
  global.fetch = function (url, init) {
    calls.push({ url: url, init: init });
    return Promise.resolve({ ok: true, status: 200 });
  };
  global.Sync = { currentUser: function () { return 'learner@example.com'; } };
  const quiz = loadQuiz();
  const rootNode = document.createElement('div');
  let passed = 0;
  try {
    QuizRunner.run(quiz, rootNode, { onPass: function () { passed += 1; } });
    const ui = uiOf(rootNode);
    assertFace(rootNode, ui);
    click(ui.record);
    await flush();
    assert.strictEqual(ui.record.textContent, '停止錄音');
    assert.strictEqual(ui.status.textContent, '錄音中…');
    assert.strictEqual(ui.done.hidden, true);
    assert.strictEqual(clock.pending(5000).length, 1);
    assert.strictEqual(calls.length, 0);
    assert.strictEqual(downloads.length, 0);
    click(ui.record);
    assert.strictEqual(calls.length, 0);
    assert.strictEqual(downloads.length, 0);
    assert.strictEqual(passed, 0);
    assert.strictEqual(ui.record.textContent, '再錄一次');
    assert.strictEqual(ui.status.textContent, QuizRunner.YIFA_AFTER_STATUS);
    assert.strictEqual(ui.done.hidden, false);
    const hint = find(ui.playback, function (node) { return node.textContent === '重聽自己'; });
    const audio = find(ui.playback, function (node) { return node.tagName === 'AUDIO'; });
    assert.ok(hint);
    assert.ok(audio);
    assert.strictEqual(audio.controls, true);
    assert.notStrictEqual(audio.autoplay, true);
    hkt.advance(2000);
    click(ui.record);
    await flush();
    assert.strictEqual(ui.done.hidden, true);
    assert.strictEqual(ui.record.textContent, '停止錄音');
    assert.strictEqual(calls.length, 0);
    const armed = clock.pending(5000);
    assert.strictEqual(armed.length, 1);
    armed[0].fn();
    assert.strictEqual(calls.length, 0);
    assert.strictEqual(downloads.length, 0);
    assert.strictEqual(passed, 0);
    assert.strictEqual(ui.done.hidden, false);
    assert.strictEqual(ui.record.textContent, '再錄一次');
    hkt.advance(3000);
    click(ui.done);
    assert.strictEqual(passed, 1);
    await flush();
    assert.strictEqual(calls.length, 1);
    assert.strictEqual(downloads.length, 0);
    assert.strictEqual(calls[0].url, QuizRunner.Q34_COMPLETION_RELAY_URL);
    assert.strictEqual(calls[0].init.method, 'POST');
    assert.strictEqual(calls[0].init.credentials, 'omit');
    assert.deepStrictEqual(calls[0].init.headers, { 'Content-Type': 'application/json' });
    const payload = JSON.parse(calls[0].init.body);
    assert.deepStrictEqual(Object.keys(payload).sort(), [
      'audio', 'chunk', 'filename', 'mime', 'objective', 'prompt', 'q_number', 'quiz_id', 'time_hkt', 'user',
    ]);
    assert.strictEqual(payload.filename, 'Q35_極く_20261207-153047_HKT.webm');
    assert.ok(payload.filename.indexOf('極之') === -1);
    assert.ok(payload.filename.indexOf('Q35_') === 0);
    assert.strictEqual(payload.chunk, NAME);
    assert.strictEqual(payload.prompt, NAME);
    assert.strictEqual(payload.q_number, 'Q35');
    assert.strictEqual(payload.objective, 'name_to_spoken_target');
    assert.strictEqual(payload.quiz_id, 'name-to-spoken-target-goku-v1');
    assert.strictEqual(payload.time_hkt, '20261207-153050 HKT');
    assert.strictEqual(payload.user, 'learner@example.com');
    assert.ok(!Object.prototype.hasOwnProperty.call(payload, 'yifa'));
    assert.strictEqual(Buffer.from(payload.audio, 'base64').toString(), 'take-2');
    const runner = read('js/quiz-runner.js');
    assert.strictEqual(runner.split(QuizRunner.Q34_COMPLETION_RELAY_URL).length - 1, 1);
    assert.ok(runner.indexOf('唔會儲存') !== -1);
    assert.ok(visibleText(rootNode).indexOf('唔會儲存') === -1);
  } finally {
    hkt.restore();
    clock.restore();
    delete global.Sync;
    delete global.fetch;
  }
});

test('the nine reviewed Names stay on disk and off the group queue', function () {
  const items = [
    { quiz_id: 'name-to-spoken-target-semai-v1', chunkId: 2, name: '狭い', lexicon_url: 'https://app.notion.com/p/4113b2a729568195b739e623221b64b0' },
    { quiz_id: 'name-to-spoken-target-rojino-v1', chunkId: 3, name: '路地の', lexicon_url: 'https://app.notion.com/p/4113b2a7295681daace3d1a56dd787f0' },
    { quiz_id: 'name-to-spoken-target-okuni-v1', chunkId: 4, name: '奥に', lexicon_url: 'https://app.notion.com/p/4113b2a72956811aa620f1f59068f62e' },
    { quiz_id: 'name-to-spoken-target-hissorito-v1', chunkId: 5, name: 'ひっそりと', lexicon_url: 'https://app.notion.com/p/4113b2a72956817d895dfd65c90a82c0' },
    { quiz_id: 'name-to-spoken-target-aru-v1', chunkId: 6, name: 'ある', lexicon_url: 'https://app.notion.com/p/4013b2a7295681cd8108c4b3a4e31651' },
    { quiz_id: 'name-to-spoken-target-misede-v1', chunkId: 7, name: '店で', lexicon_url: 'https://app.notion.com/p/4113b2a7295681fc82e7db3a956d5a23' },
    { quiz_id: 'name-to-spoken-target-sukoshidemo-v1', chunkId: 8, name: '少しでも', lexicon_url: 'https://app.notion.com/p/4113b2a729568100b594fb53133171bd' },
    { quiz_id: 'name-to-spoken-target-kiwonukuto-v1', chunkId: 9, name: '気を抜くと', lexicon_url: 'https://app.notion.com/p/4113b2a72956813fb844f2a62cf4fb82' },
    { quiz_id: 'name-to-spoken-target-miotoshiteshimau-v1', chunkId: 10, name: '見落としてしまう', lexicon_url: 'https://app.notion.com/p/4113b2a72956817ea597c2437d7dcac9' },
  ];
  const manifest = JSON.parse(read('data/manifest.json'));
  const groups = JSON.parse(read('data/groups.json'));
  const goku = loadQuiz();
  installDom();
  items.forEach(function (item) {
    const rel = 'data/quizzes/' + item.quiz_id + '.json';
    const raw = read(rel);
    const quiz = JSON.parse(raw);
    const chunk = groups.groups[0].chunks[item.chunkId - 1];
    assert.strictEqual(chunk.id, item.chunkId);
    assert.strictEqual(chunk.text, item.name);
    assert.strictEqual(quiz.quiz_id, item.quiz_id);
    assert.strictEqual(quiz.objective, 'name_to_spoken_target');
    assert.strictEqual(quiz.q_number, 'Q35');
    assert.strictEqual(quiz.level, 1);
    assert.strictEqual(quiz.variant, 1);
    assert.strictEqual(quiz.sentence, SENTENCE);
    assert.strictEqual(quiz.chunk.id, item.chunkId);
    assert.strictEqual(quiz.chunk.text, item.name);
    assert.strictEqual(quiz.chunk.name, item.name);
    assert.strictEqual(quiz.chunk.spoken_target, item.name);
    assert.strictEqual(quiz.chunk.lexicon_url, item.lexicon_url);
    assert.strictEqual(quiz.pages[0].instruction, INSTRUCTION);
    assert.strictEqual(quiz.pages[0].prompt_label, LABEL);
    assert.strictEqual(quiz.runtime_rules.instruction, INSTRUCTION);
    assert.strictEqual(quiz.runtime_rules.prompt_shows, 'chunk_name_only');
    assert.strictEqual(
      quiz.recording_retention.filename_pattern,
      'Q35_{chunk_name}_{yyyyMMdd-HHmmss}_HKT.{ext}'
    );
    assert.deepStrictEqual(quiz.runtime_rules, goku.runtime_rules);
    assert.deepStrictEqual(quiz.pages, goku.pages);
    assert.deepStrictEqual(quiz.recording_ui, goku.recording_ui);
    assert.deepStrictEqual(quiz.recording_retention, goku.recording_retention);
    assert.ok(raw.indexOf('\uFE0F') === -1, item.quiz_id);
    assert.ok(raw.indexOf('極之') === -1, item.quiz_id);
    assert.ok(raw.indexOf('極其') === -1, item.quiz_id);
    assert.ok(!Object.prototype.hasOwnProperty.call(quiz, 'yifa_short_name_pool'));
    assert.ok(!Object.prototype.hasOwnProperty.call(quiz, 'status'));
    assert.ok(!Object.prototype.hasOwnProperty.call(quiz, '_notes'));
    assert.ok(fs.existsSync(path.join(root, rel)));
    assert.ok(!manifest.quizzes.some(function (row) {
      return row.quiz_id === item.quiz_id || row.file === rel;
    }));
    const rootNode = document.createElement('div');
    QuizRunner.run(quiz, rootNode, { onPass: function () {} });
    const ui = uiOf(rootNode);
    assert.strictEqual(ui.label.textContent, LABEL);
    assert.strictEqual(ui.prompt.textContent, item.name);
    assert.strictEqual(ui.prompt.className, 'prompt yifa-prompt');
    assert.strictEqual(ui.instruction.textContent, INSTRUCTION);
    assert.deepStrictEqual(codePoints(ui.instruction.textContent), INSTRUCTION_CPS);
    assert.strictEqual(ui.step.textContent, HEADING + ' · Level 1 · 步驟 1/1');
    assert.strictEqual(ui.step.textContent.indexOf('name_to_spoken_target'), -1);
    const page = visibleText(rootNode);
    assert.ok(page.indexOf(SENTENCE) === -1, item.name);
    assert.ok(page.indexOf('極く') === -1, item.name);
    assert.ok(page.indexOf('譯法') === -1, item.name);
    assert.ok(page.indexOf('諧音') === -1, item.name);
    assert.ok(page.indexOf(QuizRunner.YIFA_HK_FLAG) === -1, item.name);
    assert.ok(!find(rootNode, function (node) { return node.tagName === 'AUDIO'; }));
    assert.ok(!find(rootNode, function (node) { return node.textContent === '！'; }));
    assert.strictEqual(
      QuizRunner.yifaRecordingFilename({
        qNumber: 'Q35',
        chunkName: item.name,
        shortName: '極之',
        nameOnly: true,
        at: Date.parse('2026-12-07T05:17:00.000Z'),
        ext: 'webm',
      }),
      'Q35_' + item.name + '_20261207-131700_HKT.webm'
    );
  });
  assert.strictEqual(manifest.quizzes.filter(function (row) {
    return row.objective === 'name_to_spoken_target';
  }).length, 0);
  items.forEach(function (item) {
    assert.ok(fs.existsSync(path.join(root, 'data/quizzes/' + item.quiz_id + '.json')));
  });
});

test('a wrong quiz id still lets 完成 pass without posting', async function () {
  installDom();
  installRecorder();
  const calls = [];
  global.fetch = function (url, init) {
    calls.push({ url: url, init: init });
    return Promise.resolve({ ok: true });
  };
  const quiz = loadQuiz();
  quiz.quiz_id = 'not-a-name-quiz';
  const rootNode = document.createElement('div');
  let passed = 0;
  QuizRunner.run(quiz, rootNode, { onPass: function () { passed += 1; } });
  const ui = uiOf(rootNode);
  click(ui.record);
  await flush();
  click(ui.record);
  click(ui.done);
  await flush();
  assert.strictEqual(passed, 1);
  assert.strictEqual(calls.length, 0);
  delete global.fetch;
});

function finish() {
  if (failed.length) {
    console.error(failed.length + ' failed');
    process.exit(1);
  }
  console.log('all name-to-spoken-target tests passed');
}

runQueue().then(finish, function (err) {
  console.error(err && err.stack ? err.stack : err);
  process.exit(1);
});
