/**
 * Q39 cloze_speak_chunk stays on disk and off the practice queue.
 * One pure Cantonese cloze. 提交 passes immediately and does not play.
 * 聽正確答案 plays the chunk audio, becomes 再聽, and shows a green 下一題.
 *   node test/cloze-speak-chunk.test.js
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
const CLOZE = '係一間喺一條___窄嘅巷仔盡頭靜靜雞藏住嘅舖，';
const OLD_MIXED = '係一間喺一條___狭い嘅路地の奥ひっそりとある嘅店、';
const GLOSS = '係一間喺一條極之窄嘅巷仔盡頭靜靜雞藏住嘅舖，';
const NAME = '極く';
const AUDIO = 'https://raw.githubusercontent.com/larryleungtsz/flashcard-app/03207c8ba3aaf48c0dc161abdc69d9c595a8fae0/audio/chunk-goku.mp3';
const LEXICON = 'https://app.notion.com/p/4113b2a72956817db787d2b54c94a30e';
const QUIZ_ID = 'q39-cloze-speak-chunk-goku-v1';
const CACHE = '20261216q7step';
const OLD_SOFT = '間舖匿喺條___窄嘅巷仔最入面，行過唔留神就會睇漏。';
const IDLE_STATUS = '錄完唔會評分。撳「完成」之後會寄去分析。';
const AFTER_STATUS = '可以重聽自己。撳「完成」之後會寄去分析，唔會評分。';

function loadQuiz() {
  return JSON.parse(read('data/quizzes/q39-cloze-speak-chunk-goku-v1.json'));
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
    this.hidden = false;
    this.controls = false;
    this.src = '';
    this.preload = '';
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
  Node.prototype.play = function () {
    this._plays += 1;
    return { then: function (ok) { if (ok) ok(); } };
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
    if (node._text) parts.push(node._text);
  });
  return parts.join('\n');
}

function click(node) {
  node.click();
}

function uiOf(rootNode) {
  const box = find(rootNode, function (node) {
    return String(node.className || '').split(/\s+/).indexOf('record-box') !== -1;
  });
  return {
    prompt: find(rootNode, function (node) {
      return String(node.className || '').indexOf('cloze-speak-prompt') !== -1;
    }),
    instruction: find(rootNode, function (node) { return node.className === 'yifa-instruction'; }),
    box: box,
    status: box ? find(box, function (node) { return node.className === 'record-status'; }) : null,
    record: box ? find(box, function (node) {
      return node.tagName === 'BUTTON' &&
        node.textContent !== '提交' &&
        node.textContent !== '完成' &&
        node.textContent !== '跳過';
    }) : null,
    done: find(rootNode, function (node) {
      return node.tagName === 'BUTTON' && node.textContent === '提交';
    }),
    skip: find(rootNode, function (node) {
      return node.tagName === 'BUTTON' && node.textContent === '跳過';
    }),
  };
}

function officialAudios(rootNode) {
  const scopes = [];
  if (rootNode) scopes.push(rootNode);
  if (global.document && document.body) scopes.push(document.body);
  const found = [];
  scopes.forEach(function (scope) {
    findAll(scope, function (node) {
      return node.tagName === 'AUDIO' && node.getAttribute('data-official-chunk-audio') === '1';
    }).forEach(function (node) {
      if (found.indexOf(node) === -1) found.push(node);
    });
  });
  return found;
}

function replayWrapOf(rootNode) {
  return find(rootNode, function (node) {
    return String(node.className || '').indexOf('cloze-after-submit') !== -1;
  });
}

function actionRowOf(rootNode) {
  return find(rootNode, function (node) {
    return String(node.className || '').indexOf('cloze-record-actions') !== -1;
  });
}

function ancestorHidden(node) {
  let cur = node;
  while (cur) {
    if (cur.hidden) return true;
    cur = cur.parentNode;
  }
  return false;
}

function shownControlPlayers(rootNode) {
  return findAll(rootNode, function (node) {
    return node.tagName === 'AUDIO' && node.controls === true && !ancestorHidden(node);
  });
}

function buttonText(rootNode, text) {
  return find(rootNode, function (node) {
    return node.tagName === 'BUTTON' && node.textContent === text;
  });
}

function flush() {
  return new Promise(function (resolve) { setImmediate(resolve); });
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
  if (typeof URL.createObjectURL !== 'function') URL.createObjectURL = function () { return 'blob:q39-take'; };
  if (typeof URL.revokeObjectURL !== 'function') URL.revokeObjectURL = function () {};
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

test('the pure Cantonese cloze stays on disk and off the practice queue for 極く', function () {
  const quiz = loadQuiz();
  const raw = read('data/quizzes/q39-cloze-speak-chunk-goku-v1.json');
  const manifest = JSON.parse(read('data/manifest.json'));
  const schedule = JSON.parse(read('data/schedule.json'));
  const groups = JSON.parse(read('data/groups.json'));
  assert.strictEqual(quiz.quiz_id, QUIZ_ID);
  assert.strictEqual(quiz.objective, 'cloze_speak_chunk');
  assert.strictEqual(quiz.objective, QuizRunner.CLOZE_SPEAK_OBJECTIVE);
  assert.strictEqual(quiz.q_number, 'Q39');
  assert.strictEqual(quiz.not_written_to_chunk_quiz_objectives, true);
  assert.strictEqual(quiz.level, 1);
  assert.strictEqual(quiz.variant, 1);
  assert.strictEqual(quiz.sentence, SENTENCE);
  assert.strictEqual(quiz.sentence, groups.groups[0].sentence);
  assert.strictEqual(groups.groups[0].slug, 'goku-semai-roji');
  assert.strictEqual(quiz.cloze_sentence, CLOZE);
  assert.strictEqual(quiz.pages[0].cloze_sentence, CLOZE);
  assert.strictEqual(GLOSS.replace('極之', '___'), CLOZE);
  assert.strictEqual(CLOZE.indexOf('___'), CLOZE.lastIndexOf('___'));
  assert.strictEqual(/[\u3040-\u30ff]/.test(CLOZE), false);
  assert.strictEqual(CLOZE.indexOf(NAME), -1);
  assert.strictEqual(quiz.spoken_target, NAME);
  assert.strictEqual(quiz.cantonese_gloss_not_shown, GLOSS);
  assert.notStrictEqual(quiz.cantonese_gloss_not_shown, quiz.cloze_sentence);
  assert.ok(quiz.notes.indexOf('Soft') !== -1);
  assert.ok(quiz.notes.indexOf('M13') !== -1);
  assert.ok(quiz.notes.indexOf('極之') !== -1);
  assert.ok(quiz.notes.indexOf('靜靜雞') !== -1);
  assert.ok(quiz.notes.indexOf('靜雞雞') !== -1);
  assert.ok(quiz.notes.indexOf('do not rewrite') !== -1);
  assert.strictEqual(raw.indexOf(OLD_SOFT), -1);
  assert.strictEqual(raw.indexOf(OLD_MIXED), -1);
  assert.strictEqual(raw.indexOf('日廣混合'), -1);
  assert.strictEqual(raw.indexOf(IDLE_STATUS), -1);
  assert.strictEqual(raw.indexOf(AFTER_STATUS), -1);
  assert.strictEqual(quiz.chunk.id, 1);
  assert.strictEqual(quiz.chunk.name, NAME);
  assert.strictEqual(quiz.chunk.text, NAME);
  assert.strictEqual(quiz.chunk.lexicon_url, LEXICON);
  assert.strictEqual(quiz.chunk.lexicon_status, 'locked');
  assert.strictEqual(quiz.chunk.audio_url, AUDIO);
  assert.strictEqual(quiz.runtime_rules.prompt_shows, 'yue_cloze_sentence_only');
  assert.strictEqual(quiz.runtime_rules.show_name, false);
  assert.strictEqual(quiz.runtime_rules.show_yifa, false);
  assert.strictEqual(quiz.runtime_rules.asr, false);
  assert.strictEqual(quiz.runtime_rules.scoring, false);
  assert.strictEqual(quiz.runtime_rules.play_audio_on_prompt, false);
  assert.strictEqual(quiz.runtime_rules.play_official_chunk_audio_after_recording, false);
  assert.strictEqual(quiz.runtime_rules.play_official_chunk_audio_on_pass, false);
  assert.strictEqual(quiz.runtime_rules.instruction, QuizRunner.CLOZE_SPEAK_INSTRUCTION);
  assert.strictEqual(quiz.recording_ui.max_recording_seconds, 5);
  assert.strictEqual(quiz.recording_ui.mic_permission_error, '未開到咪。');
  assert.strictEqual(quiz.recording_ui.complete_button_label, '提交');
  assert.strictEqual(QuizRunner.CLOZE_SUBMIT_LABEL, '提交');
  assert.strictEqual(QuizRunner.CLOZE_HEAR_LABEL, '聽正確答案');
  assert.strictEqual(QuizRunner.CLOZE_HEAR_AGAIN_LABEL, '再聽');
  assert.strictEqual(read('js/quiz-runner.js').indexOf('聽番'), -1);
  assert.strictEqual(read('js/quiz-runner.js').indexOf("'正確答案'"), -1);
  assert.strictEqual(quiz.recording_ui.official_replay_label, QuizRunner.CLOZE_HEAR_LABEL);
  assert.strictEqual(quiz.recording_ui.official_replay_again_label, QuizRunner.CLOZE_HEAR_AGAIN_LABEL);
  assert.strictEqual(quiz.recording_ui.continue_label, QuizRunner.CLOZE_NEXT_LABEL);
  assert.strictEqual(quiz.runtime_rules.on_complete, 'pass_immediately_then_show_hear_answer');
  assert.strictEqual(quiz.recording_ui.status_idle, '');
  assert.strictEqual(quiz.recording_ui.status_after_take, '');
  assert.strictEqual(quiz.recording_ui.status_recording_follows_q34, '錄音中…');
  assert.deepStrictEqual(quiz.recording_ui.record_button_states, ['開始錄音', '停止錄音', '再錄一次']);
  assert.strictEqual(quiz.recording_retention.filename_pattern, 'Q39_{chunk_name}_{yyyyMMdd-HHmmss}_HKT.{ext}');
  assert.deepStrictEqual(schedule.chunk_schedule.cloze_speak_chunk, ['T01']);
  assert.ok(!schedule.passage_schedule.cloze_speak_chunk);
  assert.ok(!schedule.sentence_schedule.cloze_speak_chunk);
  const live = manifest.quizzes.map(function (meta) { return meta.quiz_id; });
  assert.deepStrictEqual(live, ['q51-goku-yifa-to-meaning-object-link-v1', 'q50-goku-combined-image-to-meaning-object-v1', 'q56-goku-listen-sounding-pieces-combined-image-v1', 'q49-goku-sounding-mnemonic-to-combined-image-v1', 'sounding-roji-1-v1', 'q52-goku-sounding-short-to-sounding-split-link-v1', 'example-listen-roji-1-v1', 'q44-hear-tap-goku-v1', 'pronunciation-contrast-goku-v1', 'shadow-025-roji-1-v1', 'shadow-05-roji-1-v1', 'q59-goku-passage-yifa-to-yue-example-v1', 'yifa-to-spoken-target-goku-v1', 'yifa-to-yue-example-goku-v1', 'q51-goku-yifa-to-meaning-object-link-v1', 'meaning-object-roji-1-v1', 'q50-goku-combined-image-to-meaning-object-v1', 'q57-goku-combined-image-to-sounding-object-v1', 'q56-goku-listen-sounding-pieces-combined-image-v1', 'q55-goku-combined-image-to-sounding-short-bubbles-v1', 'q49-goku-sounding-mnemonic-to-combined-image-v1', 'q53-goku-sounding-object-description-to-sounding-split-v1', 'sounding-roji-1-v1', 'q52-goku-sounding-short-to-sounding-split-link-v1', 'q54-goku-sounding-mnemonic-to-spoken-japanese-v1', 'example-listen-roji-1-v1', 'q44-hear-tap-goku-v1', 'pronunciation-contrast-goku-v1', 'shadow-025-roji-1-v1', 'shadow-05-roji-1-v1', 'q39-cloze-speak-chunk-goku-v1', 'q59-goku-passage-yifa-to-yue-example-v1', 'yifa-to-spoken-target-goku-v1', 'q51-goku-yifa-to-meaning-object-link-v1', 'q50-goku-combined-image-to-meaning-object-v1', 'q56-goku-listen-sounding-pieces-combined-image-v1', 'q49-goku-sounding-mnemonic-to-combined-image-v1', 'sounding-roji-1-v1', 'q52-goku-sounding-short-to-sounding-split-link-v1', 'example-listen-roji-1-v1', 'q44-hear-tap-goku-v1', 'pronunciation-contrast-goku-v1', 'shadow-025-roji-1-v1', 'shadow-05-roji-1-v1', 'q59-goku-passage-yifa-to-yue-example-v1', 'yifa-to-spoken-target-goku-v1', 'yifa-to-yue-example-goku-v1', 'meaning-object-roji-1-v1', 'q57-goku-combined-image-to-sounding-object-v1', 'q55-goku-combined-image-to-sounding-short-bubbles-v1', 'q53-goku-sounding-object-description-to-sounding-split-v1', 'q54-goku-sounding-mnemonic-to-spoken-japanese-v1', 'q39-cloze-speak-chunk-goku-v1', 'yifa-to-yue-example-goku-v1', 'meaning-object-roji-1-v1', 'q57-goku-combined-image-to-sounding-object-v1', 'q55-goku-combined-image-to-sounding-short-bubbles-v1', 'q53-goku-sounding-object-description-to-sounding-split-v1', 'q54-goku-sounding-mnemonic-to-spoken-japanese-v1', 'q39-cloze-speak-chunk-goku-v1', 'yifa-to-yue-example-goku-v1', 'meaning-object-roji-1-v1', 'q57-goku-combined-image-to-sounding-object-v1', 'q55-goku-combined-image-to-sounding-short-bubbles-v1', 'q53-goku-sounding-object-description-to-sounding-split-v1', 'q54-goku-sounding-mnemonic-to-spoken-japanese-v1', 'shadow-025-roji-1-v1', 'q44-hear-tap-goku-v1', 'q59-goku-passage-yifa-to-yue-example-v1', 'yifa-to-spoken-target-goku-v1', 'q60-goku-yifa-to-sounding-object-v1', 'q61-goku-sounding-object-to-speaking-v1', 'q39-cloze-speak-chunk-goku-v1', 'q60-goku-yifa-to-sounding-object-v1', 'q61-goku-sounding-object-to-speaking-v1', 'q39-cloze-speak-chunk-goku-v1']);
  assert.ok(fs.existsSync(path.join(root, 'data/quizzes/' + QUIZ_ID + '.json')));
  assert.ok(manifest.quizzes.some(function (meta) {
    return meta.quiz_id === QUIZ_ID && meta.objective === 'cloze_speak_chunk';
  }));
  assert.ok(manifest.quizzes.some(function (meta) {
    return meta.quiz_id === 'yifa-to-spoken-target-goku-v1' &&
      meta.objective === 'yifa_to_spoken_target';
  }));
  assert.ok(!manifest.quizzes.some(function (meta) {
    return meta.quiz_id === 'name-to-spoken-target-goku-v1' ||
      meta.objective === 'name_to_spoken_target';
  }));
  const now = Date.parse('2026-12-09T04:00:00.000Z');
  const fresh = { stageIndex: 0, lastCompletedAt: null };
  assert.deepStrictEqual(Schedule.dueStages({
    objective: 'cloze_speak_chunk',
    kind: 'chunk',
    schedule: schedule,
    chunkState: fresh,
    completedStages: [],
    now: now,
    admitted: true,
    skipped: false,
  }), ['T01']);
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
    const presented = Schedule.fixedPracticeSequence(manifest.quizzes);
  assert.deepStrictEqual(presented.map(function (meta) { return meta.quiz_id; }), ['q51-goku-yifa-to-meaning-object-link-v1', 'q50-goku-combined-image-to-meaning-object-v1', 'q56-goku-listen-sounding-pieces-combined-image-v1', 'q49-goku-sounding-mnemonic-to-combined-image-v1', 'sounding-roji-1-v1', 'q52-goku-sounding-short-to-sounding-split-link-v1', 'example-listen-roji-1-v1', 'q44-hear-tap-goku-v1', 'pronunciation-contrast-goku-v1', 'shadow-025-roji-1-v1', 'shadow-05-roji-1-v1', 'q59-goku-passage-yifa-to-yue-example-v1', 'yifa-to-spoken-target-goku-v1', 'yifa-to-yue-example-goku-v1', 'q51-goku-yifa-to-meaning-object-link-v1', 'meaning-object-roji-1-v1', 'q50-goku-combined-image-to-meaning-object-v1', 'q57-goku-combined-image-to-sounding-object-v1', 'q56-goku-listen-sounding-pieces-combined-image-v1', 'q55-goku-combined-image-to-sounding-short-bubbles-v1', 'q49-goku-sounding-mnemonic-to-combined-image-v1', 'q53-goku-sounding-object-description-to-sounding-split-v1', 'sounding-roji-1-v1', 'q52-goku-sounding-short-to-sounding-split-link-v1', 'q54-goku-sounding-mnemonic-to-spoken-japanese-v1', 'example-listen-roji-1-v1', 'q44-hear-tap-goku-v1', 'pronunciation-contrast-goku-v1', 'shadow-025-roji-1-v1', 'shadow-05-roji-1-v1', 'q39-cloze-speak-chunk-goku-v1', 'q59-goku-passage-yifa-to-yue-example-v1', 'yifa-to-spoken-target-goku-v1', 'q51-goku-yifa-to-meaning-object-link-v1', 'q50-goku-combined-image-to-meaning-object-v1', 'q56-goku-listen-sounding-pieces-combined-image-v1', 'q49-goku-sounding-mnemonic-to-combined-image-v1', 'sounding-roji-1-v1', 'q52-goku-sounding-short-to-sounding-split-link-v1', 'example-listen-roji-1-v1', 'q44-hear-tap-goku-v1', 'pronunciation-contrast-goku-v1', 'shadow-025-roji-1-v1', 'shadow-05-roji-1-v1', 'q59-goku-passage-yifa-to-yue-example-v1', 'yifa-to-spoken-target-goku-v1', 'yifa-to-yue-example-goku-v1', 'meaning-object-roji-1-v1', 'q57-goku-combined-image-to-sounding-object-v1', 'q55-goku-combined-image-to-sounding-short-bubbles-v1', 'q53-goku-sounding-object-description-to-sounding-split-v1', 'q54-goku-sounding-mnemonic-to-spoken-japanese-v1', 'q39-cloze-speak-chunk-goku-v1', 'yifa-to-yue-example-goku-v1', 'meaning-object-roji-1-v1', 'q57-goku-combined-image-to-sounding-object-v1', 'q55-goku-combined-image-to-sounding-short-bubbles-v1', 'q53-goku-sounding-object-description-to-sounding-split-v1', 'q54-goku-sounding-mnemonic-to-spoken-japanese-v1', 'q39-cloze-speak-chunk-goku-v1', 'yifa-to-yue-example-goku-v1', 'meaning-object-roji-1-v1', 'q57-goku-combined-image-to-sounding-object-v1', 'q55-goku-combined-image-to-sounding-short-bubbles-v1', 'q53-goku-sounding-object-description-to-sounding-split-v1', 'q54-goku-sounding-mnemonic-to-spoken-japanese-v1', 'shadow-025-roji-1-v1', 'q44-hear-tap-goku-v1', 'q59-goku-passage-yifa-to-yue-example-v1', 'yifa-to-spoken-target-goku-v1', 'q60-goku-yifa-to-sounding-object-v1', 'q61-goku-sounding-object-to-speaking-v1', 'q39-cloze-speak-chunk-goku-v1', 'q60-goku-yifa-to-sounding-object-v1', 'q61-goku-sounding-object-to-speaking-v1', 'q39-cloze-speak-chunk-goku-v1']);
  const slides = QuizRunner.clozeSpeakSlides(quiz);
  assert.strictEqual(slides.length, 1);
  assert.strictEqual(slides[0].type, 'cloze_prompt_and_record');
  assert.strictEqual(slides[0].prompt, CLOZE);
  assert.strictEqual(slides[0].show_name, false);
  assert.strictEqual(slides[0].show_yifa, false);
  assert.strictEqual(slides[0].play_official_chunk_audio_after_recording, false);
  assert.strictEqual(slides[0].play_official_chunk_audio_on_pass, false);
  assert.strictEqual(slides[0].chunk_audio_url, AUDIO);
  assert.strictEqual(slides[0].asr, false);
  assert.strictEqual(slides[0].scoring, false);
  assert.strictEqual(QuizRunner.CLOZE_SPEAK_STEP_LABEL, '比1句 → 讀番句 chunk');
  assert.ok(read('group.html').indexOf('js/quiz-runner.js?v=20261221semai') !== -1);
  assert.ok(read('js/group.js').indexOf('data/manifest.json?v=20261221semai') !== -1);
  assert.ok(read('js/app.js').indexOf('data/manifest.json?v=20261221semai') !== -1);
  assert.ok(read('js/group.js').indexOf("return '?v=" + CACHE + "'") !== -1);
  ['group.html', 'index.html', 'stats.html', 'js/group.js'].forEach(function (rel) {
    const src = read(rel);
    if (rel === 'group.html' || rel === 'index.html' || rel === 'stats.html') {
      assert.ok(src.indexOf('20261221semai') !== -1, rel);
    } else {
      assert.ok(src.indexOf(CACHE) !== -1, rel);
    }
    assert.ok(src.indexOf('20261209q40rest') === -1, rel);
    assert.ok(src.indexOf('20261209q39hear') === -1, rel);
  });
  const q39How = read('README.md').split('\n').filter(function (line) {
    return line.indexOf('q39-cloze-speak-chunk-goku-v1') !== -1 && line.indexOf('點樣運作') !== -1;
  });
  assert.strictEqual(q39How.length, 1);
  assert.ok(q39How[0].indexOf('「聽正確答案」') !== -1);
  assert.ok(q39How[0].indexOf('「再聽」') !== -1);
  assert.ok(q39How[0].indexOf('「提交」') !== -1);
  assert.ok(q39How[0].indexOf('並排') !== -1);
  assert.ok(q39How[0].indexOf('唔會自動播') !== -1);
  assert.ok(q39How[0].indexOf('Soft t1848u') !== -1);
  assert.ok(q39How[0].indexOf('暫時下架') !== -1);
  assert.ok(q39How[0].indexOf('Soft t1849u') !== -1);
  assert.ok(q39How[0].indexOf('落架') !== -1);
  assert.ok(q39How[0].indexOf('開始練習唔會載入') !== -1);
  assert.ok(q39How[0].indexOf('時間表唔會自己發明題目') !== -1);
  assert.ok(q39How[0].indexOf('「非常好」') !== -1);
  assert.strictEqual(q39How[0].indexOf('聽番'), -1);
  assert.ok(q39How[0].indexOf(CACHE) !== -1);
  const css = read('css/app.css');
  const rowCss = css.slice(css.indexOf('.cloze-record-actions'));
  assert.ok(rowCss.indexOf('display: flex') !== -1 && rowCss.indexOf('display: flex') < 80);
  const nextCss = css.slice(css.indexOf('.cloze-after-submit .cloze-next'));
  assert.ok(nextCss.indexOf('background: var(--ok)') !== -1 && nextCss.indexOf('background: var(--ok)') < 80);
  assert.ok(css.indexOf('.cloze-after-submit audio') !== -1);
  assert.ok(read('js/group.js').indexOf("quiz.objective === 'cloze_speak_chunk'") !== -1);
  const groupJs = read('js/group.js');
  const onPassStart = groupJs.indexOf('onPass()');
  const onSkipStart = groupJs.indexOf('onSkip()');
  const onPassBlock = groupJs.slice(onPassStart, onSkipStart);
  const stayAt = onPassBlock.indexOf("item.meta.objective === 'cloze_speak_chunk'");
  const leaveAt = onPassBlock.indexOf('leaveQuiz()');
  assert.ok(stayAt !== -1);
  assert.ok(leaveAt !== -1);
  assert.ok(stayAt < leaveAt);
  assert.ok(onPassBlock.indexOf('onLeave()') !== -1);
  assert.ok(onPassBlock.indexOf('onLeave()') > stayAt);
  const yifa = JSON.parse(read('data/quizzes/yifa-to-spoken-target-goku-v1.json'));
  const nameQuiz = JSON.parse(read('data/quizzes/name-to-spoken-target-goku-v1.json'));
  assert.strictEqual(yifa.runtime_rules.play_official_chunk_audio_after_recording, false);
  assert.strictEqual(nameQuiz.runtime_rules.play_official_chunk_audio_after_recording, false);
});

test('the prompt is the cloze only, and 提交 stays for 聽正確答案 then 再聽', async function () {
  installDom();
  installRecorder();
  const clock = installTimerCapture();
  const calls = [];
  global.fetch = function (url, init) {
    calls.push({ url: url, init: init });
    return Promise.resolve({ ok: true, status: 200 });
  };
  const quiz = loadQuiz();
  const rootNode = document.createElement('div');
  let passed = 0;
  let skipped = 0;
  let left = 0;
  try {
    QuizRunner.run(quiz, rootNode, {
      onPass: function () { passed += 1; },
      onSkip: function () { skipped += 1; },
      onLeave: function () { left += 1; },
      context: {
        groupTitle: SENTENCE,
        groupSlug: 'goku-semai-roji',
        kind: 'chunk',
        chunkId: 1,
        chunkText: NAME,
      },
    });
    const ui = uiOf(rootNode);
    const page = visibleText(rootNode);
    assert.strictEqual(ui.prompt.textContent, CLOZE);
    assert.strictEqual(ui.instruction.textContent, '請讀出上面空位嘅日文');
    assert.ok(page.indexOf(CLOZE) !== -1);
    assert.ok(page.indexOf('靜靜雞') !== -1);
    assert.strictEqual(page.indexOf(NAME), -1);
    assert.strictEqual(page.indexOf(GLOSS), -1);
    assert.strictEqual(page.indexOf('極之'), -1);
    assert.strictEqual(page.indexOf(OLD_SOFT), -1);
    assert.strictEqual(page.indexOf(OLD_MIXED), -1);
    assert.strictEqual(page.indexOf('狭い'), -1);
    assert.strictEqual(page.indexOf('路地'), -1);
    assert.strictEqual(page.indexOf('ひっそり'), -1);
    assert.strictEqual(/[\u3040-\u30ff]/.test(ui.prompt.textContent), false);
    assert.strictEqual(page.indexOf(IDLE_STATUS), -1);
    assert.strictEqual(page.indexOf(AFTER_STATUS), -1);
    assert.strictEqual(page.indexOf('寄去分析'), -1);
    assert.strictEqual(page.indexOf('唔會評分'), -1);
    assert.ok(!find(rootNode, function (node) { return node.className === 'yifa-sense-label'; }));
    assert.ok(!find(rootNode, function (node) { return String(node.className || '').indexOf('yifa-name-peek') !== -1; }));
    assert.strictEqual(ui.status.textContent, '');
    assert.strictEqual(ui.status.hidden, true);
    assert.strictEqual(ui.record.textContent, '開始錄音');
    assert.strictEqual(ui.done.hidden, true);
    assert.strictEqual(buttonText(rootNode, '完成'), null);
    assert.strictEqual(ui.done.parentNode, actionRowOf(rootNode));
    assert.strictEqual(ui.record.parentNode, actionRowOf(rootNode));
    const parked = officialAudios(rootNode);
    assert.strictEqual(parked.length, 1);
    assert.strictEqual(parked[0]._plays, 0);
    assert.strictEqual(parked[0].controls, false);
    assert.strictEqual(parked[0].hidden, true);
    assert.strictEqual(parked[0].src, AUDIO);
    assert.strictEqual(replayWrapOf(rootNode).hidden, true);
    assert.strictEqual(buttonText(rootNode, '聽正確答案').textContent, '聽正確答案');
    assert.strictEqual(buttonText(rootNode, '正確答案'), null);
    assert.strictEqual(buttonText(rootNode, '聽番'), null);
    assert.strictEqual(buttonText(rootNode, '下一題').hidden, true);
    assert.strictEqual(officialAudios().length, 0);
    const report = QuizRunner.formatReport(quiz, {
      groupTitle: SENTENCE,
      groupSlug: 'goku-semai-roji',
      kind: 'chunk',
      chunkId: 1,
      chunkText: NAME,
    });
    assert.strictEqual(report.indexOf(NAME), -1);
    assert.strictEqual(report.indexOf(SENTENCE), -1);
    assert.ok(report.indexOf('比1句 → 讀番句 chunk') !== -1);

    click(ui.done);
    await flush();
    assert.strictEqual(passed, 0);
    assert.strictEqual(calls.length, 0);
    assert.strictEqual(officialAudios(rootNode)[0]._plays, 0);
    assert.strictEqual(replayWrapOf(rootNode).hidden, true);

    click(ui.record);
    await flush();
    assert.strictEqual(ui.record.textContent, '停止錄音');
    assert.strictEqual(ui.status.textContent, QuizRunner.YIFA_RECORDING_STATUS);
    assert.strictEqual(ui.status.hidden, false);
    assert.strictEqual(ui.done.hidden, true);
    const armed = clock.pending(QuizRunner.YIFA_MAX_RECORDING_MS);
    assert.strictEqual(armed.length, 1);
    click(ui.record);
    assert.strictEqual(armed[0].cleared, true);
    assert.strictEqual(ui.record.textContent, '再錄一次');
    assert.strictEqual(ui.status.textContent, '');
    assert.strictEqual(ui.status.hidden, true);
    assert.strictEqual(visibleText(rootNode).indexOf(AFTER_STATUS), -1);
    assert.strictEqual(visibleText(rootNode).indexOf('寄去分析'), -1);
    assert.strictEqual(visibleText(rootNode).indexOf('唔會評分'), -1);
    assert.ok(find(rootNode, function (node) { return node.textContent === '重聽自己'; }));
    assert.strictEqual(shownControlPlayers(rootNode).length, 1);
    assert.strictEqual(ui.done.hidden, false);
    assert.strictEqual(ui.record.parentNode, ui.done.parentNode);
    assert.strictEqual(ui.done.parentNode, actionRowOf(rootNode));
    const playback = find(ui.box, function (node) { return node.className === 'record-playback'; });
    assert.ok(ui.box.children.indexOf(playback) < ui.box.children.indexOf(actionRowOf(rootNode)));
    assert.strictEqual(passed, 0);
    assert.strictEqual(calls.length, 0);
    assert.strictEqual(officialAudios(rootNode)[0]._plays, 0);
    assert.strictEqual(replayWrapOf(rootNode).hidden, true);
    assert.strictEqual(buttonText(rootNode, '下一題').hidden, true);
    click(ui.record);
    await flush();
    assert.strictEqual(ui.record.textContent, '停止錄音');
    assert.strictEqual(ui.done.hidden, true);
    assert.strictEqual(officialAudios(rootNode)[0]._plays, 0);
    click(ui.record);
    assert.strictEqual(ui.record.textContent, '再錄一次');
    assert.strictEqual(ui.done.hidden, false);
    assert.strictEqual(ui.record.parentNode, ui.done.parentNode);
    const feedback = find(rootNode, function (node) {
      return node.className && String(node.className).indexOf('quiz-feedback') !== -1;
    });
    assert.strictEqual(feedback.textContent, '');

    click(ui.done);
    assert.strictEqual(passed, 1);
    assert.strictEqual(left, 0);
    assert.strictEqual(skipped, 0);
    assert.strictEqual(feedback.textContent, '');
    assert.ok(String(feedback.className).indexOf('bad') === -1);
    const played = officialAudios(rootNode);
    assert.strictEqual(played.length, 1);
    assert.strictEqual(played[0].src, AUDIO);
    assert.strictEqual(played[0]._plays, 0);
    assert.strictEqual(played[0].controls, false);
    assert.strictEqual(played[0].hidden, true);
    assert.notStrictEqual(played[0].autoplay, true);
    assert.strictEqual(played[0].getAttribute('aria-label'), '聽正確答案');
    assert.strictEqual(replayWrapOf(rootNode).hidden, false);
    assert.strictEqual(buttonText(rootNode, '聽正確答案').textContent, '聽正確答案');
    assert.strictEqual(buttonText(rootNode, '再聽'), null);
    assert.strictEqual(buttonText(rootNode, '下一題').hidden, true);
    assert.strictEqual(shownControlPlayers(rootNode).length, 0);
    assert.strictEqual(visibleText(rootNode).indexOf('重聽自己'), -1);
    assert.strictEqual(ui.done.hidden, true);
    assert.strictEqual(ui.box.hidden, true);
    assert.strictEqual(visibleText(rootNode).indexOf(NAME), -1);
    assert.strictEqual(visibleText(rootNode).indexOf(IDLE_STATUS), -1);
    assert.strictEqual(visibleText(rootNode).indexOf(AFTER_STATUS), -1);
    assert.strictEqual(visibleText(rootNode).indexOf('寄去分析'), -1);
    const hear = buttonText(rootNode, '聽正確答案');
    const next = buttonText(rootNode, '下一題');
    click(next);
    assert.strictEqual(left, 0);
    click(hear);
    assert.strictEqual(hear.textContent, '再聽');
    assert.strictEqual(buttonText(rootNode, '聽正確答案'), null);
    assert.strictEqual(next.hidden, false);
    assert.ok(String(next.className).indexOf('cloze-next') !== -1);
    assert.strictEqual(hear.parentNode, next.parentNode);
    assert.strictEqual(played[0]._plays, 1);
    assert.strictEqual(passed, 1);
    assert.strictEqual(left, 0);
    played[0].currentTime = 4;
    click(hear);
    assert.strictEqual(played[0].currentTime, 0);
    assert.strictEqual(played[0]._plays, 2);
    assert.strictEqual(hear.textContent, '再聽');
    assert.strictEqual(passed, 1);
    assert.strictEqual(left, 0);
    click(ui.done);
    assert.strictEqual(passed, 1);
    assert.strictEqual(officialAudios(rootNode).length, 1);
    assert.strictEqual(played[0]._plays, 2);
    click(buttonText(rootNode, '下一題'));
    assert.strictEqual(left, 1);
    assert.strictEqual(passed, 1);
    click(buttonText(rootNode, '下一題'));
    assert.strictEqual(left, 1);
    await flush();
    assert.strictEqual(calls.length, 1);
    assert.strictEqual(calls[0].url, QuizRunner.Q34_COMPLETION_RELAY_URL);
    assert.strictEqual(calls[0].init.method, 'POST');
    const payload = JSON.parse(calls[0].init.body);
    assert.strictEqual(payload.quiz_id, QUIZ_ID);
    assert.strictEqual(payload.q_number, 'Q39');
    assert.strictEqual(payload.objective, 'cloze_speak_chunk');
    assert.strictEqual(payload.prompt, CLOZE);
    assert.strictEqual(payload.chunk, NAME);
    assert.ok(payload.filename.indexOf('Q39_' + NAME + '_') === 0);
    assert.ok(payload.filename.indexOf('_HKT.webm') !== -1);
    assert.strictEqual(payload.filename.indexOf('極之'), -1);
    assert.ok(!Object.prototype.hasOwnProperty.call(payload, 'yifa'));
    assert.strictEqual(Buffer.from(payload.audio, 'base64').toString(), 'take');
  } finally {
    clock.restore();
    delete global.fetch;
  }
});

test('auto-stop and a missing mic do not pass or play the chunk audio', async function () {
  installDom();
  installRecorder();
  const clock = installTimerCapture();
  const calls = [];
  global.fetch = function (url, init) {
    calls.push({ url: url, init: init });
    return Promise.resolve({ ok: true });
  };
  const quiz = loadQuiz();
  const rootNode = document.createElement('div');
  let passed = 0;
  try {
    QuizRunner.run(quiz, rootNode, { onPass: function () { passed += 1; } });
    const ui = uiOf(rootNode);
    click(ui.record);
    await flush();
    const armed = clock.pending(5000);
    assert.strictEqual(armed.length, 1);
    armed[0].fn();
    assert.strictEqual(ui.done.hidden, false);
    assert.strictEqual(ui.record.textContent, '再錄一次');
    assert.strictEqual(passed, 0);
    assert.strictEqual(calls.length, 0);
    assert.strictEqual(officialAudios(rootNode)[0]._plays, 0);
    assert.strictEqual(replayWrapOf(rootNode).hidden, true);
  } finally {
    clock.restore();
    delete global.fetch;
  }

  installDom();
  installRecorder(function () { return Promise.reject(new Error('denied')); });
  const denied = document.createElement('div');
  let skipped = 0;
  let passedAgain = 0;
  QuizRunner.run(quiz, denied, {
    onPass: function () { passedAgain += 1; },
    onSkip: function () { skipped += 1; },
  });
  const deniedUi = uiOf(denied);
  click(deniedUi.record);
  await flush();
  const afterDeny = uiOf(denied);
  assert.strictEqual(afterDeny.status.textContent, '未開到咪。');
  assert.strictEqual(afterDeny.status.hidden, false);
  assert.ok(afterDeny.skip);
  assert.strictEqual(passedAgain, 0);
  assert.strictEqual(officialAudios(denied)[0]._plays, 0);
  assert.strictEqual(replayWrapOf(denied).hidden, true);
  click(afterDeny.skip);
  assert.strictEqual(skipped, 1);
  assert.strictEqual(passedAgain, 0);
  assert.strictEqual(officialAudios(denied)[0]._plays, 0);
  assert.strictEqual(replayWrapOf(denied).hidden, true);
});

test('a blocked hear tap still leaves 再聽, and the next tap plays', async function () {
  installDom();
  installRecorder();
  const quiz = loadQuiz();
  const rootNode = document.createElement('div');
  let passed = 0;
  QuizRunner.run(quiz, rootNode, { onPass: function () { passed += 1; } });
  const audio = officialAudios(rootNode)[0];
  let attempts = 0;
  audio.play = function () {
    attempts += 1;
    if (attempts === 1) throw new Error('NotAllowedError');
    audio._plays += 1;
    return { then: function (ok) { if (ok) ok(); } };
  };
  const ui = uiOf(rootNode);
  click(ui.record);
  await flush();
  click(ui.record);
  click(ui.done);
  assert.strictEqual(passed, 1);
  assert.strictEqual(attempts, 0);
  assert.strictEqual(audio._plays, 0);
  assert.strictEqual(replayWrapOf(rootNode).hidden, false);
  assert.strictEqual(buttonText(rootNode, '聽正確答案').textContent, '聽正確答案');
  assert.strictEqual(buttonText(rootNode, '下一題').hidden, true);
  assert.strictEqual(visibleText(rootNode).indexOf(NAME), -1);
  const hear = buttonText(rootNode, '聽正確答案');
  click(hear);
  assert.strictEqual(attempts, 1);
  assert.strictEqual(audio._plays, 0);
  assert.strictEqual(hear.textContent, '再聽');
  assert.strictEqual(buttonText(rootNode, '下一題').hidden, false);
  click(hear);
  assert.strictEqual(attempts, 2);
  assert.strictEqual(audio._plays, 1);
  assert.strictEqual(passed, 1);
});

const REST = [
  {
    slug: 'semai',
    id: 2,
    name: '狭い',
    blanked: '窄',
    cloze: '係一間喺一條極之___嘅巷仔盡頭靜靜雞藏住嘅舖，',
    gloss: '係一間喺一條極之窄嘅巷仔盡頭靜靜雞藏住嘅舖，',
    audio: 'https://raw.githubusercontent.com/larryleungtsz/flashcard-app/03207c8ba3aaf48c0dc161abdc69d9c595a8fae0/audio/chunk-semai.mp3',
    lexicon: 'https://app.notion.com/p/4113b2a729568195b739e623221b64b0',
  },
  {
    slug: 'rojino',
    id: 3,
    name: '路地の',
    blanked: '巷仔',
    cloze: '係一間喺一條極之窄嘅___盡頭靜靜雞藏住嘅舖，',
    gloss: '係一間喺一條極之窄嘅巷仔盡頭靜靜雞藏住嘅舖，',
    audio: 'https://raw.githubusercontent.com/larryleungtsz/flashcard-app/03207c8ba3aaf48c0dc161abdc69d9c595a8fae0/audio/chunk-rojino.mp3',
    lexicon: 'https://app.notion.com/p/4113b2a7295681daace3d1a56dd787f0',
  },
  {
    slug: 'okuni',
    id: 4,
    name: '奥に',
    blanked: '盡頭',
    cloze: '係一間喺一條極之窄嘅巷仔___靜靜雞藏住嘅舖，',
    gloss: '係一間喺一條極之窄嘅巷仔盡頭靜靜雞藏住嘅舖，',
    audio: 'https://raw.githubusercontent.com/larryleungtsz/flashcard-app/03207c8ba3aaf48c0dc161abdc69d9c595a8fae0/audio/chunk-okuni.mp3',
    lexicon: 'https://app.notion.com/p/4113b2a72956811aa620f1f59068f62e',
  },
  {
    slug: 'hissorito',
    id: 5,
    name: 'ひっそりと',
    blanked: '靜靜雞',
    cloze: '係一間喺一條極之窄嘅巷仔盡頭___藏住嘅舖，',
    gloss: '係一間喺一條極之窄嘅巷仔盡頭靜靜雞藏住嘅舖，',
    audio: 'https://raw.githubusercontent.com/larryleungtsz/flashcard-app/4bc4cf9c58f31df39548b5b584c66c11145a3578/audio/chunk-hissorito.mp3',
    lexicon: 'https://app.notion.com/p/4113b2a72956817d895dfd65c90a82c0',
  },
  {
    slug: 'aru',
    id: 6,
    name: 'ある',
    blanked: '藏住',
    cloze: '係一間喺一條極之窄嘅巷仔盡頭靜靜雞___嘅舖，',
    gloss: '係一間喺一條極之窄嘅巷仔盡頭靜靜雞藏住嘅舖，',
    audio: 'https://raw.githubusercontent.com/larryleungtsz/flashcard-app/9bb9cbac845d0da464e3e275835569e4dcc6cc10/audio/chunk-aru.mp3',
    lexicon: 'https://app.notion.com/p/4013b2a7295681cd8108c4b3a4e31651',
  },
  {
    slug: 'misede',
    id: 7,
    name: '店で',
    blanked: '舖',
    cloze: '係一間喺一條極之窄嘅巷仔盡頭靜靜雞藏住嘅___，',
    gloss: '係一間喺一條極之窄嘅巷仔盡頭靜靜雞藏住嘅舖，',
    audio: 'https://raw.githubusercontent.com/larryleungtsz/flashcard-app/9bb9cbac845d0da464e3e275835569e4dcc6cc10/audio/chunk-misede.mp3',
    lexicon: 'https://app.notion.com/p/4113b2a7295681fc82e7db3a956d5a23',
  },
  {
    slug: 'sukoshidemo',
    id: 8,
    name: '少しでも',
    blanked: '有少少',
    cloze: '只要___唔留神，就會睇漏眼。',
    gloss: '只要有少少唔留神，就會睇漏眼。',
    audio: 'https://raw.githubusercontent.com/larryleungtsz/flashcard-app/03207c8ba3aaf48c0dc161abdc69d9c595a8fae0/audio/chunk-sukoshidemo.mp3',
    lexicon: 'https://app.notion.com/p/4113b2a729568100b594fb53133171bd',
  },
  {
    slug: 'kiwonukuto',
    id: 9,
    name: '気を抜くと',
    blanked: '唔留神',
    cloze: '只要有少少___，就會睇漏眼。',
    gloss: '只要有少少唔留神，就會睇漏眼。',
    audio: 'https://raw.githubusercontent.com/larryleungtsz/flashcard-app/03207c8ba3aaf48c0dc161abdc69d9c595a8fae0/audio/chunk-kiwonukuto.mp3',
    lexicon: 'https://app.notion.com/p/4113b2a72956813fb844f2a62cf4fb82',
  },
  {
    slug: 'miotoshiteshimau',
    id: 10,
    name: '見落としてしまう',
    blanked: '睇漏眼',
    cloze: '只要有少少唔留神，就會___。',
    gloss: '只要有少少唔留神，就會睇漏眼。',
    audio: 'https://raw.githubusercontent.com/larryleungtsz/flashcard-app/03207c8ba3aaf48c0dc161abdc69d9c595a8fae0/audio/chunk-miotoshiteshimau.mp3',
    lexicon: 'https://app.notion.com/p/4113b2a72956817ea597c2437d7dcac9',
  },
];

test('the remaining nine pure Cantonese clozes stay on disk, off the manifest, and unfixed', function () {
  const manifest = JSON.parse(read('data/manifest.json'));
  const schedule = JSON.parse(read('data/schedule.json'));
  const gokuRaw = read('data/quizzes/q39-cloze-speak-chunk-goku-v1.json');
  assert.ok(gokuRaw.indexOf('係一間喺一條___窄嘅巷仔盡頭靜靜雞藏住嘅舖，') !== -1);
  assert.deepStrictEqual(schedule.chunk_schedule.cloze_speak_chunk, ['T01']);
  assert.ok(!schedule.passage_schedule.cloze_speak_chunk);
  assert.ok(!schedule.sentence_schedule.cloze_speak_chunk);
  assert.ok(!manifest.quizzes.some(function (meta) { return meta.objective === 'yifa_grid_memory_palace'; }));
  REST.forEach(function (row) {
    const quizId = 'q39-cloze-speak-chunk-' + row.slug + '-v1';
    const rel = 'data/quizzes/' + quizId + '.json';
    const raw = read(rel);
    const quiz = JSON.parse(raw);
    assert.strictEqual(quiz.quiz_id, quizId);
    assert.strictEqual(quiz.objective, 'cloze_speak_chunk');
    assert.strictEqual(quiz.q_number, 'Q39');
    assert.strictEqual(quiz.not_written_to_chunk_quiz_objectives, true);
    assert.strictEqual(quiz.sentence, SENTENCE);
    assert.strictEqual(quiz.cloze_sentence, row.cloze);
    assert.strictEqual(quiz.pages[0].cloze_sentence, row.cloze);
    assert.strictEqual(quiz.gloss ? quiz.gloss : quiz.cantonese_gloss_not_shown, row.gloss);
    assert.strictEqual(row.gloss.replace(row.blanked, '___'), row.cloze);
    assert.strictEqual(quiz.cloze_sentence.indexOf('___'), quiz.cloze_sentence.lastIndexOf('___'));
    assert.strictEqual(/[\u3040-\u30ff]/.test(quiz.cloze_sentence), false);
    assert.strictEqual(quiz.cloze_sentence.indexOf(row.name), -1);
    assert.strictEqual(quiz.spoken_target, row.name);
    assert.notStrictEqual(quiz.cantonese_gloss_not_shown, quiz.cloze_sentence);
    assert.ok(quiz.notes.indexOf('Soft accepted') !== -1);
    assert.ok(quiz.notes.indexOf('t1833u') !== -1);
    assert.ok(quiz.notes.indexOf('M13') !== -1);
    assert.ok(quiz.notes.indexOf('靜靜雞') !== -1);
    assert.ok(quiz.notes.indexOf('靜雞雞') !== -1);
    assert.ok(quiz.notes.indexOf('do not rewrite') !== -1);
    assert.ok(quiz.notes.indexOf('巷仔') !== -1);
    assert.ok(quiz.notes.indexOf('有少少') !== -1);
    assert.ok(quiz.notes.indexOf('舖') !== -1);
    assert.ok(quiz.notes.indexOf(row.blanked) !== -1);
    assert.strictEqual(raw.indexOf(OLD_SOFT), -1);
    assert.strictEqual(raw.indexOf(OLD_MIXED), -1);
    assert.strictEqual(raw.indexOf('日廣混合'), -1);
    assert.strictEqual(raw.indexOf(IDLE_STATUS), -1);
    assert.strictEqual(raw.indexOf(AFTER_STATUS), -1);
    assert.strictEqual(quiz.chunk.id, row.id);
    assert.strictEqual(quiz.chunk.name, row.name);
    assert.strictEqual(quiz.chunk.text, row.name);
    assert.strictEqual(quiz.chunk.lexicon_url, row.lexicon);
    assert.strictEqual(quiz.chunk.lexicon_status, 'locked');
    assert.strictEqual(quiz.chunk.audio_url, row.audio);
    assert.strictEqual(quiz.runtime_rules.prompt_shows, 'yue_cloze_sentence_only');
    assert.strictEqual(quiz.runtime_rules.instruction, '請讀出上面空位嘅日文');
    assert.strictEqual(quiz.runtime_rules.on_complete, 'pass_immediately_then_show_hear_answer');
    assert.strictEqual(quiz.runtime_rules.play_official_chunk_audio_on_pass, false);
    assert.strictEqual(quiz.pages[0].play_official_chunk_audio_on_pass, false);
    assert.strictEqual(quiz.runtime_rules.play_official_chunk_audio_after_recording, false);
    assert.strictEqual(quiz.recording_ui.status_idle, '');
    assert.strictEqual(quiz.recording_ui.status_after_take, '');
    assert.strictEqual(quiz.recording_ui.complete_button_label, '提交');
    assert.strictEqual(quiz.recording_ui.official_replay_label, '聽正確答案');
    assert.strictEqual(quiz.recording_ui.official_replay_again_label, '再聽');
    assert.strictEqual(quiz.recording_ui.continue_label, '下一題');
    assert.ok(quiz.notes.indexOf('Soft t1848u') !== -1);
    assert.strictEqual(quiz.recording_retention.filename_pattern, 'Q39_{chunk_name}_{yyyyMMdd-HHmmss}_HKT.{ext}');
    assert.ok(fs.existsSync(path.join(root, rel)));
    const meta = manifest.quizzes.filter(function (item) { return item.quiz_id === quizId; });
    assert.strictEqual(meta.length, 0);
    const slides = QuizRunner.clozeSpeakSlides(quiz);
    assert.strictEqual(slides.length, 1);
    assert.strictEqual(slides[0].prompt, row.cloze);
    assert.strictEqual(slides[0].chunk_audio_url, row.audio);
    assert.strictEqual(slides[0].show_name, false);
  });
  const rojino = REST.filter(function (row) { return row.slug === 'rojino'; })[0];
  assert.ok(rojino.cloze.indexOf('嘅___') !== -1);
  REST.filter(function (row) { return row.id >= 8; }).forEach(function (row) {
    assert.strictEqual(row.cloze.indexOf('舖'), -1, row.slug);
  });
  const semai = REST.filter(function (row) { return row.slug === 'sukoshidemo'; })[0];
  assert.strictEqual(semai.gloss.replace('有少少', '___'), semai.cloze);
});

test('狭い 提交 waits, then 聽正確答案 plays chunk-semai and shows 下一題', async function () {
  installDom();
  installRecorder();
  const row = REST[0];
  const quiz = JSON.parse(read('data/quizzes/q39-cloze-speak-chunk-semai-v1.json'));
  const calls = [];
  global.fetch = function (url, init) {
    calls.push({ url: url, init: init });
    return Promise.resolve({ ok: true, status: 200 });
  };
  const rootNode = document.createElement('div');
  let passed = 0;
  let left = 0;
  try {
    QuizRunner.run(quiz, rootNode, {
      onPass: function () { passed += 1; },
      onLeave: function () { left += 1; },
      context: {
        groupTitle: SENTENCE,
        groupSlug: 'goku-semai-roji',
        kind: 'chunk',
        chunkId: 2,
        chunkText: row.name,
      },
    });
    const ui = uiOf(rootNode);
    assert.strictEqual(ui.prompt.textContent, row.cloze);
    assert.strictEqual(ui.instruction.textContent, '請讀出上面空位嘅日文');
    assert.strictEqual(/[\u3040-\u30ff]/.test(ui.prompt.textContent), false);
    assert.strictEqual(visibleText(rootNode).indexOf(row.name), -1);
    assert.strictEqual(visibleText(rootNode).indexOf(row.gloss), -1);
    assert.strictEqual(visibleText(rootNode).indexOf('窄'), -1);
    assert.strictEqual(replayWrapOf(rootNode).hidden, true);
    assert.strictEqual(buttonText(rootNode, '聽正確答案').textContent, '聽正確答案');
    assert.strictEqual(buttonText(rootNode, '下一題').hidden, true);
    assert.strictEqual(officialAudios(rootNode)[0].src, row.audio);
    assert.strictEqual(officialAudios(rootNode)[0]._plays, 0);
    click(ui.record);
    await flush();
    click(ui.record);
    assert.strictEqual(ui.record.textContent, '再錄一次');
    assert.strictEqual(ui.record.parentNode, ui.done.parentNode);
    assert.strictEqual(ui.done.hidden, false);
    click(ui.done);
    assert.strictEqual(passed, 1);
    assert.strictEqual(left, 0);
    const played = officialAudios(rootNode);
    assert.strictEqual(played.length, 1);
    assert.strictEqual(played[0].src, row.audio);
    assert.strictEqual(played[0]._plays, 0);
    assert.strictEqual(played[0].controls, false);
    assert.strictEqual(replayWrapOf(rootNode).hidden, false);
    assert.strictEqual(buttonText(rootNode, '聽正確答案').textContent, '聽正確答案');
    assert.strictEqual(buttonText(rootNode, '下一題').hidden, true);
    assert.strictEqual(shownControlPlayers(rootNode).length, 0);
    assert.strictEqual(visibleText(rootNode).indexOf(row.name), -1);
    const hear = buttonText(rootNode, '聽正確答案');
    click(hear);
    assert.strictEqual(hear.textContent, '再聽');
    assert.strictEqual(played[0]._plays, 1);
    assert.strictEqual(buttonText(rootNode, '下一題').hidden, false);
    assert.strictEqual(left, 0);
    click(hear);
    assert.strictEqual(played[0]._plays, 2);
    click(buttonText(rootNode, '下一題'));
    assert.strictEqual(left, 1);
    await flush();
    assert.strictEqual(calls.length, 1);
    const payload = JSON.parse(calls[0].init.body);
    assert.strictEqual(payload.quiz_id, 'q39-cloze-speak-chunk-semai-v1');
    assert.strictEqual(payload.prompt, row.cloze);
    assert.strictEqual(payload.chunk, '狭い');
    assert.ok(payload.filename.indexOf('Q39_狭い_') === 0);
    assert.ok(payload.filename.indexOf('_HKT.webm') !== -1);
  } finally {
    delete global.fetch;
  }
});

function finish() {
  if (failed.length) {
    console.error(failed.length + ' failed');
    process.exit(1);
  }
  console.log('all cloze-speak-chunk tests passed');
}

runQueue().then(finish, function (err) {
  console.error(err && err.stack ? err.stack : err);
  process.exit(1);
});
