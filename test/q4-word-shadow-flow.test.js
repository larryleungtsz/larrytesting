/**
 * Q4 word_shadowing_025 play, then record, then 提交.
 * Q7 tone_shadowing_05 uses that same screen and emails as Q7.
 * Whole-sentence shadowing keeps 完成跟讀.
 *   node test/q4-word-shadow-flow.test.js
 */
'use strict';

const assert = require('assert');
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const QuizRunner = require(path.join(root, 'js/quiz-runner.js'));

const CACHE = '20261216q7step';
const INSTRUCTION = '請聽 0.25× 詞塊示範，然後開始錄音跟讀。';
const STATUS_IDLE = '錄音將會分析你嘅語言能力';
const STATUS_REC = '錄音中…';
const STATUS_DONE = '可以重聽自己。錄音將會分析你嘅語言能力';
const OTHER_STATUS_IDLE = '錄音只留喺呢次練習，唔會儲存，亦唔會評分。';
const OTHER_STATUS_DONE = '可以重聽自己。錄音唔會儲存，亦唔會評分。';
const STATUS_UNSUPPORTED = '呢個瀏覽器未支援錄音。可以照跟讀，然後完成。';
const STATUS_NO_MIC = '未開到咪。可以照跟讀，然後完成。';
const STATUS_NO_STOP = '停唔到錄音。可以照跟讀，然後完成。';

const failed = [];
const queue = [];

function test(name, fn) {
  queue.push({ name: name, fn: fn });
}

function read(rel) {
  return fs.readFileSync(path.join(root, rel), 'utf8');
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
    this.preload = '';
    this.src = '';
    this.playbackRate = 1;
    this.currentTime = 0;
    this.playCalls = 0;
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
  Node.prototype.play = function () {
    this.playCalls += 1;
    this.playedRate = this.playbackRate;
    return Promise.resolve();
  };
  Node.prototype.pause = function () {};
  function createElement(tag) { return new Node(tag); }
  global.document = {
    createElement: createElement,
    body: createElement('body'),
  };
  global.fetch = function () {
    return Promise.resolve({ ok: true, status: 200 });
  };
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
  const found = [];
  walk(rootNode, function (node) {
    if (pred(node)) found.push(node);
  });
  return found;
}

function click(node) {
  (node.listeners.click || []).forEach(function (fn) {
    fn({ type: 'click', preventDefault: function () {} });
  });
}

function flush() {
  return new Promise(function (resolve) { setImmediate(resolve); });
}

function q4Quiz(extraSlides, rate) {
  const slides = [{
    type: 'audio_shadow',
    instruction: INSTRUCTION,
    audio: 'https://example.com/chunk-goku.mp3',
    rate: rate == null ? 0.25 : rate,
    text: '極く',
  }];
  (extraSlides || []).forEach(function (slide) { slides.push(slide); });
  return {
    quiz_id: 'shadow-025-roji-1-v1',
    objective: 'word_shadowing_025',
    level: 1,
    chunk: { id: 1, text: '極く' },
    slides: slides,
    feedback: { on_complete: 'pass' },
  };
}

function visibleButtons(rootNode) {
  return findAll(rootNode, function (node) {
    return node.tagName === 'BUTTON' && !node.hidden && node.className.indexOf('report-') === -1;
  });
}

function buttonText(rootNode, text) {
  return find(rootNode, function (node) {
    return node.tagName === 'BUTTON' && node.textContent === text;
  });
}

function recordButton(rootNode) {
  return find(rootNode, function (node) {
    return node.tagName === 'BUTTON' && node.className.indexOf('q4-record') !== -1;
  });
}

function demoAudio(rootNode) {
  return find(rootNode, function (node) { return node.tagName === 'AUDIO'; });
}

function statusNode(rootNode) {
  return find(rootNode, function (node) { return node.className === 'record-status'; });
}

function playbackNode(rootNode) {
  return find(rootNode, function (node) { return node.className === 'record-playback'; });
}

function comesBefore(rootNode, earlier, later) {
  let seenEarlier = false;
  let ok = false;
  walk(rootNode, function (node) {
    if (node === earlier) seenEarlier = true;
    if (node === later && seenEarlier) ok = true;
  });
  return ok;
}

function installRecorder(getUserMedia, hooks) {
  hooks = hooks || {};
  function FakeRecorder(stream, opts) {
    this.stream = stream;
    this.mimeType = (opts && opts.mimeType) || '';
    this.state = 'inactive';
    this.ondataavailable = null;
    this.onstop = null;
  }
  FakeRecorder.isTypeSupported = function (type) { return type === 'audio/webm'; };
  FakeRecorder.prototype.start = function () {
    if (hooks.startThrows) throw new Error('cannot start');
    this.state = 'recording';
    if (this.mimeType === 'audio/webm') this.mimeType = 'audio/webm;codecs=opus';
  };
  FakeRecorder.prototype.stop = function () {
    if (hooks.stopThrows) throw new Error('cannot stop');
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
  URL.createObjectURL = function () { return 'blob:q4-take'; };
  URL.revokeObjectURL = function () {};
}

function runQ4(quiz, onPass) {
  const rootNode = document.createElement('div');
  QuizRunner.run(quiz || q4Quiz(), rootNode, { onPass: onPass || function () {} });
  return rootNode;
}

test('Q4 starts with only 播放, then 重播 and a red record button beside it', function () {
  installDom();
  const shipped = JSON.parse(read('data/quizzes/shadow-025-roji-1-v1.json'));
  const rootNode = runQ4(shipped);
  const audio = demoAudio(rootNode);
  assert.strictEqual(audio.controls, false);
  assert.strictEqual(audio.playbackRate, 0.25);
  assert.strictEqual(shipped.slides[0].rate, 0.25);
  assert.strictEqual(find(rootNode, function (node) { return node.className === 'instruction'; }).textContent, INSTRUCTION);
  assert.strictEqual(find(rootNode, function (node) { return node.className === 'quiz-status'; }).textContent, 'word_shadowing_025 · Level 1 · 步驟 1/1');
  assert.deepStrictEqual(visibleButtons(rootNode).map(function (node) { return node.textContent; }), ['播放']);
  const play = buttonText(rootNode, '播放');
  const record = recordButton(rootNode);
  const submit = buttonText(rootNode, '提交');
  assert.strictEqual(record.hidden, true);
  assert.strictEqual(record.textContent, '開始錄音');
  assert.ok(record.className.indexOf('q4-record') !== -1);
  assert.strictEqual(submit.hidden, true);
  assert.ok(!buttonText(rootNode, '完成跟讀'));
  assert.strictEqual(find(rootNode, function (node) { return node.className === 'record-box q4-record-box'; }).hidden, true);
  click(play);
  assert.strictEqual(play.textContent, '重播');
  assert.strictEqual(audio.playCalls, 1);
  assert.strictEqual(audio.playedRate, 0.25);
  assert.strictEqual(record.hidden, false);
  assert.strictEqual(record.parentNode, play.parentNode);
  assert.ok(play.parentNode.className.indexOf('q4-demo-row') !== -1);
  assert.ok(play.parentNode.children.indexOf(play) < play.parentNode.children.indexOf(record));
  assert.strictEqual(submit.hidden, true);
  assert.strictEqual(statusNode(rootNode).textContent, STATUS_IDLE);
  assert.deepStrictEqual(visibleButtons(rootNode).map(function (node) { return node.textContent; }), ['重播', '開始錄音']);
  assert.ok(!buttonText(rootNode, '完成跟讀'));
  const css = read('css/app.css');
  assert.ok(/\.btn\.q4-record\s*\{[^}]*background:\s*#e03131/.test(css));
  assert.ok(read('group.html').indexOf('js/quiz-runner.js?v=20261220q44listen') !== -1);
  assert.ok(read('group.html').indexOf('css/app.css?v=20261220q44listen') !== -1);
});

test('a finished Q4 take shows the player, 重新錄, and 提交 below the player', async function () {
  installDom();
  installRecorder();
  const rootNode = runQ4();
  click(buttonText(rootNode, '播放'));
  const record = recordButton(rootNode);
  const submit = buttonText(rootNode, '提交');
  click(record);
  assert.strictEqual(submit.hidden, true);
  await flush();
  assert.strictEqual(record.textContent, '停止錄音');
  assert.strictEqual(statusNode(rootNode).textContent, STATUS_REC);
  assert.strictEqual(submit.hidden, true);
  assert.strictEqual(playbackNode(rootNode).children.length, 0);
  assert.strictEqual(buttonText(rootNode, '重播').hidden, false);
  click(record);
  assert.strictEqual(record.textContent, '重新錄');
  assert.strictEqual(statusNode(rootNode).textContent, STATUS_DONE);
  const playback = playbackNode(rootNode);
  assert.strictEqual(playback.children[0].textContent, '重聽自己');
  assert.strictEqual(playback.children[1].tagName, 'AUDIO');
  assert.strictEqual(playback.children[1].controls, true);
  assert.strictEqual(playback.children[1].src, 'blob:q4-take');
  assert.strictEqual(submit.hidden, false);
  assert.strictEqual(submit.textContent, '提交');
  assert.ok(comesBefore(rootNode, playback.children[1], submit));
  assert.ok(submit.parentNode.className.indexOf('record-playback') === -1);
  assert.strictEqual(buttonText(rootNode, '重播').textContent, '重播');
  assert.deepStrictEqual(visibleButtons(rootNode).map(function (node) { return node.textContent; }), ['重播', '重新錄', '提交']);
  assert.ok(!buttonText(rootNode, '完成跟讀'));
});

test('提交 is absent until a take finishes when the microphone works, and 提交 advances', async function () {
  installDom();
  installRecorder();
  let passed = 0;
  const rootNode = runQ4(q4Quiz([{ type: 'prompt', text: '第二頁' }]), function () { passed += 1; });
  const submit = buttonText(rootNode, '提交');
  click(submit);
  assert.strictEqual(passed, 0);
  assert.ok(buttonText(rootNode, '播放'));
  click(buttonText(rootNode, '播放'));
  click(submit);
  assert.strictEqual(passed, 0);
  assert.strictEqual(submit.hidden, true);
  const record = recordButton(rootNode);
  click(record);
  await flush();
  click(submit);
  assert.strictEqual(passed, 0);
  assert.strictEqual(record.textContent, '停止錄音');
  click(record);
  assert.strictEqual(submit.hidden, false);
  click(submit);
  assert.strictEqual(passed, 0);
  assert.strictEqual(find(rootNode, function (node) { return node.className === 'prompt'; }).textContent, '第二頁');
  assert.ok(buttonText(rootNode, '下一題'));
  assert.ok(!buttonText(rootNode, '完成跟讀'));
  const prevTimeout = global.setTimeout;
  global.setTimeout = function (fn) { fn(); return 0; };
  try {
    click(buttonText(rootNode, '下一題'));
    assert.strictEqual(passed, 1);
  } finally {
    global.setTimeout = prevTimeout;
  }
});

test('an unfinished 重新錄 hides 提交 until the new take finishes, and 重播 stays', async function () {
  installDom();
  installRecorder();
  const rootNode = runQ4();
  click(buttonText(rootNode, '播放'));
  const record = recordButton(rootNode);
  click(record);
  await flush();
  click(record);
  const submit = buttonText(rootNode, '提交');
  assert.strictEqual(submit.hidden, false);
  const firstSrc = playbackNode(rootNode).children[1].src;
  click(record);
  await flush();
  assert.strictEqual(record.textContent, '停止錄音');
  assert.strictEqual(submit.hidden, true);
  assert.strictEqual(playbackNode(rootNode).children.length, 0);
  assert.strictEqual(buttonText(rootNode, '重播').textContent, '重播');
  click(buttonText(rootNode, '重播'));
  assert.strictEqual(demoAudio(rootNode).playCalls, 2);
  assert.strictEqual(demoAudio(rootNode).playedRate, 0.25);
  click(record);
  assert.strictEqual(record.textContent, '重新錄');
  assert.strictEqual(submit.hidden, false);
  assert.strictEqual(playbackNode(rootNode).children[1].src, firstSrc);
  assert.ok(!buttonText(rootNode, '完成跟讀'));
});

test('a microphone that cannot be used shows 提交 before any finished take', async function () {
  installDom();
  installRecorder();
  const rootNode = runQ4();
  click(buttonText(rootNode, '播放'));
  global.MediaRecorder = undefined;
  click(recordButton(rootNode));
  assert.strictEqual(statusNode(rootNode).textContent, STATUS_UNSUPPORTED);
  assert.strictEqual(buttonText(rootNode, '提交').hidden, false);
  assert.strictEqual(recordButton(rootNode).textContent, '開始錄音');
  assert.strictEqual(playbackNode(rootNode).children.length, 0);

  installDom();
  installRecorder();
  const denied = runQ4();
  click(buttonText(denied, '播放'));
  global.navigator.mediaDevices.getUserMedia = function () {
    return Promise.reject(new Error('denied'));
  };
  click(recordButton(denied));
  assert.strictEqual(buttonText(denied, '提交').hidden, true);
  await flush();
  assert.strictEqual(statusNode(denied).textContent, STATUS_NO_MIC);
  assert.strictEqual(buttonText(denied, '提交').hidden, false);
  assert.strictEqual(recordButton(denied).textContent, '開始錄音');

  installDom();
  installRecorder(null, { startThrows: true });
  const cannotStart = runQ4();
  click(buttonText(cannotStart, '播放'));
  click(recordButton(cannotStart));
  await flush();
  assert.strictEqual(statusNode(cannotStart).textContent, STATUS_NO_MIC);
  assert.strictEqual(buttonText(cannotStart, '提交').hidden, false);
  assert.strictEqual(recordButton(cannotStart).textContent, '開始錄音');

  installDom();
  installRecorder(null, { stopThrows: true });
  let passed = 0;
  const cannotStop = runQ4(null, function () { passed += 1; });
  click(buttonText(cannotStop, '播放'));
  click(recordButton(cannotStop));
  await flush();
  click(recordButton(cannotStop));
  assert.strictEqual(statusNode(cannotStop).textContent, STATUS_NO_STOP);
  assert.strictEqual(buttonText(cannotStop, '提交').hidden, false);
  assert.strictEqual(playbackNode(cannotStop).children.length, 0);
  const prevTimeout = global.setTimeout;
  global.setTimeout = function (fn) { fn(); return 0; };
  try {
    click(buttonText(cannotStop, '提交'));
    assert.strictEqual(passed, 1);
  } finally {
    global.setTimeout = prevTimeout;
  }
});

test('a failed 重新錄 keeps the finished take and 提交', async function () {
  installDom();
  installRecorder();
  const rootNode = runQ4();
  click(buttonText(rootNode, '播放'));
  const record = recordButton(rootNode);
  click(record);
  await flush();
  click(record);
  assert.strictEqual(record.textContent, '重新錄');
  global.navigator.mediaDevices.getUserMedia = function () {
    return Promise.reject(new Error('denied'));
  };
  click(record);
  await flush();
  assert.strictEqual(record.textContent, '重新錄');
  assert.strictEqual(statusNode(rootNode).textContent, STATUS_NO_MIC);
  assert.strictEqual(buttonText(rootNode, '提交').hidden, false);
  assert.strictEqual(playbackNode(rootNode).children[1].tagName, 'AUDIO');
  assert.strictEqual(buttonText(rootNode, '重播').textContent, '重播');
});

test('Q4 follows the slide rate instead of a fixed override', function () {
  installDom();
  const rootNode = runQ4(q4Quiz(null, 0.5));
  const audio = demoAudio(rootNode);
  assert.strictEqual(audio.playbackRate, 0.5);
  click(buttonText(rootNode, '播放'));
  assert.strictEqual(audio.playedRate, 0.5);
  assert.strictEqual(buttonText(rootNode, '重播').textContent, '重播');
});

test('whole-sentence shadowing still shows 完成跟讀 and is unchanged', function () {
  installDom();
  function runOther(objective, jsonRate, expectedRate) {
    const rootNode = document.createElement('div');
    QuizRunner.run({
      quiz_id: 'other-' + objective,
      objective: objective,
      level: 1,
      slides: [{
        type: 'audio_shadow',
        instruction: '請跟讀成句（' + jsonRate + '×）',
        audio: 'https://example.com/sentence.wav',
        rate: jsonRate,
      }],
    }, rootNode, { onPass: function () {} });
    const audio = demoAudio(rootNode);
    assert.strictEqual(audio.controls, true, objective);
    assert.strictEqual(audio.playbackRate, expectedRate, objective);
    assert.ok(buttonText(rootNode, '播放'), objective);
    assert.strictEqual(buttonText(rootNode, '播放').textContent, '播放');
    const record = find(rootNode, function (node) {
      return node.tagName === 'BUTTON' && node.textContent === '開始錄音';
    });
    assert.ok(record, objective);
    assert.strictEqual(record.hidden, false, objective);
    assert.strictEqual(record.className, 'btn', objective);
    assert.ok(buttonText(rootNode, '完成跟讀'), objective);
    assert.strictEqual(buttonText(rootNode, '完成跟讀').hidden, false, objective);
    assert.ok(!recordButton(rootNode), objective);
    assert.ok(!buttonText(rootNode, '提交'), objective);
    assert.ok(!buttonText(rootNode, '重新錄'), objective);
    assert.strictEqual(statusNode(rootNode).textContent, OTHER_STATUS_IDLE, objective);
    return rootNode;
  }
  runOther('sentence_shadowing_075', 1, 0.75);
  runOther('sentence_shadowing_125', 1, 1.25);
  const listen = document.createElement('div');
  QuizRunner.run({
    quiz_id: 'listen-sample',
    objective: 'example_sentences_listening',
    level: 1,
    slides: [{
      type: 'audio_listen',
      audio: 'https://example.com/listen.wav',
      rate: 1,
      self_check: false,
    }],
  }, listen, { onPass: function () {} });
  assert.strictEqual(demoAudio(listen).controls, true);
  assert.ok(buttonText(listen, '下一題'));
  assert.ok(!buttonText(listen, '完成跟讀'));
  assert.ok(!recordButton(listen));
  assert.ok(!buttonText(listen, '提交'));
});

function installMailRecorder() {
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
  URL.createObjectURL = function () { return 'blob:q4-mail'; };
  URL.revokeObjectURL = function () {};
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

function captureFetch() {
  const calls = [];
  global.fetch = function (url, init) {
    calls.push({ url: url, init: init });
    return Promise.resolve({ ok: true, status: 200 });
  };
  return calls;
}

async function recordTake(rootNode) {
  const play = buttonText(rootNode, '播放');
  if (play) click(play);
  const record = recordButton(rootNode);
  click(record);
  await flush();
  assert.strictEqual(record.textContent, '停止錄音');
  click(record);
  assert.strictEqual(record.textContent, '重新錄');
  assert.strictEqual(buttonText(rootNode, '提交').hidden, false);
}

test('提交 emails the finished Q4 take on screen, including ある, and not an unfinished one', async function () {
  installDom();
  installMailRecorder();
  const hkt = installClock(Date.parse('2026-12-07T07:30:45.000Z'));
  const calls = captureFetch();
  global.Sync = { currentUser: function () { return 'learner@example.com'; } };
  const sentence = '極く狭い路地の奥にひっそりとある店で、少しでも気を抜くと見落としてしまう。';
  const chashu = '叉焼はめっちゃしっとりしてて、味も濃厚。ちょっと焦げ目もある。';
  const quiz = JSON.parse(read('data/quizzes/shadow-025-roji-1-v1.json'));
  quiz.slides.push({ type: 'prompt', text: '第二頁' });
  const rootNode = document.createElement('div');
  let passed = 0;
  try {
    QuizRunner.run(quiz, rootNode, { onPass: function () { passed += 1; } });
    assert.strictEqual(find(rootNode, function (node) { return node.className === 'instruction'; }).textContent, INSTRUCTION);
    assert.strictEqual(find(rootNode, function (node) { return node.className === 'quiz-status'; }).textContent, 'word_shadowing_025 · Level 1 · 步驟 1/2');
    const submit = buttonText(rootNode, '提交');
    click(submit);
    await flush();
    assert.strictEqual(calls.length, 0);
    assert.strictEqual(passed, 0);
    await recordTake(rootNode);
    assert.strictEqual(calls.length, 0);
    assert.strictEqual(statusNode(rootNode).textContent, STATUS_DONE);
    assert.ok(statusNode(rootNode).textContent.indexOf('寄去分析') === -1);
    assert.ok(!buttonText(rootNode, '完成跟讀'));
    hkt.advance(12000);
    click(recordButton(rootNode));
    await flush();
    assert.strictEqual(recordButton(rootNode).textContent, '停止錄音');
    assert.strictEqual(submit.hidden, true);
    click(submit);
    await flush();
    assert.strictEqual(calls.length, 0);
    assert.ok(buttonText(rootNode, '重播'));
    assert.strictEqual(find(rootNode, function (node) { return node.className === 'prompt' && node.textContent === '第二頁'; }), null);
    click(recordButton(rootNode));
    assert.strictEqual(recordButton(rootNode).textContent, '重新錄');
    assert.strictEqual(submit.hidden, false);
    assert.strictEqual(calls.length, 0);
    hkt.advance(3000);
    click(submit);
    assert.strictEqual(find(rootNode, function (node) { return node.className === 'prompt'; }).textContent, '第二頁');
    assert.strictEqual(passed, 0);
    await flush();
    await flush();
    assert.strictEqual(calls.length, 1);
    assert.strictEqual(calls[0].url, QuizRunner.Q34_COMPLETION_RELAY_URL);
    assert.strictEqual(calls[0].init.method, 'POST');
    assert.strictEqual(calls[0].init.credentials, 'omit');
    const payload = JSON.parse(calls[0].init.body);
    assert.deepStrictEqual(Object.keys(payload).sort(), [
      'audio', 'chunk', 'filename', 'mime', 'objective', 'prompt', 'q_number', 'quiz_id', 'time_hkt', 'user',
    ]);
    assert.strictEqual(payload.filename, 'Q4_極く_20261207-153057_HKT.webm');
    assert.strictEqual(payload.chunk, '極く');
    assert.strictEqual(payload.prompt, '極く');
    assert.strictEqual(payload.q_number, 'Q4');
    assert.strictEqual(payload.objective, 'word_shadowing_025');
    assert.strictEqual(payload.quiz_id, 'shadow-025-roji-1-v1');
    assert.strictEqual(payload.time_hkt, '20261207-153100 HKT');
    assert.strictEqual(payload.user, 'learner@example.com');
    assert.strictEqual(payload.mime, 'audio/webm;codecs=opus');
    assert.strictEqual(Buffer.from(payload.audio, 'base64').toString(), 'take-2');
    assert.ok(!Object.prototype.hasOwnProperty.call(payload, 'yifa'));
    assert.ok(!Object.prototype.hasOwnProperty.call(payload, 'session_id'));
    assert.ok(!Object.prototype.hasOwnProperty.call(payload, 'sentence'));
    assert.ok(JSON.stringify(payload).indexOf(sentence) === -1);
    assert.ok(JSON.stringify(payload).indexOf(chashu) === -1);

    calls.length = 0;
    delete global.Sync;
    installDom();
    installMailRecorder();
    const keptCalls = captureFetch();
    const kept = document.createElement('div');
    QuizRunner.run(JSON.parse(read('data/quizzes/shadow-025-roji-1-v1.json')), kept, { onPass: function () {} });
    assert.strictEqual(find(kept, function (node) { return node.className === 'quiz-status'; }).textContent, 'word_shadowing_025 · Level 1 · 步驟 1/1');
    assert.strictEqual(find(kept, function (node) { return node.className === 'instruction'; }).textContent, INSTRUCTION);
    await recordTake(kept);
    global.navigator.mediaDevices.getUserMedia = function () {
      return Promise.reject(new Error('denied'));
    };
    click(recordButton(kept));
    await flush();
    assert.strictEqual(statusNode(kept).textContent, STATUS_NO_MIC);
    assert.strictEqual(playbackNode(kept).children[1].tagName, 'AUDIO');
    click(buttonText(kept, '提交'));
    await flush();
    await flush();
    assert.strictEqual(keptCalls.length, 1);
    const keptPayload = JSON.parse(keptCalls[0].init.body);
    assert.strictEqual(Buffer.from(keptPayload.audio, 'base64').toString(), 'take-1');
    assert.strictEqual(keptPayload.chunk, '極く');
    assert.ok(!Object.prototype.hasOwnProperty.call(keptPayload, 'user'));

    calls.length = 0;
    installDom();
    installMailRecorder();
    const aruCalls = [];
    global.fetch = function (url, init) {
      aruCalls.push({ url: url, init: init });
      return Promise.reject(new Error('offline'));
    };
    const aruQuiz = JSON.parse(read('data/quizzes/shadow-025-chashu-shittori-8-v1.json'));
    const aru = document.createElement('div');
    let aruPassed = 0;
    QuizRunner.run(aruQuiz, aru, { onPass: function () { aruPassed += 1; } });
    await recordTake(aru);
    assert.strictEqual(statusNode(aru).textContent, STATUS_DONE);
    assert.ok(statusNode(aru).textContent.indexOf('寄去分析') === -1);
    const prevTimeout = global.setTimeout;
    global.setTimeout = function (fn) { fn(); return 0; };
    try {
      click(buttonText(aru, '提交'));
      assert.strictEqual(find(aru, function (node) {
        return node.className && node.className.indexOf('quiz-feedback') !== -1;
      }).textContent, '正確！');
      assert.strictEqual(aruPassed, 1);
    } finally {
      global.setTimeout = prevTimeout;
    }
    await flush();
    await flush();
    assert.strictEqual(aruCalls.length, 1);
    const aruPayload = JSON.parse(aruCalls[0].init.body);
    assert.strictEqual(aruPayload.chunk, 'ある');
    assert.strictEqual(aruPayload.prompt, 'ある');
    assert.strictEqual(aruPayload.q_number, 'Q4');
    assert.strictEqual(aruPayload.objective, 'word_shadowing_025');
    assert.strictEqual(aruPayload.quiz_id, 'shadow-025-chashu-shittori-8-v1');
    assert.ok(aruPayload.filename.indexOf('Q4_ある_') === 0);
    assert.ok(aruPayload.filename.indexOf('_HKT.') !== -1);
    assert.ok(JSON.stringify(aruPayload).indexOf(chashu) === -1);
    assert.ok(!Object.prototype.hasOwnProperty.call(aruPayload, 'session_id'));
    assert.ok(!Object.prototype.hasOwnProperty.call(aruPayload, 'user'));
    const how = read('README.md').split('\n').filter(function (line) {
      return line.indexOf('Q4 `word_shadowing_025`') !== -1 && line.indexOf('暫時下架') !== -1;
    });
    assert.strictEqual(how.length, 1);
    assert.ok(how[0].indexOf('https://q34-test-site-relay.larrytesting.workers.dev') !== -1);
    assert.ok(how[0].indexOf('Q4_{目標詞}_{yyyyMMdd-HHmmss}_HKT.{ext}') !== -1);
    assert.ok(how[0].indexOf('ある嗰題係「ある」') !== -1);
    assert.ok(how[0].indexOf('完成跟讀') !== -1);
    assert.ok(how[0].indexOf(CACHE) !== -1);
  } finally {
    hkt.restore();
    delete global.Sync;
    delete global.fetch;
  }
});

test('a microphone that cannot be used does not email, and a failed send still advances', async function () {
  const prevTimeout = global.setTimeout;
  global.setTimeout = function (fn) { fn(); return 0; };
  try {
    installDom();
    installRecorder();
    const calls = captureFetch();
    let passed = 0;
    const unsupported = runQ4(null, function () { passed += 1; });
    click(buttonText(unsupported, '播放'));
    global.MediaRecorder = undefined;
    click(recordButton(unsupported));
    assert.strictEqual(statusNode(unsupported).textContent, STATUS_UNSUPPORTED);
    click(buttonText(unsupported, '提交'));
    assert.strictEqual(passed, 1);
    assert.strictEqual(calls.length, 0);

    installDom();
    installRecorder();
    const deniedCalls = captureFetch();
    let deniedPassed = 0;
    const denied = runQ4(null, function () { deniedPassed += 1; });
    click(buttonText(denied, '播放'));
    global.navigator.mediaDevices.getUserMedia = function () {
      return Promise.reject(new Error('denied'));
    };
    click(recordButton(denied));
    await flush();
    assert.strictEqual(statusNode(denied).textContent, STATUS_NO_MIC);
    click(buttonText(denied, '提交'));
    assert.strictEqual(deniedPassed, 1);
    assert.strictEqual(deniedCalls.length, 0);

    installDom();
    installRecorder(null, { stopThrows: true });
    const stopCalls = captureFetch();
    let stopPassed = 0;
    const cannotStop = runQ4(null, function () { stopPassed += 1; });
    click(buttonText(cannotStop, '播放'));
    click(recordButton(cannotStop));
    await flush();
    click(recordButton(cannotStop));
    assert.strictEqual(statusNode(cannotStop).textContent, STATUS_NO_STOP);
    assert.strictEqual(playbackNode(cannotStop).children.length, 0);
    click(buttonText(cannotStop, '提交'));
    assert.strictEqual(stopPassed, 1);
    assert.strictEqual(stopCalls.length, 0);

    installDom();
    installMailRecorder();
    const failCalls = [];
    global.fetch = function (url, init) {
      failCalls.push({ url: url, init: init });
      return Promise.reject(new Error('offline'));
    };
    let failPassed = 0;
    const failed = runQ4(q4Quiz([{ type: 'prompt', text: '第二頁' }]), function () { failPassed += 1; });
    await recordTake(failed);
    click(buttonText(failed, '提交'));
    assert.strictEqual(find(failed, function (node) { return node.className === 'prompt'; }).textContent, '第二頁');
    assert.strictEqual(failPassed, 0);
    await flush();
    await flush();
    assert.strictEqual(failCalls.length, 1);
    assert.strictEqual(failCalls[0].url, QuizRunner.Q34_COMPLETION_RELAY_URL);
    const payload = JSON.parse(failCalls[0].init.body);
    assert.strictEqual(payload.q_number, 'Q4');
    assert.strictEqual(payload.chunk, '極く');
    assert.strictEqual(Buffer.from(payload.audio, 'base64').toString(), 'take-1');
  } finally {
    global.setTimeout = prevTimeout;
    delete global.fetch;
  }
});

test('Q7 emails the finished take as Q7, and a missing or failed send still advances', async function () {
  installDom();
  installMailRecorder();
  const hkt = installClock(Date.parse('2026-12-16T03:17:00.000Z'));
  const calls = captureFetch();
  global.Sync = { currentUser: function () { return 'learner@example.com'; } };
  const sentence = '極く狭い路地の奥にひっそりとある店で、少しでも気を抜くと見落としてしまう。';
  const chashu = '叉焼はめっちゃしっとりしてて、味も濃厚。ちょっと焦げ目もある。';
  const prevTimeout = global.setTimeout;
  global.setTimeout = function (fn) { fn(); return 0; };
  try {
    const quiz = JSON.parse(read('data/quizzes/shadow-05-roji-1-v1.json'));
    quiz.slides[0].text = '極く';
    quiz.slides[0].gloss = '極其';
    quiz.slides.push({ type: 'prompt', text: '第二頁' });
    const rootNode = document.createElement('div');
    let passed = 0;
    QuizRunner.run(quiz, rootNode, { onPass: function () { passed += 1; } });
    assert.strictEqual(find(rootNode, function (node) { return node.className === 'instruction'; }).textContent, '請聽 0.5× 詞塊示範，然後開始錄音跟讀。');
    assert.strictEqual(demoAudio(rootNode).controls, false);
    assert.strictEqual(demoAudio(rootNode).playbackRate, 0.5);
    const bodyBits = [];
    walk(find(rootNode, function (node) { return node.className === 'quiz-body'; }), function (node) {
      if (node._text) bodyBits.push(node._text);
    });
    assert.ok(bodyBits.indexOf('極く') === -1);
    assert.ok(bodyBits.indexOf('極其') === -1);
    assert.deepStrictEqual(visibleButtons(rootNode).map(function (node) { return node.textContent; }), ['播放']);
    assert.strictEqual(buttonText(rootNode, '提交').hidden, true);
    assert.ok(!buttonText(rootNode, '完成跟讀'));
    click(buttonText(rootNode, '提交'));
    await flush();
    assert.strictEqual(calls.length, 0);
    assert.strictEqual(passed, 0);
    click(buttonText(rootNode, '播放'));
    assert.strictEqual(demoAudio(rootNode).playedRate, 0.5);
    assert.strictEqual(buttonText(rootNode, '重播').textContent, '重播');
    assert.strictEqual(recordButton(rootNode).hidden, false);
    assert.ok(recordButton(rootNode).className.indexOf('q4-record') !== -1);
    assert.strictEqual(statusNode(rootNode).textContent, STATUS_IDLE);
    click(recordButton(rootNode));
    await flush();
    assert.strictEqual(recordButton(rootNode).textContent, '停止錄音');
    assert.strictEqual(buttonText(rootNode, '提交').hidden, true);
    click(buttonText(rootNode, '提交'));
    await flush();
    assert.strictEqual(calls.length, 0);
    assert.strictEqual(find(rootNode, function (node) { return node.className === 'prompt' && node.textContent === '第二頁'; }), null);
    click(recordButton(rootNode));
    assert.strictEqual(recordButton(rootNode).textContent, '重新錄');
    assert.strictEqual(statusNode(rootNode).textContent, STATUS_DONE);
    assert.strictEqual(playbackNode(rootNode).children[0].textContent, '重聽自己');
    assert.strictEqual(playbackNode(rootNode).children[1].tagName, 'AUDIO');
    assert.strictEqual(buttonText(rootNode, '提交').hidden, false);
    assert.ok(comesBefore(rootNode, playbackNode(rootNode).children[1], buttonText(rootNode, '提交')));
    assert.deepStrictEqual(visibleButtons(rootNode).map(function (node) { return node.textContent; }), ['重播', '重新錄', '提交']);
    assert.ok(!buttonText(rootNode, '完成跟讀'));
    click(buttonText(rootNode, '提交'));
    assert.strictEqual(find(rootNode, function (node) { return node.className === 'prompt'; }).textContent, '第二頁');
    assert.strictEqual(passed, 0);
    await flush();
    await flush();
    assert.strictEqual(calls.length, 1);
    assert.strictEqual(calls[0].url, QuizRunner.Q34_COMPLETION_RELAY_URL);
    assert.strictEqual(calls[0].init.method, 'POST');
    assert.strictEqual(calls[0].init.credentials, 'omit');
    const payload = JSON.parse(calls[0].init.body);
    assert.deepStrictEqual(Object.keys(payload).sort(), [
      'audio', 'chunk', 'filename', 'mime', 'objective', 'prompt', 'q_number', 'quiz_id', 'time_hkt', 'user',
    ]);
    assert.strictEqual(payload.filename, 'Q7_極く_20261216-111700_HKT.webm');
    assert.strictEqual(payload.chunk, '極く');
    assert.strictEqual(payload.prompt, '極く');
    assert.strictEqual(payload.q_number, 'Q7');
    assert.strictEqual(payload.objective, 'tone_shadowing_05');
    assert.strictEqual(payload.quiz_id, 'shadow-05-roji-1-v1');
    assert.strictEqual(payload.time_hkt, '20261216-111700 HKT');
    assert.strictEqual(payload.user, 'learner@example.com');
    assert.strictEqual(payload.mime, 'audio/webm;codecs=opus');
    assert.strictEqual(Buffer.from(payload.audio, 'base64').toString(), 'take-1');
    assert.ok(payload.filename.indexOf('Q4_') !== 0);
    assert.ok(!Object.prototype.hasOwnProperty.call(payload, 'yifa'));
    assert.ok(JSON.stringify(payload).indexOf(sentence) === -1);
    assert.ok(JSON.stringify(payload).indexOf(chashu) === -1);

    calls.length = 0;
    delete global.Sync;
    installDom();
    installMailRecorder();
    const aruCalls = captureFetch();
    const aruQuiz = JSON.parse(read('data/quizzes/shadow-05-chashu-shittori-8-v1.json'));
    const aru = document.createElement('div');
    let aruPassed = 0;
    QuizRunner.run(aruQuiz, aru, { onPass: function () { aruPassed += 1; } });
    await recordTake(aru);
    click(buttonText(aru, '提交'));
    assert.strictEqual(find(aru, function (node) {
      return node.className && node.className.indexOf('quiz-feedback') !== -1;
    }).textContent, '正確！');
    assert.strictEqual(aruPassed, 1);
    await flush();
    await flush();
    assert.strictEqual(aruCalls.length, 1);
    const aruPayload = JSON.parse(aruCalls[0].init.body);
    assert.strictEqual(aruPayload.chunk, 'ある');
    assert.strictEqual(aruPayload.prompt, 'ある');
    assert.strictEqual(aruPayload.q_number, 'Q7');
    assert.strictEqual(aruPayload.objective, 'tone_shadowing_05');
    assert.strictEqual(aruPayload.quiz_id, 'shadow-05-chashu-shittori-8-v1');
    assert.ok(aruPayload.filename.indexOf('Q7_ある_') === 0);
    assert.ok(aruPayload.filename.indexOf('_HKT.webm') !== -1);
    assert.ok(JSON.stringify(aruPayload).indexOf(chashu) === -1);
    assert.ok(!Object.prototype.hasOwnProperty.call(aruPayload, 'user'));

    installDom();
    installRecorder();
    const deniedCalls = captureFetch();
    let deniedPassed = 0;
    const deniedQuiz = JSON.parse(read('data/quizzes/shadow-05-roji-1-v1.json'));
    const denied = document.createElement('div');
    QuizRunner.run(deniedQuiz, denied, { onPass: function () { deniedPassed += 1; } });
    click(buttonText(denied, '播放'));
    global.navigator.mediaDevices.getUserMedia = function () {
      return Promise.reject(new Error('denied'));
    };
    click(recordButton(denied));
    await flush();
    assert.strictEqual(statusNode(denied).textContent, STATUS_NO_MIC);
    assert.strictEqual(buttonText(denied, '提交').hidden, false);
    click(buttonText(denied, '提交'));
    assert.strictEqual(deniedPassed, 1);
    assert.strictEqual(deniedCalls.length, 0);

    installDom();
    installMailRecorder();
    const failCalls = [];
    global.fetch = function (url, init) {
      failCalls.push({ url: url, init: init });
      return Promise.reject(new Error('offline'));
    };
    let failPassed = 0;
    const failedQuiz = JSON.parse(read('data/quizzes/shadow-05-roji-1-v1.json'));
    failedQuiz.slides.push({ type: 'prompt', text: '第二頁' });
    const failedSend = document.createElement('div');
    QuizRunner.run(failedQuiz, failedSend, { onPass: function () { failPassed += 1; } });
    await recordTake(failedSend);
    click(buttonText(failedSend, '提交'));
    assert.strictEqual(find(failedSend, function (node) { return node.className === 'prompt'; }).textContent, '第二頁');
    assert.strictEqual(failPassed, 0);
    await flush();
    await flush();
    assert.strictEqual(failCalls.length, 1);
    assert.strictEqual(JSON.parse(failCalls[0].init.body).q_number, 'Q7');
  } finally {
    hkt.restore();
    global.setTimeout = prevTimeout;
    delete global.Sync;
    delete global.fetch;
  }
});

test('whole-sentence shadowing does not email when 完成跟讀 is pressed', async function () {
  installDom();
  installRecorder();
  const calls = captureFetch();
  const prevTimeout = global.setTimeout;
  global.setTimeout = function (fn) { fn(); return 0; };
  try {
    const sentence = document.createElement('div');
    let passed = 0;
    QuizRunner.run({
      quiz_id: 'other-sentence_shadowing_075',
      objective: 'sentence_shadowing_075',
      level: 1,
      chunk: { id: 1, text: '極く' },
      slides: [{
        type: 'audio_shadow',
        audio: 'https://example.com/sentence.wav',
        rate: 1,
      }],
    }, sentence, { onPass: function () { passed += 1; } });
    assert.strictEqual(statusNode(sentence).textContent, OTHER_STATUS_IDLE);
    const sentenceRecord = find(sentence, function (node) {
      return node.tagName === 'BUTTON' && node.textContent === '開始錄音';
    });
    click(sentenceRecord);
    await flush();
    click(sentenceRecord);
    await flush();
    assert.strictEqual(statusNode(sentence).textContent, OTHER_STATUS_DONE);
    click(buttonText(sentence, '完成跟讀'));
    await flush();
    assert.strictEqual(passed, 1);
    assert.strictEqual(calls.length, 0);
  } finally {
    global.setTimeout = prevTimeout;
    delete global.fetch;
  }
});

function finish() {
  if (failed.length) {
    console.error(failed.length + ' failed');
    process.exit(1);
  }
  console.log('all q4 word-shadow flow tests passed');
}

runQueue().then(finish, function (err) {
  console.error(err && err.stack ? err.stack : err);
  process.exit(1);
});
