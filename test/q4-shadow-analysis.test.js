/**
 * Q4 recording analysis stays off the question and on the stats session.
 *   node test/q4-shadow-analysis.test.js
 */
'use strict';

const assert = require('assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const root = path.join(__dirname, '..');
const QuizRunner = require(path.join(root, 'js/quiz-runner.js'));

const CHASHU = '叉焼はめっちゃしっとりしてて、味も濃厚。ちょっと焦げ目もある。';
const ROJI = '極く狭い路地の奥にひっそりとある店で、少しでも気を抜くと見落としてしまう。';
const DEMO = 'https://raw.githubusercontent.com/larryleungtsz/flashcard-app/03207c8ba3aaf48c0dc161abdc69d9c595a8fae0/audio/chunk-goku.mp3';
const SHARED = 'shadow-025-chashu-shittori-8-v1';

const failed = [];

function test(name, fn) {
  tests.push([name, fn]);
}
const tests = [];

function read(rel) {
  return fs.readFileSync(path.join(root, rel), 'utf8');
}

function setupTiming() {
  const store = Object.create(null);
  const localStorage = {
    getItem(key) { return Object.prototype.hasOwnProperty.call(store, key) ? store[key] : null; },
    setItem(key, value) { store[key] = String(value); },
    removeItem(key) { delete store[key]; },
  };
  const clock = { t: 1700000000000 };
  const context = { localStorage, console, __clock: clock };
  context.window = context;
  vm.createContext(context);
  vm.runInContext(fs.readFileSync(path.join(root, 'js/timing.js'), 'utf8'), context);
  vm.runInContext('Date.now = function () { return __clock.t; };', context);
  return {
    Timing: context.Timing,
    store,
    advance(ms) { clock.t += ms; },
  };
}

function quizMeta(id) {
  return {
    quiz_id: id,
    objective: 'word_shadowing_025',
    level: 1,
    kind: 'chunk',
    chunk_id: 1,
  };
}

function q4Quiz(id, sentence, target) {
  return {
    quiz_id: id,
    objective: 'word_shadowing_025',
    level: 1,
    sentence: sentence,
    chunk: { id: 1, text: target },
    slides: [{ type: 'audio_shadow', audio: DEMO, rate: 0.25 }],
    feedback: { on_complete: 'pass' },
  };
}

function installDom() {
  function Node(tag) {
    this.tagName = String(tag || 'div').toUpperCase();
    this.className = '';
    this.children = [];
    this.parentNode = null;
    this.style = {};
    this.listeners = {};
    this.attributes = {};
    this._text = '';
    this.controls = false;
    this.preload = '';
    this.src = '';
    this.playbackRate = 1;
    this.hidden = false;
    this.type = '';
    const self = this;
    this.classList = {
      add(name) {
        const parts = self.className.split(/\s+/).filter(Boolean);
        if (parts.indexOf(name) === -1) parts.push(name);
        self.className = parts.join(' ');
      },
      remove(name) {
        self.className = self.className.split(/\s+/).filter(function (part) {
          return part && part !== name;
        }).join(' ');
      },
      contains(name) { return self.className.split(/\s+/).indexOf(name) !== -1; },
    };
  }
  Object.defineProperty(Node.prototype, 'textContent', {
    get() { return this._text; },
    set(v) { this._text = v == null ? '' : String(v); },
  });
  Object.defineProperty(Node.prototype, 'innerHTML', {
    get() { return ''; },
    set() {
      this.children.forEach(function (child) { child.parentNode = null; });
      this.children = [];
    },
  });
  Node.prototype.setAttribute = function (name, value) { this.attributes[name] = String(value); };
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
  global.document = { createElement: function (tag) { return new Node(tag); } };
  if (typeof URL.createObjectURL !== 'function') {
    URL.createObjectURL = function () { return 'blob:q4-take'; };
    URL.revokeObjectURL = function () {};
  }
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

function textOf(root) {
  const parts = [];
  walk(root, function (node) { if (node._text) parts.push(node._text); });
  return parts.join('\n');
}

function click(node) {
  (node.listeners.click || []).forEach(function (fn) {
    fn({ type: 'click', preventDefault: function () {} });
  });
}

function button(root, label) {
  return find(root, function (node) {
    return node.tagName === 'BUTTON' && node.textContent === label;
  });
}

function installRecorder() {
  let n = 0;
  function MediaRecorder() {
    this.state = 'inactive';
    this.mimeType = 'audio/webm;codecs=opus';
    this.ondataavailable = null;
    this.onstop = null;
  }
  MediaRecorder.isTypeSupported = function () { return true; };
  MediaRecorder.prototype.start = function () { this.state = 'recording'; };
  MediaRecorder.prototype.stop = function () {
    this.state = 'inactive';
    n += 1;
    const bytes = new Uint8Array([n, n, n, n]);
    if (this.ondataavailable) {
      this.ondataavailable({ data: new Blob([bytes], { type: this.mimeType }) });
    }
    if (this.onstop) this.onstop();
  };
  global.MediaRecorder = MediaRecorder;
  Object.defineProperty(global, 'navigator', {
    configurable: true,
    writable: true,
    value: {
      mediaDevices: {
        getUserMedia: function () {
          return Promise.resolve({ getTracks: function () { return [{ stop: function () {} }]; } });
        },
      },
    },
  });
}

async function flush() {
  await new Promise(function (resolve) { setTimeout(resolve, 0); });
  await Promise.resolve();
  await Promise.resolve();
}

function plain(value) {
  return JSON.parse(JSON.stringify(value));
}

function keysOf(value, out) {
  if (!value || typeof value !== 'object') return;
  Object.keys(value).forEach(function (key) {
    out.push(key);
    keysOf(value[key], out);
  });
}

test('Q4 fields keep the demo at normal speed and omit the chashu sentence', function () {
  const roji = JSON.parse(read('data/quizzes/shadow-025-roji-1-v1.json'));
  const shared = JSON.parse(read('data/quizzes/' + SHARED + '.json'));
  const rojiFields = QuizRunner.q4AnalysisFields(roji);
  const sharedFields = QuizRunner.q4AnalysisFields(shared);
  assert.strictEqual(rojiFields.target, '極く');
  assert.strictEqual(rojiFields.demoSpeed, 'normal');
  assert.strictEqual(rojiFields.playedAt, 0.25);
  assert.strictEqual(rojiFields.readingSupplied, false);
  assert.strictEqual(rojiFields.sentence, ROJI);
  assert.ok(rojiFields.demoUrl.indexOf('/audio/chunk-goku.mp3') !== -1);
  assert.strictEqual(sharedFields.target, 'ある');
  assert.strictEqual(sharedFields.sentence, '');
  assert.ok(sharedFields.demoUrl.indexOf('/audio/chunk-aru.mp3') !== -1);
  assert.ok(JSON.stringify(sharedFields).indexOf(CHASHU) === -1);
  assert.ok(!Object.prototype.hasOwnProperty.call(rojiFields, 'reading'));
});

test('a missing recording is stored on that session and quiz, with no invented comment', function () {
  const env = setupTiming();
  global.Timing = env.Timing;
  const calls = [];
  global.fetch = function () { calls.push('fetch'); return Promise.resolve(); };
  const session = env.Timing.createSession({ groupSlug: 'goku-semai-roji', groupTitle: '路地' });
  session.startQuiz(quizMeta('shadow-025-roji-1-v1'));
  return QuizRunner.beginQ4ShadowAnalysis(
    q4Quiz('shadow-025-roji-1-v1', ROJI, '極く'),
    null,
    { context: { sessionId: session.id } }
  ).then(function () {
    const record = session.endQuiz(quizMeta('shadow-025-roji-1-v1'));
    const saved = session.finalize('complete');
    assert.strictEqual(calls.length, 0);
    assert.deepStrictEqual(plain(record.shadowAnalysis), { recorded: false });
    const loaded = env.Timing.getSession(saved.id);
    assert.strictEqual(loaded.quizzes[0].quizId, 'shadow-025-roji-1-v1');
    assert.deepStrictEqual(plain(loaded.quizzes[0].shadowAnalysis), { recorded: false });
    const view = env.Timing.shadowAnalysisPresentation(loaded.quizzes[0]);
    assert.strictEqual(view.lines[0], '呢題冇錄音，所以冇分析。');
    assert.ok(JSON.stringify(loaded).indexOf('讀得幾準') === -1);
  });
});

test('a late analyzer response is written back onto the saved session and quiz', function () {
  const env = setupTiming();
  global.Timing = env.Timing;
  let release;
  const calls = [];
  global.fetch = function (url, opts) {
    calls.push({ url: String(url), body: opts.body });
    return new Promise(function (resolve) { release = resolve; });
  };
  const session = env.Timing.createSession({ groupSlug: 'goku-semai-roji', groupTitle: '路地' });
  session.startQuiz(quizMeta('shadow-025-roji-1-v1'));
  const take = { blob: new Blob([new Uint8Array([7, 7, 7, 7])], { type: 'audio/webm;codecs=opus' }) };
  const pending = QuizRunner.beginQ4ShadowAnalysis(
    q4Quiz('shadow-025-roji-1-v1', ROJI, '極く'),
    take,
    { context: { sessionId: session.id } }
  );
  assert.strictEqual(take.blob, null);
  env.advance(1500);
  session.endQuiz(quizMeta('shadow-025-roji-1-v1'));
  const saved = session.finalize('complete');
  assert.strictEqual(env.Timing.getSession(saved.id).quizzes[0].shadowAnalysis.outcome, 'pending');
  return flush().then(function () {
    assert.strictEqual(calls.length, 1);
    assert.strictEqual(calls[0].url, QuizRunner.Q4_SHADOW_ANALYZER_URL);
    assert.notStrictEqual(calls[0].url, QuizRunner.Q34_COMPLETION_RELAY_URL);
    const payload = JSON.parse(calls[0].body);
    assert.strictEqual(payload.quiz_id, 'shadow-025-roji-1-v1');
    assert.strictEqual(payload.target, '極く');
    assert.strictEqual(payload.demo_speed, 'normal');
    assert.strictEqual(payload.played_at, 0.25);
    assert.strictEqual(payload.reading_supplied, false);
    assert.strictEqual(payload.sentence, ROJI);
    assert.strictEqual(payload.mime, 'audio/webm');
    assert.ok(payload.audio);
    release({
      ok: true,
      status: 200,
      json: function () {
        return Promise.resolve({
          ok: true,
          status: 'retry',
          comment: '中間個促音停得太短。',
          hint: '再試一次，中間停一停。',
        });
      },
    });
    return pending;
  }).then(function () {
    const loaded = env.Timing.getSession(saved.id);
    const analysis = loaded.quizzes[0].shadowAnalysis;
    assert.deepStrictEqual(plain(analysis), {
      recorded: true,
      outcome: 'ready',
      status: 'retry',
      comment: '中間個促音停得太短。',
      hint: '再試一次，中間停一停。',
    });
    const view = env.Timing.shadowAnalysisPresentation(loaded.quizzes[0]);
    assert.strictEqual(view.status, '差少少，建議再試');
    assert.strictEqual(view.comment, '中間個促音停得太短。');
    assert.strictEqual(view.hint, '再試一次，中間停一停。');
    const names = [];
    keysOf(loaded, names);
    assert.ok(names.indexOf('audio') === -1);
    assert.ok(names.indexOf('blob') === -1);
    assert.ok(names.indexOf('demo_url') === -1);
    assert.ok(JSON.stringify(env.store).indexOf(payloadAudio(calls[0].body)) === -1);
  });
});

function payloadAudio(body) {
  return JSON.parse(body).audio;
}

test('the shared ある sentence is not posted, and a failed analyzer is not a comment', function () {
  const env = setupTiming();
  global.Timing = env.Timing;
  const calls = [];
  global.fetch = function (url, opts) {
    calls.push(JSON.parse(opts.body));
    return Promise.resolve({
      ok: false,
      status: 503,
      json: function () { return Promise.resolve({ error: 'not_configured' }); },
    });
  };
  const session = env.Timing.createSession({ groupSlug: 'goku-semai-roji', groupTitle: '路地' });
  session.startQuiz(quizMeta(SHARED));
  const shared = JSON.parse(read('data/quizzes/' + SHARED + '.json'));
  return QuizRunner.beginQ4ShadowAnalysis(
    shared,
    { blob: new Blob([new Uint8Array([3, 3, 3])], { type: 'audio/webm' }) },
    { context: { sessionId: session.id } }
  ).then(function () {
    assert.strictEqual(calls.length, 1);
    assert.ok(!Object.prototype.hasOwnProperty.call(calls[0], 'sentence'));
    assert.ok(JSON.stringify(calls[0]).indexOf(CHASHU) === -1);
    assert.strictEqual(calls[0].target, 'ある');
    assert.strictEqual(calls[0].reading_supplied, false);
    const record = session.endQuiz(quizMeta(SHARED));
    assert.deepStrictEqual(plain(record.shadowAnalysis), {
      recorded: true,
      outcome: 'unavailable',
      reason: 'not_configured',
    });
    const view = env.Timing.shadowAnalysisPresentation(record);
    assert.strictEqual(view.lines[0], '有錄音，但讀音分析未接通，所以冇評語。');
    assert.ok(view.lines[0].indexOf('not_configured') === -1);
  });
});

test('a percentage is rejected instead of stored as a score', function () {
  const env = setupTiming();
  const result = env.Timing.sanitizeShadowAnalysis({
    recorded: true,
    outcome: 'ready',
    status: 'close',
    comment: '準確度 80%',
    hint: '再試一次。',
    audio: 'AAAA',
  });
  assert.deepStrictEqual(plain(result), {
    recorded: true,
    outcome: 'unavailable',
    reason: 'rejected_result',
  });
  assert.ok(JSON.stringify(result).indexOf('80') === -1);
  assert.ok(JSON.stringify(result).indexOf('AAAA') === -1);
});

test('a later result updates the original attempt after the next quiz has started', function () {
  const env = setupTiming();
  const session = env.Timing.createSession({ groupSlug: 'g', groupTitle: 'G' });
  session.startQuiz(quizMeta('shadow-025-roji-1-v1'));
  env.Timing.armShadowAttempt(session.id, 'shadow-025-roji-1-v1', 'attempt-1');
  env.Timing.writeShadowAnalysis(session.id, 'shadow-025-roji-1-v1', {
    recorded: true,
    outcome: 'pending',
  }, 'attempt-1');
  session.endQuiz(quizMeta('shadow-025-roji-1-v1'));
  session.startQuiz(quizMeta('shadow-025-roji-2-v1'));
  env.Timing.armShadowAttempt(session.id, 'shadow-025-roji-2-v1', 'attempt-2');
  env.Timing.writeShadowAnalysis(session.id, 'shadow-025-roji-2-v1', {
    recorded: false,
  }, 'attempt-2');
  session.endQuiz(quizMeta('shadow-025-roji-2-v1'));
  const saved = session.finalize('complete');
  env.Timing.writeShadowAnalysis(session.id, 'shadow-025-roji-1-v1', {
    recorded: true,
    outcome: 'ready',
    status: 'close',
    comment: '個詞讀得清楚。',
    hint: '可以再聽一次示範。',
  }, 'attempt-1');
  const loaded = env.Timing.getSession(saved.id);
  assert.strictEqual(loaded.quizzes[0].shadowAnalysis.outcome, 'ready');
  assert.strictEqual(loaded.quizzes[0].shadowAnalysis.comment, '個詞讀得清楚。');
  assert.deepStrictEqual(plain(loaded.quizzes[1].shadowAnalysis), { recorded: false });
  assert.strictEqual(loaded.id, saved.id);
});

test('other objectives do not post, and the question page does not show the analysis', async function () {
  installDom();
  installRecorder();
  const env = setupTiming();
  global.Timing = env.Timing;
  const calls = [];
  global.fetch = function () {
    calls.push('fetch');
    return Promise.resolve({ ok: false, status: 503, json: function () { return Promise.resolve({ error: 'not_configured' }); } });
  };
  const root = document.createElement('div');
  let passed = 0;
  const session = env.Timing.createSession({ groupSlug: 'g', groupTitle: 'G' });
  session.startQuiz({
    quiz_id: 'tone-sample',
    objective: 'tone_shadowing_05',
    level: 1,
    kind: 'chunk',
    chunk_id: 1,
  });
  QuizRunner.run({
    quiz_id: 'tone-sample',
    objective: 'tone_shadowing_05',
    level: 1,
    chunk: { text: '極く' },
    slides: [{ type: 'audio_shadow', audio: DEMO, rate: 0.5 }],
  }, root, {
    context: { sessionId: session.id },
    onPass: function () { passed += 1; },
  });
  click(button(root, '開始錄音'));
  await flush();
  click(button(root, '停止錄音'));
  await flush();
  const prevTimeout = global.setTimeout;
  global.setTimeout = function (fn, ms) {
    if (ms === 400) { fn(); return 0; }
    return prevTimeout(fn, ms);
  };
  try {
    click(button(root, '完成跟讀'));
  } finally {
    global.setTimeout = prevTimeout;
  }
  await flush();
  assert.strictEqual(passed, 1);
  assert.strictEqual(calls.length, 0);
  assert.ok(textOf(root).indexOf('正確！') !== -1);
  assert.ok(textOf(root).indexOf('讀得幾準') === -1);
  assert.ok(textOf(root).indexOf('q4-analysis') === -1);
});

test('完成跟讀 during an unfinished retake does not send the previous take', async function () {
  installDom();
  installRecorder();
  const env = setupTiming();
  global.Timing = env.Timing;
  const calls = [];
  global.fetch = function () {
    calls.push('fetch');
    return Promise.resolve({ ok: false, status: 503, json: function () { return Promise.resolve({ error: 'not_configured' }); } });
  };
  const root = document.createElement('div');
  let passed = 0;
  const session = env.Timing.createSession({ groupSlug: 'g', groupTitle: 'G' });
  const meta = quizMeta('shadow-025-roji-2-v1');
  session.startQuiz(meta);
  QuizRunner.run(q4Quiz('shadow-025-roji-2-v1', ROJI, '狭い'), root, {
    context: { sessionId: session.id },
    onPass: function () {
      passed += 1;
      session.endQuiz(meta);
      session.finalize('leave');
    },
  });
  click(button(root, '開始錄音'));
  await flush();
  click(button(root, '停止錄音'));
  await flush();
  click(button(root, '再錄一次'));
  await flush();
  const prevTimeout = global.setTimeout;
  global.setTimeout = function (fn, ms) {
    if (ms === 400) { fn(); return 0; }
    return prevTimeout(fn, ms);
  };
  try {
    click(button(root, '完成跟讀'));
  } finally {
    global.setTimeout = prevTimeout;
  }
  await flush();
  assert.strictEqual(passed, 1);
  assert.strictEqual(calls.length, 0);
  assert.ok(textOf(root).indexOf('讀得幾準') === -1);
  const saved = env.Timing.listSessions()[0];
  assert.deepStrictEqual(plain(saved.quizzes[0].shadowAnalysis), { recorded: false });
});

test('Q4 完成跟讀 passes immediately and analyzes only the final take', async function () {
  installDom();
  installRecorder();
  const env = setupTiming();
  global.Timing = env.Timing;
  const calls = [];
  global.fetch = function (url, opts) {
    calls.push(JSON.parse(opts.body));
    return Promise.resolve({
      ok: true,
      status: 200,
      json: function () {
        return Promise.resolve({
          ok: true,
          status: 'unclear',
          comment: '聽唔清個詞。',
          hint: '靠近啲咪再錄一次。',
        });
      },
    });
  };
  const root = document.createElement('div');
  let passed = 0;
  const session = env.Timing.createSession({ groupSlug: 'goku-semai-roji', groupTitle: '路地' });
  const meta = quizMeta('shadow-025-roji-1-v1');
  session.startQuiz(meta);
  QuizRunner.run(q4Quiz('shadow-025-roji-1-v1', ROJI, '極く'), root, {
    context: { sessionId: session.id },
    onPass: function () {
      passed += 1;
      session.endQuiz(meta);
      session.finalize('leave');
    },
  });
  assert.ok(button(root, '開始錄音'));
  assert.ok(button(root, '完成跟讀'));
  assert.ok(textOf(root).indexOf('錄音只留喺呢次練習，唔會儲存，亦唔會評分。') !== -1);
  click(button(root, '開始錄音'));
  await flush();
  click(button(root, '停止錄音'));
  await flush();
  click(button(root, '再錄一次'));
  await flush();
  click(button(root, '停止錄音'));
  await flush();
  const prevTimeout = global.setTimeout;
  global.setTimeout = function (fn, ms) {
    if (ms === 400) { fn(); return 0; }
    return prevTimeout(fn, ms);
  };
  try {
    click(button(root, '完成跟讀'));
  } finally {
    global.setTimeout = prevTimeout;
  }
  await flush();
  assert.strictEqual(passed, 1);
  assert.strictEqual(calls.length, 1);
  assert.strictEqual(calls[0].mime, 'audio/webm');
  const first = Buffer.from(new Uint8Array([1, 1, 1, 1])).toString('base64');
  const second = Buffer.from(new Uint8Array([2, 2, 2, 2])).toString('base64');
  assert.strictEqual(calls[0].audio, second);
  assert.notStrictEqual(calls[0].audio, first);
  assert.ok(textOf(root).indexOf('正確！') !== -1);
  assert.ok(textOf(root).indexOf('讀得幾準') === -1);
  assert.ok(textOf(root).indexOf('差少少，建議再試') === -1);
  assert.ok(textOf(root).indexOf('聽唔清個詞') === -1);
  assert.ok(textOf(root).indexOf('q4-analysis') === -1);
  const saved = env.Timing.listSessions()[0];
  assert.strictEqual(saved.quizzes[0].quizId, 'shadow-025-roji-1-v1');
  assert.strictEqual(saved.quizzes[0].shadowAnalysis.outcome, 'ready');
  assert.strictEqual(saved.quizzes[0].shadowAnalysis.status, 'unclear');
  const names = [];
  keysOf(saved, names);
  assert.ok(names.indexOf('audio') === -1);
});

test('stats renders a stored result and escapes it', function () {
  const stats = read('js/stats.js');
  assert.ok(stats.indexOf('Timing.shadowAnalysisPresentation') !== -1);
  assert.ok(stats.indexOf('escapeHtml(view.comment)') !== -1);
  assert.ok(stats.indexOf('escapeHtml(view.hint)') !== -1);
  assert.ok(stats.indexOf('q4-analysis') !== -1);
  assert.ok(read('stats.html').indexOf('js/stats.js?v=20261216q4shadow') !== -1);
  assert.ok(read('stats.html').indexOf('js/timing.js?v=20261216q4shadow') !== -1);
  assert.ok(read('group.html').indexOf('js/quiz-runner.js?v=20261216q4shadow') !== -1);
  assert.ok(read('group.html').indexOf('js/timing.js?v=20261216q4shadow') !== -1);
  const runner = read('js/quiz-runner.js');
  assert.strictEqual(runner.split(QuizRunner.Q34_COMPLETION_RELAY_URL).length - 1, 1);
  assert.ok(runner.indexOf(QuizRunner.Q4_SHADOW_ANALYZER_URL) !== -1);
  assert.notStrictEqual(QuizRunner.Q4_SHADOW_ANALYZER_URL, QuizRunner.Q34_COMPLETION_RELAY_URL);
});

test('the analyzer worker does not invent a result without a key', async function () {
  const worker = await import(pathToFileURL(path.join(root, 'workers/q4-shadow-analyzer/worker.js')).href);
  assert.strictEqual(worker.MODEL, 'gemini-3.8-flash');
  const prompt = worker.buildPrompt({
    quizId: SHARED,
    target: 'ある',
    sentence: CHASHU,
    reading: 'ある',
  });
  assert.ok(prompt.indexOf(CHASHU) === -1);
  assert.ok(prompt.indexOf('正常語速') !== -1);
  assert.ok(prompt.indexOf('0.25') !== -1);
  assert.ok(prompt.indexOf('冇提供假名') !== -1);
  assert.ok(prompt.indexOf('唔好打分數') !== -1);
  const rojiPrompt = worker.buildPrompt({
    quizId: 'shadow-025-roji-1-v1',
    target: '極く',
    sentence: ROJI,
  });
  assert.ok(rojiPrompt.indexOf(ROJI) !== -1);
  const rejected = worker.acceptModelAnalysis({
    status: 'close',
    comment: '有 90%',
    hint: '再試。',
  });
  assert.strictEqual(rejected.ok, false);
  assert.strictEqual(rejected.error, 'rejected_result');

  const previous = global.fetch;
  let called = 0;
  global.fetch = function () { called += 1; throw new Error('should not call Gemini'); };
  try {
    const res = await worker.default.fetch(new Request('https://analyzer.example/analyze', {
      method: 'POST',
      headers: {
        Origin: 'https://larryleungtsz.github.io',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        quiz_id: 'shadow-025-roji-1-v1',
        target: '極く',
        demo_url: DEMO,
        audio: 'AAAA',
        mime: 'audio/wav',
        sentence: ROJI,
      }),
    }), {});
    assert.strictEqual(res.status, 503);
    assert.deepStrictEqual(await res.json(), { error: 'not_configured' });
    assert.strictEqual(called, 0);
    const forbidden = await worker.default.fetch(new Request('https://analyzer.example/analyze', {
      method: 'POST',
      headers: { Origin: 'https://example.com', 'Content-Type': 'application/json' },
      body: '{}',
    }), { GEMINI_API_KEY: 'test-gemini-key' });
    assert.strictEqual(forbidden.status, 403);
  } finally {
    global.fetch = previous;
  }
});

test('the analyzer compares both audios and returns only the text result', async function () {
  const worker = await import(pathToFileURL(path.join(root, 'workers/q4-shadow-analyzer/worker.js')).href);
  const calls = [];
  const previous = global.fetch;
  global.fetch = function (url, opts) {
    calls.push({ url: String(url), opts: opts });
    if (String(url).indexOf('generativelanguage.googleapis.com') !== -1) {
      return Promise.resolve(new Response(JSON.stringify({
        candidates: [{
          content: {
            parts: [
              { thought: true, text: 'hidden scratch' },
              { text: JSON.stringify({
                status: 'close',
                comment: '個詞讀得清楚。',
                hint: '可以再聽一次示範。',
              }) },
            ],
          },
        }],
      }), { status: 200, headers: { 'Content-Type': 'application/json' } }));
    }
    return Promise.resolve(new Response(new Uint8Array([9, 9, 9]), { status: 200 }));
  };
  try {
    const res = await worker.default.fetch(new Request('https://analyzer.example/analyze', {
      method: 'POST',
      headers: {
        Origin: 'https://larryleungtsz.github.io',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        quiz_id: SHARED,
        target: 'ある',
        demo_url: 'https://raw.githubusercontent.com/larryleungtsz/flashcard-app/9bb9cbac845d0da464e3e275835569e4dcc6cc10/audio/chunk-aru.mp3',
        audio: 'Qk9HVVM=',
        mime: 'audio/wav',
        sentence: CHASHU,
        reading: 'ある',
      }),
    }), { GEMINI_API_KEY: 'test-gemini-key' });
    const body = await res.json();
    assert.strictEqual(res.status, 200);
    assert.deepStrictEqual(body, {
      ok: true,
      status: 'close',
      comment: '個詞讀得清楚。',
      hint: '可以再聽一次示範。',
    });
    assert.ok(!Object.prototype.hasOwnProperty.call(body, 'audio'));
    const model = calls.filter(function (call) {
      return call.url.indexOf('generativelanguage.googleapis.com') !== -1;
    })[0];
    assert.ok(model);
    assert.ok(model.url.indexOf('gemini-3.8-flash') !== -1);
    assert.ok(model.url.indexOf('test-gemini-key') === -1);
    assert.strictEqual(model.opts.headers['x-goog-api-key'], 'test-gemini-key');
    const sent = JSON.parse(model.opts.body);
    assert.strictEqual(sent.generationConfig.thinkingConfig.thinkingLevel, 'LOW');
    assert.ok(!Object.prototype.hasOwnProperty.call(sent.generationConfig, 'temperature'));
    const packed = JSON.stringify(sent);
    assert.ok(packed.indexOf(CHASHU) === -1);
    assert.ok(packed.indexOf('正常語速') !== -1);
    assert.ok(packed.indexOf('第二段音訊') !== -1);
    assert.strictEqual(sent.contents[0].parts.filter(function (part) {
      return part.inlineData;
    }).length, 2);
  } finally {
    global.fetch = previous;
  }
});

function pathToFileURL(file) {
  const href = 'file://' + file.split(path.sep).map(function (part) { return encodeURIComponent(part); }).join('/');
  return { href: href };
}

(async function () {
  for (let i = 0; i < tests.length; i++) {
    const name = tests[i][0];
    try {
      await tests[i][1]();
      console.log('ok  ' + name);
    } catch (err) {
      failed.push(name);
      console.error('FAIL ' + name);
      console.error(err && err.stack ? err.stack : err);
    }
  }
  if (failed.length) {
    console.error(failed.length + ' failed');
    process.exit(1);
  }
  console.log('all q4 shadow analysis tests passed');
})();
