/**
 * Q46 listen_sequence_tap stays on disk and off the test site.
 * pronunciation-contrast-aru-v1 stays on goku-semai-roji.
 * Q39–Q45 stay off the manifest.
 *   node test/listen-sequence.test.js
 */
'use strict';

const assert = require('assert');
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const QuizRunner = require(path.join(root, 'js/quiz-runner.js'));
const Schedule = require(path.join(root, 'js/schedule.js'));

const QUIZ_ID = 'q46-listen-sequence-roji-v1';
const SENTENCE = '極く狭い路地の奥にひっそりとある店で、少しでも気を抜くと見落としてしまう。';
const INSTRUCTION = '點對應嘅物件';
const PLAY = '播放';
const NEXT = '播下一個';
const REPLAY = '重播';
const OK = '啱';
const FAIL = '順序錯了，從第一個再來';
const CACHE = '20261216q7step';
const PREVIOUS_CACHE = '20261214q46next';
const CHUNKS = [
  '極く',
  '狭い',
  '路地の',
  '奥に',
  'ひっそりと',
  'ある',
  '店で',
  '少しでも',
  '気を抜くと',
  '見落としてしまう',
];
const GLUED = 'ひっそりとある';
const OFF_PREFIXES = ['q39-', 'q40-', 'q41-', 'q42-', 'q43-', 'q44-', 'q45-'];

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
    this.controls = false;
    this.preload = '';
    this.src = '';
    this.currentTime = 0;
    this.playbackRate = 1;
    this.paused = true;
    this.attributes = {};
    this.listeners = {};
    this.style = {};
    this._text = '';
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
  Node.prototype.getBoundingClientRect = function () {
    return { left: 0, top: 0, width: 100, height: 100, right: 100, bottom: 100 };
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
    if (!this.parentNode || !this.parentNode.children) return;
    const at = this.parentNode.children.indexOf(this);
    if (at !== -1) this.parentNode.children.splice(at, 1);
    this.parentNode = null;
  };
  Node.prototype.play = function () {
    this.playCalls = (this.playCalls || 0) + 1;
    this.paused = false;
    return Promise.resolve();
  };
  Node.prototype.pause = function () {
    this.paused = true;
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

function find(host, pred) {
  let found = null;
  walk(host, function (node) {
    if (!found && pred(node)) found = node;
  });
  return found;
}

function visibleText(node) {
  if (!node || node.hidden) return '';
  if (node.tagName === 'AUDIO') return '';
  const own = node._text || '';
  const kids = (node.children || []).map(visibleText).join('');
  return own + kids;
}

function buttonByText(host, text) {
  let found = null;
  walk(host, function (node) {
    if (!found && node.tagName === 'BUTTON' && node.textContent === text) found = node;
  });
  return found;
}

function audioNode(host) {
  return find(host, function (node) { return node.tagName === 'AUDIO'; });
}

function imageNode(host) {
  return find(host, function (node) { return node.tagName === 'IMG'; });
}

function center(hotspot) {
  return {
    x: hotspot.left + hotspot.width / 2,
    y: hotspot.top + hotspot.height / 2,
  };
}

function tap(img, point) {
  (img.listeners.click || []).slice().forEach(function (fn) {
    fn({ clientX: point.x, clientY: point.y, preventDefault: function () {} });
  });
}

function press(host, label) {
  const btn = buttonByText(host, label);
  assert.ok(btn, label);
  btn.click();
  return Promise.resolve();
}

function okMark(host) {
  return find(host, function (node) {
    return String(node.className || '').indexOf('q46-ok') !== -1 && node.textContent === OK;
  });
}

function hintBox(host) {
  return find(host, function (node) { return node.className === 'hotspot-hint'; });
}

function assertHint(host, hotspot) {
  const hint = hintBox(host);
  assert.ok(hint);
  assert.strictEqual(hint.style.left, hotspot.left + '%');
  assert.strictEqual(hint.style.top, hotspot.top + '%');
  assert.strictEqual(hint.style.width, hotspot.width + '%');
  assert.strictEqual(hint.style.height, hotspot.height + '%');
  assert.strictEqual(hint.title || '', '');
}

function assertHiddenWriting(host) {
  const text = visibleText(host);
  assert.strictEqual(text.indexOf('下一個：'), -1);
  assert.strictEqual(text.indexOf('對！'), -1);
  assert.strictEqual(text.indexOf(SENTENCE), -1);
  assert.strictEqual(text.indexOf(GLUED), -1);
  CHUNKS.forEach(function (chunk) {
    assert.strictEqual(text.indexOf(chunk), -1, chunk);
  });
}

function installTimers() {
  const pending = [];
  const origSet = global.setTimeout;
  const origClear = global.clearTimeout;
  global.setTimeout = function (fn, ms) {
    const id = pending.length + 1;
    pending.push({ id: id, fn: fn, ms: ms, cleared: false, ran: false });
    return id;
  };
  global.clearTimeout = function (id) {
    pending.forEach(function (item) {
      if (item.id === id) item.cleared = true;
    });
  };
  return {
    pending: pending,
    fire: function () {
      pending.filter(function (item) { return !item.cleared && !item.ran; }).forEach(function (item) {
        item.ran = true;
        item.fn();
      });
    },
    restore: function () {
      global.setTimeout = origSet;
      global.clearTimeout = origClear;
    },
  };
}

test('Q46 stays on disk and off goku-semai-roji; Q33 stays; Q39–Q45 stay off', function () {
  const quiz = loadQuiz();
  const raw = read('data/quizzes/' + QUIZ_ID + '.json');
  const manifest = JSON.parse(read('data/manifest.json'));
  const schedule = JSON.parse(read('data/schedule.json'));
  const groups = JSON.parse(read('data/groups.json'));
  assert.strictEqual(groups.groups.length, 1);
  assert.strictEqual(groups.groups[0].slug, 'goku-semai-roji');
  assert.strictEqual(groups.groups[0].sentence, SENTENCE);
  assert.strictEqual(groups.groups[0].chunks.length, 10);
  assert.ok(!groups.groups[0].sentences);
  assert.deepStrictEqual(manifest.quizzes.map(function (meta) { return meta.quiz_id; }), ['q51-goku-yifa-to-meaning-object-link-v1', 'q50-goku-combined-image-to-meaning-object-v1', 'q56-goku-listen-sounding-pieces-combined-image-v1', 'q49-goku-sounding-mnemonic-to-combined-image-v1', 'sounding-roji-1-v1', 'q52-goku-sounding-short-to-sounding-split-link-v1', 'example-listen-roji-1-v1', 'q44-hear-tap-goku-v1', 'pronunciation-contrast-goku-v1', 'shadow-025-roji-1-v1', 'shadow-05-roji-1-v1', 'q59-goku-passage-yifa-to-yue-example-v1', 'yifa-to-spoken-target-goku-v1', 'yifa-to-yue-example-goku-v1', 'q51-goku-yifa-to-meaning-object-link-v1', 'meaning-object-roji-1-v1', 'q50-goku-combined-image-to-meaning-object-v1', 'q57-goku-combined-image-to-sounding-object-v1', 'q56-goku-listen-sounding-pieces-combined-image-v1', 'q55-goku-combined-image-to-sounding-short-bubbles-v1', 'q49-goku-sounding-mnemonic-to-combined-image-v1', 'q53-goku-sounding-object-description-to-sounding-split-v1', 'sounding-roji-1-v1', 'q52-goku-sounding-short-to-sounding-split-link-v1', 'q54-goku-sounding-mnemonic-to-spoken-japanese-v1', 'example-listen-roji-1-v1', 'q44-hear-tap-goku-v1', 'pronunciation-contrast-goku-v1', 'shadow-025-roji-1-v1', 'shadow-05-roji-1-v1', 'q39-cloze-speak-chunk-goku-v1', 'q59-goku-passage-yifa-to-yue-example-v1', 'yifa-to-spoken-target-goku-v1', 'q51-goku-yifa-to-meaning-object-link-v1', 'q50-goku-combined-image-to-meaning-object-v1', 'q56-goku-listen-sounding-pieces-combined-image-v1', 'q49-goku-sounding-mnemonic-to-combined-image-v1', 'sounding-roji-1-v1', 'q52-goku-sounding-short-to-sounding-split-link-v1', 'example-listen-roji-1-v1', 'q44-hear-tap-goku-v1', 'pronunciation-contrast-goku-v1', 'shadow-025-roji-1-v1', 'shadow-05-roji-1-v1', 'q59-goku-passage-yifa-to-yue-example-v1', 'yifa-to-spoken-target-goku-v1', 'yifa-to-yue-example-goku-v1', 'meaning-object-roji-1-v1', 'q57-goku-combined-image-to-sounding-object-v1', 'q55-goku-combined-image-to-sounding-short-bubbles-v1', 'q53-goku-sounding-object-description-to-sounding-split-v1', 'q54-goku-sounding-mnemonic-to-spoken-japanese-v1', 'q39-cloze-speak-chunk-goku-v1', 'yifa-to-yue-example-goku-v1', 'meaning-object-roji-1-v1', 'q57-goku-combined-image-to-sounding-object-v1', 'q55-goku-combined-image-to-sounding-short-bubbles-v1', 'q53-goku-sounding-object-description-to-sounding-split-v1', 'q54-goku-sounding-mnemonic-to-spoken-japanese-v1', 'q39-cloze-speak-chunk-goku-v1', 'yifa-to-yue-example-goku-v1', 'meaning-object-roji-1-v1', 'q57-goku-combined-image-to-sounding-object-v1', 'q55-goku-combined-image-to-sounding-short-bubbles-v1', 'q53-goku-sounding-object-description-to-sounding-split-v1', 'q54-goku-sounding-mnemonic-to-spoken-japanese-v1', 'shadow-025-roji-1-v1', 'q44-hear-tap-goku-v1', 'q59-goku-passage-yifa-to-yue-example-v1', 'yifa-to-spoken-target-goku-v1', 'q60-goku-yifa-to-sounding-object-v1', 'q61-goku-sounding-object-to-speaking-v1', 'q39-cloze-speak-chunk-goku-v1', 'q60-goku-yifa-to-sounding-object-v1', 'q61-goku-sounding-object-to-speaking-v1', 'q39-cloze-speak-chunk-goku-v1']);
  assert.ok(!manifest.quizzes.some(function (meta) {
    return meta.quiz_id === QUIZ_ID || meta.objective === 'listen_sequence_training';
  }));
  assert.ok(fs.existsSync(path.join(root, 'data/quizzes/' + QUIZ_ID + '.json')));
  assert.strictEqual(manifest.quizzes[0].quiz_id, 'q51-goku-yifa-to-meaning-object-link-v1');
  assert.strictEqual(manifest.quizzes[0].kind, 'chunk');
  assert.strictEqual(manifest.quizzes[0].chunk_id, 1);
  const live = manifest.quizzes.filter(function (meta) {
    return meta.quiz_id === 'q59-goku-passage-yifa-to-yue-example-v1';
  })[0];
  assert.strictEqual(live.kind, 'chunk');
  assert.strictEqual(live.chunk_id, 1);
  assert.ok(fs.existsSync(path.join(root, 'data/quizzes/pronunciation-contrast-aru-v1.json')));
  assert.ok(!manifest.quizzes.some(function (meta) { return meta.quiz_id === 'pronunciation-contrast-aru-v1'; }));
  OFF_PREFIXES.forEach(function (prefix) {
    assert.ok(!manifest.quizzes.some(function (meta) {
      return String(meta.quiz_id).indexOf(prefix) === 0 && ['q51-goku-yifa-to-meaning-object-link-v1','q50-goku-combined-image-to-meaning-object-v1','q56-goku-listen-sounding-pieces-combined-image-v1','q49-goku-sounding-mnemonic-to-combined-image-v1','sounding-roji-1-v1','q52-goku-sounding-short-to-sounding-split-link-v1','example-listen-roji-1-v1','q44-hear-tap-goku-v1','pronunciation-contrast-goku-v1','shadow-025-roji-1-v1','shadow-05-roji-1-v1','q59-goku-passage-yifa-to-yue-example-v1','yifa-to-spoken-target-goku-v1','yifa-to-yue-example-goku-v1','q51-goku-yifa-to-meaning-object-link-v1','meaning-object-roji-1-v1','q50-goku-combined-image-to-meaning-object-v1','q57-goku-combined-image-to-sounding-object-v1','q56-goku-listen-sounding-pieces-combined-image-v1','q55-goku-combined-image-to-sounding-short-bubbles-v1','q49-goku-sounding-mnemonic-to-combined-image-v1','q53-goku-sounding-object-description-to-sounding-split-v1','sounding-roji-1-v1','q52-goku-sounding-short-to-sounding-split-link-v1','q54-goku-sounding-mnemonic-to-spoken-japanese-v1','example-listen-roji-1-v1','q44-hear-tap-goku-v1','pronunciation-contrast-goku-v1','shadow-025-roji-1-v1','shadow-05-roji-1-v1','q39-cloze-speak-chunk-goku-v1','q59-goku-passage-yifa-to-yue-example-v1','yifa-to-spoken-target-goku-v1','q51-goku-yifa-to-meaning-object-link-v1','q50-goku-combined-image-to-meaning-object-v1','q56-goku-listen-sounding-pieces-combined-image-v1','q49-goku-sounding-mnemonic-to-combined-image-v1','sounding-roji-1-v1','q52-goku-sounding-short-to-sounding-split-link-v1','example-listen-roji-1-v1','q44-hear-tap-goku-v1','pronunciation-contrast-goku-v1','shadow-025-roji-1-v1','shadow-05-roji-1-v1','q59-goku-passage-yifa-to-yue-example-v1','yifa-to-spoken-target-goku-v1','yifa-to-yue-example-goku-v1','meaning-object-roji-1-v1','q57-goku-combined-image-to-sounding-object-v1','q55-goku-combined-image-to-sounding-short-bubbles-v1','q53-goku-sounding-object-description-to-sounding-split-v1','q54-goku-sounding-mnemonic-to-spoken-japanese-v1','q39-cloze-speak-chunk-goku-v1','yifa-to-yue-example-goku-v1','meaning-object-roji-1-v1','q57-goku-combined-image-to-sounding-object-v1','q55-goku-combined-image-to-sounding-short-bubbles-v1','q53-goku-sounding-object-description-to-sounding-split-v1','q54-goku-sounding-mnemonic-to-spoken-japanese-v1','q39-cloze-speak-chunk-goku-v1','yifa-to-yue-example-goku-v1','meaning-object-roji-1-v1','q57-goku-combined-image-to-sounding-object-v1','q55-goku-combined-image-to-sounding-short-bubbles-v1','q53-goku-sounding-object-description-to-sounding-split-v1','q54-goku-sounding-mnemonic-to-spoken-japanese-v1','shadow-025-roji-1-v1','q44-hear-tap-goku-v1','q59-goku-passage-yifa-to-yue-example-v1','yifa-to-spoken-target-goku-v1','q60-goku-yifa-to-sounding-object-v1','q61-goku-sounding-object-to-speaking-v1','q39-cloze-speak-chunk-goku-v1','q60-goku-yifa-to-sounding-object-v1','q61-goku-sounding-object-to-speaking-v1','q39-cloze-speak-chunk-goku-v1'].indexOf(meta.quiz_id) === -1;
    }), prefix);
  });
  assert.deepStrictEqual(schedule.passage_schedule.listen_sequence_training, ['T+1']);
  assert.strictEqual(schedule.passage_schedule.sequence_training[0], 'T+3');
  assert.ok(!schedule.chunk_schedule.listen_sequence_training);
  assert.ok(schedule.notes.indexOf('passage_schedule is unchanged') !== -1);
  assert.strictEqual(quiz.quiz_id, QUIZ_ID);
  assert.strictEqual(quiz.q_number, 'Q46');
  assert.strictEqual(quiz.question_title, '聽 Sequence Training');
  assert.strictEqual(quiz.official_objective_id, null);
  assert.strictEqual(quiz.sentence_shown_to_learner, false);
  assert.strictEqual(quiz.feedback.on_mid_correct_show_dui, null);
  assert.strictEqual(quiz.feedback.after_last_correct, null);
  assert.strictEqual(quiz.feedback.on_wrong_show_correct_position_seconds, 3);
  assert.strictEqual(quiz.feedback.on_wrong_follows, 'Q11');
  assert.strictEqual(quiz.playback.play_button_label, PLAY);
  assert.strictEqual(quiz.playback.autoplay_first_step, false);
  assert.strictEqual(quiz.playback.after_correct_tap_autoplay_next, false);
  assert.strictEqual(quiz.playback.after_restart_first_step_requires_play_tap, true);
  assert.strictEqual(raw.indexOf('"draft_only"'), -1);
  assert.strictEqual(raw.indexOf('review_status'), -1);
  assert.strictEqual(raw.indexOf('not_published_test_site'), -1);
  assert.strictEqual(raw.indexOf('drafted_by'), -1);
  assert.strictEqual(quiz.not_written_to_notion, true);
  assert.strictEqual(quiz.not_written_to_lucid, true);
  const slide = quiz.slides[0];
  assert.strictEqual(slide.type, 'listen_sequence_tap');
  assert.strictEqual(slide.instruction, INSTRUCTION);
  assert.strictEqual(slide.show_next_chunk_label, false);
  assert.strictEqual(slide.show_chunk_writing, false);
  assert.strictEqual(slide.sequence.length, 10);
  assert.deepStrictEqual(slide.sequence.map(function (step) { return step.chunk; }), CHUNKS);
  assert.ok(!slide.sequence.some(function (step) { return step.chunk === GLUED; }));
  slide.sequence.forEach(function (step) {
    assert.strictEqual(step.audio_speed, 'normal');
    assert.strictEqual(step.hotspot.unit, 'percent');
    assert.ok(step.audio_url.indexOf('/audio/chunk-') !== -1);
  });
  const now = Date.parse('2026-12-14T12:00:00+08:00');
  const due = manifest.quizzes.filter(function (meta) {
    return Schedule.dueStages({
      objective: meta.objective,
      kind: meta.kind,
      schedule: schedule,
      chunkState: { stageIndex: 0, lastCompletedAt: null },
      passageState: { stageIndex: 0, lastCompletedAt: null },
      completedStages: [],
      now: now,
      admitted: true,
      skipped: false,
    }).length > 0;
  });
    const presented = Schedule.fixedPracticeSequence(manifest.quizzes);
  assert.deepStrictEqual(presented.map(function (meta) { return meta.quiz_id; }), ['q51-goku-yifa-to-meaning-object-link-v1', 'q50-goku-combined-image-to-meaning-object-v1', 'q56-goku-listen-sounding-pieces-combined-image-v1', 'q49-goku-sounding-mnemonic-to-combined-image-v1', 'sounding-roji-1-v1', 'q52-goku-sounding-short-to-sounding-split-link-v1', 'example-listen-roji-1-v1', 'q44-hear-tap-goku-v1', 'pronunciation-contrast-goku-v1', 'shadow-025-roji-1-v1', 'shadow-05-roji-1-v1', 'q59-goku-passage-yifa-to-yue-example-v1', 'yifa-to-spoken-target-goku-v1', 'yifa-to-yue-example-goku-v1', 'q51-goku-yifa-to-meaning-object-link-v1', 'meaning-object-roji-1-v1', 'q50-goku-combined-image-to-meaning-object-v1', 'q57-goku-combined-image-to-sounding-object-v1', 'q56-goku-listen-sounding-pieces-combined-image-v1', 'q55-goku-combined-image-to-sounding-short-bubbles-v1', 'q49-goku-sounding-mnemonic-to-combined-image-v1', 'q53-goku-sounding-object-description-to-sounding-split-v1', 'sounding-roji-1-v1', 'q52-goku-sounding-short-to-sounding-split-link-v1', 'q54-goku-sounding-mnemonic-to-spoken-japanese-v1', 'example-listen-roji-1-v1', 'q44-hear-tap-goku-v1', 'pronunciation-contrast-goku-v1', 'shadow-025-roji-1-v1', 'shadow-05-roji-1-v1', 'q39-cloze-speak-chunk-goku-v1', 'q59-goku-passage-yifa-to-yue-example-v1', 'yifa-to-spoken-target-goku-v1', 'q51-goku-yifa-to-meaning-object-link-v1', 'q50-goku-combined-image-to-meaning-object-v1', 'q56-goku-listen-sounding-pieces-combined-image-v1', 'q49-goku-sounding-mnemonic-to-combined-image-v1', 'sounding-roji-1-v1', 'q52-goku-sounding-short-to-sounding-split-link-v1', 'example-listen-roji-1-v1', 'q44-hear-tap-goku-v1', 'pronunciation-contrast-goku-v1', 'shadow-025-roji-1-v1', 'shadow-05-roji-1-v1', 'q59-goku-passage-yifa-to-yue-example-v1', 'yifa-to-spoken-target-goku-v1', 'yifa-to-yue-example-goku-v1', 'meaning-object-roji-1-v1', 'q57-goku-combined-image-to-sounding-object-v1', 'q55-goku-combined-image-to-sounding-short-bubbles-v1', 'q53-goku-sounding-object-description-to-sounding-split-v1', 'q54-goku-sounding-mnemonic-to-spoken-japanese-v1', 'q39-cloze-speak-chunk-goku-v1', 'yifa-to-yue-example-goku-v1', 'meaning-object-roji-1-v1', 'q57-goku-combined-image-to-sounding-object-v1', 'q55-goku-combined-image-to-sounding-short-bubbles-v1', 'q53-goku-sounding-object-description-to-sounding-split-v1', 'q54-goku-sounding-mnemonic-to-spoken-japanese-v1', 'q39-cloze-speak-chunk-goku-v1', 'yifa-to-yue-example-goku-v1', 'meaning-object-roji-1-v1', 'q57-goku-combined-image-to-sounding-object-v1', 'q55-goku-combined-image-to-sounding-short-bubbles-v1', 'q53-goku-sounding-object-description-to-sounding-split-v1', 'q54-goku-sounding-mnemonic-to-spoken-japanese-v1', 'shadow-025-roji-1-v1', 'q44-hear-tap-goku-v1', 'q59-goku-passage-yifa-to-yue-example-v1', 'yifa-to-spoken-target-goku-v1', 'q60-goku-yifa-to-sounding-object-v1', 'q61-goku-sounding-object-to-speaking-v1', 'q39-cloze-speak-chunk-goku-v1', 'q60-goku-yifa-to-sounding-object-v1', 'q61-goku-sounding-object-to-speaking-v1', 'q39-cloze-speak-chunk-goku-v1']);
  const report = QuizRunner.formatReport(quiz, {
    groupTitle: SENTENCE,
    groupSlug: 'goku-semai-roji',
    kind: 'passage',
  });
  assert.strictEqual(report.indexOf(SENTENCE), -1);
  CHUNKS.forEach(function (chunk) {
    assert.strictEqual(report.indexOf(chunk), -1, chunk);
  });
  assert.ok(report.indexOf('聽 Sequence Training') !== -1);
  assert.ok(report.indexOf('goku-semai-roji') !== -1);
  const runner = read('js/quiz-runner.js');
  const listenAt = runner.indexOf("type === 'listen_sequence_tap'");
  const seqAt = runner.indexOf("type === 'sequence_tap'");
  assert.ok(listenAt !== -1 && seqAt > listenAt);
  const listenBlock = runner.slice(listenAt, seqAt);
  assert.strictEqual(listenBlock.indexOf('seq-progress'), -1);
  assert.strictEqual(listenBlock.indexOf("下一個：'"), -1);
  assert.strictEqual(listenBlock.indexOf('對！'), -1);
  assert.ok(listenBlock.indexOf('LISTEN_SEQUENCE_NEXT_LABEL') !== -1);
  assert.ok(listenBlock.indexOf('LISTEN_SEQUENCE_REPLAY_LABEL') !== -1);
  assert.ok(listenBlock.indexOf('LISTEN_SEQUENCE_OK_MARK') !== -1);
  assert.ok(listenBlock.indexOf('q46-ok') !== -1);
  const seqBlock = runner.slice(seqAt, seqAt + 4000);
  assert.ok(seqBlock.indexOf('下一個：') !== -1);
  assert.ok(seqBlock.indexOf('對！') !== -1);
  assert.strictEqual(QuizRunner.LISTEN_SEQUENCE_REVEAL_MS, 3000);
  assert.strictEqual(QuizRunner.LISTEN_SEQUENCE_FAIL_MESSAGE, FAIL);
  assert.strictEqual(QuizRunner.LISTEN_SEQUENCE_NEXT_LABEL, NEXT);
  assert.strictEqual(QuizRunner.LISTEN_SEQUENCE_REPLAY_LABEL, REPLAY);
  assert.strictEqual(QuizRunner.LISTEN_SEQUENCE_OK_MARK, OK);
  const css = read('css/app.css');
  const pillAt = css.indexOf('.quiz-feedback.q42-fail');
  const pill = css.slice(pillAt, pillAt + 700);
  assert.ok(pill.indexOf('.quiz-feedback.q46-ok') !== -1 && pill.indexOf('.quiz-feedback.q46-ok') < 120);
  assert.ok(pill.indexOf('position: fixed') !== -1);
  assert.ok(pill.indexOf('left: 50%') !== -1);
  assert.ok(pill.indexOf('border-radius: 999px') !== -1);
  const okRule = css.slice(css.indexOf('/* Q46 correct tap'));
  assert.ok(okRule.indexOf('border-color: var(--ok)') !== -1 && okRule.indexOf('border-color: var(--ok)') < 180);
  assert.ok(okRule.indexOf('color: var(--ok)') !== -1 && okRule.indexOf('color: var(--ok)') < 220);
  assert.ok(read('group.html').indexOf('js/quiz-runner.js?v=20261221semai') !== -1);
  assert.ok(read('group.html').indexOf(PREVIOUS_CACHE) === -1);
  assert.ok(read('js/group.js').indexOf('data/manifest.json?v=20261221semai') !== -1);
  assert.ok(read('js/group.js').indexOf("file.indexOf('q46-listen-sequence-') !== -1") !== -1);
  assert.ok(read('js/group.js').indexOf("return '?v=" + CACHE + "'") !== -1);
  assert.ok(read('js/group.js').indexOf("titleEl.textContent = LISTEN_SEQUENCE_HEADING") !== -1);
  const how = read('README.md').split('\n').filter(function (line) {
    return line.indexOf('Q46 `' + QUIZ_ID + '`') === 0 && line.indexOf('點樣運作') !== -1;
  });
  assert.strictEqual(how.length, 1);
  assert.ok(how[0].indexOf('暫時下架') !== -1);
  assert.ok(how[0].indexOf('runner 仲喺') !== -1);
  assert.ok(how[0].indexOf('冇寫入 `data/manifest.json`') !== -1);
  assert.ok(how[0].indexOf('唔會出到呢個題型') !== -1);
  assert.ok(how[0].indexOf(INSTRUCTION) !== -1);
  assert.ok(how[0].indexOf(PLAY) !== -1);
  assert.ok(how[0].indexOf(NEXT) !== -1);
  assert.ok(how[0].indexOf(REPLAY) !== -1);
  assert.ok(how[0].indexOf('「' + OK + '」') !== -1);
  assert.ok(how[0].indexOf(FAIL) !== -1);
  assert.ok(how[0].indexOf('唔顯示「對！」') !== -1);
  assert.ok(how[0].indexOf('直接去下一題') !== -1);
  assert.ok(how[0].indexOf('唔加「下一題」') !== -1);
  assert.ok(how[0].indexOf('今次練習完成') !== -1);
  assert.ok(how[0].indexOf(CACHE) !== -1);
  assert.ok(how[0].indexOf(PREVIOUS_CACHE) === -1);
  assert.ok(how[0].indexOf('pronunciation-contrast-aru-v1') !== -1);
});

test('a correct tap shows the green box and 啱, then 播下一個 and 重播; a miss restarts at 播放', function () {
  const quiz = loadQuiz();
  const steps = quiz.slides[0].sequence;
  const timers = installTimers();
  installDom();
  const host = global.document.createElement('div');
  const passed = { n: 0 };
  try {
    QuizRunner.run(quiz, host, {
      context: {
        groupTitle: SENTENCE,
        groupSlug: 'goku-semai-roji',
        kind: 'passage',
      },
      onPass: function () { passed.n += 1; },
    });
  } catch (err) {
    timers.restore();
    throw err;
  }
  const img = imageNode(host);
  const audio = audioNode(host);
  const emptyFeedback = function () {
    return find(host, function (node) { return node.className === 'quiz-feedback'; });
  };
  assert.strictEqual(visibleText(host).indexOf(INSTRUCTION) !== -1, true);
  assert.strictEqual(visibleText(host).indexOf('聽 Sequence Training') !== -1, true);
  assert.strictEqual(buttonByText(host, PLAY).textContent, PLAY);
  assert.strictEqual(buttonByText(host, NEXT), null);
  assert.strictEqual(buttonByText(host, REPLAY), null);
  assert.strictEqual(img.alt, '');
  assert.strictEqual(img.src, quiz.slides[0].image);
  assert.strictEqual(audio.controls, false);
  assert.strictEqual(audio.playCalls || 0, 0);
  assert.strictEqual(audio.paused, true);
  assertHiddenWriting(host);
  tap(img, center(steps[0].hotspot));
  assert.strictEqual(audio.playCalls || 0, 0);
  assert.strictEqual(emptyFeedback().textContent, '');
  assert.strictEqual(okMark(host), null);
  return press(host, PLAY).then(function () {
    assert.strictEqual(audio.playCalls, 1);
    assert.strictEqual(audio.playbackRate, 1);
    assert.strictEqual(audio.getAttribute('src'), steps[0].audio_url);
    assert.strictEqual(audio.paused, false);
    assert.strictEqual(buttonByText(host, PLAY).textContent, PLAY);
    return press(host, PLAY);
  }).then(function () {
    assert.strictEqual(audio.playCalls, 2);
    assert.strictEqual(audio.getAttribute('src'), steps[0].audio_url);
    assert.strictEqual(audio.playbackRate, 1);
    assert.strictEqual(buttonByText(host, PLAY).textContent, PLAY);
    tap(img, { x: 0, y: 0 });
    const failNode = find(host, function (node) { return node.className === 'quiz-feedback bad'; });
    assert.strictEqual(failNode.textContent, FAIL);
    assert.ok(failNode.className.indexOf('q46-ok') === -1);
    assert.strictEqual(okMark(host), null);
    assertHint(host, steps[0].hotspot);
    assert.strictEqual(timers.pending.length, 1);
    assert.strictEqual(timers.pending[0].ms, 3000);
    const playsAtReveal = audio.playCalls;
    buttonByText(host, PLAY).click();
    tap(img, center(steps[0].hotspot));
    assert.strictEqual(audio.playCalls, playsAtReveal);
    assert.ok(hintBox(host));
    timers.fire();
    assert.strictEqual(hintBox(host), null);
    assert.strictEqual(emptyFeedback().textContent, '');
    assert.strictEqual(buttonByText(host, PLAY).textContent, PLAY);
    assert.strictEqual(audio.paused, true);
    tap(img, center(steps[0].hotspot));
    assert.strictEqual(audio.playCalls, playsAtReveal);
    assert.strictEqual(emptyFeedback().textContent, '');
    return press(host, PLAY);
  }).then(function () {
    assert.strictEqual(audio.getAttribute('src'), steps[0].audio_url);
    assert.strictEqual(audio.playbackRate, 1);
    tap(img, center(steps[0].hotspot));
    assert.strictEqual(passed.n, 0);
    assert.strictEqual(timers.pending.filter(function (item) { return !item.ran && !item.cleared; }).length, 0);
    assert.ok(okMark(host));
    assert.strictEqual(okMark(host).textContent, OK);
    assert.ok(okMark(host).className.indexOf('quiz-feedback ok q46-ok') !== -1);
    assertHint(host, steps[0].hotspot);
    assert.strictEqual(buttonByText(host, NEXT).textContent, NEXT);
    assert.strictEqual(buttonByText(host, PLAY), null);
    assert.strictEqual(visibleText(host).indexOf('對！'), -1);
    assert.strictEqual(visibleText(host).indexOf('下一個：'), -1);
    assert.strictEqual(audio.paused, true);
    assert.strictEqual(audio.getAttribute('src'), steps[0].audio_url);
    const playsAfterCorrect = audio.playCalls;
    tap(img, center(steps[1].hotspot));
    tap(img, { x: 0, y: 0 });
    assert.strictEqual(audio.playCalls, playsAfterCorrect);
    assert.strictEqual(audio.getAttribute('src'), steps[0].audio_url);
    assert.ok(okMark(host));
    assertHint(host, steps[0].hotspot);
    assert.strictEqual(buttonByText(host, NEXT).textContent, NEXT);
    return press(host, NEXT);
  }).then(function () {
    assert.strictEqual(audio.playCalls, 4);
    assert.strictEqual(audio.getAttribute('src'), steps[1].audio_url);
    assert.strictEqual(audio.playbackRate, 1);
    assert.strictEqual(audio.paused, false);
    assert.strictEqual(buttonByText(host, REPLAY).textContent, REPLAY);
    assert.strictEqual(buttonByText(host, NEXT), null);
    assert.strictEqual(okMark(host), null);
    assert.strictEqual(hintBox(host), null);
    assert.strictEqual(emptyFeedback().textContent, '');
    const playsBeforeReplay = audio.playCalls;
    return press(host, REPLAY).then(function () {
      assert.strictEqual(audio.playCalls, playsBeforeReplay + 1);
      assert.strictEqual(audio.getAttribute('src'), steps[1].audio_url);
      assert.strictEqual(buttonByText(host, REPLAY).textContent, REPLAY);
      tap(img, { x: 0, y: 0 });
      assert.strictEqual(find(host, function (node) { return node.className === 'quiz-feedback bad'; }).textContent, FAIL);
      assert.strictEqual(okMark(host), null);
      assertHint(host, steps[1].hotspot);
      assert.strictEqual(timers.pending.filter(function (item) { return !item.ran && !item.cleared; }).length, 1);
      const playsAtReveal = audio.playCalls;
      buttonByText(host, REPLAY).click();
      assert.strictEqual(audio.playCalls, playsAtReveal);
      timers.fire();
      assert.strictEqual(hintBox(host), null);
      assert.strictEqual(emptyFeedback().textContent, '');
      assert.strictEqual(buttonByText(host, PLAY).textContent, PLAY);
      assert.strictEqual(buttonByText(host, REPLAY), null);
      assert.strictEqual(buttonByText(host, NEXT), null);
      assert.strictEqual(audio.paused, true);
      tap(img, center(steps[0].hotspot));
      assert.strictEqual(audio.playCalls, playsAtReveal);
      return press(host, PLAY);
    });
  }).then(function () {
    assert.strictEqual(audio.getAttribute('src'), steps[0].audio_url);
    let chain = Promise.resolve();
    steps.forEach(function (step, index) {
      chain = chain.then(function () {
        const advance = index === 0 ? PLAY : NEXT;
        return press(host, advance).then(function () {
          assert.strictEqual(audio.getAttribute('src'), step.audio_url, step.chunk);
          assert.strictEqual(audio.playbackRate, 1);
          const replayLabel = index === 0 ? PLAY : REPLAY;
          assert.strictEqual(buttonByText(host, replayLabel).textContent, replayLabel);
          if (index > 0) {
            const beforeReplay = audio.playCalls;
            return press(host, REPLAY).then(function () {
              assert.strictEqual(audio.playCalls, beforeReplay + 1, step.chunk);
              assert.strictEqual(audio.getAttribute('src'), step.audio_url, step.chunk);
              return gradeStep();
            });
          }
          return gradeStep();
          function gradeStep() {
            const before = audio.playCalls;
            tap(img, center(step.hotspot));
            assert.strictEqual(audio.playCalls, before, step.chunk);
            if (index < steps.length - 1) {
              assert.strictEqual(audio.paused, true, step.chunk);
              assert.ok(okMark(host), step.chunk);
              assert.strictEqual(okMark(host).textContent, OK);
              assertHint(host, step.hotspot);
              assert.strictEqual(visibleText(host).indexOf('對！'), -1);
              assert.strictEqual(visibleText(host).indexOf('正確！'), -1);
              assert.strictEqual(visibleText(host).indexOf('下一個：'), -1);
              assert.strictEqual(passed.n, 0);
              assert.strictEqual(timers.pending.filter(function (item) { return !item.ran && !item.cleared; }).length, 0);
              assert.strictEqual(buttonByText(host, NEXT).textContent, NEXT, step.chunk);
              assert.strictEqual(audio.getAttribute('src'), step.audio_url, step.chunk);
              assert.notStrictEqual(audio.getAttribute('src'), steps[index + 1].audio_url);
              return;
            }
            assert.strictEqual(buttonByText(host, '下一題'), null);
            assert.strictEqual(buttonByText(host, NEXT), null);
            assert.strictEqual(imageNode(host), null);
            assert.strictEqual(passed.n, 0);
            const passTimer = timers.pending.filter(function (item) { return !item.ran && !item.cleared; });
            assert.strictEqual(passTimer.length, 1);
            assert.strictEqual(passTimer[0].ms, 400);
            assert.strictEqual(find(host, function (node) { return node.className === 'quiz-feedback ok'; }).textContent, '正確！');
            timers.fire();
            assert.strictEqual(passed.n, 1);
            timers.fire();
            assert.strictEqual(passed.n, 1);
          }
        });
      });
    });
    return chain;
  }).then(function () {
    assert.strictEqual(passed.n, 1);
    assert.strictEqual(buttonByText(host, '下一題'), null);
    assert.strictEqual(buttonByText(host, NEXT), null);
    assert.strictEqual(imageNode(host), null);
    CHUNKS.forEach(function (chunk) {
      assert.strictEqual(visibleText(host).indexOf(chunk), -1, chunk);
    });
    assert.strictEqual(visibleText(host).indexOf(GLUED), -1);
    assert.strictEqual(visibleText(host).indexOf(SENTENCE), -1);
    timers.restore();
  }, function (err) {
    timers.restore();
    throw err;
  });
});

function finish() {
  if (failed.length) {
    console.error(failed.length + ' failed');
    process.exit(1);
  }
  console.log('all listen-sequence tests passed');
}

runQueue().then(finish, function (err) {
  console.error(err && err.stack ? err.stack : err);
  process.exit(1);
});
