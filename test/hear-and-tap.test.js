/**
 * Q44 hear_and_tap 「聽到就撳」 for 極く.
 * Draws 2 of 5 draft excerpt-start clips. Both hits complete the round.
 * 「播放」 starts each sentence. A miss floats the new speed and waits.
 * A hit reveals that item's 廣日混合句.
 *   node test/hear-and-tap.test.js
 */
'use strict';

const assert = require('assert');
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const QuizRunner = require(path.join(root, 'js/quiz-runner.js'));
const Schedule = require(path.join(root, 'js/schedule.js'));

const QUIZ_ID = 'q44-hear-tap-goku-v1';
const SENTENCE = '極く狭い路地の奥にひっそりとある店で、少しでも気を抜くと見落としてしまう。';
const INSTRUCTION = '聽到呢個字就要撳';
const TARGET = '極く';
const READING = 'ごく';
const BUTTON = '撳';
const PLAY = '播放';
const NEXT = '下一題';
const MISS_HALF = '唔啱，而家用 0.5 速播';
const MISS_QUARTER = '唔啱，而家用 0.25 速播';
const MIXED = [
  '實踐過嘅嘢係極く有限㗎',
  '知道嘅嘢仲係極く少㗎喎',
  '放喺世界嚟睇，雖然係極く理所當然嘅事',
  '我作為工程師，寫出嚟嘅係極く普通嘅感受嚟㗎',
  '正如有寫到「極く貼近生活嘅小故事」咁',
];
const FULL_YUE = [
  '實踐過嘅嘢係極之有限㗎',
  '知道嘅嘢仲係極之少㗎喎',
  '放喺世界嚟睇，雖然係非常理所當然嘅事',
  '我作為工程師，寫出嚟嘅係極之普通嘅感受嚟㗎',
  '正如有寫到「非常貼近生活嘅小故事」咁',
];
const CACHE = '20261217q44';
const FILES = [
  '01-0jJLyvNn_to-type2-from-excerpt-start.wav',
  '02-3xs-XWk_oQA-type2-from-excerpt-start.wav',
  '03-JF8VIVddiv0-type2-from-excerpt-start.wav',
  '04-TYItq88nHMI-type2-from-excerpt-start.wav',
  '05-yLoDLxIALz0-type2-from-excerpt-start.wav',
];
const SHA256 = {
  '01-0jJLyvNn_to-type2-from-excerpt-start.wav': '881c7ecafad8cce148ef3cec7e7b09ce41cc0d5670817566879995329f297795',
  '02-3xs-XWk_oQA-type2-from-excerpt-start.wav': '21a3e84a99fb78a5d81eaa31e74de13336e4400ebf6d6a7e0db23ebb6dc11740',
  '03-JF8VIVddiv0-type2-from-excerpt-start.wav': '5ea2ea3ecd301b758e07b07c255f03f2d4d30e653c17bdc4c76ba6bd40b402ea',
  '04-TYItq88nHMI-type2-from-excerpt-start.wav': '55a546f2e396d9680a391e0666ee2435d215e28c4ff4dbf7f3381a97fbede5b2',
  '05-yLoDLxIALz0-type2-from-excerpt-start.wav': '03523afb0d8e24b697e3b84af67b29556cf81ba065e981b7f16e9912d2c61420',
};
const WINDOWS = [
  [1.88, 2.68],
  [1.96, 2.92],
  [1.5, 2.36],
  [2.44, 3.34],
  [1.08, 1.8],
];
const OFF = [
  'q39-cloze-speak-chunk-goku-v1',
  'q40-goku-mixed-chunk-meaning-v1',
  'q41-sounding-to-meaning-goku-v1',
  'q42-sounding-to-sounding-mnemonic-goku-v1',
  'q43-concept-bubbles-goku-v1',
];

const failed = [];
const queue = [];
let blockedPlays = 0;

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
    this.defaultPlaybackRate = 1;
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
    if (!this.parentNode || !this.parentNode.children) return;
    const at = this.parentNode.children.indexOf(this);
    if (at !== -1) this.parentNode.children.splice(at, 1);
    this.parentNode = null;
  };
  Node.prototype.play = function () {
    this.playCalls = (this.playCalls || 0) + 1;
    if (blockedPlays > 0) {
      blockedPlays -= 1;
      this.paused = true;
      return Promise.reject(new Error('autoplay-blocked'));
    }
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

function buttons(host) {
  const out = [];
  walk(host, function (node) {
    if (node.tagName === 'BUTTON') out.push(node);
  });
  return out;
}

function buttonByText(host, text) {
  return buttons(host).filter(function (node) { return node.textContent === text; })[0];
}

function audioNode(host) {
  return find(host, function (node) { return node.tagName === 'AUDIO'; });
}

function flushPlay() {
  return Promise.resolve();
}

function missNote(host) {
  return find(host, function (node) { return node.className === 'hear-tap-miss'; });
}

function runQuiz(quiz, opts) {
  blockedPlays = opts && opts.blockPlays ? opts.blockPlays : 0;
  installDom();
  const host = global.document.createElement('div');
  const passed = { n: 0 };
  const original = Math.random;
  Math.random = function () { return 0.999; };
  try {
    QuizRunner.run(quiz, host, {
      context: {
        groupTitle: SENTENCE,
        groupSlug: 'goku-semai-roji',
        kind: 'chunk',
        chunkId: 1,
        chunkText: TARGET,
      },
      onPass: function () { passed.n += 1; },
    });
  } finally {
    Math.random = original;
  }
  return { host: host, passed: passed };
}

test('Q44 is registered beside ある and Q39–Q43 stay off', function () {
  const manifest = JSON.parse(read('data/manifest.json'));
  const schedule = JSON.parse(read('data/schedule.json'));
  const groups = JSON.parse(read('data/groups.json'));
  assert.strictEqual(groups.groups[0].slug, 'goku-semai-roji');
  assert.deepStrictEqual(manifest.quizzes.map(function (meta) { return meta.quiz_id; }), [
    'pronunciation-contrast-aru-v1',
    QUIZ_ID,
  ]);
  const row = manifest.quizzes[1];
  assert.strictEqual(row.objective, 'hear_and_tap');
  assert.strictEqual(row.kind, 'chunk');
  assert.strictEqual(row.level, 1);
  assert.strictEqual(row.variant, 1);
  assert.strictEqual(row.chunk_id, 1);
  assert.strictEqual(row.sentence, SENTENCE);
  assert.strictEqual(row.file, 'data/quizzes/' + QUIZ_ID + '.json');
  OFF.forEach(function (id) {
    assert.ok(!manifest.quizzes.some(function (meta) { return meta.quiz_id === id; }), id);
  });
  ['cloze_speak_chunk', 'mixed_stem_to_chunk_meaning', 'sounding_to_meaning', 'sounding_to_sounding_mnemonic', 'concept_bubbles'].forEach(function (objective) {
    assert.ok(!manifest.quizzes.some(function (meta) { return meta.objective === objective; }), objective);
  });
  assert.deepStrictEqual(schedule.chunk_schedule.hear_and_tap, ['T01']);
  assert.ok(!schedule.passage_schedule.hear_and_tap);
  assert.ok(!schedule.sentence_schedule.hear_and_tap);
  const now = Date.parse('2026-12-12T12:00:00+08:00');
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
  assert.deepStrictEqual(due.map(function (meta) { return meta.quiz_id; }), [
    QUIZ_ID,
    'pronunciation-contrast-aru-v1',
  ]);
  const groupJs = read('js/group.js');
  assert.ok(groupJs.indexOf("quiz.objective === 'hear_and_tap'") !== -1);
  assert.ok(groupJs.indexOf("firstObjective === 'hear_and_tap'") !== -1);
  assert.ok(groupJs.indexOf("file.indexOf('q44-hear-tap-') !== -1") !== -1);
  const how = read('README.md').split('\n').filter(function (line) {
    return line.indexOf('Q44 `' + QUIZ_ID + '`') === 0 && line.indexOf('點樣運作') !== -1;
  });
  assert.strictEqual(how.length, 1);
  assert.ok(how[0].indexOf(INSTRUCTION) !== -1);
  assert.ok(how[0].indexOf(TARGET) !== -1);
  assert.ok(how[0].indexOf(PLAY) !== -1);
  assert.ok(how[0].indexOf(MISS_HALF) !== -1);
  assert.ok(how[0].indexOf(MISS_QUARTER) !== -1);
  assert.ok(how[0].indexOf('廣日混合句') !== -1);
  assert.ok(how[0].indexOf('唔用 0.75×') !== -1);
  assert.ok(how[0].indexOf('唔會自動播') !== -1);
  assert.ok(how[0].indexOf('錯咗唔會自動再播') !== -1);
  assert.ok(how[0].indexOf('如果瀏覽器擋自動播') === -1);
  assert.ok(how[0].indexOf(CACHE) !== -1);
  assert.ok(how[0].indexOf('20261216q44') === -1);
  assert.ok(how[0].indexOf('group.html?slug=goku-semai-roji') !== -1);
});

test('the five draft wav files are the supplied bytes and the windows sit inside them', function () {
  const quiz = loadQuiz();
  assert.strictEqual(quiz.quiz_id, QUIZ_ID);
  assert.strictEqual(quiz.objective, 'hear_and_tap');
  assert.strictEqual(quiz.official_objective_id, null);
  assert.strictEqual(quiz.q_number, 'Q44');
  assert.strictEqual(quiz.chunk.id, 1);
  assert.strictEqual(quiz.chunk.text, TARGET);
  assert.strictEqual(quiz.instruction, INSTRUCTION);
  assert.strictEqual(quiz.target_writing, TARGET);
  assert.strictEqual(quiz.show_reading, false);
  assert.strictEqual(quiz.cantonese_translation, null);
  assert.strictEqual(quiz.ear_checked, false);
  assert.strictEqual(quiz.items.length, 5);
  quiz.items.forEach(function (item, i) {
    assert.strictEqual(item.n, i + 1);
    assert.strictEqual(path.basename(item.file), FILES[i]);
    assert.strictEqual(item.file, 'audio/q44-goku/' + FILES[i]);
    const bytes = fs.readFileSync(path.join(root, item.file));
    assert.strictEqual(crypto.createHash('sha256').update(bytes).digest('hex'), SHA256[FILES[i]]);
    assert.strictEqual(bytes.slice(0, 4).toString('ascii'), 'RIFF');
    assert.strictEqual(item.valid_file_start, WINDOWS[i][0]);
    assert.strictEqual(item.valid_file_end, WINDOWS[i][1]);
    assert.ok(item.valid_file_end > item.valid_file_start);
    assert.ok(item.sentence.indexOf(READING) !== -1, item.sentence);
    assert.strictEqual(item.mixed_sentence, MIXED[i]);
    assert.notStrictEqual(item.mixed_sentence, item.sentence);
    assert.ok(!Object.prototype.hasOwnProperty.call(item, 'yue'));
    assert.ok(!Object.prototype.hasOwnProperty.call(item, 'cantonese'));
    assert.strictEqual(JSON.stringify(quiz).indexOf(FULL_YUE[i]), -1);
  });
  assert.strictEqual(JSON.stringify(quiz).indexOf('極之'), -1);
  assert.strictEqual(JSON.stringify(quiz).indexOf('非常'), -1);
});

test('a run draws two different sentences and the window is inclusive file time', function () {
  const quiz = loadQuiz();
  const seen = {};
  for (let n = 0; n < 40; n++) {
    const drawn = QuizRunner.drawHearTapItems(quiz.items, Math.random, QuizRunner.HEAR_TAP_DRAW_COUNT);
    assert.strictEqual(drawn.length, 2);
    assert.notStrictEqual(drawn[0].n, drawn[1].n);
    drawn.forEach(function (item) { seen[item.n] = true; });
  }
  assert.strictEqual(Object.keys(seen).length, 5);
  const fixed = QuizRunner.hearTapSlides(quiz, function () { return 0.999; });
  assert.strictEqual(fixed.length, 2);
  assert.strictEqual(fixed[0].n, 1);
  assert.strictEqual(fixed[1].n, 2);
  assert.strictEqual(fixed[0].target_writing, TARGET);
  assert.strictEqual(fixed[0].instruction, INSTRUCTION);
  assert.strictEqual(fixed[0].type, 'hear_and_tap');
  assert.strictEqual(fixed[0].mixed_sentence, MIXED[0]);
  assert.strictEqual(fixed[1].mixed_sentence, MIXED[1]);
  assert.notStrictEqual(fixed[0].mixed_sentence, fixed[0].sentence);
  assert.ok(!Object.prototype.hasOwnProperty.call(fixed[0], 'yue'));
  assert.deepStrictEqual(QuizRunner.HEAR_TAP_RATES, [1, 0.5, 0.25]);
  assert.ok(QuizRunner.HEAR_TAP_RATES.indexOf(0.75) === -1);
  assert.strictEqual(QuizRunner.hearTapMissNote(0.5), MISS_HALF);
  assert.strictEqual(QuizRunner.hearTapMissNote(0.25), MISS_QUARTER);
  assert.strictEqual(QuizRunner.hearTapMissNote(0.75), '');
  assert.strictEqual(QuizRunner.hearTapMissNote(1), '');
  assert.strictEqual(QuizRunner.hearTapRateForMisses(0), 1);
  assert.strictEqual(QuizRunner.hearTapRateForMisses(1), 0.5);
  assert.strictEqual(QuizRunner.hearTapRateForMisses(2), 0.25);
  assert.strictEqual(QuizRunner.hearTapRateForMisses(8), 0.25);
  const start = WINDOWS[0][0];
  const end = WINDOWS[0][1];
  assert.strictEqual(QuizRunner.hearTapWindowHit(start, start, end), true);
  assert.strictEqual(QuizRunner.hearTapWindowHit(end, start, end), true);
  assert.strictEqual(QuizRunner.hearTapWindowHit(start - 0.001, start, end), false);
  assert.strictEqual(QuizRunner.hearTapWindowHit(end + 0.001, start, end), false);
  assert.strictEqual(QuizRunner.hearTapWindowHit(NaN, start, end), false);
});

test('播放 restarts the current clip at the current speed and is not a miss', function () {
  const quiz = loadQuiz();
  const session = runQuiz(quiz);
  return flushPlay().then(function () {
    const host = session.host;
    const audio = audioNode(host);
    const play = buttonByText(host, PLAY);
    assert.strictEqual(play.tagName, 'BUTTON');
    assert.strictEqual(play.type, 'button');
    assert.strictEqual(play.className, 'hear-tap-play');
    assert.strictEqual(play.hidden, false);
    assert.strictEqual(buttonByText(host, BUTTON).textContent, BUTTON);
    assert.strictEqual(missNote(host).hidden, true);
    assert.strictEqual(audio.paused, true);
    assert.strictEqual(audio.currentTime, 0);
    assert.strictEqual(audio.autoplay, false);
    assert.strictEqual(audio.playCalls || 0, 0);
    assert.strictEqual(audio.playbackRate, 1);
    audio.currentTime = 1.4;
    play.click();
    assert.strictEqual(audio.currentTime, 0);
    assert.strictEqual(audio.playbackRate, 1);
    assert.strictEqual(Number(buttonByText(host, BUTTON).getAttribute('data-rate')), 1);
    assert.strictEqual(missNote(host).hidden, true);
    assert.strictEqual(missNote(host).textContent, '');
    return flushPlay();
  }).then(function () {
    const host = session.host;
    const audio = audioNode(host);
    assert.strictEqual(audio.paused, false);
    assert.strictEqual(audio.playCalls, 1);
    audio.currentTime = 0.2;
    buttonByText(host, BUTTON).click();
    assert.strictEqual(audio.playbackRate, 0.5);
    assert.strictEqual(audio.paused, true);
    assert.strictEqual(audio.currentTime, 0.2);
    assert.strictEqual(audio.playCalls, 1);
    assert.strictEqual(buttonByText(host, PLAY).hidden, true);
    buttonByText(host, BUTTON).click();
    assert.strictEqual(audio.playbackRate, 0.5);
    assert.strictEqual(audio.playCalls, 1);
    return new Promise(function (resolve) {
      setTimeout(resolve, QuizRunner.HEAR_TAP_MISS_NOTE_MS + 40);
    });
  }).then(function () {
    const host = session.host;
    const audio = audioNode(host);
    assert.strictEqual(missNote(host).hidden, true);
    assert.strictEqual(buttonByText(host, PLAY).hidden, false);
    assert.strictEqual(audio.playbackRate, 0.5);
    assert.strictEqual(audio.paused, true);
    assert.strictEqual(audio.playCalls, 1);
    audio.currentTime = 1.1;
    buttonByText(host, PLAY).click();
    assert.strictEqual(audio.currentTime, 0);
    assert.strictEqual(audio.playbackRate, 0.5);
    assert.strictEqual(Number(buttonByText(host, BUTTON).getAttribute('data-rate')), 0.5);
    assert.strictEqual(missNote(host).hidden, true);
    return flushPlay();
  }).then(function () {
    const audio = audioNode(session.host);
    assert.strictEqual(audio.paused, false);
    assert.strictEqual(audio.playCalls, 2);
    assert.strictEqual(audio.playbackRate, 0.5);
  });
});

test('a tap before playback starts is not scored, even when the first 播放 is blocked', function () {
  const quiz = loadQuiz();
  const session = runQuiz(quiz, { blockPlays: 1 });
  return flushPlay().then(function () {
    const host = session.host;
    const audio = audioNode(host);
    const sentence = find(host, function (node) { return node.className === 'hear-tap-sentence'; });
    assert.strictEqual(audio.paused, true);
    assert.strictEqual(audio.playCalls || 0, 0);
    assert.strictEqual(audio.playbackRate, 1);
    assert.strictEqual(Number(buttonByText(host, BUTTON).getAttribute('data-rate')), 1);
    assert.strictEqual(missNote(host).hidden, true);
    assert.strictEqual(buttonByText(host, PLAY).hidden, false);
    audio.currentTime = WINDOWS[0][0];
    buttonByText(host, BUTTON).click();
    assert.strictEqual(sentence.hidden, true);
    assert.strictEqual(audio.paused, true);
    assert.strictEqual(audio.playbackRate, 1);
    assert.strictEqual(missNote(host).hidden, true);
    buttonByText(host, PLAY).click();
    return flushPlay();
  }).then(function () {
    const host = session.host;
    const audio = audioNode(host);
    assert.strictEqual(audio.paused, true);
    assert.strictEqual(audio.playCalls, 1);
    assert.strictEqual(audio.playbackRate, 1);
    audio.currentTime = WINDOWS[0][0];
    buttonByText(host, BUTTON).click();
    assert.strictEqual(find(host, function (node) { return node.className === 'hear-tap-sentence'; }).hidden, true);
    assert.strictEqual(missNote(host).textContent, '');
    assert.strictEqual(audio.playbackRate, 1);
    buttonByText(host, PLAY).click();
    assert.strictEqual(audio.currentTime, 0);
    assert.strictEqual(audio.playbackRate, 1);
    return flushPlay();
  }).then(function () {
    const host = session.host;
    const audio = audioNode(host);
    assert.strictEqual(audio.paused, false);
    assert.strictEqual(audio.playCalls, 2);
    audio.currentTime = 0.2;
    buttonByText(host, BUTTON).click();
    assert.strictEqual(audio.playbackRate, 0.5);
    assert.strictEqual(audio.paused, true);
    assert.strictEqual(audio.playCalls, 2);
    assert.strictEqual(missNote(host).textContent, MISS_HALF);
  });
});

test('a tap inside the window reveals only the mixed sentence, and the next sentence waits at 1.0×', function () {
  const quiz = loadQuiz();
  const session = runQuiz(quiz);
  return flushPlay().then(function () {
    const host = session.host;
    const audio = audioNode(host);
    assert.ok(audio);
    assert.strictEqual(audio.controls, false);
    assert.strictEqual(audio.src, quiz.items[0].file);
    assert.strictEqual(audio.paused, true);
    assert.strictEqual(audio.currentTime, 0);
    assert.strictEqual(audio.playCalls || 0, 0);
    assert.strictEqual(Number(buttonByText(host, BUTTON).getAttribute('data-rate')), 1);
    assert.strictEqual(audio.playbackRate, 1);
    assert.ok(visibleText(host).indexOf(INSTRUCTION) !== -1);
    assert.ok(visibleText(host).indexOf(TARGET) !== -1);
    assert.strictEqual(visibleText(host).indexOf(READING), -1);
    assert.strictEqual(visibleText(host).indexOf(MIXED[0]), -1);
    assert.strictEqual(buttonByText(host, NEXT).hidden, true);
    assert.strictEqual(buttonByText(host, PLAY).hidden, false);
    const sentence = find(host, function (node) { return node.className === 'hear-tap-sentence'; });
    assert.strictEqual(sentence.hidden, true);
    assert.strictEqual(sentence.textContent, '');
    audio.currentTime = WINDOWS[0][0];
    buttonByText(host, BUTTON).click();
    assert.strictEqual(sentence.hidden, true);
    assert.strictEqual(audio.paused, true);
    assert.strictEqual(audio.playbackRate, 1);
    buttonByText(host, PLAY).click();
    return flushPlay();
  }).then(function () {
    const host = session.host;
    const audio = audioNode(host);
    audio.currentTime = 0.2;
    buttonByText(host, BUTTON).click();
    const sentence = find(host, function (node) { return node.className === 'hear-tap-sentence'; });
    assert.strictEqual(sentence.hidden, true);
    assert.strictEqual(visibleText(host).indexOf(READING), -1);
    assert.strictEqual(audio.playbackRate, 0.5);
    assert.strictEqual(Number(buttonByText(host, BUTTON).getAttribute('data-rate')), 0.5);
    assert.strictEqual(audio.paused, true);
    assert.strictEqual(audio.playCalls, 1);
    assert.strictEqual(missNote(host).hidden, false);
    assert.strictEqual(missNote(host).textContent, MISS_HALF);
    assert.strictEqual(buttonByText(host, PLAY).hidden, true);
    assert.ok(visibleText(host).indexOf(MISS_HALF) !== -1);
    buttonByText(host, BUTTON).click();
    assert.strictEqual(audio.playbackRate, 0.5);
    assert.strictEqual(audio.playCalls, 1);
    walk(host, function (node) {
      assert.ok(String(node.className || '').indexOf('q42-fail') === -1);
      assert.ok(String(node.className || '').indexOf('q43-fail') === -1);
    });
    buttonByText(host, PLAY).click();
    return flushPlay();
  }).then(function () {
    const host = session.host;
    const audio = audioNode(host);
    assert.strictEqual(audio.paused, false);
    assert.strictEqual(audio.playbackRate, 0.5);
    audio.currentTime = 0.2;
    buttonByText(host, BUTTON).click();
    assert.strictEqual(audio.playbackRate, 0.25);
    assert.strictEqual(audio.paused, true);
    assert.strictEqual(audio.playCalls, 2);
    assert.strictEqual(missNote(host).textContent, MISS_QUARTER);
    assert.strictEqual(buttonByText(host, PLAY).hidden, true);
    buttonByText(host, PLAY).click();
    return flushPlay();
  }).then(function () {
    const host = session.host;
    const audio = audioNode(host);
    audio.currentTime = 0.2;
    buttonByText(host, BUTTON).click();
    assert.strictEqual(audio.playbackRate, 0.25);
    assert.strictEqual(audio.paused, true);
    assert.strictEqual(audio.playCalls, 3);
    assert.strictEqual(missNote(host).textContent, MISS_QUARTER);
    buttonByText(host, PLAY).click();
    return flushPlay();
  }).then(function () {
    const host = session.host;
    const audio = audioNode(host);
    audio.currentTime = WINDOWS[0][0];
    buttonByText(host, BUTTON).click();
    const sentence = find(host, function (node) { return node.className === 'hear-tap-sentence'; });
    assert.strictEqual(sentence.hidden, false);
    assert.strictEqual(sentence.textContent, MIXED[0]);
    assert.strictEqual(visibleText(host).indexOf(quiz.items[0].sentence), -1);
    assert.ok(visibleText(host).indexOf(MIXED[0]) !== -1);
    FULL_YUE.forEach(function (line) {
      assert.strictEqual(visibleText(host).indexOf(line), -1, line);
    });
    assert.strictEqual(buttonByText(host, BUTTON).hidden, true);
    assert.strictEqual(buttonByText(host, NEXT).hidden, false);
    assert.strictEqual(buttonByText(host, PLAY).hidden, false);
    assert.strictEqual(missNote(host).hidden, true);
    assert.strictEqual(audio.paused, true);
    assert.strictEqual(session.passed.n, 0);
    assert.ok(visibleText(host).indexOf('極之') === -1);
    audio.currentTime = 0.8;
    buttonByText(host, PLAY).click();
    assert.strictEqual(audio.currentTime, 0);
    assert.strictEqual(sentence.textContent, MIXED[0]);
    assert.strictEqual(sentence.hidden, false);
    buttonByText(host, NEXT).click();
    return flushPlay();
  }).then(function () {
    const host = session.host;
    const audio = audioNode(host);
    assert.strictEqual(audio.src, quiz.items[1].file);
    assert.strictEqual(audio.paused, true);
    assert.strictEqual(audio.currentTime, 0);
    assert.strictEqual(audio.playCalls || 0, 0);
    assert.strictEqual(audio.playbackRate, 1);
    assert.strictEqual(Number(buttonByText(host, BUTTON).getAttribute('data-rate')), 1);
    assert.strictEqual(buttonByText(host, PLAY).hidden, false);
    assert.strictEqual(missNote(host).hidden, true);
    assert.strictEqual(visibleText(host).indexOf(READING), -1);
    assert.strictEqual(visibleText(host).indexOf(MIXED[1]), -1);
    assert.strictEqual(session.passed.n, 0);
    audio.currentTime = WINDOWS[1][1];
    buttonByText(host, BUTTON).click();
    const sentence = find(host, function (node) { return node.className === 'hear-tap-sentence'; });
    assert.strictEqual(sentence.hidden, true);
    assert.strictEqual(audio.paused, true);
    assert.strictEqual(audio.playbackRate, 1);
    buttonByText(host, PLAY).click();
    return flushPlay();
  }).then(function () {
    const host = session.host;
    const audio = audioNode(host);
    audio.currentTime = WINDOWS[1][1];
    buttonByText(host, BUTTON).click();
    const sentence = find(host, function (node) { return node.className === 'hear-tap-sentence'; });
    assert.strictEqual(sentence.textContent, MIXED[1]);
    assert.strictEqual(sentence.hidden, false);
    assert.strictEqual(visibleText(host).indexOf(quiz.items[1].sentence), -1);
    buttonByText(host, NEXT).click();
    const feedback = find(host, function (node) {
      return String(node.className || '').split(/\s+/).indexOf('quiz-feedback') !== -1;
    });
    assert.strictEqual(feedback.textContent, '正確！');
    return new Promise(function (resolve) { setTimeout(resolve, 450); });
  }).then(function () {
    assert.strictEqual(session.passed.n, 1);
  });
});

test('the clip ending with no tap is a miss and stays stopped until 播放', function () {
  const quiz = loadQuiz();
  const session = runQuiz(quiz);
  return flushPlay().then(function () {
    const audio = audioNode(session.host);
    assert.strictEqual((audio.listeners.ended || []).length, 0);
    assert.strictEqual(audio.paused, true);
    buttonByText(session.host, PLAY).click();
    return flushPlay();
  }).then(function () {
    const audio = audioNode(session.host);
    const ended = (audio.listeners.ended || []).slice();
    assert.strictEqual(ended.length, 1);
    assert.strictEqual(audio.paused, false);
    ended[0]();
    return flushPlay();
  }).then(function () {
    const host = session.host;
    const audio = audioNode(host);
    assert.strictEqual(audio.playbackRate, 0.5);
    assert.strictEqual(audio.paused, true);
    assert.strictEqual(audio.playCalls, 1);
    assert.strictEqual((audio.listeners.ended || []).length, 0);
    assert.strictEqual(visibleText(host).indexOf(READING), -1);
    assert.strictEqual(find(host, function (node) { return node.className === 'hear-tap-sentence'; }).hidden, true);
    assert.strictEqual(missNote(host).hidden, false);
    assert.strictEqual(missNote(host).textContent, MISS_HALF);
    assert.strictEqual(buttonByText(host, PLAY).hidden, true);
    buttonByText(host, BUTTON).click();
    assert.strictEqual(audio.playbackRate, 0.5);
    assert.strictEqual(audio.playCalls, 1);
    return new Promise(function (resolve) {
      setTimeout(resolve, QuizRunner.HEAR_TAP_MISS_NOTE_MS + 40);
    });
  }).then(function () {
    const host = session.host;
    const audio = audioNode(host);
    assert.strictEqual(missNote(host).hidden, true);
    assert.strictEqual(missNote(host).textContent, '');
    assert.strictEqual(buttonByText(host, PLAY).hidden, false);
    assert.strictEqual(audio.playbackRate, 0.5);
    assert.strictEqual(audio.paused, true);
    assert.strictEqual(audio.playCalls, 1);
  });
});

test('the play button is a tappable bottom-center pill and the page cache is bumped', function () {
  const css = read('css/app.css');
  const ruleAt = css.indexOf('.quiz-feedback.q42-fail');
  const rule = css.slice(ruleAt, ruleAt + 800);
  assert.ok(rule.indexOf('.hear-tap-play') !== -1);
  assert.ok(rule.indexOf('.hear-tap-miss') !== -1);
  assert.ok(rule.indexOf('position: fixed') !== -1 && rule.indexOf('position: fixed') < 280);
  assert.ok(rule.indexOf('left: 50%') !== -1);
  assert.ok(rule.indexOf('border-radius: 999px') !== -1 && rule.indexOf('border-radius: 999px') < 520);
  const playRule = css.slice(css.indexOf('.hear-tap-play {'));
  assert.ok(playRule.indexOf('pointer-events: auto') !== -1 && playRule.indexOf('pointer-events: auto') < 80);
  assert.ok(playRule.indexOf('touch-action: manipulation') !== -1);
  assert.ok(playRule.indexOf('min-height: 44px') !== -1);
  assert.ok(read('group.html').indexOf('js/quiz-runner.js?v=' + CACHE) !== -1);
  assert.ok(read('group.html').indexOf('css/app.css?v=' + CACHE) !== -1);
  assert.ok(read('group.html').indexOf('20261216q44') === -1);
  assert.ok(read('js/group.js').indexOf("file.indexOf('q44-hear-tap-') !== -1") !== -1);
  assert.ok(read('js/group.js').indexOf("return '?v=" + CACHE + "'") !== -1);
});

runQueue().then(function () {
  if (failed.length) {
    console.error(failed.length + ' failed');
    process.exit(1);
  }
  console.log('hear-and-tap tests passed');
});
