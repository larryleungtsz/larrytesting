/**
 * Q9 type 3 for 極く on the test site.
 * One sentence is drawn from five. Six clips sort into 有 / 無.
 *   node test/q9-goku-type3.test.js
 */
'use strict';

const assert = require('assert');
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const QuizRunner = require(path.join(root, 'js/quiz-runner.js'));
const Schedule = require(path.join(root, 'js/schedule.js'));

const QUIZ_ID = 'q9-goku-type3-v1';
const SENTENCE = '極く狭い路地の奥にひっそりとある店で、少しでも気を抜くと見落としてしまう。';
const INSTRUCTION = '邊段有「極く」？';
const TARGET = '極く';
const READING = 'ごく';
const CACHE = '20261219q9type3';
const PREVIOUS_CACHE = '20261218q44off';
const ROLES = ['has-head', 'has-mid', 'has-end', 'foil-a', 'foil-b', 'foil-c'];
const UTTERANCES = [
  '実践したものはごく限られているんです',
  '知っていることというのはまだごく僅かなものなんですね',
  '世界で見るとごく当たり前のことですが',
  '私のエンジニアとしてのごく普通の気持ちを書いたものなんですけど',
  '「ごく身近なエピソード」とあるように',
];
const OFF = [
  'q39-cloze-speak-chunk-goku-v1',
  'q40-goku-mixed-chunk-meaning-v1',
  'q41-sounding-to-meaning-goku-v1',
  'q42-sounding-to-sounding-mnemonic-goku-v1',
  'q43-concept-bubbles-goku-v1',
  'q44-hear-tap-goku-v1',
];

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
  Node.prototype.pause = function () { this.paused = true; };
  Node.prototype.play = function () {
    this.paused = false;
    return Promise.resolve();
  };
  Node.prototype.click = function () {
    (this.listeners.click || []).slice().forEach(function (fn) {
      fn({ type: 'click', target: null, preventDefault: function () {}, stopPropagation: function () {} });
    });
  };
  global.document = {
    createElement: function (tag) { return new Node(tag); },
    body: new Node('body'),
  };
  global.setTimeout = function (fn) {
    fn();
    return 0;
  };
  global.clearTimeout = function () {};
}

function walk(node, fn) {
  if (!node) return;
  fn(node);
  (node.children || []).forEach(function (child) { walk(child, fn); });
}

function findAll(host, pred) {
  const out = [];
  walk(host, function (node) {
    if (pred(node)) out.push(node);
  });
  return out;
}

function visibleText(node) {
  if (!node || node.hidden) return '';
  if (node.tagName === 'AUDIO') return '';
  const own = node._text || '';
  return own + (node.children || []).map(visibleText).join('');
}

function runMounted(randomValue) {
  installDom();
  const quiz = loadQuiz();
  const host = global.document.createElement('div');
  const passed = { n: 0 };
  const original = Math.random;
  Math.random = function () { return randomValue; };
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
  return { host: host, passed: passed, quiz: quiz };
}

function tileById(host, id) {
  return findAll(host, function (node) {
    return node.getAttribute && node.getAttribute('data-item-id') === id;
  })[0];
}

function boxById(host, id) {
  return findAll(host, function (node) {
    return node.className && String(node.className).indexOf('group-box') !== -1 &&
      node.getAttribute && node.getAttribute('data-box-id') === id;
  })[0];
}

function selectButton(tile) {
  return (tile.children || []).filter(function (node) {
    return node.className && String(node.className).indexOf('group-select') !== -1;
  })[0];
}

function place(host, itemId, boxId) {
  const tile = tileById(host, itemId);
  selectButton(tile).click();
  boxById(host, boxId).click();
}

const failed = [];

function test(name, fn) {
  try {
    fn();
    console.log('ok ' + name);
  } catch (err) {
    failed.push(name + '\n' + (err && err.stack ? err.stack : err));
    console.error('FAIL ' + name);
  }
}

test('thirty wav files match the quiz sha256 and are not recut', function () {
  const quiz = loadQuiz();
  assert.strictEqual(quiz.sentences.length, 5);
  const seen = [];
  quiz.sentences.forEach(function (sentence, index) {
    assert.strictEqual(sentence.n, index + 1);
    assert.strictEqual(sentence.clips.length, 6);
    assert.deepStrictEqual(sentence.clips.map(function (clip) { return clip.role; }), ROLES);
    sentence.clips.forEach(function (clip) {
      const abs = path.join(root, clip.file);
      const bytes = fs.readFileSync(abs);
      const digest = crypto.createHash('sha256').update(bytes).digest('hex');
      assert.strictEqual(digest, clip.sha256, clip.file);
      assert.strictEqual(bytes.length, clip.bytes, clip.file);
      assert.strictEqual(bytes.slice(0, 4).toString('ascii'), 'RIFF');
      assert.ok(clip.file.indexOf('audio/q9-goku-type3/') === 0, clip.file);
      seen.push(clip.file);
      if (clip.role.indexOf('has-') === 0) assert.strictEqual(clip.correct_box, 'has');
      else assert.strictEqual(clip.correct_box, 'none');
    });
  });
  assert.strictEqual(new Set(seen).size, 30);
  const onDisk = [];
  function walkDir(rel) {
    fs.readdirSync(path.join(root, rel)).forEach(function (name) {
      const next = rel + '/' + name;
      if (fs.statSync(path.join(root, next)).isDirectory()) walkDir(next);
      else onDisk.push(next);
    });
  }
  walkDir('audio/q9-goku-type3');
  assert.strictEqual(onDisk.length, 30);
});

test('the quiz is a draft type 3 trial and keeps the caveats in notes', function () {
  const quiz = loadQuiz();
  assert.strictEqual(quiz.quiz_id, QUIZ_ID);
  assert.strictEqual(quiz.q_number, 'Q9');
  assert.strictEqual(quiz.objective, 'type3_same_utterance');
  assert.strictEqual(quiz.official_objective_id, null);
  assert.strictEqual(quiz.status, 'test_site');
  assert.strictEqual(quiz.draft_only, true);
  assert.strictEqual(quiz.ear_checked, false);
  assert.strictEqual(quiz.not_written_to_notion, true);
  assert.strictEqual(quiz.not_written_to_lucid, true);
  assert.strictEqual(quiz.draw_count, 1);
  assert.strictEqual(quiz.instruction, INSTRUCTION);
  assert.strictEqual(quiz.target_writing, TARGET);
  assert.strictEqual(quiz.show_reading, false);
  assert.strictEqual(quiz.show_sentence, false);
  assert.strictEqual(quiz.require_all_placed, true);
  assert.strictEqual(quiz.shuffle_tiles, true);
  assert.strictEqual(quiz.feedback.on_wrong, 'return_only_misplaced');
  assert.deepStrictEqual(quiz.boxes.map(function (box) { return box.label; }), ['有', '無']);
  assert.ok(quiz.notes.indexOf('not ear-checked') !== -1);
  assert.ok(quiz.notes.indexOf('0jJLyvNn_to') !== -1);
  assert.ok(quiz.notes.indexOf('caption says ' + READING) !== -1);
  assert.ok(quiz.notes.indexOf('ASR heard 僕') !== -1);
  assert.ok(quiz.notes.indexOf('TYItq88nHMI') !== -1);
  assert.ok(quiz.notes.indexOf(READING + ' is weak in ASR') !== -1);
  assert.strictEqual(quiz.chunk.id, 1);
  assert.strictEqual(quiz.chunk.text, TARGET);
  assert.strictEqual(quiz.sentence, SENTENCE);
  const raw = read('data/quizzes/' + QUIZ_ID + '.json');
  UTTERANCES.forEach(function (line) {
    assert.ok(raw.indexOf(line) === -1, line);
  });
  assert.ok(quiz.instruction.indexOf(READING) === -1);
});

test('each run draws exactly one sentence even if draw_count is higher', function () {
  const quiz = loadQuiz();
  quiz.draw_count = 5;
  const drawn = [];
  [0, 0.2, 0.4, 0.6, 0.8].forEach(function (value, expectIndex) {
    const slides = QuizRunner.type3GroupAudioSlides(quiz, function () { return value; });
    assert.strictEqual(slides.length, 1);
    const slide = slides[0];
    assert.strictEqual(slide.type, 'group_audio');
    assert.strictEqual(slide.instruction, INSTRUCTION);
    assert.strictEqual(slide.require_all_placed, true);
    assert.strictEqual(slide.shuffle, true);
    assert.strictEqual(slide.items.length, 6);
    assert.deepStrictEqual(slide.boxes.map(function (box) { return box.label; }), ['有', '無']);
    const ids = slide.items.map(function (item) { return item.id; });
    assert.deepStrictEqual(ids, ROLES.map(function (role) { return (expectIndex + 1) + '-' + role; }));
    slide.items.forEach(function (item) {
      assert.strictEqual(item.sentence, undefined);
      assert.strictEqual(item.text, undefined);
      assert.strictEqual(item.label, undefined);
      assert.ok(item.audio.indexOf('audio/q9-goku-type3/') === 0);
    });
    const has = slide.items.filter(function (item) { return item.correct_box === 'has'; });
    const none = slide.items.filter(function (item) { return item.correct_box === 'none'; });
    assert.strictEqual(has.length, 3);
    assert.strictEqual(none.length, 3);
    drawn.push(ids[0]);
    const raw = JSON.stringify(slide);
    UTTERANCES.forEach(function (line) { assert.ok(raw.indexOf(line) === -1); });
    assert.ok(raw.indexOf(READING) === -1);
    assert.ok(raw.indexOf(SENTENCE) === -1);
  });
  assert.strictEqual(new Set(drawn).size, 5);
  const original = Math.random;
  Math.random = function () { return 0; };
  try {
    const prepared = QuizRunner.prepareSlides(quiz);
    assert.strictEqual(prepared.length, 1);
    assert.strictEqual(prepared[0].items[0].id, '1-has-head');
  } finally {
    Math.random = original;
  }
});

test('a wrong answer returns only the misplaced clips', function () {
  const items = ROLES.map(function (role, i) {
    return { id: '1-' + role, correct_box: i < 3 ? 'has' : 'none' };
  });
  const placement = {
    '1-has-head': 'has',
    '1-has-mid': 'none',
    '1-has-end': 'has',
    '1-foil-a': 'none',
    '1-foil-b': 'has',
    '1-foil-c': 'none',
  };
  const grade = QuizRunner.gradeGroupAudio(items, placement);
  assert.strictEqual(grade.allPlaced, true);
  assert.strictEqual(grade.ok, false);
  assert.deepStrictEqual(grade.misplacedIds.sort(), ['1-foil-b', '1-has-mid']);
  const next = QuizRunner.placementAfterReturnMisplaced(placement, grade);
  assert.strictEqual(next['1-has-head'], 'has');
  assert.strictEqual(next['1-has-end'], 'has');
  assert.strictEqual(next['1-foil-a'], 'none');
  assert.strictEqual(next['1-foil-c'], 'none');
  assert.strictEqual(next['1-has-mid'], null);
  assert.strictEqual(next['1-foil-b'], null);
});

test('the mounted slide shows 極く, 有, and 無, and shuffles the six tiles', function () {
  const run = runMounted(0);
  const text = visibleText(run.host);
  assert.ok(text.indexOf(INSTRUCTION) !== -1, text);
  assert.ok(text.indexOf('有') !== -1);
  assert.ok(text.indexOf('無') !== -1);
  assert.ok(text.indexOf(TARGET) !== -1);
  assert.ok(text.indexOf(READING) === -1, text);
  assert.ok(text.indexOf('僕') === -1, text);
  assert.ok(text.indexOf(SENTENCE) === -1, text);
  UTTERANCES.forEach(function (line) { assert.ok(text.indexOf(line) === -1, line); });
  const tiles = findAll(run.host, function (node) {
    return node.getAttribute && node.getAttribute('data-item-id');
  });
  assert.strictEqual(tiles.length, 6);
  assert.strictEqual(tiles[0].getAttribute('data-item-id'), '1-has-mid');
  const audios = findAll(run.host, function (node) { return node.tagName === 'AUDIO'; });
  assert.strictEqual(audios.length, 6);
  audios.forEach(function (audio) {
    assert.ok(String(audio.src).indexOf('01-0jJLyvNn_to-type3-') !== -1, audio.src);
  });
  const plays = findAll(run.host, function (node) {
    return node.tagName === 'BUTTON' && node.textContent === '播放';
  });
  assert.strictEqual(plays.length, 6);
  const submit = findAll(run.host, function (node) {
    return node.tagName === 'BUTTON' && node.textContent === '確認';
  })[0];
  assert.strictEqual(submit.disabled, true);
  const status = findAll(run.host, function (node) {
    return node.className === 'quiz-status';
  })[0];
  assert.ok(status.textContent.indexOf(TARGET) === 0, status.textContent);
  assert.ok(status.textContent.indexOf(SENTENCE) === -1);
});

test('placing every clip in the right bin passes, and a miss returns only that clip', function () {
  const run = runMounted(0);
  const quiz = run.quiz;
  const sentence = quiz.sentences[0];
  const wrong = sentence.clips[0];
  const swapped = wrong.correct_box === 'has' ? 'none' : 'has';
  sentence.clips.forEach(function (clip) {
    const box = clip.id === wrong.id ? swapped : clip.correct_box;
    place(run.host, clip.id, box);
  });
  const submit = findAll(run.host, function (node) {
    return node.tagName === 'BUTTON' && node.textContent === '確認';
  })[0];
  assert.strictEqual(submit.disabled, false);
  submit.click();
  assert.strictEqual(run.passed.n, 0);
  const pool = findAll(run.host, function (node) {
    return node.className === 'group-pool';
  })[0];
  const back = (pool.children || []).filter(function (node) {
    return node.getAttribute && node.getAttribute('data-item-id');
  });
  assert.deepStrictEqual(back.map(function (node) { return node.getAttribute('data-item-id'); }), [wrong.id]);
  place(run.host, wrong.id, wrong.correct_box);
  submit.click();
  assert.strictEqual(run.passed.n, 1);
});

test('the practice manifest serves this quiz and keeps Q33, with Q39–Q44 off', function () {
  const manifest = JSON.parse(read('data/manifest.json'));
  const schedule = JSON.parse(read('data/schedule.json'));
  const groups = JSON.parse(read('data/groups.json'));
  assert.deepStrictEqual(manifest.quizzes.map(function (meta) { return meta.quiz_id; }), [
    QUIZ_ID,
    'pronunciation-contrast-aru-v1',
  ]);
  const q9 = manifest.quizzes[0];
  assert.strictEqual(q9.objective, 'type3_same_utterance');
  assert.strictEqual(q9.kind, 'chunk');
  assert.strictEqual(q9.chunk_id, 1);
  assert.strictEqual(q9.sentence, groups.groups[0].sentence);
  assert.strictEqual(q9.file, 'data/quizzes/' + QUIZ_ID + '.json');
  const aru = manifest.quizzes[1];
  assert.strictEqual(aru.quiz_id, 'pronunciation-contrast-aru-v1');
  assert.strictEqual(aru.objective, 'pronunciation_contrast');
  assert.strictEqual(aru.chunk_id, 6);
  OFF.forEach(function (id) {
    assert.ok(fs.existsSync(path.join(root, 'data/quizzes/' + id + '.json')), id);
    assert.ok(!manifest.quizzes.some(function (meta) { return meta.quiz_id === id; }), id);
  });
  ['q39-', 'q40-', 'q41-', 'q42-', 'q43-', 'q44-'].forEach(function (prefix) {
    assert.ok(!manifest.quizzes.some(function (meta) {
      return String(meta.quiz_id).indexOf(prefix) === 0 || String(meta.file).indexOf(prefix) !== -1;
    }), prefix);
  });
  assert.deepStrictEqual(schedule.chunk_schedule.type3_same_utterance, ['T01']);
  assert.ok(!schedule.passage_schedule.type3_same_utterance);
  assert.ok(!schedule.sentence_schedule.type3_same_utterance);
  const now = Date.parse('2026-12-14T12:00:00+08:00');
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
  const groupHtml = read('group.html');
  const groupJs = read('js/group.js');
  assert.ok(groupHtml.indexOf('js/quiz-runner.js?v=' + CACHE) !== -1);
  assert.ok(groupHtml.indexOf('css/app.css?v=' + CACHE) !== -1);
  assert.ok(groupJs.indexOf('data/manifest.json?v=' + CACHE) !== -1);
  assert.ok(groupJs.indexOf("file.indexOf('q9-goku-type3-') !== -1") !== -1);
  assert.ok(groupHtml.indexOf(PREVIOUS_CACHE) === -1);
  assert.ok(groupJs.indexOf(PREVIOUS_CACHE) === -1);
  assert.ok(read('js/app.js').indexOf(PREVIOUS_CACHE) === -1);
  const how = read('README.md').split('\n').filter(function (line) {
    return line.indexOf('Q9 `' + QUIZ_ID + '`') === 0 && line.indexOf('點樣運作') !== -1;
  });
  assert.strictEqual(how.length, 1);
  assert.ok(how[0].indexOf(INSTRUCTION) !== -1);
  assert.ok(how[0].indexOf('有') !== -1);
  assert.ok(how[0].indexOf('無') !== -1);
  assert.ok(how[0].indexOf(CACHE) !== -1);
  assert.ok(how[0].indexOf('未耳檢') !== -1);
});

if (failed.length) {
  console.error(failed.join('\n\n'));
  process.exit(1);
}
console.log('all q9 type 3 tests passed');
