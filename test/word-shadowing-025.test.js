/**
 * Q4 word_shadowing_025 is on goku-semai-roji.
 * Nine roji files plus the official shared ある row. No shadow-025-roji-6.
 * Quiz JSON is the official sentence-group file, byte for byte.
 * Official level is already 1, and T01 is already on the schedule.
 * pronunciation-contrast-aru-v1 stays. Q1, Q2, Q3, and Q39–Q46 stay off the manifest.
 * Fresh open uses the default comparator: Q4 1–5, pronunciation contrast, Q4 ある, Q4 7–10.
 *   node test/word-shadowing-025.test.js
 */
'use strict';

const assert = require('assert');
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const QuizRunner = require(path.join(root, 'js/quiz-runner.js'));
const Schedule = require(path.join(root, 'js/schedule.js'));

const CACHE = '20261216q4mail';
const SENTENCE = '極く狭い路地の奥にひっそりとある店で、少しでも気を抜くと見落としてしまう。';
const CHASHU_SENTENCE = '叉焼はめっちゃしっとりしてて、味も濃厚。ちょっと焦げ目もある。';
const INSTRUCTION = '請聽 0.25× 詞塊示範，然後開始錄音跟讀。';
const CHUNKS = ['極く', '狭い', '路地の', '奥に', 'ひっそりと', 'ある', '店で', '少しでも', '気を抜くと', '見落としてしまう'];
const SHARED_ID = 'shadow-025-chashu-shittori-8-v1';
const SCHEDULE_SHA256 = 'd5c666e57c8504a8cfb434d0c2e0fe83f53059942d53f19b8c5c2ad0cbe6dffa';
const LIVE = [
  'shadow-025-roji-1-v1',
  'shadow-025-roji-2-v1',
  'shadow-025-roji-3-v1',
  'shadow-025-roji-4-v1',
  'shadow-025-roji-5-v1',
  'pronunciation-contrast-aru-v1',
  SHARED_ID,
  'shadow-025-roji-7-v1',
  'shadow-025-roji-8-v1',
  'shadow-025-roji-9-v1',
  'shadow-025-roji-10-v1',
];
const SHA256 = {
  1: '3551dbd0eda5a19a6ff0e85050b4ec7d2a6ae76e9659730c2662e794419fdcaa',
  2: 'a1a731e80101aca5c05eb585d4872f52705f86b38685f6f07faa1137d86fd86d',
  3: 'befdcfe8676dcd0d27824727875e766e581a84883230aab122f77dc1f267beb1',
  4: '081adefc8fbf07b2d1139c1a42647dd4ca530a69c4a42a6eebeba27b04a6d279',
  5: 'd7f3209816ae5844e39db6b225c5275a998a70af53a69f279622917526d86735',
  6: '4c49be77090e6566fbe61f46217600ee88cc74bb2e9774d751c7304c08de9055',
  7: '468a9858ef8f38ed2a6e64fbddd891dc67c4dd582ba60244c4d28242ecfaa611',
  8: '709543ad5573a5079f18482d4adc18a1632d5eaa9f160acd3cccda0a5976f658',
  9: 'acf6ff141e21168595beca1a09f563b2a06ba068e501b661a36a95ea74f477e4',
  10: 'e00f60afa2aadfe55927df8dbe671387ba1bd2ed65a39c22febfbf0fd9f1a627',
};
const OFF_PREFIXES = [
  'q39-', 'q40-', 'q41-', 'q42-', 'q43-', 'q44-', 'q45-', 'q46-',
  'loci-roji-', 'gloss-palace-roji-', 'meaning-object-',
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

function fileFor(n) {
  if (n === 6) return 'data/quizzes/' + SHARED_ID + '.json';
  return 'data/quizzes/shadow-025-roji-' + n + '-v1.json';
}

function freshDue(manifest, schedule) {
  const now = Date.parse('2026-12-16T12:00:00+08:00');
  const fresh = { stageIndex: 0, lastCompletedAt: null };
  const due = manifest.quizzes.filter(function (meta) {
    return Schedule.dueStages({
      objective: meta.objective,
      kind: meta.kind,
      schedule: schedule,
      chunkState: fresh,
      completedStages: [],
      now: now,
      admitted: true,
      skipped: false,
    }).length > 0;
  });
  due.sort(function (a, b) { return Schedule.compareDueQueueItems({ meta: a }, { meta: b }); });
  return due.map(function (meta) { return meta.quiz_id; });
}

test('a fresh open queues ten Q4 quizzes with the ある contrast before Q4 ある', function () {
  const manifest = JSON.parse(read('data/manifest.json'));
  const scheduleBytes = fs.readFileSync(path.join(root, 'data/schedule.json'));
  const schedule = JSON.parse(scheduleBytes.toString('utf8'));
  const groups = JSON.parse(read('data/groups.json'));
  assert.strictEqual(groups.groups[0].slug, 'goku-semai-roji');
  assert.strictEqual(crypto.createHash('sha256').update(scheduleBytes).digest('hex'), SCHEDULE_SHA256);
  assert.deepStrictEqual(manifest.quizzes.map(function (meta) { return meta.quiz_id; }), LIVE);
  assert.ok(!fs.existsSync(path.join(root, 'data/quizzes/shadow-025-roji-6-v1.json')));
  assert.deepStrictEqual(schedule.chunk_schedule.word_shadowing_025, [
    'T01', 'T02', 'T03', 'T1', 'T4', 'T7', 'T10',
  ]);
  assert.deepStrictEqual(Schedule.dueStages({
    objective: 'word_shadowing_025',
    kind: 'chunk',
    schedule: schedule,
    chunkState: { stageIndex: 0, lastCompletedAt: null },
    completedStages: [],
    now: Date.parse('2026-12-16T12:00:00+08:00'),
    admitted: true,
    skipped: false,
  }), ['T01']);
  const withoutT01 = JSON.parse(JSON.stringify(schedule));
  withoutT01.chunk_schedule.word_shadowing_025 = withoutT01.chunk_schedule.word_shadowing_025.filter(function (label) {
    return label !== 'T01';
  });
  assert.deepStrictEqual(Schedule.dueStages({
    objective: 'word_shadowing_025',
    kind: 'chunk',
    schedule: withoutT01,
    chunkState: { stageIndex: 0, lastCompletedAt: null },
    completedStages: [],
    now: Date.parse('2026-12-16T12:00:00+08:00'),
    admitted: true,
    skipped: false,
  }), []);
  assert.ok(Schedule.OBJECTIVE_PRACTICE_ORDER.indexOf('word_shadowing_025') === -1);
  assert.strictEqual(
    Schedule.compareObjectives('pronunciation_contrast', 'word_shadowing_025'),
    'pronunciation_contrast'.localeCompare('word_shadowing_025')
  );
  assert.ok(Schedule.compareObjectives('pronunciation_contrast', 'word_shadowing_025') < 0);
  OFF_PREFIXES.forEach(function (prefix) {
    assert.ok(!manifest.quizzes.some(function (meta) {
      return String(meta.quiz_id).indexOf(prefix) === 0;
    }), prefix);
  });
  assert.ok(!manifest.quizzes.some(function (meta) { return meta.sentence === CHASHU_SENTENCE; }));
  assert.ok(!manifest.quizzes.some(function (meta) { return meta.objective === 'meaning_object_select_and_tap'; }));
  const sharedRows = manifest.quizzes.filter(function (meta) { return meta.quiz_id === SHARED_ID; });
  assert.strictEqual(sharedRows.length, 1);
  assert.deepStrictEqual(sharedRows[0], {
    quiz_id: SHARED_ID,
    file: 'data/quizzes/' + SHARED_ID + '.json',
    objective: 'word_shadowing_025',
    level: 1,
    kind: 'chunk',
    sentence: SENTENCE,
    chunk_id: 6,
  });
  CHUNKS.forEach(function (text, index) {
    const n = index + 1;
    const rel = fileFor(n);
    const raw = fs.readFileSync(path.join(root, rel));
    const hash = crypto.createHash('sha256').update(raw).digest('hex');
    assert.strictEqual(hash, SHA256[n], rel);
    const quiz = JSON.parse(raw.toString('utf8'));
    const meta = manifest.quizzes.filter(function (row) { return row.file === rel; })[0];
    assert.strictEqual(quiz.objective, 'word_shadowing_025');
    assert.strictEqual(quiz.level, 1);
    assert.strictEqual(quiz.variant, 1);
    assert.strictEqual(quiz.chunk.text, text);
    assert.strictEqual(quiz.slides.length, 1);
    assert.strictEqual(quiz.slides[0].type, 'audio_shadow');
    assert.strictEqual(quiz.slides[0].instruction, INSTRUCTION);
    assert.strictEqual(quiz.slides[0].rate, 0.25);
    assert.deepStrictEqual(quiz.feedback, { on_complete: 'pass' });
    assert.strictEqual(meta.objective, 'word_shadowing_025');
    assert.strictEqual(meta.kind, 'chunk');
    assert.strictEqual(meta.level, 1);
    assert.strictEqual(meta.chunk_id, n);
    assert.strictEqual(meta.sentence, SENTENCE);
    assert.strictEqual(meta.file, rel);
    if (n === 6) {
      assert.strictEqual(quiz.quiz_id, SHARED_ID);
      assert.strictEqual(quiz.chunk.id, 8);
      assert.strictEqual(quiz.sentence, CHASHU_SENTENCE);
    } else {
      assert.strictEqual(quiz.quiz_id, 'shadow-025-roji-' + n + '-v1');
      assert.strictEqual(quiz.chunk.id, n);
      assert.strictEqual(quiz.sentence, SENTENCE);
    }
    assert.deepStrictEqual(QuizRunner.prepareSlides(quiz), quiz.slides);
  });
  assert.deepStrictEqual(freshDue(manifest, schedule), LIVE);
  assert.ok(read('js/quiz-runner.js').indexOf("objective === 'word_shadowing_025'") !== -1);
  assert.ok(read('group.html').indexOf('js/quiz-runner.js?v=' + CACHE) !== -1);
  assert.ok(read('js/group.js').indexOf('data/manifest.json?v=' + CACHE) !== -1);
  const how = read('README.md').split('\n').filter(function (line) {
    return line.indexOf('Q4 `word_shadowing_025`') !== -1 && line.indexOf('已登記') !== -1;
  });
  assert.strictEqual(how.length, 1);
  assert.ok(how[0].indexOf(CACHE) !== -1);
  assert.ok(how[0].indexOf('pronunciation-contrast-aru-v1') !== -1);
  assert.ok(how[0].indexOf('T01') !== -1);
  assert.ok(how[0].indexOf(SHARED_ID) !== -1);
  assert.ok(how[0].indexOf('冇 `shadow-025-roji-6-v1`') !== -1);
  assert.ok(how[0].indexOf('說明跟正式站 JSON，一字不改') !== -1);
  assert.ok(how[0].indexOf('冇改 `data/schedule.json`') !== -1);
  assert.ok(how[0].indexOf('https://q34-test-site-relay.larrytesting.workers.dev') !== -1);
  assert.ok(how[0].indexOf('Q4_{目標詞}_{yyyyMMdd-HHmmss}_HKT.{ext}') !== -1);
  assert.ok(how[0].indexOf('完成跟讀') !== -1);
  assert.ok(how[0].indexOf('再錄一次') !== -1);
  assert.ok(how[0].indexOf('ある嗰題係「ある」') !== -1);
  assert.ok(how[0].indexOf('題面唔顯示分析') !== -1);
  assert.ok(how[0].indexOf('Q7 同其他跟讀唔會寄') !== -1);
  assert.ok(how[0].indexOf('測試站冇改 runner') === -1);
  assert.ok(how[0].indexOf('chunk 1–5，然後 `pronunciation-contrast-aru-v1`，然後 `shadow-025-chashu-shittori-8-v1`，然後 chunk 7–10') !== -1);
  LIVE.forEach(function (id) {
    if (id === 'pronunciation-contrast-aru-v1') return;
    assert.ok(how[0].indexOf(id) !== -1, id);
  });
});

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
    this.controls = false;
    this.loop = false;
    this.preload = '';
    this.src = '';
    this.playbackRate = 1;
    this.playsInline = false;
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

function click(node) {
  (node.listeners.click || []).slice().forEach(function (fn) {
    fn({ type: 'click', preventDefault: function () {} });
  });
}

function visibleText(rootNode) {
  const parts = [];
  walk(rootNode, function (node) {
    if (node._text) parts.push(node._text);
  });
  return parts.join('\n');
}

function flush() {
  return new Promise(function (resolve) { setImmediate(resolve); });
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

function installRecorder() {
  let n = 0;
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
    n += 1;
    const blob = new Blob(['take-' + n], { type: 'audio/webm' });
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
    URL.createObjectURL = function () { return 'blob:q4-take'; };
  }
  if (typeof URL.revokeObjectURL !== 'function') {
    URL.revokeObjectURL = function () {};
  }
}

function recordButton(rootNode) {
  return find(rootNode, function (node) {
    return node.tagName === 'BUTTON' && node.className === 'btn' &&
      (node.textContent === '開始錄音' || node.textContent === '停止錄音' || node.textContent === '再錄一次');
  });
}

function doneButton(rootNode) {
  return find(rootNode, function (node) {
    return node.tagName === 'BUTTON' && node.textContent === '完成跟讀';
  });
}

function q4Quiz(overrides) {
  const quiz = JSON.parse(read('data/quizzes/shadow-025-roji-1-v1.json'));
  Object.keys(overrides || {}).forEach(function (key) { quiz[key] = overrides[key]; });
  return quiz;
}

test('完成跟讀 emails only the last completed Q4 take', async function () {
  installDom();
  installRecorder();
  const hkt = installClock(Date.parse('2026-12-07T07:30:45.000Z'));
  const prevTimeout = global.setTimeout;
  global.setTimeout = function (fn) { fn(); return 0; };
  const calls = [];
  global.fetch = function (url, init) {
    calls.push({ url: url, init: init });
    return Promise.resolve({ ok: true, status: 200 });
  };
  global.Sync = { currentUser: function () { return 'learner@example.com'; } };
  const quiz = q4Quiz();
  const rootNode = document.createElement('div');
  let passed = 0;
  try {
    QuizRunner.run(quiz, rootNode, { onPass: function () { passed += 1; } });
    const record = recordButton(rootNode);
    const done = doneButton(rootNode);
    assert.strictEqual(record.textContent, '開始錄音');
    assert.strictEqual(done.textContent, '完成跟讀');
    click(done);
    await flush();
    assert.strictEqual(passed, 1);
    assert.strictEqual(calls.length, 0);

    passed = 0;
    const again = document.createElement('div');
    QuizRunner.run(quiz, again, { onPass: function () { passed += 1; } });
    click(recordButton(again));
    await flush();
    assert.strictEqual(recordButton(again).textContent, '停止錄音');
    assert.strictEqual(calls.length, 0);
    click(recordButton(again));
    await flush();
    assert.strictEqual(recordButton(again).textContent, '再錄一次');
    assert.strictEqual(calls.length, 0);
    assert.ok(visibleText(again).indexOf('可以重聽自己。錄音唔會儲存，亦唔會評分。') !== -1);
    assert.strictEqual(visibleText(again).indexOf('寄去分析'), -1);
    assert.strictEqual(visibleText(again).indexOf(CHASHU_SENTENCE), -1);
    hkt.advance(2000);
    click(recordButton(again));
    await flush();
    assert.strictEqual(recordButton(again).textContent, '停止錄音');
    assert.strictEqual(calls.length, 0);
    hkt.advance(3000);
    click(doneButton(again));
    await flush();
    await flush();
    assert.strictEqual(passed, 1);
    assert.strictEqual(calls.length, 1);
    assert.strictEqual(calls[0].url, QuizRunner.Q34_COMPLETION_RELAY_URL);
    assert.strictEqual(calls[0].init.method, 'POST');
    assert.strictEqual(calls[0].init.credentials, 'omit');
    const payload = JSON.parse(calls[0].init.body);
    assert.deepStrictEqual(Object.keys(payload).sort(), [
      'audio', 'chunk', 'filename', 'mime', 'objective', 'prompt', 'q_number', 'quiz_id', 'time_hkt', 'user',
    ]);
    assert.strictEqual(payload.filename, 'Q4_極く_20261207-153045_HKT.webm');
    assert.strictEqual(payload.chunk, '極く');
    assert.strictEqual(payload.prompt, '極く');
    assert.strictEqual(payload.q_number, 'Q4');
    assert.strictEqual(payload.objective, 'word_shadowing_025');
    assert.strictEqual(payload.quiz_id, 'shadow-025-roji-1-v1');
    assert.strictEqual(payload.time_hkt, '20261207-153050 HKT');
    assert.strictEqual(payload.user, 'learner@example.com');
    assert.strictEqual(payload.mime, 'audio/webm;codecs=opus');
    assert.strictEqual(Buffer.from(payload.audio, 'base64').toString(), 'take-1');
    assert.ok(!Object.prototype.hasOwnProperty.call(payload, 'yifa'));
    assert.ok(!Object.prototype.hasOwnProperty.call(payload, 'session_id'));
    assert.ok(!Object.prototype.hasOwnProperty.call(payload, 'sentence'));
    assert.ok(JSON.stringify(payload).indexOf(SENTENCE) === -1);
    assert.ok(JSON.stringify(payload).indexOf(CHASHU_SENTENCE) === -1);

    calls.length = 0;
    passed = 0;
    hkt.advance(5000);
    const both = document.createElement('div');
    QuizRunner.run(quiz, both, { onPass: function () { passed += 1; } });
    click(recordButton(both));
    await flush();
    click(recordButton(both));
    await flush();
    hkt.advance(2000);
    click(recordButton(both));
    await flush();
    click(recordButton(both));
    await flush();
    click(doneButton(both));
    await flush();
    await flush();
    assert.strictEqual(passed, 1);
    assert.strictEqual(calls.length, 1);
    const second = JSON.parse(calls[0].init.body);
    assert.strictEqual(second.filename, 'Q4_極く_20261207-153057_HKT.webm');
    assert.strictEqual(Buffer.from(second.audio, 'base64').toString(), 'take-4');
    assert.notStrictEqual(Buffer.from(second.audio, 'base64').toString(), 'take-3');
  } finally {
    hkt.restore();
    global.setTimeout = prevTimeout;
    delete global.Sync;
    delete global.fetch;
  }
});

test('a failed Q4 send still advances, and Q7 does not email', async function () {
  installDom();
  installRecorder();
  const prevTimeout = global.setTimeout;
  global.setTimeout = function (fn) { fn(); return 0; };
  const calls = [];
  global.fetch = function (url, init) {
    calls.push({ url: url, init: init });
    return Promise.reject(new Error('offline'));
  };
  const quiz = JSON.parse(read('data/quizzes/' + SHARED_ID + '.json'));
  const aru = document.createElement('div');
  let passed = 0;
  try {
    QuizRunner.run(quiz, aru, { onPass: function () { passed += 1; } });
    click(recordButton(aru));
    await flush();
    click(recordButton(aru));
    await flush();
    assert.strictEqual(visibleText(aru).indexOf('寄去分析'), -1);
    assert.ok(visibleText(aru).indexOf('可以重聽自己。錄音唔會儲存，亦唔會評分。') !== -1);
    click(doneButton(aru));
    await flush();
    await flush();
    assert.strictEqual(passed, 1);
    assert.strictEqual(calls.length, 1);
    const payload = JSON.parse(calls[0].init.body);
    assert.strictEqual(payload.chunk, 'ある');
    assert.strictEqual(payload.prompt, 'ある');
    assert.strictEqual(payload.q_number, 'Q4');
    assert.strictEqual(payload.quiz_id, SHARED_ID);
    assert.strictEqual(payload.objective, 'word_shadowing_025');
    assert.ok(!Object.prototype.hasOwnProperty.call(payload, 'user'));
    assert.ok(!Object.prototype.hasOwnProperty.call(payload, 'session_id'));
    assert.ok(JSON.stringify(payload).indexOf(CHASHU_SENTENCE) === -1);
    assert.ok(payload.filename.indexOf('Q4_ある_') === 0);
    assert.strictEqual(visibleText(aru).indexOf('寄去分析'), -1);

    const q7calls = [];
    global.fetch = function () {
      q7calls.push(1);
      return Promise.resolve({ ok: true });
    };
    const q7 = document.createElement('div');
    let q7Passed = 0;
    QuizRunner.run({
      quiz_id: 'tone-shadow-sample',
      objective: 'tone_shadowing_05',
      level: 1,
      chunk: { id: 1, text: '極く' },
      slides: [{
        type: 'audio_shadow',
        audio: 'https://example.com/tone.mp3',
        rate: 0.5,
      }],
    }, q7, { onPass: function () { q7Passed += 1; } });
    click(recordButton(q7));
    await flush();
    click(recordButton(q7));
    await flush();
    click(doneButton(q7));
    await flush();
    await flush();
    assert.strictEqual(q7Passed, 1);
    assert.strictEqual(q7calls.length, 0);

    const sentenceCalls = [];
    global.fetch = function () {
      sentenceCalls.push(1);
      return Promise.resolve({ ok: true });
    };
    const sentence = document.createElement('div');
    let sentencePassed = 0;
    QuizRunner.run({
      quiz_id: 'sentence-shadow-sample',
      objective: 'sentence_shadowing_125',
      slides: [{
        type: 'audio_shadow',
        audio: 'https://example.com/sentence.mp3',
        rate: 0.75,
      }],
    }, sentence, { onPass: function () { sentencePassed += 1; } });
    click(recordButton(sentence));
    await flush();
    click(recordButton(sentence));
    await flush();
    click(doneButton(sentence));
    await flush();
    assert.strictEqual(sentencePassed, 1);
    assert.strictEqual(sentenceCalls.length, 0);
  } finally {
    global.setTimeout = prevTimeout;
    delete global.fetch;
    delete global.Sync;
  }
});

function finish() {
  if (failed.length) {
    console.error(failed.length + ' failed');
    process.exit(1);
  }
  console.log('all word-shadowing-025 tests passed');
}

runQueue().then(finish, function (err) {
  console.error(err && err.stack ? err.stack : err);
  process.exit(1);
});
