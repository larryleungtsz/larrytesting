/**
 * Q34 yifa_to_spoken_target for 極く on the test site.
 * One page, one drawn short name. The take stays in the page player.
 * 完成 posts the last take. Stop, auto-stop, and retake do not download or post.
 * The JSON, runner, and relay stay. The practice manifest does not register
 * this quiz, so goku-semai-roji does not serve it. Q31 and Q32 stay out too.
 * This quiz is not Q15.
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
const INSTRUCTION_LINE_1 = '請讀出上面\u261D\u{1F3FB}呢個意思嘅日文';
const INSTRUCTION_LINE_2 = '可以\u3A52感嘆號睇番呢個字嘅日文';
const INSTRUCTION = INSTRUCTION_LINE_1 + '\n' + INSTRUCTION_LINE_2;
const INSTRUCTION_LINE_1_CPS = [
  0x8acb, 0x8b80, 0x51fa, 0x4e0a, 0x9762, 0x261d, 0x1f3fb,
  0x5462, 0x500b, 0x610f, 0x601d, 0x5605, 0x65e5, 0x6587,
];
const INSTRUCTION_LINE_2_CPS = [
  0x53ef, 0x4ee5, 0x3a52, 0x611f, 0x5606, 0x865f, 0x7747, 0x756a,
  0x5462, 0x500b, 0x5b57, 0x5605, 0x65e5, 0x6587,
];

function codePoints(text) {
  return Array.from(String(text)).map(function (ch) { return ch.codePointAt(0); });
}

function loadQuiz() {
  return JSON.parse(read('data/quizzes/yifa-to-spoken-target-goku-v1.json'));
}

function item(meta) {
  return { meta: meta };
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

function yifaUi(rootNode) {
  const box = byClass(rootNode, 'record-box');
  return {
    label: byClass(rootNode, 'yifa-sense-label'),
    prompt: find(rootNode, function (node) { return hasClass(node, 'yifa-prompt'); }),
    row: byClass(rootNode, 'yifa-instruction-row'),
    instruction: byClass(rootNode, 'yifa-instruction'),
    peek: find(rootNode, function (node) { return hasClass(node, 'yifa-name-peek'); }),
    reveal: byClass(rootNode, 'yifa-name-reveal'),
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

function assertSharedRecorderShape(ui) {
  assert.ok(ui.box);
  assert.strictEqual(ui.box.children.length, 3);
  assert.strictEqual(ui.box.children[0], ui.status);
  assert.strictEqual(ui.box.children[1], ui.record);
  assert.strictEqual(ui.box.children[2], ui.playback);
  assert.strictEqual(ui.record.tagName, 'BUTTON');
  assert.ok(ui.record.className === 'btn' || ui.record.className === 'btn btn-primary');
  assert.ok(!find(ui.box, function (node) { return hasClass(node, 'yifa-recording-spin'); }));
  assert.ok(!find(ui.box, function (node) { return hasClass(node, 'yifa-recording'); }));
  assert.strictEqual(findAll(ui.box, function (node) { return node.tagName === 'BUTTON'; }).length, 1);
}

function assertNoSavedCopy(text) {
  assert.ok(String(text).indexOf('唔會儲存') === -1, text);
  assert.ok(String(text).indexOf('可以照跟讀，然後完成。') === -1, text);
}

function assertDoneHidden(ui) {
  assert.ok(ui.done);
  assert.strictEqual(ui.done.hidden, true);
  assert.strictEqual(ui.done.className, 'btn btn-primary');
  assert.strictEqual(ui.done.textContent, '完成');
  assert.notStrictEqual(ui.done.textContent, '提交');
  assert.notStrictEqual(ui.done.textContent, '完成跟讀');
}

function assertDoneShown(ui) {
  assert.ok(ui.done);
  assert.strictEqual(ui.done.hidden, false);
  assert.strictEqual(ui.done.className, 'btn btn-primary');
  assert.strictEqual(ui.done.textContent, '完成');
  assert.strictEqual(ui.record.className, 'btn');
}

function assertIdleRecorder(ui) {
  assertSharedRecorderShape(ui);
  assert.strictEqual(ui.record.textContent, '開始錄音');
  assert.strictEqual(ui.record.className, 'btn btn-primary');
  assert.strictEqual(ui.status.className, 'record-status');
  assert.strictEqual(ui.status.textContent, '錄完唔會評分。撳「完成」之後會寄去分析。');
  assert.strictEqual(ui.status.textContent, QuizRunner.YIFA_IDLE_STATUS);
  assertNoSavedCopy(ui.status.textContent);
  assert.strictEqual(ui.playback.children.length, 0);
  assertDoneHidden(ui);
}

function assertRecordingControls(ui) {
  assertSharedRecorderShape(ui);
  assert.strictEqual(ui.record.textContent, '停止錄音');
  assert.strictEqual(ui.record.className, 'btn btn-primary');
  assert.strictEqual(ui.status.textContent, '錄音中…');
  assert.strictEqual(ui.status.textContent, QuizRunner.YIFA_RECORDING_STATUS);
  assertNoSavedCopy(ui.status.textContent);
  assert.strictEqual(ui.playback.children.length, 0);
  assertDoneHidden(ui);
}

function assertPlayback(ui) {
  assertSharedRecorderShape(ui);
  assert.strictEqual(ui.record.textContent, '再錄一次');
  assert.strictEqual(ui.status.textContent, '可以重聽自己。撳「完成」之後會寄去分析，唔會評分。');
  assert.strictEqual(ui.status.textContent, QuizRunner.YIFA_AFTER_STATUS);
  assertNoSavedCopy(ui.status.textContent);
  const hint = find(ui.playback, function (node) { return node.textContent === '重聽自己'; });
  const audio = find(ui.playback, function (node) { return node.tagName === 'AUDIO'; });
  assert.ok(hint);
  assert.strictEqual(hint.className, 'hint');
  assert.ok(audio);
  assert.strictEqual(audio.controls, true);
  assert.ok(audio.src);
  assert.strictEqual(ui.playback.children[0], hint);
  assert.strictEqual(ui.playback.children[1], audio);
  assert.strictEqual(ui.playback.children.length, 2);
  assertDoneShown(ui);
}

function assertPeekClosed(rootNode, ui) {
  assert.strictEqual(ui.reveal.hidden, true);
  assert.strictEqual(ui.reveal.textContent, '');
  assert.strictEqual(ui.reveal.children.length, 0);
  assert.strictEqual(ui.peek.getAttribute('aria-expanded'), 'false');
  const page = visibleText(rootNode);
  assert.ok(page.indexOf(NAME) === -1, page);
  assert.ok(page.indexOf(QuizRunner.YIFA_JP_FLAG) === -1, page);
  assert.ok(ui.peek.textContent.indexOf(NAME) === -1);
  assert.ok(JSON.stringify(ui.peek.attributes).indexOf(NAME) === -1);
}

function assertPeekOpen(ui, name) {
  assert.strictEqual(ui.reveal.hidden, false);
  assert.strictEqual(ui.reveal.children.length, 3);
  assert.strictEqual(ui.reveal.children[0].className, 'yifa-lang-label');
  assert.strictEqual(ui.reveal.children[0].textContent, QuizRunner.YIFA_JP_LABEL);
  assert.strictEqual(ui.reveal.children[1].className, 'yifa-lang-flag');
  assert.strictEqual(ui.reveal.children[1].textContent, QuizRunner.YIFA_JP_FLAG);
  assert.strictEqual(ui.reveal.children[2].className, 'yifa-name-writing');
  assert.strictEqual(ui.reveal.children[2].textContent, name);
  assert.notStrictEqual(ui.reveal.children[2], ui.prompt);
  assert.ok(ui.peek.textContent.indexOf(name) === -1);
}

function assertNoAudio(rootNode) {
  assert.ok(!find(rootNode, function (node) { return node.tagName === 'AUDIO'; }));
  assert.ok(!find(document.body, function (node) { return node.tagName === 'AUDIO'; }));
}

function flush() {
  return new Promise(function (resolve) { setImmediate(resolve); });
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
    timers: timers,
    restore: function () {
      global.setTimeout = origSet;
      global.clearTimeout = origClear;
    },
    pending: function (ms) {
      return timers.filter(function (entry) { return entry.ms === ms && !entry.cleared; });
    },
  };
}

function installRecorder() {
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
        getUserMedia: function () {
          return Promise.resolve({
            getTracks: function () { return [{ stop: function () {} }]; },
          });
        },
      },
    },
  });
  if (typeof URL.createObjectURL !== 'function') {
    URL.createObjectURL = function () { return 'blob:q34-take'; };
  }
  if (typeof URL.revokeObjectURL !== 'function') {
    URL.revokeObjectURL = function () {};
  }
}

test('the shipped Q34 quiz keeps the confirmed sense pool and stays off Q15', function () {
  const quiz = loadQuiz();
  const raw = read('data/quizzes/yifa-to-spoken-target-goku-v1.json');
  const manifest = JSON.parse(read('data/manifest.json'));
  const schedule = JSON.parse(read('data/schedule.json'));
  const groups = JSON.parse(read('data/groups.json'));
  assert.strictEqual(quiz.quiz_id, 'yifa-to-spoken-target-goku-v1');
  assert.strictEqual(quiz.objective, 'yifa_to_spoken_target');
  assert.notStrictEqual(quiz.objective, 'mother_to_target_language');
  assert.strictEqual(quiz.q_number, 'Q34');
  assert.strictEqual(quiz.not_written_to_chunk_quiz_objectives, true);
  assert.strictEqual(quiz.level, 1);
  assert.strictEqual(quiz.variant, 1);
  assert.strictEqual(quiz.total_pages, 1);
  assert.strictEqual(quiz.sentence, SENTENCE);
  assert.strictEqual(quiz.sentence, groups.groups[0].sentence);
  assert.strictEqual(quiz.chunk.id, 1);
  assert.strictEqual(quiz.chunk.text, NAME);
  assert.strictEqual(quiz.chunk.name, NAME);
  assert.strictEqual(groups.groups[0].chunks[0].text, NAME);
  assert.deepStrictEqual(quiz.yifa_short_name_pool, POOL);
  assert.deepStrictEqual(quiz.excluded_yifa, ['好']);
  assert.strictEqual(quiz.confirmed_senses.length, 1);
  assert.strictEqual(quiz.confirmed_senses[0].sense_id, 'S1');
  assert.deepStrictEqual(quiz.confirmed_senses[0].yifa_short_name_pool, POOL);
  assert.strictEqual(quiz.runtime_rules.prompt_shows, 'drawn_yifa_short_name_only');
  assert.strictEqual(quiz.runtime_rules.instruction, INSTRUCTION);
  assert.deepStrictEqual(codePoints(INSTRUCTION_LINE_1), INSTRUCTION_LINE_1_CPS);
  assert.deepStrictEqual(codePoints(INSTRUCTION_LINE_2), INSTRUCTION_LINE_2_CPS);
  assert.strictEqual(INSTRUCTION.indexOf(String.fromCodePoint(0x1F446)), -1);
  assert.strictEqual(INSTRUCTION.indexOf('\u64EC'), -1);
  assert.strictEqual(INSTRUCTION.indexOf('\u64B3'), -1);
  assert.strictEqual(INSTRUCTION.indexOf('着番'), -1);
  assert.strictEqual(INSTRUCTION.indexOf('睇返'), -1);
  assert.ok(INSTRUCTION.indexOf('睇番') !== -1);
  assert.strictEqual(quiz.runtime_rules.name_peek, 'exclamation_circle_toggles_chunk_name_only');
  assert.ok(quiz.runtime_rules.do_not_show_on_prompt.indexOf('name') !== -1);
  assert.ok(quiz.runtime_rules.do_not_show_on_prompt.indexOf('instruction_sentence') === -1);
  assert.strictEqual(QuizRunner.YIFA_RECORD_INSTRUCTION, INSTRUCTION);
  assert.strictEqual(QuizRunner.YIFA_RECORD_INSTRUCTION, quiz.runtime_rules.instruction);
  assert.strictEqual(QuizRunner.YIFA_STEP_LABEL, HEADING);
  assert.strictEqual(QuizRunner.YIFA_PEEK_MARK, '！');
  assert.notStrictEqual(QuizRunner.YIFA_PEEK_MARK, 'i');
  assert.strictEqual(quiz.runtime_rules.independent_of_q15, true);
  assert.strictEqual(quiz.runtime_rules.autoplay, false);
  assert.strictEqual(quiz.runtime_rules.play_audio_on_prompt, false);
  assert.strictEqual(quiz.runtime_rules.play_official_chunk_audio_after_recording, false);
  assert.strictEqual(quiz.runtime_rules.show_name, false);
  assert.strictEqual(quiz.runtime_rules.show_name_after_recording, false);
  assert.strictEqual(quiz.runtime_rules.self_check, false);
  assert.strictEqual(quiz.runtime_rules.asr, false);
  assert.strictEqual(quiz.runtime_rules.scoring, false);
  assert.strictEqual(quiz.runtime_rules.on_recording_complete, 'replay_only_no_download_no_post_no_feedback_no_name_no_official_audio');
  assert.strictEqual(quiz.recording_retention.destination, 'relay_on_done_no_local_download');
  assert.strictEqual(quiz.recording_retention.do_not_upload_to_test_site, true);
  assert.strictEqual(quiz.recording_retention.timezone, 'Asia/Hong_Kong');
  assert.strictEqual(
    quiz.recording_retention.filename_pattern,
    'Q34_{chunk_name}_{drawn_yifa_short_name}_{yyyyMMdd-HHmmss}_HKT.{ext}'
  );
  assert.ok(raw.indexOf('mother_to_target_language') === -1);
  assert.ok(!Object.prototype.hasOwnProperty.call(quiz, 'slides'));
  assert.strictEqual(manifest.quizzes.length, 2);
  assert.ok(manifest.quizzes.some(function (meta) {
    return meta.quiz_id === 'q59-goku-passage-yifa-to-yue-example-v1' && meta.objective === 'passage_yifa_to_yue_example';
  }));
  assert.ok(fs.existsSync(path.join(root, 'data/quizzes/pronunciation-contrast-aru-v1.json')));
  assert.ok(!manifest.quizzes.some(function (meta) {
    return meta.quiz_id === 'pronunciation-contrast-aru-v1' || meta.objective === 'pronunciation_contrast';
  }));
  assert.ok(fs.existsSync(path.join(root, 'data/quizzes/yifa-to-spoken-target-goku-v1.json')));
  assert.ok(!manifest.quizzes.some(function (meta) {
    return meta.quiz_id === quiz.quiz_id ||
      meta.objective === 'yifa_to_spoken_target' ||
      meta.file === 'data/quizzes/yifa-to-spoken-target-goku-v1.json';
  }));
  assert.ok(!manifest.quizzes.some(function (meta) {
    return meta.objective === 'handwriting_shadowing' ||
      meta.objective === 'form_familiarity' ||
      meta.objective === 'mother_to_target_language' ||
      String(meta.quiz_id).indexOf('handwriting-roji-') === 0 ||
      String(meta.quiz_id).indexOf('form-familiarity-') === 0;
  }));
  assert.deepStrictEqual(schedule.chunk_schedule.yifa_to_spoken_target, ['T01']);
  assert.ok(!schedule.passage_schedule.yifa_to_spoken_target);
  assert.ok(!schedule.sentence_schedule.yifa_to_spoken_target);
  const now = Date.parse('2026-12-07T04:00:00.000Z');
  assert.deepStrictEqual(Schedule.dueStages({
    objective: 'yifa_to_spoken_target',
    kind: 'chunk',
    schedule: schedule,
    chunkState: { stageIndex: 0, lastCompletedAt: null },
    completedStages: [],
    now: now,
    admitted: true,
    skipped: false,
  }), ['T01']);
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
  assert.strictEqual(QuizRunner.drawYifaShortName(quiz, function () { return 0; }), '極之');
  assert.strictEqual(QuizRunner.drawYifaShortName(quiz, function () { return 0.25; }), '極');
  assert.strictEqual(QuizRunner.drawYifaShortName(quiz, function () { return 0.5; }), '極其');
  assert.strictEqual(QuizRunner.drawYifaShortName(quiz, function () { return 0.99; }), '非常');
  const polluted = {
    excluded_yifa: ['好'],
    confirmed_senses: [{
      sense_id: 'S1',
      yifa_short_name_pool: ['好', '極之', '好'],
    }],
  };
  assert.strictEqual(QuizRunner.drawYifaShortName(polluted, function () { return 0; }), '極之');
  assert.strictEqual(QuizRunner.drawYifaShortName(polluted, function () { return 0.99; }), '極之');
  const twoSenses = {
    excluded_yifa: ['好'],
    confirmed_senses: [
      { sense_id: 'S1', yifa_short_name_pool: ['極之', '極'] },
      { sense_id: 'S2', yifa_short_name_pool: ['好', '非常'] },
    ],
  };
  const picks = [];
  QuizRunner.drawYifaShortName(twoSenses, function () {
    picks.push('rand');
    return picks.length === 1 ? 0 : 0.99;
  });
  assert.strictEqual(picks.length, 2);
  let n = 0;
  assert.strictEqual(QuizRunner.drawYifaShortName(twoSenses, function () {
    n += 1;
    return n === 1 ? 0.99 : 0;
  }), '非常');
  const slides = QuizRunner.yifaToSpokenSlides(quiz);
  assert.strictEqual(slides.length, 1);
  assert.strictEqual(slides[0].type, 'yifa_prompt_and_record');
  assert.strictEqual(slides[0].show_name, false);
  assert.strictEqual(slides[0].show_name_after_recording, false);
  assert.strictEqual(slides[0].autoplay, false);
  assert.strictEqual(slides[0].self_check, false);
  assert.strictEqual(slides[0].scoring, false);
  assert.ok(!slides[0].instruction);
  assert.ok(POOL.indexOf(slides[0].prompt) !== -1);
});

test('the relay filename uses the chunk name, the drawn short name, and Hong Kong time', function () {
  const at = new Date('2026-12-07T07:30:45.000Z');
  assert.strictEqual(QuizRunner.formatHktStamp(at), '20261207-153045');
  assert.strictEqual(QuizRunner.formatHktStamp(new Date('2026-12-06T16:00:00.000Z')), '20261207-000000');
  assert.strictEqual(QuizRunner.formatHktStamp(new Date('2026-12-07T15:59:59.000Z')), '20261207-235959');
  assert.strictEqual(QuizRunner.recordingExtension('audio/webm;codecs=opus'), 'webm');
  assert.strictEqual(QuizRunner.recordingExtension('audio/mp4'), 'mp4');
  assert.strictEqual(
    QuizRunner.yifaRecordingFilename({
      qNumber: 'Q34',
      chunkName: NAME,
      shortName: '極其',
      at: at,
      mimeType: 'audio/webm;codecs=opus',
    }),
    'Q34_極く_極其_20261207-153045_HKT.webm'
  );
  assert.strictEqual(
    QuizRunner.yifaRecordingFilename({
      qNumber: 'Q34',
      chunkName: NAME,
      shortName: '極',
      at: at,
      mimeType: 'audio/mp4',
    }),
    'Q34_極く_極_20261207-153045_HKT.mp4'
  );
});

test('same-chunk order puts Q34 before Q33 without moving other kinds, levels, or chunks', function () {
  assert.deepStrictEqual(Schedule.OBJECTIVE_PRACTICE_ORDER, [
    'yifa_to_mixed_sentence_pick',
    'mixed_sentence_to_yifa_classification',
    'yifa_to_yue_example',
    'yifa_to_spoken_target',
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
  ]);
  assert.ok(Schedule.compareObjectives('yifa_to_spoken_target', 'pronunciation_contrast') < 0);
  assert.ok(Schedule.compareObjectives('pronunciation_contrast', 'yifa_to_spoken_target') > 0);
  assert.ok('pronunciation_contrast'.localeCompare('yifa_to_spoken_target') < 0);
  assert.strictEqual(
    Schedule.compareObjectives('input_method', 'form_familiarity'),
    'input_method'.localeCompare('form_familiarity')
  );
  assert.strictEqual(
    Schedule.compareObjectives('input_method', 'yifa_to_spoken_target'),
    'input_method'.localeCompare('yifa_to_spoken_target')
  );
  assert.strictEqual(
    Schedule.compareObjectives('pronunciation_contrast', 'youglish_listen'),
    'pronunciation_contrast'.localeCompare('youglish_listen')
  );
  assert.strictEqual(
    Schedule.compareObjectives('mother_to_target_language', 'yifa_to_spoken_target'),
    'mother_to_target_language'.localeCompare('yifa_to_spoken_target')
  );
  const sameChunk = [
    item({ quiz_id: 'pronunciation-contrast-goku-v1', objective: 'pronunciation_contrast', kind: 'chunk', level: 1, chunk_id: 1 }),
    item({ quiz_id: 'yifa-to-spoken-target-goku-v1', objective: 'yifa_to_spoken_target', kind: 'chunk', level: 1, chunk_id: 1 }),
  ];
  sameChunk.sort(Schedule.compareDueQueueItems);
  assert.deepStrictEqual(sameChunk.map(function (row) { return row.meta.quiz_id; }), [
    'yifa-to-spoken-target-goku-v1',
    'pronunciation-contrast-goku-v1',
  ]);
  const acrossChunks = [
    item({ quiz_id: 'q33-c2', objective: 'pronunciation_contrast', kind: 'chunk', level: 1, chunk_id: 2 }),
    item({ quiz_id: 'q34-c1', objective: 'yifa_to_spoken_target', kind: 'chunk', level: 1, chunk_id: 1 }),
    item({ quiz_id: 'q33-c1', objective: 'pronunciation_contrast', kind: 'chunk', level: 1, chunk_id: 1 }),
    item({ quiz_id: 'later-level', objective: 'input_method', kind: 'chunk', level: 2, chunk_id: 1 }),
  ];
  acrossChunks.sort(Schedule.compareDueQueueItems);
  assert.deepStrictEqual(acrossChunks.map(function (row) { return row.meta.quiz_id; }), [
    'q34-c1',
    'q33-c1',
    'q33-c2',
    'later-level',
  ]);
  const kinds = [
    item({ quiz_id: 'passage-z', objective: 'whole_sentence_listening', kind: 'passage', level: 1, chunk_id: 1 }),
    item({ quiz_id: 'sentence-b', objective: 'sentence_listen_to_l1', kind: 'sentence', sentence_id: 's2' }),
    item({ quiz_id: 'sentence-a', objective: 'sentence_shadowing_125', kind: 'sentence', sentence_id: 's1' }),
    item({ quiz_id: 'chunk-a', objective: 'youglish_listen', kind: 'chunk', level: 1, chunk_id: 3 }),
  ];
  kinds.sort(Schedule.compareDueQueueItems);
  assert.deepStrictEqual(kinds.map(function (row) { return row.meta.quiz_id; }), [
    'chunk-a',
    'sentence-a',
    'sentence-b',
    'passage-z',
  ]);
  const manifest = JSON.parse(read('data/manifest.json'));
  const live = manifest.quizzes.map(function (meta) { return item(meta); });
  live.sort(Schedule.compareDueQueueItems);
  assert.deepStrictEqual(live.map(function (row) { return row.meta.quiz_id; }), ['q51-goku-yifa-to-meaning-object-link-v1', 'q59-goku-passage-yifa-to-yue-example-v1']);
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
    assert.ok(!manifest.quizzes.some(function (meta) { return meta.quiz_id === id; }), id);
  });
  assert.ok(!manifest.quizzes.some(function (meta) {
    return meta.objective === 'mixed_sentence_to_yifa_classification';
  }));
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
    assert.ok(!manifest.quizzes.some(function (meta) { return meta.quiz_id === id; }), id);
  });
  assert.ok(!manifest.quizzes.some(function (meta) {
    return meta.objective === 'yifa_to_mixed_sentence_pick';
  }));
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
      assert.ok(manifest.quizzes.some(function (meta) { return meta.quiz_id === id; }), id);
      return;
    }
    assert.ok(!manifest.quizzes.some(function (meta) { return meta.quiz_id === id; }), id);
  });
  assert.ok(manifest.quizzes.some(function (meta) {
    return meta.objective === 'passage_yifa_to_yue_example';
  }));
  assert.deepStrictEqual(manifest.quizzes.filter(function (meta) {
    return String(meta.quiz_id).indexOf('pronunciation-contrast-') === 0;
  }).map(function (meta) { return meta.quiz_id; }), []);
  assert.ok(!manifest.quizzes.some(function (meta) {
    return meta.objective === 'name_to_spoken_target' ||
      String(meta.quiz_id).indexOf('name-to-spoken-target-') === 0;
  }));
  assert.ok(!manifest.quizzes.some(function (meta) {
    return meta.quiz_id === 'yifa-to-spoken-target-goku-v1' ||
      meta.objective === 'yifa_to_spoken_target';
  }));
  const groupJs = read('js/group.js');
  assert.ok(groupJs.indexOf('Schedule.compareDueQueueItems') !== -1);
  assert.ok(groupJs.indexOf("(a.meta.objective || '').localeCompare") === -1);
  assert.ok(groupJs.indexOf('data/manifest.json?v=20261220q51on') !== -1);
  assert.ok(groupJs.indexOf('data/manifest.json?v=20261216q7step') === -1);
  assert.ok(groupJs.indexOf('20261209q39hear') === -1);
  assert.ok(groupJs.indexOf('data/manifest.json?v=20261208q37pickv2') === -1);
  assert.ok(groupJs.indexOf('data/manifest.json?v=20261208q37off') === -1);
  assert.ok(groupJs.indexOf('data/manifest.json?v=20261208q37nine') === -1);
  assert.ok(groupJs.indexOf('data/manifest.json?v=20261208q37goku') === -1);
  assert.ok(groupJs.indexOf('data/manifest.json?v=20261208aruq33') === -1);
  assert.ok(groupJs.indexOf('data/manifest.json?v=20261208q36off') === -1);
  assert.ok(groupJs.indexOf('data/manifest.json?v=20261208q33off') === -1);
  assert.ok(groupJs.indexOf('data/manifest.json?v=20261207q33kiwo') === -1);
  assert.ok(groupJs.indexOf('data/manifest.json?v=20261207q36') === -1);
  assert.ok(groupJs.indexOf('data/manifest.json?v=20261207q35nine') === -1);
  assert.ok(groupJs.indexOf('data/manifest.json?v=20261207q35name') === -1);
  assert.ok(groupJs.indexOf('data/manifest.json?v=20261207q34off') === -1);
  assert.ok(groupJs.indexOf('data/manifest.json?v=20261207q34goku') === -1);
  assert.ok(groupJs.indexOf(HEADING) !== -1);
  assert.ok(groupJs.indexOf("quiz.objective === 'yifa_to_spoken_target'") !== -1);
  assert.ok(read('js/app.js').indexOf('data/manifest.json?v=20261220q51on') !== -1);
  assert.ok(read('js/app.js').indexOf('data/manifest.json?v=20261216q7step') === -1);
  assert.ok(read('js/app.js').indexOf('20261209q39hear') === -1);
  assert.ok(read('js/app.js').indexOf('data/manifest.json?v=20261208q37pickv2') === -1);
  assert.ok(read('js/app.js').indexOf('data/manifest.json?v=20261208q37off') === -1);
  assert.ok(read('js/app.js').indexOf('data/manifest.json?v=20261208q37nine') === -1);
  assert.ok(read('js/app.js').indexOf('data/manifest.json?v=20261208q37goku') === -1);
  assert.ok(read('js/app.js').indexOf('data/manifest.json?v=20261208aruq33') === -1);
  assert.ok(read('js/app.js').indexOf('data/manifest.json?v=20261208q36off') === -1);
  assert.ok(read('js/app.js').indexOf('data/manifest.json?v=20261208q33off') === -1);
  assert.ok(read('js/app.js').indexOf('data/manifest.json?v=20261207q33kiwo') === -1);
  assert.ok(read('js/app.js').indexOf('data/manifest.json?v=20261207q36') === -1);
  assert.ok(read('js/app.js').indexOf('data/manifest.json?v=20261207q35nine') === -1);
  assert.ok(read('js/app.js').indexOf('data/manifest.json?v=20261207q35name') === -1);
  assert.ok(read('js/app.js').indexOf('data/manifest.json?v=20261207q34off') === -1);
  assert.ok(read('js/app.js').indexOf('data/manifest.json?v=20261207q34goku') === -1);
  assert.ok(read('index.html').indexOf('js/app.js?v=20261220q51on') !== -1);
  assert.ok(read('index.html').indexOf('js/app.js?v=20261216q7step') === -1);
  assert.ok(read('index.html').indexOf('20261209q39hear') === -1);
  assert.ok(read('index.html').indexOf('js/app.js?v=20261208q37pickv2') === -1);
  assert.ok(read('index.html').indexOf('js/app.js?v=20261208q37off') === -1);
  assert.ok(read('index.html').indexOf('js/app.js?v=20261208q37nine') === -1);
  assert.ok(read('index.html').indexOf('js/app.js?v=20261208q37goku') === -1);
  assert.ok(read('index.html').indexOf('js/app.js?v=20261208aruq33') === -1);
  assert.ok(read('index.html').indexOf('js/app.js?v=20261208q36off') === -1);
  assert.ok(read('index.html').indexOf('js/app.js?v=20261208q33off') === -1);
  assert.ok(read('index.html').indexOf('js/app.js?v=20261207q33kiwo') === -1);
  assert.ok(read('index.html').indexOf('js/app.js?v=20261207q36') === -1);
  assert.ok(read('index.html').indexOf('js/app.js?v=20261207q35nine') === -1);
  assert.ok(read('index.html').indexOf('js/app.js?v=20261207q35name') === -1);
  assert.ok(read('index.html').indexOf('js/app.js?v=20261207q34off') === -1);
  assert.ok(read('index.html').indexOf('js/app.js?v=20261207q34goku') === -1);
  assert.ok(read('group.html').indexOf('js/group.js?v=20261220q51on') !== -1);
  assert.ok(read('group.html').indexOf('js/group.js?v=20261216q7step') === -1);
  assert.ok(read('group.html').indexOf('20261209q39hear') === -1);
  assert.ok(read('group.html').indexOf('js/group.js?v=20261208q37pickv2') === -1);
  assert.ok(read('group.html').indexOf('js/group.js?v=20261208q37off') === -1);
  assert.ok(read('group.html').indexOf('js/group.js?v=20261208q37nine') === -1);
  assert.ok(read('group.html').indexOf('js/group.js?v=20261208q37goku') === -1);
  assert.ok(read('group.html').indexOf('js/group.js?v=20261208aruq33') === -1);
  assert.ok(read('group.html').indexOf('js/group.js?v=20261208q36off') === -1);
  assert.ok(read('group.html').indexOf('js/group.js?v=20261208q33off') === -1);
  assert.ok(read('group.html').indexOf('js/group.js?v=20261207q33kiwo') === -1);
  assert.ok(read('group.html').indexOf('js/group.js?v=20261207q36') === -1);
  assert.ok(read('group.html').indexOf('js/group.js?v=20261207q35nine') === -1);
  assert.ok(read('group.html').indexOf('js/group.js?v=20261207q35name') === -1);
  assert.ok(read('group.html').indexOf('js/group.js?v=20261207q34off') === -1);
  assert.ok(read('group.html').indexOf('js/group.js?v=20261207q34wait') === -1);
});

test('chunk catch-up returns one earlier label and does not revive a finished Q33', function () {
  const schedule = JSON.parse(read('data/schedule.json'));
  const now = Date.parse('2026-12-07T12:00:00+08:00');
  const atT1 = {
    stageIndex: Schedule.T1_STAGE_INDEX,
    lastCompletedAt: '2020-01-01T00:00:00.000Z',
  };
  const waitingAtT2 = {
    stageIndex: Schedule.T1_STAGE_INDEX + 1,
    lastCompletedAt: new Date(now).toISOString(),
  };
  const readyAtT2 = {
    stageIndex: Schedule.T1_STAGE_INDEX + 1,
    lastCompletedAt: '2020-01-01T00:00:00.000Z',
  };
  function due(objective, chunkState, completedStages, extra) {
    return Schedule.dueStages(Object.assign({
      objective: objective,
      kind: 'chunk',
      schedule: schedule,
      chunkState: chunkState,
      completedStages: completedStages,
      now: now,
      admitted: true,
      skipped: false,
    }, extra || {}));
  }
  assert.deepStrictEqual(due('yifa_to_spoken_target', { stageIndex: 0, lastCompletedAt: null }, []), ['T01']);
  assert.deepStrictEqual(due('yifa_to_spoken_target', atT1, []), ['T01']);
  assert.deepStrictEqual(due('yifa_to_spoken_target', readyAtT2, []), ['T01']);
  assert.deepStrictEqual(due('yifa_to_spoken_target', atT1, ['T01']), []);
  assert.deepStrictEqual(due('yifa_to_spoken_target', readyAtT2, ['T01']), []);
  assert.deepStrictEqual(due('pronunciation_contrast', atT1, ['T01']), []);
  assert.deepStrictEqual(due('pronunciation_contrast', readyAtT2, ['T01']), []);
  assert.deepStrictEqual(due('yifa_to_spoken_target', atT1, [], { skipped: true }), []);
  assert.deepStrictEqual(due('yifa_to_spoken_target', atT1, [], { admitted: false }), []);
  assert.deepStrictEqual(due('writing_shadowing', atT1, []), ['T01']);
  assert.deepStrictEqual(due('writing_shadowing', atT1, ['T01']), ['T02']);
  assert.deepStrictEqual(due('writing_shadowing', atT1, ['T01', 'T02', 'T03']), []);
  assert.deepStrictEqual(due('writing_shadowing', readyAtT2, ['T01', 'T02', 'T03']), ['T2']);
  assert.deepStrictEqual(due('writing_shadowing', waitingAtT2, ['T01', 'T02', 'T03']), []);
  assert.deepStrictEqual(due('writing_shadowing', waitingAtT2, []), ['T01']);
  assert.deepStrictEqual(Schedule.dueStages({
    objective: 'sentence_listen_to_l1',
    kind: 'sentence',
    schedule: schedule,
    sentenceUnitState: { stageIndex: 1, lastCompletedAt: '2020-01-01T00:00:00.000Z' },
    completedStages: [],
    now: now,
  }), ['T02']);
});

test('passing a waiting T01 catch-up does not advance the chunk cursor', function () {
  const store = Object.create(null);
  global.localStorage = {
    getItem: function (k) {
      return Object.prototype.hasOwnProperty.call(store, k) ? store[k] : null;
    },
    setItem: function (k, v) { store[k] = String(v); },
    removeItem: function (k) { delete store[k]; },
  };
  const Progress = require(path.join(root, 'js/progress.js'));
  Progress.resetAll();
  const schedule = JSON.parse(read('data/schedule.json'));
  const manifest = JSON.parse(read('data/manifest.json'));
  const now = Date.parse('2026-12-07T12:00:00+08:00');
  const nowIso = new Date(now).toISOString();
  const slug = 'goku-semai-roji';
  const groupJs = read('js/group.js');
  const afterPass = groupJs.slice(groupJs.indexOf('function afterPass'));
  assert.ok(afterPass.indexOf('Progress.markPassed(item.meta.quiz_id, item.dueStages, nowIso)') !== -1);
  assert.ok(afterPass.indexOf('Schedule.shouldAdvanceChunk(chunkState, nowMs, chunkHasDue(chunkId))') !== -1);
  assert.ok(afterPass.indexOf('if (!chunkHasDue(item.meta.chunk_id))') === -1);

  function seed(stageIndex, lastCompletedAt) {
    Progress.resetAll();
    const all = {
      quizzes: {
        'pronunciation-contrast-goku-v1': {
          completedStages: ['T01'],
          lastReviewedAt: lastCompletedAt,
        },
        'q59-goku-passage-yifa-to-yue-example-v1': {
          completedStages: ['T01'],
          lastReviewedAt: lastCompletedAt,
        },
        'name-to-spoken-target-goku-v1': {
          completedStages: ['T01'],
          lastReviewedAt: lastCompletedAt,
        },
        'q37-goku-mixed-classify-v1': {
          completedStages: ['T01'],
          lastReviewedAt: lastCompletedAt,
        },
        'q37-goku-mixed-pick-v2': {
          completedStages: ['T01'],
          lastReviewedAt: lastCompletedAt,
        },
        'q38-goku-yifa-grid-palace-v1': {
          completedStages: ['T01'],
          lastReviewedAt: lastCompletedAt,
        },
        'q39-cloze-speak-chunk-goku-v1': {
          completedStages: ['T01'],
          lastReviewedAt: lastCompletedAt,
        },
        'q40-goku-mixed-chunk-meaning-v1': {
          completedStages: ['T01'],
          lastReviewedAt: lastCompletedAt,
        },
        'q44-hear-tap-goku-v1': {
          completedStages: ['T01'],
          lastReviewedAt: lastCompletedAt,
        },
        'q9-goku-type3-v1': {
          completedStages: ['T01'],
          lastReviewedAt: lastCompletedAt,
        },
        'shadow-05-roji-1-v1': {
          completedStages: ['T01', 'T02', 'T03', 'T1'],
          lastReviewedAt: lastCompletedAt,
        },
        'q49-goku-sounding-mnemonic-to-combined-image-v1': {
          completedStages: ['T01'],
          lastReviewedAt: lastCompletedAt,
        },
        'q50-goku-combined-image-to-meaning-object-v1': {
          completedStages: ['T01'],
          lastReviewedAt: lastCompletedAt,
        },
        'q51-goku-yifa-to-meaning-object-link-v1': {
          completedStages: ['T01'],
          lastReviewedAt: lastCompletedAt,
        },
        'q52-goku-sounding-short-to-sounding-split-link-v1': {
          completedStages: ['T01'],
          lastReviewedAt: lastCompletedAt,
        },
        'q53-goku-sounding-object-description-to-sounding-split-v1': {
          completedStages: ['T01'],
          lastReviewedAt: lastCompletedAt,
        },
        'q54-goku-sounding-mnemonic-to-spoken-japanese-v1': {
          completedStages: ['T01'],
          lastReviewedAt: lastCompletedAt,
        },
        'q55-goku-combined-image-to-sounding-short-bubbles-v1': {
          completedStages: ['T01'],
          lastReviewedAt: lastCompletedAt,
        },
        'q56-goku-listen-sounding-pieces-combined-image-v1': {
          completedStages: ['T01'],
          lastReviewedAt: lastCompletedAt,
        },
        'q57-goku-combined-image-to-sounding-object-v1': {
          completedStages: ['T01'],
          lastReviewedAt: lastCompletedAt,
        },
        'q59-goku-passage-yifa-to-yue-example-v1': {
          completedStages: ['T01'],
          lastReviewedAt: lastCompletedAt,
        },
      },
      chunks: {
        'goku-semai-roji:1': {
          stageIndex: stageIndex,
          lastCompletedAt: lastCompletedAt,
          updatedAt: lastCompletedAt,
        },
      },
      passages: {},
      sentences: {},
      sentenceUnits: {},
    };
    global.localStorage.setItem(Progress.KEY, JSON.stringify(all));
  }

  function completedMap() {
    const quizzes = JSON.parse(global.localStorage.getItem(Progress.KEY)).quizzes;
    const out = {};
    Object.keys(quizzes).forEach(function (id) {
      out[id] = quizzes[id].completedStages || [];
    });
    return out;
  }

  function chunkStillDue(chunkState) {
    const done = completedMap();
    return manifest.quizzes.some(function (meta) {
      if (meta.kind !== 'chunk' || meta.chunk_id !== 1) return false;
      return Schedule.dueStages({
        objective: meta.objective,
        kind: meta.kind,
        schedule: schedule,
        chunkState: chunkState,
        completedStages: done[meta.quiz_id] || [],
        now: now,
        admitted: true,
        skipped: false,
      }).length > 0;
    });
  }

  function passCatchUp() {
    const before = Progress.getChunk(slug, 1);
    const due = Schedule.dueStages({
      objective: 'yifa_to_spoken_target',
      kind: 'chunk',
      schedule: schedule,
      chunkState: before,
      completedStages: completedMap()['yifa-to-spoken-target-goku-v1'] || [],
      now: now,
      admitted: true,
      skipped: false,
    });
    assert.deepStrictEqual(due, ['T01']);
    // Q45, Q9, Q44, Q43, Q42, Q41, Q39, and Q40 stay off the practice manifest.
    // This fixture has already finished shadow-05-roji-1 through T1 and the
    // live Q49, Q50, and Q51 on chunk 1, so chunk 1 has nothing due. Q38, Q37 pick,
    // classify Q37, Q33 極く, Q34, Q35, and Q36 stay out too. The objective
    // schedule above still returns T01 for the unregistered Q34 quiz.
    assert.strictEqual(chunkStillDue(before), false);
    assert.ok(fs.existsSync(path.join(root, 'data/quizzes/q43-concept-bubbles-goku-v1.json')));
    assert.ok(!manifest.quizzes.some(function (meta) {
      return meta.quiz_id === 'q43-concept-bubbles-goku-v1' ||
        meta.objective === 'concept_bubbles';
    }));
    assert.ok(fs.existsSync(path.join(root, 'data/quizzes/q42-sounding-to-sounding-mnemonic-goku-v1.json')));
    assert.ok(!manifest.quizzes.some(function (meta) {
      return meta.quiz_id === 'q42-sounding-to-sounding-mnemonic-goku-v1' ||
        meta.objective === 'sounding_to_sounding_mnemonic';
    }));
    assert.ok(fs.existsSync(path.join(root, 'data/quizzes/q41-sounding-to-meaning-goku-v1.json')));
    assert.ok(!manifest.quizzes.some(function (meta) {
      return meta.quiz_id === 'q41-sounding-to-meaning-goku-v1' ||
        meta.objective === 'sounding_to_meaning';
    }));
    Progress.markPassed('yifa-to-spoken-target-goku-v1', due, nowIso);
    const marked = Progress.getQuiz('yifa-to-spoken-target-goku-v1');
    assert.ok(marked.completedStages.indexOf('T01') !== -1);
    const state = Progress.getChunk(slug, 1);
    const stillDue = chunkStillDue(state);
    assert.strictEqual(stillDue, false);
    assert.deepStrictEqual(Schedule.dueStages({
      objective: 'yifa_to_spoken_target',
      kind: 'chunk',
      schedule: schedule,
      chunkState: state,
      completedStages: marked.completedStages,
      now: now,
      admitted: true,
    }), []);
    assert.deepStrictEqual(Schedule.dueStages({
      objective: 'pronunciation_contrast',
      kind: 'chunk',
      schedule: schedule,
      chunkState: state,
      completedStages: ['T01'],
      now: now,
      admitted: true,
    }), []);
    if (Schedule.shouldAdvanceChunk(state, now, stillDue)) {
      Progress.advanceChunk(slug, 1, nowIso, { id: 1, text: '極く', already_introduced: true });
    }
    return { before: before, after: Progress.getChunk(slug, 1) };
  }

  const waitingAt = new Date(now - 60 * 1000).toISOString();
  seed(Schedule.T1_STAGE_INDEX, waitingAt);
  const held = JSON.parse(global.localStorage.getItem(Progress.KEY));
  delete held.quizzes['name-to-spoken-target-goku-v1'];
  global.localStorage.setItem(Progress.KEY, JSON.stringify(held));
  assert.strictEqual(chunkStillDue(Progress.getChunk(slug, 1)), false);
  [Schedule.T1_STAGE_INDEX, Schedule.T1_STAGE_INDEX + 1].forEach(function (stageIndex) {
    seed(stageIndex, waitingAt);
    const result = passCatchUp();
    assert.strictEqual(Schedule.isChunkStageReady(result.before, now), false, 'stage ' + stageIndex);
    assert.strictEqual(Schedule.shouldAdvanceChunk(result.before, now, false), false);
    assert.strictEqual(result.after.stageIndex, stageIndex);
    assert.strictEqual(result.after.lastCompletedAt, waitingAt);
  });

  const readyAt = '2020-01-01T00:00:00.000Z';
  seed(Schedule.T1_STAGE_INDEX, readyAt);
  const ready = Progress.getChunk(slug, 1);
  assert.strictEqual(Schedule.isChunkStageReady(ready, now), true);
  assert.strictEqual(Schedule.shouldAdvanceChunk(ready, now, true), false);
  const advanced = passCatchUp();
  assert.strictEqual(advanced.after.stageIndex, Schedule.T1_STAGE_INDEX + 1);
  assert.strictEqual(advanced.after.lastCompletedAt, nowIso);
  assert.strictEqual(Schedule.shouldAdvanceChunk({ stageIndex: 0, lastCompletedAt: null }, now, false), true);
  assert.strictEqual(Schedule.shouldAdvanceChunk({ stageIndex: 0, lastCompletedAt: null }, now, true), false);
});

test('a browser without a recorder stays on the short name and does not pass', function () {
  installDom();
  global.MediaRecorder = undefined;
  Object.defineProperty(global, 'navigator', {
    configurable: true,
    writable: true,
    value: {},
  });
  const quiz = loadQuiz();
  const rootNode = document.createElement('div');
  let passed = 0;
  const prevRandom = Math.random;
  Math.random = function () { return 0.5; };
  try {
    QuizRunner.run(quiz, rootNode, { onPass: function () { passed += 1; } });
    const ui = yifaUi(rootNode);
    assert.strictEqual(ui.label.textContent, QuizRunner.YIFA_SENSE_LABEL);
    assert.strictEqual(ui.prompt.textContent, '極其');
    assert.notStrictEqual(ui.prompt, ui.label);
    assert.strictEqual(ui.step.textContent, HEADING + ' · Level 1 · 步驟 1/1');
    assert.ok(ui.step.textContent.indexOf('yifa_to_spoken_target') === -1);
    assertIdleRecorder(ui);
    click(ui.done);
    assert.strictEqual(passed, 0);
    click(ui.record);
    assert.strictEqual(passed, 0);
    assert.strictEqual(ui.status.textContent, '呢個瀏覽器未支援錄音。');
    assert.strictEqual(ui.record.textContent, '開始錄音');
    assert.strictEqual(ui.record.className, 'btn btn-primary');
    assertDoneHidden(ui);
    assertNoSavedCopy(ui.status.textContent);
    click(ui.done);
    assert.strictEqual(passed, 0);
    assertPeekClosed(rootNode, ui);
    const page = visibleText(rootNode);
    assert.ok(page.indexOf(NAME) === -1, page);
    assert.ok(page.indexOf(SENTENCE) === -1, page);
    assert.ok(page.indexOf('好') === -1, page);
    assertNoAudio(rootNode);
  } finally {
    Math.random = prevRandom;
  }
});

test('the page shows only the drawn short name, keeps the take for replay, and does not reveal the Name', async function () {
  installDom();
  installRecorder();
  const downloads = [];
  const uploads = [];
  const origAppend = document.body.appendChild;
  document.body.appendChild = function (child) {
    if (child && child.download) downloads.push(child.download);
    return origAppend.call(this, child);
  };
  global.fetch = function () {
    uploads.push('fetch');
    throw new Error('upload');
  };
  global.XMLHttpRequest = function () {
    uploads.push('xhr');
  };
  const quiz = loadQuiz();
  const rootNode = document.createElement('div');
  let passed = 0;
  const prevRandom = Math.random;
  Math.random = function () { return 0; };
  try {
    QuizRunner.run(quiz, rootNode, {
      onPass: function () { passed += 1; },
      context: {
        groupTitle: SENTENCE,
        groupSlug: 'goku-semai-roji',
        kind: 'chunk',
        chunkId: 1,
        chunkText: NAME,
      },
    });
    const lines = QuizRunner.reportLines(quiz, {
      groupTitle: SENTENCE,
      groupSlug: 'goku-semai-roji',
      kind: 'chunk',
      chunkId: 1,
      chunkText: NAME,
    });
    assert.strictEqual(lines[0].value, HEADING + '（yifa_to_spoken_target）');
    const report = QuizRunner.formatReport(quiz, {
      groupTitle: SENTENCE,
      groupSlug: 'goku-semai-roji',
      kind: 'chunk',
      chunkId: 1,
      chunkText: NAME,
    });
    assert.ok(report.indexOf(NAME) === -1, report);
    assert.ok(report.indexOf(SENTENCE) === -1, report);
    assert.ok(report.indexOf('好') === -1, report);
    const ui = yifaUi(rootNode);
    assert.ok(ui.prompt);
    assert.strictEqual(ui.label.textContent, QuizRunner.YIFA_SENSE_LABEL);
    assert.strictEqual(ui.label.textContent, QuizRunner.YIFA_HK_FLAG + ' 譯法');
    assert.strictEqual(ui.prompt.textContent, '極之');
    assert.notStrictEqual(ui.prompt.textContent, ui.label.textContent);
    assert.ok(ui.prompt.textContent.indexOf('中文譯法') === -1);
    assert.strictEqual(ui.prompt.className, 'prompt yifa-prompt');
    assert.strictEqual(ui.step.textContent, HEADING + ' · Level 1 · 步驟 1/1');
    assert.ok(ui.step.textContent.indexOf('yifa_to_spoken_target') === -1, ui.step.textContent);
    assert.ok(ui.step.textContent.indexOf('譬法') === -1, ui.step.textContent);
    assert.ok(ui.step.textContent.indexOf('譭法') === -1, ui.step.textContent);
    assert.strictEqual(ui.instruction.textContent, INSTRUCTION);
    assert.deepStrictEqual(ui.instruction.textContent.split('\n'), [INSTRUCTION_LINE_1, INSTRUCTION_LINE_2]);
    assert.strictEqual(ui.instruction.parentNode, ui.row);
    assert.strictEqual(ui.peek.parentNode, ui.row);
    assert.notStrictEqual(ui.peek.parentNode, ui.prompt);
    assert.ok(!find(ui.prompt, function (node) { return hasClass(node, 'yifa-name-peek'); }));
    assert.strictEqual(ui.row.children[0], ui.instruction);
    assert.strictEqual(ui.row.children[1], ui.peek);
    assert.strictEqual(ui.peek.textContent, '！');
    assertPeekClosed(rootNode, ui);
    assertIdleRecorder(ui);
    assert.ok(!find(rootNode, function (node) { return node.className === 'instruction'; }));
    assert.ok(!find(rootNode, function (node) { return node.className.indexOf('gloss') !== -1; }));
    assert.ok(!find(rootNode, function (node) { return node.className === 'self-check'; }));
    assertNoAudio(rootNode);
    assert.ok(!find(rootNode, function (node) { return node.textContent === '完成跟讀'; }));
    assert.ok(!find(rootNode, function (node) { return node.textContent === '正確！'; }));
    let page = visibleText(rootNode);
    assert.ok(page.indexOf(NAME) === -1, page);
    assert.ok(page.indexOf(SENTENCE) === -1, page);
    assert.ok(page.indexOf('好') === -1, page);
    assert.ok(page.indexOf('程度極高') === -1, page);
    assert.ok(page.indexOf('極之') !== -1);
    assert.ok(page.indexOf(QuizRunner.YIFA_SENSE_LABEL) !== -1);
    assert.ok(page.indexOf('中文譯法') === -1, page);
    assert.ok(page.indexOf(QuizRunner.YIFA_JP_FLAG) === -1, page);
    assert.ok(page.indexOf(INSTRUCTION_LINE_1) !== -1);
    assert.ok(page.indexOf(INSTRUCTION_LINE_2) !== -1);
    assert.ok(page.indexOf('錄低呢個字嘅日文') === -1);
    assert.ok(page.indexOf('譬法') === -1, page);
    assert.ok(page.indexOf('譭法') === -1, page);
    assert.strictEqual(passed, 0);
    assert.strictEqual(downloads.length, 0);
    click(ui.done);
    assert.strictEqual(passed, 0);
    assert.strictEqual(downloads.length, 0);
    click(ui.record);
    await flush();
    assert.strictEqual(passed, 0);
    assertRecordingControls(ui);
    assert.strictEqual(ui.step.textContent, HEADING + ' · Level 1 · 步驟 1/1');
    assertNoAudio(rootNode);
    assertPeekClosed(rootNode, ui);
    click(ui.record);
    assert.strictEqual(passed, 0);
    assert.strictEqual(downloads.length, 0);
    assert.strictEqual(uploads.length, 0);
    assertPlayback(ui);
    assertPeekClosed(rootNode, ui);
    page = visibleText(rootNode) + visibleText(document.body);
    assert.ok(page.indexOf(NAME) === -1, page);
    assert.ok(page.indexOf('Q34_') === -1, page);
    assert.ok(page.indexOf('.webm') === -1, page);
    assert.ok(page.indexOf('正確') === -1, page);
    assert.ok(page.indexOf('重聽自己') !== -1, page);
    assert.ok(page.indexOf('唔會儲存') === -1, page);
    const ownAudio = find(ui.playback, function (node) { return node.tagName === 'AUDIO'; });
    assert.ok(ownAudio);
    assert.ok(String(ownAudio.src).indexOf('blob:') === 0, ownAudio.src);
    click(ui.record);
    await flush();
    assert.strictEqual(passed, 0);
    assertRecordingControls(ui);
    click(ui.done);
    assert.strictEqual(passed, 0);
    assert.strictEqual(ui.done.hidden, true);
    assertNoAudio(rootNode);
    assertPeekClosed(rootNode, ui);
    click(ui.record);
    assert.strictEqual(passed, 0);
    assert.strictEqual(downloads.length, 0);
    assert.strictEqual(uploads.length, 0);
    assertPlayback(ui);
    click(ui.done);
    assert.strictEqual(passed, 1);
    click(ui.done);
    assert.strictEqual(passed, 1);
    const feedback = find(rootNode, function (node) {
      return node.className && node.className.indexOf('quiz-feedback') !== -1;
    });
    assert.strictEqual(feedback.textContent, '');
    await flush();
    assert.strictEqual(uploads.length, 1);
    assert.strictEqual(downloads.length, 0);
  } finally {
    Math.random = prevRandom;
    delete global.fetch;
    delete global.XMLHttpRequest;
  }
});

test('the exclamation circle reveals only the chunk Name, and stopping does not show it', async function () {
  installDom();
  installRecorder();
  let audioBuilds = 0;
  const origCreate = document.createElement;
  document.createElement = function (tag) {
    if (String(tag).toLowerCase() === 'audio') audioBuilds += 1;
    return origCreate(tag);
  };
  let mediaCalls = 0;
  const origGet = global.navigator.mediaDevices.getUserMedia;
  global.navigator.mediaDevices.getUserMedia = function () {
    mediaCalls += 1;
    return origGet();
  };
  const downloads = [];
  const origAppend = document.body.appendChild;
  document.body.appendChild = function (child) {
    if (child && child.download) downloads.push(child.download);
    return origAppend.call(this, child);
  };
  global.fetch = function () { return Promise.resolve({ ok: true, status: 200 }); };
  const quiz = loadQuiz();
  const rootNode = document.createElement('div');
  let passed = 0;
  const prevRandom = Math.random;
  Math.random = function () { return 0.99; };
  try {
    QuizRunner.run(quiz, rootNode, { onPass: function () { passed += 1; } });
    const ui = yifaUi(rootNode);
    const body = byClass(rootNode, 'quiz-body');
    assert.deepStrictEqual(body.children.slice(0, 6).map(function (node) {
      return node.className;
    }), [
      'yifa-sense-label',
      'prompt yifa-prompt',
      'yifa-instruction-row',
      'yifa-name-reveal',
      'record-box',
      'btn btn-primary',
    ]);
    assert.strictEqual(body.children[0].textContent, QuizRunner.YIFA_SENSE_LABEL);
    assert.strictEqual(body.children[5].textContent, '完成');
    assert.strictEqual(body.children[5].hidden, true);
    assert.strictEqual(ui.prompt.textContent, '非常');
    assert.strictEqual(ui.instruction.textContent, QuizRunner.YIFA_RECORD_INSTRUCTION);
    assert.notStrictEqual(ui.reveal.parentNode, ui.row);
    assert.notStrictEqual(ui.reveal.parentNode, ui.prompt);
    assertPeekClosed(rootNode, ui);
    assert.strictEqual(ui.peek.disabled, false);
    assert.strictEqual(ui.peek.hidden, false);
    click(ui.peek);
    assert.strictEqual(passed, 0);
    assert.strictEqual(mediaCalls, 0);
    assert.strictEqual(audioBuilds, 0);
    assert.strictEqual(downloads.length, 0);
    assertPeekOpen(ui, NAME);
    assert.strictEqual(ui.peek.getAttribute('aria-expanded'), 'true');
    assert.strictEqual(ui.peek.textContent, '！');
    assert.ok(ui.peek.textContent.indexOf('i') === -1);
    assert.ok(ui.peek.textContent.indexOf(NAME) === -1);
    assertIdleRecorder(ui);
    assertNoAudio(rootNode);
    const openPage = visibleText(rootNode);
    assert.ok(openPage.indexOf(NAME) !== -1);
    assert.ok(openPage.indexOf(QuizRunner.YIFA_JP_FLAG) !== -1, openPage);
    assert.ok(openPage.indexOf(QuizRunner.YIFA_JP_LABEL) !== -1, openPage);
    assert.ok(openPage.indexOf(SENTENCE) === -1, openPage);
    assert.ok(openPage.indexOf('程度極高') === -1, openPage);
    click(ui.peek);
    assertPeekClosed(rootNode, ui);
    click(ui.record);
    await flush();
    assert.strictEqual(mediaCalls, 1);
    assertRecordingControls(ui);
    assert.strictEqual(ui.peek.hidden, false);
    assert.strictEqual(ui.peek.disabled, false);
    assertPeekClosed(rootNode, ui);
    click(ui.peek);
    assert.strictEqual(mediaCalls, 1);
    assert.strictEqual(audioBuilds, 0);
    assertPeekOpen(ui, NAME);
    assert.strictEqual(passed, 0);
    click(ui.peek);
    assertPeekClosed(rootNode, ui);
    click(ui.record);
    assert.strictEqual(passed, 0);
    assert.strictEqual(downloads.length, 0);
    assertPlayback(ui);
    assertPeekClosed(rootNode, ui);
    assert.strictEqual(audioBuilds, 1);
    assert.strictEqual(ui.step.textContent, HEADING + ' · Level 1 · 步驟 1/1');
    assert.ok(ui.step.textContent.indexOf('yifa_to_spoken_target') === -1);
    click(ui.peek);
    assertPeekOpen(ui, NAME);
    assert.strictEqual(passed, 0);
    assert.strictEqual(mediaCalls, 1);
    assert.strictEqual(audioBuilds, 1);
    assertPlayback(ui);
    click(ui.peek);
    assertPeekClosed(rootNode, ui);
    assertPlayback(ui);
    click(ui.done);
    assert.strictEqual(passed, 1);
    await flush();
  } finally {
    Math.random = prevRandom;
    delete global.fetch;
  }
});

test('a denied microphone keeps 開始錄音 and 未開到咪。, and 跳過 leaves without posting', async function () {
  installDom();
  installRecorder();
  global.navigator.mediaDevices.getUserMedia = function () {
    return Promise.reject(new Error('denied'));
  };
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
  const manifest = JSON.parse(read('data/manifest.json'));
  assert.ok(!manifest.quizzes.some(function (meta) {
    return meta.quiz_id === 'yifa-to-spoken-target-goku-v1' ||
      meta.objective === 'yifa_to_spoken_target';
  }));
  const prevRandom = Math.random;
  Math.random = function () { return 0.25; };
  try {
    QuizRunner.run(quiz, rootNode, {
      onPass: function () { passed += 1; },
      onSkip: function () { skipped += 1; },
    });
    const ui = yifaUi(rootNode);
    assert.strictEqual(ui.label.textContent, QuizRunner.YIFA_SENSE_LABEL);
    assert.strictEqual(ui.prompt.textContent, '極');
    assert.ok(ui.prompt.textContent.indexOf('中文譯法') === -1);
    assert.strictEqual(ui.instruction.textContent, INSTRUCTION);
    assert.deepStrictEqual(ui.instruction.textContent.split('\n'), [INSTRUCTION_LINE_1, INSTRUCTION_LINE_2]);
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
    assert.ok(ui.status.textContent.indexOf('可以照跟讀，然後完成。') === -1);
    assertNoSavedCopy(ui.status.textContent);
    assert.strictEqual(ui.record.textContent, '開始錄音');
    assert.strictEqual(ui.record.className, 'btn btn-primary');
    assertDoneHidden(ui);
    click(ui.done);
    assert.strictEqual(passed, 0);
    assert.strictEqual(skipped, 0);
    assertPeekClosed(rootNode, ui);
    assert.strictEqual(ui.peek.hidden, false);
    assertNoAudio(rootNode);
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
    assertPeekClosed(rootNode, ui);
    assert.strictEqual(ui.status.textContent, '未開到咪。');
    const page = visibleText(rootNode);
    assert.ok(page.indexOf(NAME) === -1, page);
  } finally {
    Math.random = prevRandom;
    document.body.appendChild = origAppend;
    delete global.fetch;
  }
});

test('a finished take brings 完成 into view, and leaving returns to the top', async function () {
  installDom();
  installRecorder();
  global.fetch = function () { return Promise.resolve({ ok: true, status: 200 }); };
  const quiz = loadQuiz();
  const rootNode = document.createElement('div');
  let passed = 0;
  let nearest = 0;
  let top = null;
  const prevRandom = Math.random;
  Math.random = function () { return 0.25; };
  try {
    QuizRunner.run(quiz, rootNode, { onPass: function () { passed += 1; } });
    const ui = yifaUi(rootNode);
    ui.done.scrollIntoView = function (opts) {
      nearest += 1;
      assert.deepStrictEqual(opts, { block: 'nearest', inline: 'nearest' });
    };
    global.scrollTo = function (x, y) { top = [x, y]; };
    click(ui.record);
    await flush();
    assert.strictEqual(nearest, 0);
    click(ui.record);
    assert.strictEqual(nearest, 1);
    assert.strictEqual(passed, 0);
    assertPlayback(ui);
    click(ui.done);
    assert.strictEqual(passed, 1);
    assert.deepStrictEqual(top, [0, 0]);
    await flush();
  } finally {
    Math.random = prevRandom;
    delete global.scrollTo;
    delete global.fetch;
  }
});

test('other quizzes still show the English objective id on the step line', function () {
  installDom();
  const rootNode = document.createElement('div');
  QuizRunner.run({
    objective: 'story_select_image',
    level: 1,
    quiz_id: 'step-line-guard',
    slides: [{ type: 'prompt', text: '圖' }],
  }, rootNode, { onPass: function () {} });
  const step = byClass(rootNode, 'quiz-status');
  assert.strictEqual(step.textContent, 'story_select_image · Level 1 · 步驟 1/1');
  assert.ok(!byClass(rootNode, 'yifa-instruction'));
  assert.ok(!find(rootNode, function (node) { return hasClass(node, 'yifa-name-peek'); }));
});

test('a Q34 take stops at 5 seconds and counts as a completed take', async function () {
  installDom();
  installRecorder();
  const clock = installTimerCapture();
  const downloads = [];
  const uploads = [];
  const origAppend = document.body.appendChild;
  document.body.appendChild = function (child) {
    if (child && child.download) downloads.push(child.download);
    return origAppend.call(this, child);
  };
  global.fetch = function () {
    uploads.push('fetch');
    throw new Error('upload');
  };
  const quiz = loadQuiz();
  const rootNode = document.createElement('div');
  let passed = 0;
  const prevRandom = Math.random;
  Math.random = function () { return 0; };
  try {
    QuizRunner.run(quiz, rootNode, { onPass: function () { passed += 1; } });
    const ui = yifaUi(rootNode);
    assert.strictEqual(QuizRunner.YIFA_MAX_RECORDING_MS, 5000);
    assert.strictEqual(ui.instruction.textContent, INSTRUCTION);
    click(ui.record);
    await flush();
    assertRecordingControls(ui);
    assert.strictEqual(clock.pending(QuizRunner.YIFA_MAX_RECORDING_MS).length, 1);
    assert.strictEqual(downloads.length, 0);
    assert.strictEqual(passed, 0);
    clock.pending(QuizRunner.YIFA_MAX_RECORDING_MS)[0].fn();
    assert.strictEqual(clock.pending(QuizRunner.YIFA_MAX_RECORDING_MS).length, 0);
    assertPlayback(ui);
    assert.strictEqual(downloads.length, 0);
    assert.strictEqual(uploads.length, 0);
    assertPeekClosed(rootNode, ui);
    assert.strictEqual(passed, 0);
    click(ui.record);
    await flush();
    assert.strictEqual(passed, 0);
    assertRecordingControls(ui);
    const armed = clock.pending(QuizRunner.YIFA_MAX_RECORDING_MS);
    assert.strictEqual(armed.length, 1);
    click(ui.record);
    assert.strictEqual(armed[0].cleared, true);
    assertPlayback(ui);
    assert.strictEqual(downloads.length, 0);
    armed[0].fn();
    assert.strictEqual(downloads.length, 0);
    assert.strictEqual(passed, 0);
    assertPlayback(ui);
    click(ui.done);
    assert.strictEqual(passed, 1);
    click(ui.done);
    assert.strictEqual(passed, 1);
    await flush();
    assert.strictEqual(uploads.length, 1);
  } finally {
    Math.random = prevRandom;
    clock.restore();
    delete global.fetch;
  }
});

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

function installTakePayloads() {
  let n = 0;
  global.MediaRecorder.prototype.stop = function () {
    this.state = 'inactive';
    n += 1;
    const blob = new Blob(['take-' + n], { type: 'audio/webm' });
    if (this.ondataavailable) this.ondataavailable({ data: blob });
    if (this.onstop) this.onstop();
  };
}

test('完成 posts only the last completed take; stop, auto-stop, and retake do not download or post', async function () {
  installDom();
  installRecorder();
  installTakePayloads();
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
  global.Sync = {
    currentUser: function () { return 'learner@example.com'; },
  };
  const quiz = loadQuiz();
  const rootNode = document.createElement('div');
  let passed = 0;
  const prevRandom = Math.random;
  Math.random = function () { return 0; };
  try {
    QuizRunner.run(quiz, rootNode, { onPass: function () { passed += 1; } });
    const ui = yifaUi(rootNode);
    click(ui.done);
    await flush();
    assert.strictEqual(passed, 0);
    assert.strictEqual(calls.length, 0);
    assert.strictEqual(downloads.length, 0);

    click(ui.record);
    await flush();
    click(ui.record);
    assert.strictEqual(downloads.length, 0);
    assert.strictEqual(calls.length, 0);
    assert.strictEqual(passed, 0);

    hkt.advance(2000);
    click(ui.record);
    await flush();
    assertRecordingControls(ui);
    assert.strictEqual(calls.length, 0);
    const armed = clock.pending(QuizRunner.YIFA_MAX_RECORDING_MS);
    assert.strictEqual(armed.length, 1);
    armed[0].fn();
    assert.strictEqual(downloads.length, 0);
    assert.strictEqual(calls.length, 0);
    assert.strictEqual(passed, 0);
    assert.strictEqual(ui.record.textContent, '再錄一次');

    hkt.advance(3000);
    click(ui.done);
    assert.strictEqual(passed, 1);
    const feedback = find(rootNode, function (node) {
      return node.className && node.className.indexOf('quiz-feedback') !== -1;
    });
    assert.strictEqual(feedback.textContent, '');
    assert.ok(feedback.className.indexOf('bad') === -1);
    await flush();
    assert.strictEqual(calls.length, 1);
    assert.strictEqual(calls[0].url, 'https://q34-test-site-relay.larrytesting.workers.dev');
    assert.strictEqual(calls[0].url, QuizRunner.Q34_COMPLETION_RELAY_URL);
    assert.strictEqual(calls[0].init.method, 'POST');
    assert.strictEqual(calls[0].init.credentials, 'omit');
    assert.deepStrictEqual(calls[0].init.headers, { 'Content-Type': 'application/json' });
    assert.ok(!Object.prototype.hasOwnProperty.call(calls[0].init.headers, 'Authorization'));
    const payload = JSON.parse(calls[0].init.body);
    assert.deepStrictEqual(Object.keys(payload).sort(), [
      'audio', 'chunk', 'filename', 'mime', 'quiz_id', 'time_hkt', 'user', 'yifa',
    ]);
    assert.strictEqual(payload.filename, 'Q34_極く_極之_20261207-153047_HKT.webm');
    assert.notStrictEqual(payload.filename, 'Q34_極く_極之_20261207-153045_HKT.webm');
    assert.ok(payload.filename.indexOf('Q34_') === 0);
    assert.strictEqual(payload.chunk, NAME);
    assert.strictEqual(payload.yifa, '極之');
    assert.strictEqual(payload.quiz_id, 'yifa-to-spoken-target-goku-v1');
    assert.strictEqual(payload.time_hkt, '20261207-153050 HKT');
    assert.strictEqual(payload.mime, 'audio/webm;codecs=opus');
    assert.strictEqual(payload.user, 'learner@example.com');
    assert.ok(payload.audio.indexOf('data:') !== 0);
    assert.strictEqual(Buffer.from(payload.audio, 'base64').toString(), 'take-2');
    assert.strictEqual(payload.audio, Buffer.from('take-2').toString('base64'));
    click(ui.done);
    await flush();
    assert.strictEqual(passed, 1);
    assert.strictEqual(calls.length, 1);
    assert.strictEqual(downloads.length, 0);
  } finally {
    Math.random = prevRandom;
    hkt.restore();
    clock.restore();
    delete global.Sync;
    delete global.fetch;
  }
});

test('a failed relay, a blank user, or the wrong quiz id still lets 完成 pass', async function () {
  installDom();
  installRecorder();
  const downloads = [];
  const calls = [];
  let bodyReads = 0;
  const origAppend = document.body.appendChild;
  document.body.appendChild = function (child) {
    if (child && child.download) downloads.push(child.download);
    return origAppend.call(this, child);
  };
  function armFetch(impl) {
    calls.length = 0;
    bodyReads = 0;
    global.fetch = function (url, init) {
      calls.push({ url: url, init: init });
      return impl(url, init);
    };
  }
  async function finishOne(quiz, user) {
    const rootNode = document.createElement('div');
    let passed = 0;
    if (user === undefined) delete global.Sync;
    else global.Sync = { currentUser: user };
    QuizRunner.run(quiz, rootNode, { onPass: function () { passed += 1; } });
    const ui = yifaUi(rootNode);
    click(ui.record);
    await flush();
    click(ui.record);
    assert.strictEqual(calls.length, 0);
    assert.strictEqual(ui.status.textContent, QuizRunner.YIFA_AFTER_STATUS);
    click(ui.done);
    const passedNow = passed;
    const feedback = find(rootNode, function (node) {
      return node.className && node.className.indexOf('quiz-feedback') !== -1;
    });
    await flush();
    return { passed: passedNow, feedback: feedback, status: ui.status, ui: ui };
  }
  const prevRandom = Math.random;
  Math.random = function () { return 0.25; };
  try {
    armFetch(function () {
      return Promise.resolve({
        ok: false,
        status: 502,
        text: function () {
          bodyReads += 1;
          return Promise.resolve('secret-relay-body');
        },
        json: function () {
          bodyReads += 1;
          return Promise.resolve({ error: 'secret' });
        },
      });
    });
    const httpFail = await finishOne(loadQuiz(), function () { return '  '; });
    assert.strictEqual(httpFail.passed, 1);
    assert.strictEqual(calls.length, 1);
    assert.strictEqual(bodyReads, 0);
    assert.strictEqual(httpFail.feedback.textContent, '');
    assert.ok(httpFail.feedback.className.indexOf('bad') === -1);
    assert.strictEqual(httpFail.status.textContent, QuizRunner.YIFA_AFTER_STATUS);
    const omitted = JSON.parse(calls[0].init.body);
    assert.ok(!Object.prototype.hasOwnProperty.call(omitted, 'user'));
    assert.strictEqual(omitted.yifa, '極');
    assert.strictEqual(omitted.chunk, NAME);

    armFetch(function () { return Promise.reject(new Error('network down')); });
    const offline = await finishOne(loadQuiz(), function () { throw new Error('session'); });
    assert.strictEqual(offline.passed, 1);
    assert.strictEqual(calls.length, 1);
    assert.strictEqual(offline.feedback.textContent, '');
    await flush();
    assert.strictEqual(offline.feedback.textContent, '');

    armFetch(function () { throw new Error('upload'); });
    const thrown = await finishOne(loadQuiz(), undefined);
    assert.strictEqual(thrown.passed, 1);
    assert.strictEqual(calls.length, 1);
    assert.strictEqual(thrown.feedback.textContent, '');
    const noUser = JSON.parse(calls[0].init.body);
    assert.ok(!Object.prototype.hasOwnProperty.call(noUser, 'user'));

    const other = loadQuiz();
    other.quiz_id = 'not-a-yifa-quiz';
    armFetch(function () { return Promise.resolve({ ok: true }); });
    const skipped = await finishOne(other, function () { return 'learner@example.com'; });
    assert.strictEqual(skipped.passed, 1);
    assert.strictEqual(calls.length, 0);
    assert.strictEqual(downloads.length, 0);
  } finally {
    Math.random = prevRandom;
    delete global.Sync;
    delete global.fetch;
  }
});

test('the peek stays a circle, Q34 uses the shared recorder, and cache params changed', function () {
  const css = read('css/app.css');
  const runner = read('js/quiz-runner.js');
  const peekCss = css.match(/\.yifa-name-peek\s*\{([^}]*)\}/);
  assert.ok(peekCss, 'peek rule exists');
  assert.ok(/border-radius:\s*50%/.test(peekCss[1]), 'peek is circular');
  assert.ok(/width:\s*1\.6rem/.test(peekCss[1]), 'peek is smaller');
  assert.ok(/height:\s*1\.6rem/.test(peekCss[1]));
  assert.ok(/min-width:\s*1\.6rem/.test(peekCss[1]));
  assert.ok(/min-height:\s*1\.6rem/.test(peekCss[1]));
  assert.ok(!/width:\s*2\.4rem/.test(peekCss[1]));
  assert.ok(/\.yifa-instruction\s*\{[^}]*white-space:\s*pre-line/.test(css), 'instruction keeps the two lines');
  assert.ok(/\.yifa-sense-label\s*\{[^}]*font-size:\s*1\.05rem/.test(css));
  assert.ok(/\.yifa-prompt\s*\{[^}]*font-size:\s*2rem/.test(css));
  const writingCss = css.match(/\.yifa-name-writing\s*\{([^}]*)\}/);
  assert.ok(writingCss, 'peeked Japanese has its own size');
  assert.ok(/font-size:\s*1\.15rem/.test(writingCss[1]));
  assert.ok(!/font-size:\s*1\.8rem/.test(css));
  assert.ok(!/font-size:\s*2rem/.test(writingCss[1]));
  assert.ok(/\.yifa-name-reveal\s*\{[^}]*font-size:\s*1\.05rem/.test(css));
  assert.ok(/\.btn\[hidden\]\s*\{[^}]*display:\s*none\s*!important/.test(css));
  assert.ok(css.indexOf('yifa-recording-spin') === -1);
  assert.ok(css.indexOf('yifa-recorder') === -1);
  assert.ok(css.indexOf('yifa-instruction-row') !== -1);
  assert.ok(css.indexOf('.record-box') !== -1);
  assert.ok(css.indexOf('.record-status') !== -1);
  assert.ok(css.indexOf('.record-playback') !== -1);
  assert.deepStrictEqual(codePoints(QuizRunner.YIFA_HK_FLAG), [0x1F1ED, 0x1F1F0]);
  assert.deepStrictEqual(codePoints(QuizRunner.YIFA_JP_FLAG), [0x1F1EF, 0x1F1F5]);
  assert.strictEqual(QuizRunner.YIFA_JP_LABEL, '日文');
  assert.strictEqual(QuizRunner.YIFA_SENSE_LABEL, QuizRunner.YIFA_HK_FLAG + ' 譯法');
  assert.strictEqual(QuizRunner.YIFA_SENSE_LABEL.indexOf('中文譯法'), -1);
  assert.strictEqual(runner.indexOf('中文譯法'), -1);
  assert.strictEqual(QuizRunner.YIFA_IDLE_STATUS, '錄完唔會評分。撳「完成」之後會寄去分析。');
  assert.strictEqual(QuizRunner.YIFA_RECORDING_STATUS, '錄音中…');
  assert.strictEqual(QuizRunner.YIFA_AFTER_STATUS, '可以重聽自己。撳「完成」之後會寄去分析，唔會評分。');
  assert.strictEqual(QuizRunner.YIFA_IDLE_STATUS.indexOf('撲'), -1);
  assert.strictEqual(QuizRunner.YIFA_AFTER_STATUS.indexOf('撲'), -1);
  assert.strictEqual(QuizRunner.YIFA_IDLE_STATUS.indexOf('唔會儲存'), -1);
  assert.strictEqual(QuizRunner.YIFA_AFTER_STATUS.indexOf('唔會儲存'), -1);
  assert.ok(runner.indexOf('triggerLocalDownload') === -1);
  assert.ok(runner.indexOf('mountYifaDownloadRecorder') === -1);
  assert.ok(runner.indexOf('.download') === -1);
  assert.ok(runner.indexOf('錄完會下載到呢部機') === -1);
  assert.ok(runner.indexOf('錄音已下載到呢部機') === -1);
  assert.strictEqual(QuizRunner.YIFA_DONE_LABEL, '完成');
  assert.strictEqual(QuizRunner.YIFA_REPLAY_LABEL, '重聽自己');
  assert.strictEqual(QuizRunner.YIFA_MAX_RECORDING_MS, 5000);
  assert.strictEqual(QuizRunner.Q34_COMPLETION_RELAY_URL, 'https://q34-test-site-relay.larrytesting.workers.dev');
  assert.strictEqual(runner.split(QuizRunner.Q34_COMPLETION_RELAY_URL).length - 1, 1);
  assert.ok(runner.indexOf('Authorization') === -1);
  assert.ok(runner.indexOf('Bearer') === -1);
  ['js/sync.js', 'group.html', 'index.html', 'stats.html', 'README.md', 'css/app.css'].forEach(function (rel) {
    const text = read(rel);
    assert.ok(text.indexOf('Authorization') === -1, rel);
    assert.ok(text.indexOf('Bearer') === -1, rel);
    assert.ok(text.indexOf('workers.dev') === -1 || rel === 'README.md', rel);
  });
  assert.ok(runner.indexOf('yifa-recording-spin') === -1);
  assert.ok(runner.indexOf("el('button', 'btn', '開始錄音')") !== -1);
  assert.ok(runner.indexOf("el('button', 'btn btn-primary', '開始錄音')") !== -1);
  assert.ok(runner.indexOf('mountEphemeralRecorder') !== -1);
  const groupHtml = read('group.html');
  assert.ok(groupHtml.indexOf('js/quiz-runner.js?v=20261220q51on') !== -1);
  assert.ok(groupHtml.indexOf('20261209q39hear') === -1);
  assert.ok(groupHtml.indexOf('js/quiz-runner.js?v=20261208q37pickv2') === -1);
  assert.ok(groupHtml.indexOf('js/quiz-runner.js?v=20261208q37mixed') === -1);
  assert.ok(groupHtml.indexOf('js/quiz-runner.js?v=20261208q36blank') === -1);
  assert.ok(groupHtml.indexOf('js/quiz-runner.js?v=20261207q36') === -1);
  assert.ok(groupHtml.indexOf('js/quiz-runner.js?v=20261207q35name') === -1);
  assert.ok(groupHtml.indexOf('js/quiz-runner.js?v=20261211q34marks') === -1);
  assert.ok(groupHtml.indexOf('js/quiz-runner.js?v=20261210q34send') === -1);
  assert.ok(groupHtml.indexOf('js/quiz-runner.js?v=20261209q34relay') === -1);
  assert.ok(groupHtml.indexOf('js/quiz-runner.js?v=20261208q34limit') === -1);
  assert.ok(groupHtml.indexOf('js/quiz-runner.js?v=20261208q34lines') === -1);
  assert.ok(groupHtml.indexOf('js/quiz-runner.js?v=20261208q34done') === -1);
  assert.ok(groupHtml.indexOf('js/quiz-runner.js?v=20261207q34peek') === -1);
  assert.ok(groupHtml.indexOf('js/quiz-runner.js?v=20261207q34wait') === -1);
  assert.ok(groupHtml.indexOf('js/sync.js?v=20261209q34relay') !== -1);
  assert.ok(read('index.html').indexOf('js/sync.js?v=20261209q34relay') !== -1);
  assert.ok(read('stats.html').indexOf('js/sync.js?v=20261209q34relay') !== -1);
  assert.ok(groupHtml.indexOf('css/app.css?v=20261220q51on') !== -1);
  assert.ok(groupHtml.indexOf('css/app.css?v=20261208q37pickv2') === -1);
  assert.ok(groupHtml.indexOf('css/app.css?v=20261208q37mixed') === -1);
  assert.ok(groupHtml.indexOf('css/app.css?v=20261211q34marks') === -1);
  assert.ok(groupHtml.indexOf('css/app.css?v=20261208q34lines') === -1);
  assert.ok(groupHtml.indexOf('20261208q34done') === -1);
  assert.ok(groupHtml.indexOf('20261207q34peek') === -1);
  assert.ok(read('index.html').indexOf('css/app.css?v=20261216q7step') !== -1);
  assert.ok(read('index.html').indexOf('css/app.css?v=20261208q37pickv2') === -1);
  assert.ok(read('index.html').indexOf('css/app.css?v=20261208q37mixed') === -1);
  assert.ok(read('index.html').indexOf('css/app.css?v=20261211q34marks') === -1);
  assert.ok(read('stats.html').indexOf('css/app.css?v=20261216q7step') !== -1);
  assert.ok(read('stats.html').indexOf('20261209q39hear') === -1);
  assert.ok(read('stats.html').indexOf('css/app.css?v=20261208q37pickv2') === -1);
  assert.ok(read('stats.html').indexOf('css/app.css?v=20261208q37mixed') === -1);
  assert.ok(read('stats.html').indexOf('css/app.css?v=20261211q34marks') === -1);
  assert.ok(runner.indexOf('譬法') === -1);
  assert.ok(runner.indexOf('譭法') === -1);
  assert.ok(read('js/group.js').indexOf('譬法') === -1);
  assert.ok(read('js/group.js').indexOf(HEADING) !== -1);
  const readme = read('README.md');
  const q34How = readme.split('\n').filter(function (line) {
    return line.indexOf('yifa-to-spoken-target-goku-v1') !== -1 && line.indexOf('點樣運作') !== -1;
  });
  assert.strictEqual(q34How.length, 1);
  assert.ok(q34How[0].indexOf(QuizRunner.YIFA_SENSE_LABEL) !== -1);
  assert.ok(q34How[0].indexOf(QuizRunner.YIFA_JP_FLAG) !== -1);
  assert.strictEqual(q34How[0].indexOf('中文譯法'), -1);
  assert.strictEqual(q34How[0].indexOf('擒'), -1);
  assert.ok(q34How[0].indexOf('錄完唔會評分。撳「完成」之後會寄去分析。') !== -1);
  assert.ok(q34How[0].indexOf('可以重聽自己。撳「完成」之後會寄去分析，唔會評分。') !== -1);
  assert.ok(q34How[0].indexOf('https://q34-test-site-relay.larrytesting.workers.dev') !== -1);
  assert.ok(q34How[0].indexOf('Q34_{chunk_name}_{drawn_yifa_short_name}_{yyyyMMdd-HHmmss}_HKT.{ext}') !== -1);
  assert.strictEqual(q34How[0].indexOf('撲'), -1);
  assert.strictEqual(q34How[0].indexOf('唔會儲存'), -1);
  assert.strictEqual(q34How[0].indexOf('錄完會下載到呢部機'), -1);
  assert.strictEqual(q34How[0].indexOf('錄音已下載到呢部機'), -1);
  assert.strictEqual(q34How[0].indexOf('本機下載照舊'), -1);
  assert.strictEqual(q34How[0].indexOf('下載本機檔'), -1);
  assert.ok(read('data/manifest.json').indexOf('handwriting-roji-') === -1);
  assert.ok(read('data/manifest.json').indexOf('form-familiarity-') === -1);
  assert.ok(read('data/manifest.json').indexOf('yifa-to-spoken-target-') === -1);
  const manifest = JSON.parse(read('data/manifest.json'));
  assert.ok(!manifest.quizzes.some(function (meta) {
    return meta.quiz_id === 'yifa-to-spoken-target-goku-v1' ||
      meta.objective === 'yifa_to_spoken_target';
  }));
  assert.ok(fs.existsSync(path.join(root, 'data/quizzes/yifa-to-spoken-target-goku-v1.json')));
  assert.strictEqual(manifest.quizzes.length, 2);
  assert.deepStrictEqual(manifest.quizzes.map(function (meta) { return meta.quiz_id; }), ['q51-goku-yifa-to-meaning-object-link-v1', 'q59-goku-passage-yifa-to-yue-example-v1']);
  assert.ok(manifest.quizzes.some(function (meta) { return meta.objective === 'passage_yifa_to_yue_example'; }));
  assert.ok(fs.existsSync(path.join(root, 'data/quizzes/q58-goku-passage-yifa-to-scene-v1.json')));
  assert.ok(!manifest.quizzes.some(function (meta) {
    return meta.quiz_id === 'q58-goku-passage-yifa-to-scene-v1' ||
      meta.objective === 'passage_yifa_to_scene';
  }));
  assert.ok(!manifest.quizzes.some(function (meta) {
    return meta.objective === 'yifa_to_mixed_sentence_pick' ||
      String(meta.quiz_id).indexOf('mixed-pick') !== -1;
  }));
  assert.ok(!manifest.quizzes.some(function (meta) {
    return meta.objective === 'mixed_sentence_to_yifa_classification';
  }));
  assert.ok(q34How[0].indexOf('開始練習唔會載入呢題') !== -1);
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
