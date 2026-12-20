/**
 * Q33 pronunciation_contrast on the test site.
 * The practice group serves one Q33: pronunciation-contrast-aru-v1 for ある.
 * Q37 stays on disk and out of the manifest.
 * Five earlier Q33 drafts stay on disk and out of the practice manifest:
 * pronunciation-contrast-goku-v1 for 極く,
 * pronunciation-contrast-semai-v1 for 狭い,
 * pronunciation-contrast-rojino-v1 for 路地の,
 * pronunciation-contrast-okuni-v1 for 奥に,
 * and pronunciation-contrast-kiwonukuto-v1 for 気を抜くと.
 * Q36 stays on disk and out of the manifest.
 * Q34 yifa-to-spoken-target-goku-v1 stays on disk and out of the manifest.
 * Q31 and Q32 stay out.
 *   node test/pronunciation-contrast.test.js
 */
'use strict';

const assert = require('assert');
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const QuizRunner = require(path.join(root, 'js/quiz-runner.js'));
const Schedule = require(path.join(root, 'js/schedule.js'));

const failed = [];

function test(name, fn) {
  try {
    fn();
    console.log('ok  ' + name);
  } catch (err) {
    failed.push(name);
    console.error('FAIL ' + name);
    console.error(err && err.stack ? err.stack : err);
  }
}

function read(rel) {
  return fs.readFileSync(path.join(root, rel), 'utf8');
}

const SENTENCE = '極く狭い路地の奥にひっそりとある店で、少しでも気を抜くと見落としてしまう。';
const BIN_ONE = '1個音';
const BIN_TWO = '2個音';
const BIN_U = '尾部有烏音';
const BIN_NO_U = '無烏音';
const TYPE_GOKU = '2拍／有最後烏音（goku）';
const TYPE_GOK = '1拍／冇最後烏音（gok）';

const CLIPS = {
  '46PxgGJiqqA-goku.wav': {
    sha256: '0f4cbdeeab67de02b5c50c9743ee3170c4fd1be72761759dc9f156bc4d1bff7e',
    url: 'https://raw.githubusercontent.com/larryleungtsz/flashcard-app/eac8bcbbd1cf4367287f546d1b43633700850476/audio/youglish-goku/46PxgGJiqqA-goku.wav',
  },
  '2L8dWMX8u3o-goku.wav': {
    sha256: 'a1a758bcb9bbb91876bd520941fb0d5563f0d63dfd3382136b376e747e8eb690',
    url: 'https://raw.githubusercontent.com/larryleungtsz/flashcard-app/414fdbc9d307f47f27d4547caf6a021c27e9c8a1/audio/youglish-goku/2L8dWMX8u3o-goku.wav',
  },
  'd0DrguC0Flc-gok.wav': {
    sha256: 'f1bac97cd0925c274cd809edfe91890c760ef08e90070bfb23a8f3cea167f77b',
    url: 'https://raw.githubusercontent.com/larryleungtsz/flashcard-app/f0b645b23d898a968e7f1427821acc4a199aefc6/audio/youglish-goku/d0DrguC0Flc-gok.wav',
  },
  'gZfjyzbKscY-gok.wav': {
    sha256: 'acdf8868acd8ab471002592c7bfe287b9e3b8f8c46348f01eb8ec2fa60872bef',
    url: 'https://raw.githubusercontent.com/larryleungtsz/flashcard-app/f0b645b23d898a968e7f1427821acc4a199aefc6/audio/youglish-goku/gZfjyzbKscY-gok.wav',
  },
};

function loadQuiz() {
  return JSON.parse(read('data/quizzes/pronunciation-contrast-goku-v1.json'));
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
  Node.prototype.insertBefore = function (child, ref) {
    if (child.parentNode && child.parentNode.children) {
      const old = child.parentNode.children;
      const at = old.indexOf(child);
      if (at !== -1) old.splice(at, 1);
    }
    child.parentNode = this;
    if (!ref) {
      this.children.push(child);
      return child;
    }
    const idx = this.children.indexOf(ref);
    if (idx === -1) this.children.push(child);
    else this.children.splice(idx, 0, child);
    return child;
  };
  Node.prototype.focus = function () { this.focused = true; };
  function createElement(tag) { return new Node(tag); }
  global.document = {
    createElement: createElement,
    body: createElement('body'),
  };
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

function findAll(root, pred) {
  const found = [];
  walk(root, function (node) {
    if (pred(node)) found.push(node);
  });
  return found;
}

function bodyText(root) {
  const body = find(root, function (node) { return node.className === 'quiz-body'; });
  const parts = [];
  walk(body, function (node) {
    if (node._text) parts.push(node._text);
  });
  return parts.join('\n');
}

function click(node) {
  (node.listeners.click || []).forEach(function (fn) {
    fn({ type: 'click', preventDefault: function () {} });
  });
}

function fire(node, type) {
  (node.listeners[type] || []).slice().forEach(function (fn) { fn({ type: type }); });
}

function choiceButtons(root) {
  return findAll(root, function (node) {
    return node.tagName === 'BUTTON' && node.className.indexOf('choice') !== -1;
  });
}

function clickChoice(root, label) {
  const button = choiceButtons(root).filter(function (node) {
    return node.textContent === label;
  })[0];
  assert.ok(button, label);
  click(button);
  return button;
}

function audioOf(root) {
  return find(root, function (node) { return node.tagName === 'AUDIO'; });
}

function statusText(root) {
  return find(root, function (node) { return node.className === 'quiz-status'; }).textContent;
}

function feedbackText(root) {
  const node = find(root, function (nodeItem) {
    return nodeItem.className && nodeItem.className.indexOf('quiz-feedback') !== -1;
  });
  return node ? node.textContent : '';
}

function withRandom(value, fn) {
  const prev = Math.random;
  Math.random = function () { return value; };
  try {
    return fn();
  } finally {
    Math.random = prev;
  }
}

function audiosOf(root) {
  return findAll(root, function (node) { return node.tagName === 'AUDIO'; });
}

function playButtons(root) {
  return findAll(root, function (node) {
    return node.tagName === 'BUTTON' && node.className.indexOf('contrast-play') !== -1;
  });
}

function quizBody(root) {
  return find(root, function (node) { return node.className === 'quiz-body'; });
}

function assertListenPageQuiet(root, quiz) {
  const text = bodyText(root);
  assert.ok(text.indexOf('極く') === -1, text);
  assert.ok(text.indexOf(SENTENCE) === -1);
  assert.ok(text.indexOf(TYPE_GOKU) === -1, text);
  assert.ok(text.indexOf(TYPE_GOK) === -1, text);
  assert.ok(text.indexOf('1個音／2個音') === -1, text);
  assert.ok(text.indexOf('有烏同無烏音') === -1, text);
  assert.ok(text.indexOf('高音／低音') === -1, text);
  assert.ok(text.indexOf('大聲／細聲') === -1, text);
  assert.ok(text.indexOf('正確：') === -1, text);
  const pools = quiz.reading_type_pools;
  Object.keys(pools).forEach(function (typeName) {
    pools[typeName].clips.forEach(function (clip) {
      assert.ok(text.indexOf(clip.sentence_name) === -1, clip.sentence_name);
      assert.ok(text.indexOf(clip.youtube_video_id) === -1, clip.youtube_video_id);
      assert.ok(text.indexOf(clip.passage_palace_url) === -1);
    });
  });
  assert.ok(!find(root, function (node) { return node.tagName === 'TRACK'; }));
  assert.ok(!find(root, function (node) { return node.className === 'self-check'; }));
  assert.ok(!find(root, function (node) { return node.className === 'record-box'; }));
  assert.ok(!find(root, function (node) { return node.textContent === '開始錄音'; }));
  assert.ok(!find(root, function (node) { return node.textContent === '完成跟讀'; }));
  assert.ok(!find(root, function (node) { return node.textContent === '下一題'; }));
  audiosOf(root).forEach(function (audio) {
    assert.strictEqual(audio.controls, false);
    assert.strictEqual(audio.loop, false);
    assert.strictEqual(audio.playbackRate, 0.25);
    assert.ok(audio.src.indexOf('/main/') === -1, audio.src);
  });
}

test('the shipped quiz keeps the commit-pin audio and the two fixed classifications', function () {
  const quiz = loadQuiz();
  const raw = read('data/quizzes/pronunciation-contrast-goku-v1.json');
  const manifest = JSON.parse(read('data/manifest.json'));
  const schedule = JSON.parse(read('data/schedule.json'));
  const groups = JSON.parse(read('data/groups.json'));
  assert.strictEqual(quiz.quiz_id, 'pronunciation-contrast-goku-v1');
  assert.strictEqual(quiz.objective, 'pronunciation_contrast');
  assert.strictEqual(quiz.q_number, 'Q33');
  assert.strictEqual(quiz.revision, 'classification-two-slides-v1');
  assert.strictEqual(quiz.not_written_to_chunk_quiz_objectives, true);
  assert.strictEqual(quiz.sentence, SENTENCE);
  assert.strictEqual(quiz.chunk.id, 1);
  assert.strictEqual(quiz.chunk.text, '極く');
  assert.deepStrictEqual(quiz.confirmed_reading_types, [TYPE_GOKU, TYPE_GOK]);
  assert.strictEqual(quiz.classification.submit_label, '提交');
  assert.strictEqual(quiz.classification.fail_message, '分類不對');
  assert.deepStrictEqual(quiz.classification.slides.map(function (slide) { return slide.id; }), ['sound_count', 'final_u']);
  assert.deepStrictEqual(quiz.classification.slides[0].bins.map(function (bin) { return bin.label; }), [BIN_ONE, BIN_TWO]);
  assert.deepStrictEqual(quiz.classification.slides[1].bins.map(function (bin) { return bin.label; }), [BIN_U, BIN_NO_U]);
  assert.strictEqual(quiz.classification.placements[TYPE_GOK].sound_count, 'one_sound');
  assert.strictEqual(quiz.classification.placements[TYPE_GOK].final_u, 'no_final_u');
  assert.strictEqual(quiz.classification.placements[TYPE_GOKU].sound_count, 'two_sounds');
  assert.strictEqual(quiz.classification.placements[TYPE_GOKU].final_u, 'final_u');
  assert.ok(raw.indexOf('1個音／2個音') === -1);
  assert.ok(raw.indexOf('有烏同無烏音') === -1);
  assert.ok(raw.indexOf('高音／低音') === -1);
  assert.ok(raw.indexOf('大聲／細聲') === -1);
  assert.ok(raw.indexOf('url_main_also_ok') === -1);
  assert.ok(raw.indexOf('/main/') === -1);
  assert.ok(raw.indexOf('握') === -1);
  assert.ok(raw.indexOf('撿') === -1);
  const files = [];
  quiz.confirmed_reading_types.forEach(function (typeName) {
    const clips = quiz.reading_type_pools[typeName].clips;
    assert.strictEqual(clips.length, 2, typeName);
    clips.forEach(function (clip) {
      assert.ok(CLIPS[clip.file], clip.file);
      assert.strictEqual(clip.sha256, CLIPS[clip.file].sha256, clip.file);
      assert.strictEqual(clip.url, CLIPS[clip.file].url, clip.file);
      assert.ok(clip.passage_palace_url);
      assert.ok(clip.sentence_name);
      assert.ok(clip.youtube_video_id);
      files.push(clip.file);
    });
  });
  assert.strictEqual(new Set(files).size, 4);
  assert.strictEqual(QuizRunner.CONTRAST_SUBMIT_LABEL, '提交');
  assert.strictEqual(QuizRunner.CONTRAST_FAIL_MESSAGE, '分類不對');
  assert.strictEqual(QuizRunner.CONTRAST_NEXT_MESSAGE, '答啱 到下一題！');
  assert.strictEqual(QuizRunner.CONTRAST_DONE_MESSAGE, '答啱！');
  assert.strictEqual(QuizRunner.CONTRAST_NEXT_DELAY_MS, 1000);
  assert.strictEqual(QuizRunner.CONTRAST_NEXT_MESSAGE.charAt(2), ' ');
  const runner = read('js/quiz-runner.js');
  assert.ok(runner.indexOf('答啱 到下一題！') !== -1);
  assert.ok(runner.indexOf('答啱！') !== -1);
  assert.ok(runner.indexOf(BIN_ONE) !== -1);
  assert.ok(runner.indexOf(BIN_TWO) !== -1);
  assert.ok(runner.indexOf(BIN_U) !== -1);
  assert.ok(runner.indexOf(BIN_NO_U) !== -1);
  assert.ok(runner.indexOf('1個音／2個音') === -1);
  assert.ok(runner.indexOf('有烏同無烏音') === -1);
  assert.ok(runner.indexOf('高音／低音') === -1);
  assert.ok(runner.indexOf("showFail(slide.fail_message || CONTRAST_FAIL_MESSAGE)") !== -1);
  assert.ok(runner.indexOf('握') === -1);
  assert.ok(runner.indexOf('撿') === -1);
  assert.strictEqual(manifest.quizzes.length, 76);
  assert.ok(manifest.quizzes.some(function (meta) {
    return meta.quiz_id === 'q59-goku-passage-yifa-to-yue-example-v1' && meta.objective === 'passage_yifa_to_yue_example';
  }));
  assert.ok(fs.existsSync(path.join(root, 'data/quizzes/pronunciation-contrast-aru-v1.json')));
  assert.ok(!manifest.quizzes.some(function (meta) {
    return meta.quiz_id === 'pronunciation-contrast-aru-v1';
  }));
  assert.ok(manifest.quizzes.some(function (meta) {
    return meta.quiz_id === 'pronunciation-contrast-goku-v1' && meta.objective === 'pronunciation_contrast';
  }));
  assert.ok(fs.existsSync(path.join(root, 'data/quizzes/yifa-to-yue-example-goku-v1.json')));
  assert.ok(manifest.quizzes.some(function (meta) {
    return meta.quiz_id === 'q59-goku-passage-yifa-to-yue-example-v1' &&
      meta.objective === 'passage_yifa_to_yue_example';
  }));
  assert.ok(fs.existsSync(path.join(root, 'data/quizzes/q58-goku-passage-yifa-to-scene-v1.json')));
  assert.ok(!manifest.quizzes.some(function (meta) {
    return meta.quiz_id === 'q58-goku-passage-yifa-to-scene-v1' ||
      meta.objective === 'passage_yifa_to_scene';
  }));
  assert.ok(fs.existsSync(path.join(root, 'data/quizzes/pronunciation-contrast-goku-v1.json')));
  [
    'pronunciation-contrast-goku-v1',
    'pronunciation-contrast-semai-v1',
    'pronunciation-contrast-rojino-v1',
    'pronunciation-contrast-okuni-v1',
    'pronunciation-contrast-kiwonukuto-v1',
  ].forEach(function (id) {
    const rel = 'data/quizzes/' + id + '.json';
    assert.ok(fs.existsSync(path.join(root, rel)), id);
    if (id !== 'pronunciation-contrast-goku-v1') {
      assert.ok(!manifest.quizzes.some(function (meta) {
        return meta.quiz_id === id || meta.file === rel;
      }), id);
    }
  });
  assert.ok(!manifest.quizzes.some(function (meta) {
    return meta.objective === 'handwriting_shadowing' || meta.objective === 'form_familiarity';
  }));
  assert.deepStrictEqual(schedule.chunk_schedule.pronunciation_contrast, ['T01']);
  assert.ok(!schedule.passage_schedule.pronunciation_contrast);
  assert.ok(!schedule.sentence_schedule.pronunciation_contrast);
  const now = Date.parse('2026-12-05T12:00:00+08:00');
  assert.deepStrictEqual(Schedule.dueStages({
    objective: 'pronunciation_contrast',
    kind: 'chunk',
    schedule: schedule,
    chunkState: { stageIndex: 0, lastCompletedAt: null },
    completedStages: [],
    now: now,
    admitted: true,
    skipped: false,
  }), ['T01']);
});

test('each attempt draws two different sentences and shuffles type order', function () {
  const quiz = loadQuiz();
  const seenOrders = {};
  for (let n = 0; n < 40; n++) {
    const slides = QuizRunner.pronunciationContrastSlides(quiz);
    assert.strictEqual(slides.length, 2);
    assert.strictEqual(slides[0].type, 'contrast_classify');
    assert.strictEqual(slides[1].type, 'contrast_classify');
    assert.strictEqual(slides[0].slide_id, 'sound_count');
    assert.strictEqual(slides[1].slide_id, 'final_u');
    assert.deepStrictEqual(slides[0].bins.map(function (bin) { return bin.label; }), [BIN_ONE, BIN_TWO]);
    assert.deepStrictEqual(slides[1].bins.map(function (bin) { return bin.label; }), [BIN_U, BIN_NO_U]);
    const playback = slides[0].clips;
    assert.strictEqual(playback.length, 2);
    assert.strictEqual(slides[1].clips.length, 2);
    assert.strictEqual(slides[1].clips[0].audio, playback[0].audio);
    assert.strictEqual(slides[1].clips[1].audio, playback[1].audio);
    assert.strictEqual(playback[0].label, '讀音1');
    assert.strictEqual(playback[1].label, '讀音2');
    assert.notStrictEqual(playback[0].reading_type, playback[1].reading_type);
    assert.ok(QuizRunner.contrastSentencesDiffer(playback[0].clip, playback[1].clip));
    assert.strictEqual(playback[0].rate, 0.25);
    assert.strictEqual(playback[0].show_name, false);
    assert.strictEqual(playback[0].auto_start, false);
    assert.strictEqual(playback[0].replay, true);
    assert.strictEqual(slides[0].shuffle_bins, false);
    assert.strictEqual(slides[0].recording, false);
    assert.strictEqual(playback[0].audio, playback[0].clip.url);
    assert.ok(playback[0].audio.indexOf('/main/') === -1);
    if (playback[0].reading_type === TYPE_GOK) {
      assert.strictEqual(playback[0].correct_bin, 'one_sound');
      assert.strictEqual(slides[1].clips[0].correct_bin, 'no_final_u');
      assert.strictEqual(playback[1].correct_bin, 'two_sounds');
      assert.strictEqual(slides[1].clips[1].correct_bin, 'final_u');
    } else {
      assert.strictEqual(playback[0].correct_bin, 'two_sounds');
      assert.strictEqual(slides[1].clips[0].correct_bin, 'final_u');
      assert.strictEqual(playback[1].correct_bin, 'one_sound');
      assert.strictEqual(slides[1].clips[1].correct_bin, 'no_final_u');
    }
    seenOrders[playback[0].reading_type + '>' + playback[1].reading_type] = true;
  }
  assert.ok(seenOrders[TYPE_GOKU + '>' + TYPE_GOK]);
  assert.ok(seenOrders[TYPE_GOK + '>' + TYPE_GOKU]);
  withRandom(0, function () {
    const clips = QuizRunner.pronunciationContrastSlides(quiz)[0].clips;
    assert.strictEqual(clips[0].reading_type, TYPE_GOK);
    assert.strictEqual(clips[0].clip.file, 'gZfjyzbKscY-gok.wav');
    assert.strictEqual(clips[1].reading_type, TYPE_GOKU);
    assert.strictEqual(clips[1].clip.file, '2L8dWMX8u3o-goku.wav');
  });
  withRandom(0.9, function () {
    const clips = QuizRunner.pronunciationContrastSlides(quiz)[0].clips;
    assert.strictEqual(clips[0].reading_type, TYPE_GOKU);
    assert.strictEqual(clips[0].clip.file, '46PxgGJiqqA-goku.wav');
    assert.strictEqual(clips[1].reading_type, TYPE_GOK);
    assert.strictEqual(clips[1].clip.file, 'd0DrguC0Flc-gok.wav');
  });
});

test('a shared sentence identity is not played on both pages', function () {
  assert.strictEqual(QuizRunner.contrastSentencesDiffer(
    { passage_palace_url: 'u', sentence_name: 'a', youtube_video_id: '1' },
    { passage_palace_url: 'u', sentence_name: 'b', youtube_video_id: '2' }
  ), false);
  assert.strictEqual(QuizRunner.contrastSentencesDiffer(
    { passage_palace_url: 'u1', sentence_name: 'same', youtube_video_id: '1' },
    { passage_palace_url: 'u2', sentence_name: 'same', youtube_video_id: '2' }
  ), false);
  assert.strictEqual(QuizRunner.contrastSentencesDiffer(
    { passage_palace_url: 'u1', sentence_name: 'a', youtube_video_id: 'same' },
    { passage_palace_url: 'u2', sentence_name: 'b', youtube_video_id: 'same' }
  ), false);
  assert.strictEqual(QuizRunner.contrastSentencesDiffer(
    { passage_palace_url: 'u1', sentence_name: 'a', youtube_video_id: '1' },
    { passage_palace_url: 'u2', sentence_name: 'b', youtube_video_id: '2' }
  ), true);
  function clip(id, sentence) {
    return {
      url: 'https://example.com/' + id + '.wav',
      passage_palace_url: 'https://app.notion.com/p/' + sentence,
      sentence_name: sentence,
      youtube_video_id: id,
    };
  }
  const quiz = {
    objective: 'pronunciation_contrast',
    confirmed_reading_types: ['A', 'B'],
    reading_type_pools: {
      A: { clips: [clip('shared', 'sentence-a-only')] },
      B: { clips: [clip('unique', 'sentence-unique'), clip('shared', 'sentence-shared')] },
    },
  };
  withRandom(0, function () {
    const slides = QuizRunner.pronunciationContrastSlides(quiz);
    assert.strictEqual(slides.length, 2);
    const clips = slides[0].clips;
    assert.deepStrictEqual(slides[1].clips.map(function (row) { return row.clip.youtube_video_id; }), clips.map(function (row) { return row.clip.youtube_video_id; }));
    assert.strictEqual(clips.length, 2);
    assert.strictEqual(clips[0].clip.youtube_video_id, 'unique');
    assert.strictEqual(clips[0].clip.sentence_name, 'sentence-unique');
    assert.strictEqual(clips[1].clip.youtube_video_id, 'shared');
    assert.ok(QuizRunner.contrastSentencesDiffer(clips[0].clip, clips[1].clip));
  });
});

test('a later third confirmed type adds a third player on the same slide', function () {
  function clip(id) {
    return {
      url: 'https://example.com/' + id + '.wav',
      passage_palace_url: 'https://app.notion.com/p/' + id,
      sentence_name: id,
      youtube_video_id: id,
    };
  }
  const quiz = {
    objective: 'pronunciation_contrast',
    confirmed_reading_types: ['A', 'B', 'C'],
    reading_type_pools: {
      A: { clips: [clip('a')] },
      B: { clips: [clip('b')] },
      C: { clips: [clip('c')] },
    },
  };
  const slides = QuizRunner.pronunciationContrastSlides(quiz);
  assert.strictEqual(slides.length, 2);
  assert.strictEqual(slides[0].clips.length, 3);
  assert.strictEqual(slides[1].clips.length, 3);
  const ids = slides[0].clips.map(function (row) { return row.clip.youtube_video_id; }).sort();
  assert.deepStrictEqual(ids, ['a', 'b', 'c']);
  installDom();
  const root = document.createElement('div');
  QuizRunner.run(quiz, root, {});
  const ordinals = findAll(root, function (node) { return node.className === 'contrast-label'; });
  assert.deepStrictEqual(ordinals.map(function (node) { return node.textContent; }), ['讀音1', '讀音2', '讀音3']);
  assert.deepStrictEqual(findAll(root, function (node) {
    return node.className === 'contrast-bin-heading';
  }).map(function (node) { return node.textContent; }), [BIN_ONE, BIN_TWO]);
  assert.ok(bodyText(root).indexOf('2拍') === -1);
  assert.ok(bodyText(root).indexOf('goku') === -1);
});

test('grading requires every clip in its own bin', function () {
  const clips = [
    { ordinal: 1, correct_bin: 'one_sound' },
    { ordinal: 2, correct_bin: 'two_sounds' },
  ];
  assert.strictEqual(QuizRunner.gradeContrastClassification({ 1: 'one_sound', 2: 'two_sounds' }, clips), true);
  assert.strictEqual(QuizRunner.gradeContrastClassification({ 1: 'two_sounds', 2: 'one_sound' }, clips), false);
  assert.strictEqual(QuizRunner.gradeContrastClassification({ 1: 'one_sound' }, clips), false);
  assert.strictEqual(QuizRunner.gradeContrastClassification({}, clips), false);
});

function contrastCards(root) {
  return findAll(root, function (node) {
    return node.className && node.className.indexOf('contrast-card') !== -1;
  });
}

function cardNamed(root, label) {
  return contrastCards(root).filter(function (card) {
    return find(card, function (node) { return node.className === 'contrast-label' && node.textContent === label; });
  })[0];
}

function binNamed(root, label) {
  return findAll(root, function (node) { return node.className === 'contrast-bin'; }).filter(function (bin) {
    return find(bin, function (node) { return node.className === 'contrast-bin-heading' && node.textContent === label; });
  })[0];
}

function placeItem(root, itemLabel, binLabel) {
  const card = cardNamed(root, itemLabel);
  const bin = binNamed(root, binLabel);
  assert.ok(card, itemLabel);
  assert.ok(bin, binLabel);
  click(card);
  click(bin);
  assert.ok(bin.contains ? bin.contains(card) : find(bin, function (node) { return node === card; }));
}

test('two classification slides share the draw and do not reveal a wrong bin', function () {
  installDom();
  const quiz = loadQuiz();
  const prevTimeout = global.setTimeout;
  global.setTimeout = function (fn) { fn(); return 0; };
  const prevRandom = Math.random;
  Math.random = function () { return 0; };
  try {
    const root = document.createElement('div');
    let passed = 0;
    QuizRunner.run(quiz, root, { onPass: function () { passed += 1; } });
    assert.ok(statusText(root).indexOf('1/2') !== -1, statusText(root));
    assertListenPageQuiet(root, quiz);
    assert.deepStrictEqual(findAll(root, function (node) {
      return node.className === 'contrast-bin-heading';
    }).map(function (node) { return node.textContent; }), [BIN_ONE, BIN_TWO]);
    const players = audiosOf(root);
    assert.ok(players[0].src.indexOf('gZfjyzbKscY-gok.wav') !== -1, players[0].src);
    assert.ok(players[1].src.indexOf('2L8dWMX8u3o-goku.wav') !== -1, players[1].src);
    players.forEach(function (audio) {
      audio.calls = [];
      audio.currentTime = 4;
      audio.play = function () {
        audio.calls.push('play');
        return { catch: function () {} };
      };
      audio.pause = function () { audio.calls.push('pause'); };
    });
    click(playButtons(root)[0]);
    assert.deepStrictEqual(players[0].calls, ['play']);
    assert.deepStrictEqual(players[1].calls, []);
    fire(players[0], 'ended');
    assert.ok(statusText(root).indexOf('1/2') !== -1);
    click(find(root, function (node) { return node.textContent === '提交'; }));
    assert.strictEqual(feedbackText(root), '分類不對');
    assert.ok(feedbackText(root).indexOf('正確') === -1);
    assert.strictEqual(passed, 0);
    placeItem(root, '讀音1', BIN_TWO);
    placeItem(root, '讀音2', BIN_ONE);
    click(find(root, function (node) { return node.textContent === '提交'; }));
    assert.strictEqual(feedbackText(root), '分類不對');
    assert.ok(statusText(root).indexOf('1/2') !== -1);
    assert.strictEqual(passed, 0);
    placeItem(root, '讀音1', BIN_ONE);
    placeItem(root, '讀音2', BIN_TWO);
    const queued = [];
    global.setTimeout = function (fn, ms) {
      queued.push({ fn: fn, ms: ms });
      return queued.length;
    };
    click(find(root, function (node) { return node.textContent === '提交'; }));
    assert.strictEqual(feedbackText(root), '答啱 到下一題！');
    assert.ok(statusText(root).indexOf('1/2') !== -1, statusText(root));
    assert.strictEqual(passed, 0);
    assert.strictEqual(queued.length, 1);
    assert.strictEqual(queued[0].ms, 1000);
    const submit = find(root, function (node) { return node.textContent === '提交'; });
    assert.strictEqual(submit.disabled, true);
    click(submit);
    assert.strictEqual(queued.length, 1);
    assert.ok(statusText(root).indexOf('1/2') !== -1);
    queued.shift().fn();
    assert.strictEqual(passed, 0);
    assert.ok(statusText(root).indexOf('2/2') !== -1, statusText(root));
    assert.deepStrictEqual(findAll(root, function (node) {
      return node.className === 'contrast-bin-heading';
    }).map(function (node) { return node.textContent; }), [BIN_U, BIN_NO_U]);
    const second = audiosOf(root);
    assert.ok(second[0].src.indexOf('gZfjyzbKscY-gok.wav') !== -1);
    assert.ok(second[1].src.indexOf('2L8dWMX8u3o-goku.wav') !== -1);
    second.forEach(function (audio) {
      audio.play = function () { throw new Error('slide 2 must not auto-play'); };
    });
    placeItem(root, '讀音1', BIN_U);
    placeItem(root, '讀音2', BIN_NO_U);
    click(find(root, function (node) { return node.textContent === '提交'; }));
    assert.strictEqual(feedbackText(root), '分類不對');
    assert.ok(feedbackText(root).indexOf('正確') === -1);
    assert.ok(feedbackText(root).indexOf('1個音') === -1);
    assert.ok(feedbackText(root).indexOf('無烏音') === -1);
    assert.ok(statusText(root).indexOf('2/2') !== -1);
    placeItem(root, '讀音1', BIN_NO_U);
    placeItem(root, '讀音2', BIN_U);
    click(find(root, function (node) { return node.textContent === '提交'; }));
    assert.strictEqual(feedbackText(root), '答啱！');
    assert.ok(feedbackText(root).indexOf('正確') === -1);
    assert.strictEqual(passed, 0);
    assert.strictEqual(queued.length, 1);
    assert.strictEqual(queued[0].ms, 400);
    queued.shift().fn();
    assert.strictEqual(passed, 1);
    assert.strictEqual(feedbackText(root), '答啱！');
  } finally {
    global.setTimeout = prevTimeout;
    Math.random = prevRandom;
  }
});

test('Q4 0.25 playback does not auto-advance and does not show 完成跟讀', function () {
  installDom();
  const root = document.createElement('div');
  let passed = 0;
  QuizRunner.run({
    quiz_id: 'word-shadow-sample',
    objective: 'word_shadowing_025',
    level: 1,
    chunk: { id: 1, text: '極く' },
    slides: [{
      type: 'audio_listen',
      audio: 'https://example.com/word.wav',
      rate: 0.25,
      self_check: false,
    }],
  }, root, { onPass: function () { passed += 1; } });
  const audio = audioOf(root);
  assert.strictEqual(audio.playbackRate, 0.25);
  assert.strictEqual(audio.controls, false);
  fire(audio, 'ended');
  assert.strictEqual(passed, 0);
  assert.ok(!find(root, function (node) { return node.textContent === '完成跟讀'; }));
  assert.ok(find(root, function (node) { return node.tagName === 'BUTTON' && node.textContent === '播放' && !node.hidden; }));
  const record = find(root, function (node) { return node.className && node.className.indexOf('q4-record') !== -1; });
  assert.ok(record);
  assert.strictEqual(record.hidden, true);
  const submit = find(root, function (node) { return node.textContent === '提交'; });
  assert.ok(submit);
  assert.strictEqual(submit.hidden, true);
  assert.ok(find(root, function (node) { return node.className === 'record-box q4-record-box'; }));
  assert.ok(!find(root, function (node) { return node.className === 'self-check'; }));
});

const SEMAI_PIN = '935be02e1d4cfe72e67a08a340876637d2950a44';
const SEMAI_BIN_THREE = '3個音';
const SEMAI_BIN_FEWER = '少過3個音';
const SEMAI_TYPE_THREE = '3拍';
const SEMAI_TYPE_COMPRESSED = '壓縮';
const SEMAI_SUCCESS = '答啱！';
// Library order: 3拍 is clips 1,3,4,5,6,7 and 壓縮 is clips 2,8,9,10.
const SEMAI_CLIPS = {
  1: {
    type: SEMAI_TYPE_THREE,
    file: 'e9er_Ym7KsM-529-semai.wav',
    sha256: '64c95c24520739dd24a7a0979bd2b30d28ec325bc38579f89f9f6803f47d1e27',
    youtube_video_id: 'e9er_Ym7KsM',
  },
  2: {
    type: SEMAI_TYPE_COMPRESSED,
    file: 'O0FxgLshiE4-250-semai.wav',
    sha256: '2390d38931726d422030c138a0b2022ef31f6bd60a0c0bbc48fd5f2046c89ca6',
    youtube_video_id: 'O0FxgLshiE4',
  },
  3: {
    type: SEMAI_TYPE_THREE,
    file: 'arDLkbSzwnM-134-semai.wav',
    sha256: 'f656ded5f7f11b37da3915426a0fffd1cc4a06c3760c29cedc1a5d6b0add3db7',
    youtube_video_id: 'arDLkbSzwnM',
  },
  4: {
    type: SEMAI_TYPE_THREE,
    file: 'D_tdPf2eTa8-173-semai.wav',
    sha256: 'd179e1092614f0e659d151ccde0ca356f2ed54087bb89321b81913aa70a746a6',
    youtube_video_id: 'D_tdPf2eTa8',
  },
  5: {
    type: SEMAI_TYPE_THREE,
    file: 'zwW9qvs2M50-115-semai.wav',
    sha256: '9c9c289da39155d7d5c06e62f911a3bb58efc7bc181dc1eb5b3d9e6ce13cbdcb',
    youtube_video_id: 'zwW9qvs2M50',
  },
  6: {
    type: SEMAI_TYPE_THREE,
    file: 'RwNAbPL7G_A-400-semai.wav',
    sha256: 'd994d938a2ea228fa17061274063bb8db6efdde86ad34e0f28a0a673ad8d35d3',
    youtube_video_id: 'RwNAbPL7G_A',
    sentence_name: '私が医者の当時 感じていたもの これは狭い正義',
    passage_palace_url: 'https://app.notion.com/p/42e3b2a729568144b3e9cfbcc020fc82',
  },
  7: {
    type: SEMAI_TYPE_THREE,
    file: 'ZqvQgX5gvoM-605-semai.wav',
    sha256: 'f77124954f26d8ada19d720b61d4bc4651d76c25aae26d7fb6c778f7f482562c',
    youtube_video_id: 'ZqvQgX5gvoM',
  },
  8: {
    type: SEMAI_TYPE_COMPRESSED,
    file: 'PaboSgRcAJg-240-semai.wav',
    sha256: '61287cb02504212190c888c941d2eb440d4ff9994104953944b2b2ceafe84055',
    youtube_video_id: 'PaboSgRcAJg',
  },
  9: {
    type: SEMAI_TYPE_COMPRESSED,
    file: 'RwNAbPL7G_A-432-semai.wav',
    sha256: '0325c5510342928c7219a65d12e7d2d14b4c45eefc98c5f5bca8100c281d1058',
    youtube_video_id: 'RwNAbPL7G_A',
    sentence_name: 'それは皆さんが 今お話しした 狭い正義の外から見た時に',
    passage_palace_url: 'https://app.notion.com/p/42e3b2a72956816491bbc72eedaf716a',
  },
  10: {
    type: SEMAI_TYPE_COMPRESSED,
    file: 'b12CCnWzZbg-128-semai.wav',
    sha256: '839d45d5a20b6b1bce98324aa860b0fa433f8f2eb4d29ce0cd0002000b54de2c',
    youtube_video_id: 'b12CCnWzZbg',
  },
};

function loadSemaiQuiz() {
  return JSON.parse(read('data/quizzes/pronunciation-contrast-semai-v1.json'));
}

function semaiAudioUrl(file) {
  return 'https://raw.githubusercontent.com/larryleungtsz/flashcard-app/' + SEMAI_PIN + '/audio/youglish-semai/' + file;
}

function semaiSuccessCodes(text) {
  return [text.charCodeAt(0), text.charCodeAt(1), text.charCodeAt(2), text.length];
}

test('狭い stays on disk and matches the reviewed ship audio', function () {
  const quiz = loadSemaiQuiz();
  const raw = read('data/quizzes/pronunciation-contrast-semai-v1.json');
  const manifest = JSON.parse(read('data/manifest.json'));
  const groups = JSON.parse(read('data/groups.json'));
  const schedule = JSON.parse(read('data/schedule.json'));
  assert.strictEqual(manifest.quizzes.length, 76);
  assert.ok(manifest.quizzes.some(function (meta) {
    return meta.quiz_id === 'q59-goku-passage-yifa-to-yue-example-v1';
  }));
  assert.ok(fs.existsSync(path.join(root, 'data/quizzes/pronunciation-contrast-aru-v1.json')));
  assert.ok(!manifest.quizzes.some(function (meta) {
    return meta.quiz_id === 'pronunciation-contrast-aru-v1';
  }));
  assert.ok(fs.existsSync(path.join(root, 'data/quizzes/pronunciation-contrast-semai-v1.json')));
  assert.ok(!manifest.quizzes.some(function (meta) {
    return meta.quiz_id === 'pronunciation-contrast-semai-v1' ||
      meta.file === 'data/quizzes/pronunciation-contrast-semai-v1.json';
  }));
  assert.ok(!manifest.quizzes.some(function (meta) {
    return meta.objective === 'handwriting_shadowing' ||
      meta.objective === 'form_familiarity' ||
      String(meta.quiz_id).indexOf('handwriting-roji-') === 0 ||
      String(meta.quiz_id).indexOf('form-familiarity-') === 0;
  }));
  assert.strictEqual(quiz.quiz_id, 'pronunciation-contrast-semai-v1');
  assert.strictEqual(quiz.objective, 'pronunciation_contrast');
  assert.strictEqual(quiz.q_number, 'Q33');
  assert.strictEqual(quiz.revision, 'classification-one-slide-v1');
  assert.strictEqual(quiz.chunk.id, 2);
  assert.strictEqual(quiz.chunk.text, '狭い');
  assert.strictEqual(groups.groups[0].chunks[1].id, 2);
  assert.strictEqual(groups.groups[0].chunks[1].text, '狭い');
  assert.deepStrictEqual(schedule.chunk_schedule.pronunciation_contrast, ['T01']);
  assert.deepStrictEqual(quiz.confirmed_reading_types, [SEMAI_TYPE_THREE, SEMAI_TYPE_COMPRESSED]);
  assert.strictEqual(quiz.classification.slides.length, 1);
  assert.strictEqual(quiz.classification.slides[0].id, 'sound_count');
  assert.deepStrictEqual(quiz.classification.slides[0].bins.map(function (bin) { return bin.label; }), [SEMAI_BIN_THREE, SEMAI_BIN_FEWER]);
  assert.strictEqual(quiz.classification.placements[SEMAI_TYPE_THREE].sound_count, 'three_sounds');
  assert.strictEqual(quiz.classification.placements[SEMAI_TYPE_COMPRESSED].sound_count, 'fewer_than_three_sounds');
  assert.strictEqual(quiz.classification.fail_message, '分類不對');
  assert.strictEqual(quiz.classification.success_message, SEMAI_SUCCESS);
  assert.deepStrictEqual(semaiSuccessCodes(quiz.classification.success_message), [0x7b54, 0x5571, 0xff01, 3]);
  assert.strictEqual(QuizRunner.CONTRAST_DONE_MESSAGE, SEMAI_SUCCESS);
  assert.deepStrictEqual(semaiSuccessCodes(QuizRunner.CONTRAST_DONE_MESSAGE), [0x7b54, 0x5571, 0xff01, 3]);
  assert.strictEqual(QuizRunner.CONTRAST_FAIL_MESSAGE, '分類不對');
  assert.ok(raw.indexOf('答啲') === -1);
  assert.ok(raw.indexOf('答啵') === -1);
  assert.ok(raw.indexOf('答嘯') === -1);
  assert.ok(raw.indexOf(SEMAI_PIN) !== -1);
  const seen = {};
  [1, 3, 4, 5, 6, 7].forEach(function (n) {
    assert.strictEqual(SEMAI_CLIPS[n].type, SEMAI_TYPE_THREE, 'clip ' + n);
  });
  [2, 8, 9, 10].forEach(function (n) {
    assert.strictEqual(SEMAI_CLIPS[n].type, SEMAI_TYPE_COMPRESSED, 'clip ' + n);
  });
  Object.keys(SEMAI_CLIPS).forEach(function (n) {
    const expected = SEMAI_CLIPS[n];
    const clips = quiz.reading_type_pools[expected.type].clips;
    const clip = clips.filter(function (row) { return row.file === expected.file; })[0];
    assert.ok(clip, expected.file);
    assert.strictEqual(clip.sha256, expected.sha256, expected.file);
    assert.strictEqual(clip.url, semaiAudioUrl(expected.file), expected.file);
    assert.strictEqual(clip.youtube_video_id, expected.youtube_video_id, expected.file);
    assert.ok(clip.url.indexOf('/' + SEMAI_PIN + '/') !== -1, clip.url);
    if (expected.sentence_name) assert.strictEqual(clip.sentence_name, expected.sentence_name);
    if (expected.passage_palace_url) assert.strictEqual(clip.passage_palace_url, expected.passage_palace_url);
    seen[expected.file] = true;
  });
  quiz.confirmed_reading_types.forEach(function (typeName) {
    quiz.reading_type_pools[typeName].clips.forEach(function (clip) {
      assert.ok(seen[clip.file], clip.file);
    });
  });
  assert.strictEqual(quiz.reading_type_pools[SEMAI_TYPE_THREE].clips.length, 6);
  assert.strictEqual(quiz.reading_type_pools[SEMAI_TYPE_COMPRESSED].clips.length, 4);
});

test('狭い draws one classification slide and never pairs clips 6 and 9', function () {
  const quiz = loadSemaiQuiz();
  const pools = quiz.reading_type_pools;
  const clip6 = pools[SEMAI_TYPE_THREE].clips.filter(function (clip) {
    return clip.file === SEMAI_CLIPS[6].file;
  })[0];
  const clip9 = pools[SEMAI_TYPE_COMPRESSED].clips.filter(function (clip) {
    return clip.file === SEMAI_CLIPS[9].file;
  })[0];
  assert.strictEqual(clip6.youtube_video_id, 'RwNAbPL7G_A');
  assert.strictEqual(clip9.youtube_video_id, 'RwNAbPL7G_A');
  assert.notStrictEqual(clip6.sentence_name, clip9.sentence_name);
  assert.notStrictEqual(clip6.passage_palace_url, clip9.passage_palace_url);
  assert.strictEqual(QuizRunner.contrastSentencesDiffer(clip6, clip9), false);
  ['passage_palace_url', 'sentence_name', 'youtube_video_id'].forEach(function (field) {
    const left = {
      passage_palace_url: 'palace-left-' + field,
      sentence_name: 'sentence-left-' + field,
      youtube_video_id: 'yt-left-' + field,
    };
    const right = {
      passage_palace_url: 'palace-right-' + field,
      sentence_name: 'sentence-right-' + field,
      youtube_video_id: 'yt-right-' + field,
    };
    right[field] = left[field];
    assert.strictEqual(QuizRunner.contrastSentencesDiffer(left, right), false, field);
  });
  for (let n = 0; n < 40; n++) {
    const slides = QuizRunner.pronunciationContrastSlides(quiz);
    assert.strictEqual(slides.length, 1);
    assert.strictEqual(slides[0].type, 'contrast_classify');
    assert.strictEqual(slides[0].slide_id, 'sound_count');
    assert.deepStrictEqual(slides[0].bins.map(function (bin) { return bin.label; }), [SEMAI_BIN_THREE, SEMAI_BIN_FEWER]);
    const playback = slides[0].clips;
    assert.strictEqual(playback.length, 2);
    assert.notStrictEqual(playback[0].reading_type, playback[1].reading_type);
    assert.ok(QuizRunner.contrastSentencesDiffer(playback[0].clip, playback[1].clip));
    assert.strictEqual(playback[0].label, '讀音1');
    assert.strictEqual(playback[1].label, '讀音2');
    playback.forEach(function (row) {
      assert.strictEqual(row.rate, 0.25);
      assert.strictEqual(row.replay, true);
      assert.strictEqual(row.auto_start, false);
      assert.strictEqual(row.show_name, false);
      assert.strictEqual(row.audio, row.clip.url);
      assert.ok(row.audio.indexOf('/' + SEMAI_PIN + '/') !== -1);
      if (row.reading_type === SEMAI_TYPE_THREE) assert.strictEqual(row.correct_bin, 'three_sounds');
      else assert.strictEqual(row.correct_bin, 'fewer_than_three_sounds');
    });
    const files = playback.map(function (row) { return row.clip.file; });
    assert.ok(!(files.indexOf(clip6.file) !== -1 && files.indexOf(clip9.file) !== -1));
    const ids = playback.map(function (row) { return row.clip.youtube_video_id; });
    assert.ok(!(ids[0] === 'RwNAbPL7G_A' && ids[1] === 'RwNAbPL7G_A'));
  }
  const onlyShared = {
    objective: 'pronunciation_contrast',
    confirmed_reading_types: [SEMAI_TYPE_THREE, SEMAI_TYPE_COMPRESSED],
    classification: quiz.classification,
    reading_type_pools: {
      '3拍': { clips: [clip6] },
      '壓縮': { clips: [clip9] },
    },
  };
  const forced = QuizRunner.pronunciationContrastSlides(onlyShared);
  assert.strictEqual(forced.length, 1);
  const forcedFiles = forced[0].clips.map(function (row) { return row.clip.file; });
  assert.ok(!(forcedFiles.indexOf(clip6.file) !== -1 && forcedFiles.indexOf(clip9.file) !== -1));
});

test('狭い one classification slide fails with 分類不對 and succeeds with 答啱！', function () {
  installDom();
  const quiz = loadSemaiQuiz();
  const prevTimeout = global.setTimeout;
  const prevRandom = Math.random;
  Math.random = function () { return 0; };
  global.setTimeout = function (fn) { fn(); return 0; };
  try {
    const planned = QuizRunner.pronunciationContrastSlides(quiz);
    assert.strictEqual(planned.length, 1);
    const root = document.createElement('div');
    let passed = 0;
    QuizRunner.run(quiz, root, { onPass: function () { passed += 1; } });
    assert.ok(statusText(root).indexOf('1/1') !== -1, statusText(root));
    const text = bodyText(root);
    assert.ok(text.indexOf(SEMAI_TYPE_THREE) === -1, text);
    assert.ok(text.indexOf(SEMAI_TYPE_COMPRESSED) === -1, text);
    assert.ok(text.indexOf('狭い') === -1, text);
    assert.deepStrictEqual(findAll(root, function (node) {
      return node.className === 'contrast-bin-heading';
    }).map(function (node) { return node.textContent; }), [SEMAI_BIN_THREE, SEMAI_BIN_FEWER]);
    const players = audiosOf(root);
    assert.strictEqual(players.length, 2);
    players.forEach(function (audio) {
      assert.strictEqual(audio.playbackRate, 0.25);
      assert.strictEqual(audio.controls, false);
      assert.strictEqual(audio.loop, false);
      audio.calls = [];
      audio.play = function () {
        audio.calls.push('play');
        return { catch: function () {} };
      };
      audio.pause = function () { audio.calls.push('pause'); };
    });
    assert.deepStrictEqual(players[0].calls, []);
    assert.deepStrictEqual(players[1].calls, []);
    click(playButtons(root)[0]);
    click(playButtons(root)[0]);
    assert.deepStrictEqual(players[0].calls, ['play', 'play']);
    assert.deepStrictEqual(players[1].calls, []);
    click(find(root, function (node) { return node.textContent === '提交'; }));
    assert.strictEqual(feedbackText(root), '分類不對');
    assert.ok(feedbackText(root).indexOf('正確') === -1);
    assert.strictEqual(passed, 0);
    const labels = { three_sounds: SEMAI_BIN_THREE, fewer_than_three_sounds: SEMAI_BIN_FEWER };
    const swapped = {
      three_sounds: SEMAI_BIN_FEWER,
      fewer_than_three_sounds: SEMAI_BIN_THREE,
    };
    planned[0].clips.forEach(function (clip) {
      placeItem(root, clip.label, swapped[clip.correct_bin]);
    });
    click(find(root, function (node) { return node.textContent === '提交'; }));
    assert.strictEqual(feedbackText(root), '分類不對');
    assert.ok(statusText(root).indexOf('1/1') !== -1);
    assert.strictEqual(passed, 0);
    planned[0].clips.forEach(function (clip) {
      placeItem(root, clip.label, labels[clip.correct_bin]);
    });
    const queued = [];
    global.setTimeout = function (fn, ms) {
      queued.push({ fn: fn, ms: ms });
      return queued.length;
    };
    click(find(root, function (node) { return node.textContent === '提交'; }));
    assert.strictEqual(feedbackText(root), SEMAI_SUCCESS);
    assert.deepStrictEqual(semaiSuccessCodes(feedbackText(root)), [0x7b54, 0x5571, 0xff01, 3]);
    assert.ok(feedbackText(root).indexOf('答啲') === -1);
    assert.ok(feedbackText(root).indexOf('答啵') === -1);
    assert.ok(feedbackText(root).indexOf('答嘯') === -1);
    assert.ok(feedbackText(root).indexOf('到下一題') === -1);
    assert.strictEqual(feedbackText(root), QuizRunner.CONTRAST_DONE_MESSAGE);
    assert.ok(statusText(root).indexOf('1/1') !== -1);
    assert.strictEqual(passed, 0);
    assert.strictEqual(queued.length, 1);
    assert.strictEqual(queued[0].ms, 400);
    queued.shift().fn();
    assert.strictEqual(passed, 1);
    assert.strictEqual(feedbackText(root), SEMAI_SUCCESS);
  } finally {
    global.setTimeout = prevTimeout;
    Math.random = prevRandom;
  }
});

const ROJI_CLIPS = [
  {
    type: "3拍",
    clip_id: "U9Nzc1NY22A-510-rojino",
    file: "U9Nzc1NY22A-510-rojino.wav",
    sha256: "706a795894aecab928c36fb329e2318836b92f3028658ea7f490e7d64bf14ea0",
    youtube_video_id: "U9Nzc1NY22A",
    sentence_name: "路地のルールを決めるだとか",
    passage_palace_url: "https://app.notion.com/p/42e3b2a7295681528b9dcfaa73973859",
  },
  {
    type: "3拍",
    clip_id: "evJ8kH2dMD0-134-rojino",
    file: "evJ8kH2dMD0-134-rojino.wav",
    sha256: "1217e630f55a2865a5872f55b2b53e6310eb85531a99ae024d00e240d579ddf8",
    youtube_video_id: "evJ8kH2dMD0",
    sentence_name: "周辺をおしゃれな路地の中にぽつんとそびえ立っているっていう感じです",
    passage_palace_url: "https://app.notion.com/p/42e3b2a7295681aa9445d3436fa4231b",
  },
  {
    type: "3拍",
    clip_id: "CGglRaUYaDM-111-rojino",
    file: "CGglRaUYaDM-111-rojino.wav",
    sha256: "47f2d41d47c1dadad714ff13023e3c62173c27bd529fa5f4268ac4a10949b864",
    youtube_video_id: "CGglRaUYaDM",
    sentence_name: "この色合いとかねこの路地の細い路地の",
    passage_palace_url: "https://app.notion.com/p/42e3b2a729568190a1fbe56aa04aedb7",
  },
  {
    type: "3拍",
    clip_id: "x-BLDIGEhU4-248-rojino",
    file: "x-BLDIGEhU4-248-rojino.wav",
    sha256: "ba2c92e7a3b9858337d07d826afdab0b0b24221e2fcec42e0fadb09ac12279d2",
    youtube_video_id: "x-BLDIGEhU4",
    sentence_name: "こういう狭い路地の角に人が隠れていて、不意に襲われる",
    passage_palace_url: "https://app.notion.com/p/42e3b2a7295681bbb95bf8a2316ac1a2",
  },
  {
    type: "じ壓縮",
    clip_id: "6bmFqqN0zEc-9-rojino",
    file: "6bmFqqN0zEc-9-rojino.wav",
    sha256: "801e7ebb43733a3a066d13fdf9b1d83467ca717eb05e244205346d2dc527276d",
    youtube_video_id: "6bmFqqN0zEc",
    sentence_name: "伊勢はね　こういう路地のことを世古っていうんさな",
    passage_palace_url: "https://app.notion.com/p/42e3b2a729568154b1d8e48ef562c0e6",
  },
  {
    type: "じ壓縮",
    clip_id: "NqKWVLMhW18-1-rojino",
    file: "NqKWVLMhW18-1-rojino.wav",
    sha256: "e0641dbd229c0d410257acf7ec5b5cb26185fdd1340798513a6e2a7f891ef0a8",
    youtube_video_id: "NqKWVLMhW18",
    sentence_name: "その店は、にぎやかな通りから一歩入った路地の中にありました。",
    passage_palace_url: "https://app.notion.com/p/42e3b2a7295681c4918fca82887b8107",
  },
  {
    type: "じ壓縮",
    clip_id: "Rv4pJr1yFyY-273-rojino",
    file: "Rv4pJr1yFyY-273-rojino.wav",
    sha256: "890dff4979623e95b7e4ab6bda5be2c19fd1837f626562bc6d7264838a108bd6",
    youtube_video_id: "Rv4pJr1yFyY",
    sentence_name: "この路地のところ",
    passage_palace_url: "https://app.notion.com/p/42e3b2a7295681b999c7d853ece4ae8d",
  },
  {
    type: "じ壓縮",
    clip_id: "xVSsZbF7Zws-2938-rojino",
    file: "xVSsZbF7Zws-2938-rojino.wav",
    sha256: "e3e9343e5ac100d7b4cbc456283e53b4191fea65db6cd6f4cbf9116fc5e6ed1b",
    youtube_video_id: "xVSsZbF7Zws",
    sentence_name: "そこら辺の路地の裏で寝たりとか、そういうようなことをしていたんだって。",
    passage_palace_url: "https://app.notion.com/p/42e3b2a729568108976ee5f70aac47e6",
  },
  {
    type: "の弱化",
    clip_id: "EZZ0DoCpTQA-47-rojino",
    file: "EZZ0DoCpTQA-47-rojino.wav",
    sha256: "e1cde6f86534f2d4f4d1556a46b006d727c5359c20c0b4cf3a6dab904227cd1c",
    youtube_video_id: "EZZ0DoCpTQA",
    sentence_name: "路地のそこここで思い思いの時を過ごしている。",
    passage_palace_url: "https://app.notion.com/p/42e3b2a729568101909dc203b9c5bab5",
  },
  {
    type: "の弱化",
    clip_id: "v1_NPB-xMOM-440-rojino",
    file: "v1_NPB-xMOM-440-rojino.wav",
    sha256: "bd5858c1253f89fc1d97f2c5501ed63c08d269a4c9e75d823126df25ff77c272",
    youtube_video_id: "v1_NPB-xMOM",
    sentence_name: "路地の方に入ってきたら",
    passage_palace_url: "https://app.notion.com/p/42e3b2a72956818f82e1ca200f7ee684",
  },
];

const OKUNI_CLIPS = [
  {
    type: "3拍",
    clip_id: "NrBwEOmDe6I-766-okuni",
    file: "NrBwEOmDe6I-766-okuni.wav",
    sha256: "bd5bd044c89d3aee7b8305485c36f9220db9b25d5036119b5b4af2d014340835",
    youtube_video_id: "NrBwEOmDe6I",
    sentence_name: "くり抜いて奥に何を入れると思いますか",
    passage_palace_url: "https://app.notion.com/p/42e3b2a72956819d9d69e7d1f65e1f18",
  },
  {
    type: "3拍",
    clip_id: "_Ghejp17HoY-628-okuni",
    file: "_Ghejp17HoY-628-okuni.wav",
    sha256: "c691d3727d521ad933950f3efca9ef81f3d00cda086343e5e4dc09c4df3afa51",
    youtube_video_id: "_Ghejp17HoY",
    sentence_name: "心の奥に持っています",
    passage_palace_url: "https://app.notion.com/p/42e3b2a7295681b4b36ec29b2e06f03e",
  },
  {
    type: "3拍",
    clip_id: "K5E_5PeqtJ4-940-okuni",
    file: "K5E_5PeqtJ4-940-okuni.wav",
    sha256: "1c76c1356a117d1d3929a54f0f5623a7da6fe5932a2ee33f3eb272dba2d48739",
    youtube_video_id: "K5E_5PeqtJ4",
    sentence_name: "そして 声や言葉のもっと奥にある",
    passage_palace_url: "https://app.notion.com/p/42e3b2a729568178bd0cc7641d14bac3",
  },
  {
    type: "3拍",
    clip_id: "7SNFV9qctDo-145-okuni",
    file: "7SNFV9qctDo-145-okuni.wav",
    sha256: "b6ef1a703e194cd4383b7f3b6485e4009a4a17ec913fb4bc30c32b833c321686",
    youtube_video_id: "7SNFV9qctDo",
    sentence_name: "奥にあるんですね！？",
    passage_palace_url: "https://app.notion.com/p/42e3b2a72956810581fee4b76b38eb3e",
  },
  {
    type: "壓縮",
    clip_id: "-IhtF44fZoA-60-okuni",
    file: "-IhtF44fZoA-60-okuni.wav",
    sha256: "d2348cfb251e09041dfaa1a3fc7a6f07be36470972ea4b3e5d5904ddeba9a5d5",
    youtube_video_id: "-IhtF44fZoA",
    sentence_name: "眼球の奥にある網膜",
    passage_palace_url: "https://app.notion.com/p/42e3b2a72956816c8908f4fc58627fbe",
  },
  {
    type: "壓縮",
    clip_id: "x4ECxR1rTsI-372-okuni",
    file: "x4ECxR1rTsI-372-okuni.wav",
    sha256: "8b17af06519a38869fbc73548a8aa02239010d6ac4d4088523a80574d08bf8b1",
    youtube_video_id: "x4ECxR1rTsI",
    sentence_name: "多分このホールの奥にいる人にも",
    passage_palace_url: "https://app.notion.com/p/42e3b2a72956810bb44ed7603c79f2d5",
  },
  {
    type: "壓縮",
    clip_id: "KqdT9J10rg0-403-okuni",
    file: "KqdT9J10rg0-403-okuni.wav",
    sha256: "126ecea969f3acf32c7503dd7aca18f0d080d2ef9d6dd7c8df7446ed3af4814a",
    youtube_video_id: "KqdT9J10rg0",
    sentence_name: "こんな信念を みんな 心の奥に持っています",
    passage_palace_url: "https://app.notion.com/p/42e3b2a72956813cb7b6fbb0fb7c40e2",
  },
  {
    type: "壓縮",
    clip_id: "5DvEGO04FHw-34-okuni",
    file: "5DvEGO04FHw-34-okuni.wav",
    sha256: "1384c79d8c4ad0607b28c1bf37bc7080f7e94121176c913208b3c53e66cd9bbc",
    youtube_video_id: "5DvEGO04FHw",
    sentence_name: "ゆらゆらと揺れる新緑の山々の奥に",
    passage_palace_url: "https://app.notion.com/p/42e3b2a72956815ca5bacc24aa4f6695",
  },
  {
    type: "壓縮",
    clip_id: "8ml5RFxrRTU-448-okuni",
    file: "8ml5RFxrRTU-448-okuni.wav",
    sha256: "145b59821bb20602242f2ec248d0566be501e72be6586e46e0a64ea1965cc308",
    youtube_video_id: "8ml5RFxrRTU",
    sentence_name: "取ってから奥に刺す",
    passage_palace_url: "https://app.notion.com/p/42e3b2a72956814ebe70c20e24110347",
  },
];
const ROJI_PIN = 'e69947d3473ac1ae2fb1bf871955a54fd5e09e00';
const ROJI_BIN_THREE = '3個音';
const ROJI_BIN_MID = '中間較壓';
const ROJI_BIN_FINAL = '最後較弱';
const ROJI_TYPE_THREE = '3拍';
const ROJI_TYPE_MID = 'じ壓縮';
const ROJI_TYPE_FINAL = 'の弱化';
const OKUNI_BIN_THREE = '3個音';
const OKUNI_BIN_FEWER = '少過3個音';
const OKUNI_TYPE_THREE = '3拍';
const OKUNI_TYPE_COMPRESSED = '壓縮';

function loadRojinoQuiz() {
  return JSON.parse(read('data/quizzes/pronunciation-contrast-rojino-v1.json'));
}

function loadOkuniQuiz() {
  return JSON.parse(read('data/quizzes/pronunciation-contrast-okuni-v1.json'));
}

function pinnedAudioUrl(dir, file) {
  return 'https://raw.githubusercontent.com/larryleungtsz/flashcard-app/' + ROJI_PIN + '/audio/' + dir + '/' + file;
}

function assertContrastShipShape(quiz, raw) {
  assert.deepStrictEqual(Object.keys(quiz), [
    'quiz_id',
    'objective',
    'q_number',
    'revision',
    'not_written_to_chunk_quiz_objectives',
    'level',
    'variant',
    'sentence',
    'chunk',
    'confirmed_reading_types',
    'reading_type_pools',
    'classification',
  ]);
  assert.deepStrictEqual(Object.keys(quiz.chunk), ['id', 'text', 'name', 'lexicon_url']);
  assert.deepStrictEqual(Object.keys(quiz.classification), [
    'submit_label',
    'fail_message',
    'success_message',
    'slides',
    'placements',
  ]);
  quiz.classification.slides.forEach(function (slide) {
    assert.deepStrictEqual(Object.keys(slide), ['id', 'bins']);
    slide.bins.forEach(function (bin) {
      assert.deepStrictEqual(Object.keys(bin), ['id', 'label']);
    });
  });
  Object.keys(quiz.reading_type_pools).forEach(function (typeName) {
    const pool = quiz.reading_type_pools[typeName];
    assert.deepStrictEqual(Object.keys(pool), ['reading_type', 'clips']);
    assert.strictEqual(pool.reading_type, typeName);
    pool.clips.forEach(function (clip) {
      assert.deepStrictEqual(Object.keys(clip), [
        'clip_id',
        'passage_palace_url',
        'sentence_name',
        'youtube_video_id',
        'file',
        'sha256',
        'url',
      ]);
    });
  });
  [
    'draft_meta',
    'playback',
    'draw_rules',
    'materials_verification',
    'soft_go_ordinal',
    'learner_bin_label',
    'learner_bin_id',
    'filename_note',
    'success_message_note',
    'success_message_non_last_slide',
    'id_note',
    'bin_order_note',
    'shuffle_bins',
    'reading',
    'status',
    'role',
  ].forEach(function (key) {
    assert.strictEqual(raw.indexOf('"' + key + '"'), -1, key);
  });
}

function assertReviewedClips(quiz, specs, dir) {
  const seen = {};
  specs.forEach(function (expected) {
    const clips = quiz.reading_type_pools[expected.type].clips;
    const clip = clips.filter(function (row) { return row.file === expected.file; })[0];
    assert.ok(clip, expected.file);
    assert.strictEqual(clip.clip_id, expected.clip_id, expected.file);
    assert.strictEqual(clip.sha256, expected.sha256, expected.file);
    assert.strictEqual(clip.youtube_video_id, expected.youtube_video_id, expected.file);
    assert.strictEqual(clip.sentence_name, expected.sentence_name, expected.file);
    assert.strictEqual(clip.passage_palace_url, expected.passage_palace_url, expected.file);
    assert.strictEqual(clip.url, pinnedAudioUrl(dir, expected.file), expected.file);
    assert.ok(clip.url.indexOf('/' + ROJI_PIN + '/') !== -1, clip.url);
    assert.ok(clip.file.indexOf(expected.youtube_video_id) === 0, expected.file);
    seen[expected.file] = expected.type;
  });
  const files = [];
  quiz.confirmed_reading_types.forEach(function (typeName) {
    quiz.reading_type_pools[typeName].clips.forEach(function (clip) {
      assert.strictEqual(seen[clip.file], typeName, clip.file);
      files.push(clip.file);
    });
  });
  assert.strictEqual(new Set(files).size, specs.length);
  assert.strictEqual(files.length, specs.length);
}

test('路地の stays on disk and keeps the three-bin ship audio', function () {
  const quiz = loadRojinoQuiz();
  const raw = read('data/quizzes/pronunciation-contrast-rojino-v1.json');
  const manifest = JSON.parse(read('data/manifest.json'));
  const groups = JSON.parse(read('data/groups.json'));
  const schedule = JSON.parse(read('data/schedule.json'));
  assert.strictEqual(manifest.quizzes.length, 76);
  assert.deepStrictEqual(manifest.quizzes.map(function (meta) { return meta.quiz_id; }), ['q51-goku-yifa-to-meaning-object-link-v1', 'q50-goku-combined-image-to-meaning-object-v1', 'q56-goku-listen-sounding-pieces-combined-image-v1', 'q49-goku-sounding-mnemonic-to-combined-image-v1', 'sounding-roji-1-v1', 'q52-goku-sounding-short-to-sounding-split-link-v1', 'example-listen-roji-1-v1', 'q44-hear-tap-goku-v1', 'pronunciation-contrast-goku-v1', 'shadow-025-roji-1-v1', 'shadow-05-roji-1-v1', 'q59-goku-passage-yifa-to-yue-example-v1', 'yifa-to-spoken-target-goku-v1', 'yifa-to-yue-example-goku-v1', 'q51-goku-yifa-to-meaning-object-link-v1', 'meaning-object-roji-1-v1', 'q50-goku-combined-image-to-meaning-object-v1', 'q57-goku-combined-image-to-sounding-object-v1', 'q56-goku-listen-sounding-pieces-combined-image-v1', 'q55-goku-combined-image-to-sounding-short-bubbles-v1', 'q49-goku-sounding-mnemonic-to-combined-image-v1', 'q53-goku-sounding-object-description-to-sounding-split-v1', 'sounding-roji-1-v1', 'q52-goku-sounding-short-to-sounding-split-link-v1', 'q54-goku-sounding-mnemonic-to-spoken-japanese-v1', 'example-listen-roji-1-v1', 'q44-hear-tap-goku-v1', 'pronunciation-contrast-goku-v1', 'shadow-025-roji-1-v1', 'shadow-05-roji-1-v1', 'q39-cloze-speak-chunk-goku-v1', 'q59-goku-passage-yifa-to-yue-example-v1', 'yifa-to-spoken-target-goku-v1', 'q51-goku-yifa-to-meaning-object-link-v1', 'q50-goku-combined-image-to-meaning-object-v1', 'q56-goku-listen-sounding-pieces-combined-image-v1', 'q49-goku-sounding-mnemonic-to-combined-image-v1', 'sounding-roji-1-v1', 'q52-goku-sounding-short-to-sounding-split-link-v1', 'example-listen-roji-1-v1', 'q44-hear-tap-goku-v1', 'pronunciation-contrast-goku-v1', 'shadow-025-roji-1-v1', 'shadow-05-roji-1-v1', 'q59-goku-passage-yifa-to-yue-example-v1', 'yifa-to-spoken-target-goku-v1', 'yifa-to-yue-example-goku-v1', 'meaning-object-roji-1-v1', 'q57-goku-combined-image-to-sounding-object-v1', 'q55-goku-combined-image-to-sounding-short-bubbles-v1', 'q53-goku-sounding-object-description-to-sounding-split-v1', 'q54-goku-sounding-mnemonic-to-spoken-japanese-v1', 'q39-cloze-speak-chunk-goku-v1', 'yifa-to-yue-example-goku-v1', 'meaning-object-roji-1-v1', 'q57-goku-combined-image-to-sounding-object-v1', 'q55-goku-combined-image-to-sounding-short-bubbles-v1', 'q53-goku-sounding-object-description-to-sounding-split-v1', 'q54-goku-sounding-mnemonic-to-spoken-japanese-v1', 'q39-cloze-speak-chunk-goku-v1', 'yifa-to-yue-example-goku-v1', 'meaning-object-roji-1-v1', 'q57-goku-combined-image-to-sounding-object-v1', 'q55-goku-combined-image-to-sounding-short-bubbles-v1', 'q53-goku-sounding-object-description-to-sounding-split-v1', 'q54-goku-sounding-mnemonic-to-spoken-japanese-v1', 'shadow-025-roji-1-v1', 'q44-hear-tap-goku-v1', 'q59-goku-passage-yifa-to-yue-example-v1', 'yifa-to-spoken-target-goku-v1', 'q60-goku-yifa-to-sounding-object-v1', 'q61-goku-sounding-object-to-speaking-v1', 'q39-cloze-speak-chunk-goku-v1', 'q60-goku-yifa-to-sounding-object-v1', 'q61-goku-sounding-object-to-speaking-v1', 'q39-cloze-speak-chunk-goku-v1']);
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
    if (['q51-goku-yifa-to-meaning-object-link-v1','q50-goku-combined-image-to-meaning-object-v1','q56-goku-listen-sounding-pieces-combined-image-v1','q49-goku-sounding-mnemonic-to-combined-image-v1','sounding-roji-1-v1','q52-goku-sounding-short-to-sounding-split-link-v1','example-listen-roji-1-v1','q44-hear-tap-goku-v1','pronunciation-contrast-goku-v1','shadow-025-roji-1-v1','shadow-05-roji-1-v1','q59-goku-passage-yifa-to-yue-example-v1','yifa-to-spoken-target-goku-v1','yifa-to-yue-example-goku-v1','q51-goku-yifa-to-meaning-object-link-v1','meaning-object-roji-1-v1','q50-goku-combined-image-to-meaning-object-v1','q57-goku-combined-image-to-sounding-object-v1','q56-goku-listen-sounding-pieces-combined-image-v1','q55-goku-combined-image-to-sounding-short-bubbles-v1','q49-goku-sounding-mnemonic-to-combined-image-v1','q53-goku-sounding-object-description-to-sounding-split-v1','sounding-roji-1-v1','q52-goku-sounding-short-to-sounding-split-link-v1','q54-goku-sounding-mnemonic-to-spoken-japanese-v1','example-listen-roji-1-v1','q44-hear-tap-goku-v1','pronunciation-contrast-goku-v1','shadow-025-roji-1-v1','shadow-05-roji-1-v1','q39-cloze-speak-chunk-goku-v1','q59-goku-passage-yifa-to-yue-example-v1','yifa-to-spoken-target-goku-v1','q51-goku-yifa-to-meaning-object-link-v1','q50-goku-combined-image-to-meaning-object-v1','q56-goku-listen-sounding-pieces-combined-image-v1','q49-goku-sounding-mnemonic-to-combined-image-v1','sounding-roji-1-v1','q52-goku-sounding-short-to-sounding-split-link-v1','example-listen-roji-1-v1','q44-hear-tap-goku-v1','pronunciation-contrast-goku-v1','shadow-025-roji-1-v1','shadow-05-roji-1-v1','q59-goku-passage-yifa-to-yue-example-v1','yifa-to-spoken-target-goku-v1','yifa-to-yue-example-goku-v1','meaning-object-roji-1-v1','q57-goku-combined-image-to-sounding-object-v1','q55-goku-combined-image-to-sounding-short-bubbles-v1','q53-goku-sounding-object-description-to-sounding-split-v1','q54-goku-sounding-mnemonic-to-spoken-japanese-v1','q39-cloze-speak-chunk-goku-v1','yifa-to-yue-example-goku-v1','meaning-object-roji-1-v1','q57-goku-combined-image-to-sounding-object-v1','q55-goku-combined-image-to-sounding-short-bubbles-v1','q53-goku-sounding-object-description-to-sounding-split-v1','q54-goku-sounding-mnemonic-to-spoken-japanese-v1','q39-cloze-speak-chunk-goku-v1','yifa-to-yue-example-goku-v1','meaning-object-roji-1-v1','q57-goku-combined-image-to-sounding-object-v1','q55-goku-combined-image-to-sounding-short-bubbles-v1','q53-goku-sounding-object-description-to-sounding-split-v1','q54-goku-sounding-mnemonic-to-spoken-japanese-v1','shadow-025-roji-1-v1','q44-hear-tap-goku-v1','q59-goku-passage-yifa-to-yue-example-v1','yifa-to-spoken-target-goku-v1','q60-goku-yifa-to-sounding-object-v1','q61-goku-sounding-object-to-speaking-v1','q39-cloze-speak-chunk-goku-v1','q60-goku-yifa-to-sounding-object-v1','q61-goku-sounding-object-to-speaking-v1','q39-cloze-speak-chunk-goku-v1'].indexOf(id) === -1) assert.ok(!manifest.quizzes.some(function (meta) { return meta.quiz_id === id; }), id);
  });
  assert.ok(fs.existsSync(path.join(root, 'data/quizzes/pronunciation-contrast-rojino-v1.json')));
  assert.ok(!manifest.quizzes.some(function (meta) {
    return meta.quiz_id === 'pronunciation-contrast-rojino-v1';
  }));
  assert.ok(!manifest.quizzes.some(function (meta) {
    return meta.objective === 'name_to_spoken_target' ||
      String(meta.quiz_id).indexOf('name-to-spoken-target-') === 0;
  }));
  assert.ok(fs.existsSync(path.join(root, 'data/quizzes/name-to-spoken-target-goku-v1.json')));
  assert.ok(fs.existsSync(path.join(root, 'data/quizzes/yifa-to-spoken-target-goku-v1.json')));
  assert.ok(manifest.quizzes.some(function (meta) {
    return meta.quiz_id === 'yifa-to-spoken-target-goku-v1' &&
      meta.objective === 'yifa_to_spoken_target';
  }));
  assert.ok(!manifest.quizzes.some(function (meta) {
    return meta.objective === 'handwriting_shadowing' ||
      meta.objective === 'form_familiarity' ||
      String(meta.quiz_id).indexOf('handwriting-roji-') === 0 ||
      String(meta.quiz_id).indexOf('form-familiarity-') === 0;
  }));
  assert.strictEqual(quiz.quiz_id, 'pronunciation-contrast-rojino-v1');
  assert.strictEqual(quiz.objective, 'pronunciation_contrast');
  assert.strictEqual(quiz.q_number, 'Q33');
  assert.strictEqual(quiz.revision, 'classification-one-slide-three-bins-v1');
  assert.strictEqual(quiz.not_written_to_chunk_quiz_objectives, true);
  assert.strictEqual(quiz.level, 1);
  assert.strictEqual(quiz.variant, 1);
  assert.strictEqual(quiz.sentence, SENTENCE);
  assert.strictEqual(quiz.chunk.id, 3);
  assert.strictEqual(quiz.chunk.text, '路地の');
  assert.strictEqual(quiz.chunk.name, '路地の');
  assert.strictEqual(groups.groups[0].chunks[2].id, 3);
  assert.strictEqual(groups.groups[0].chunks[2].text, '路地の');
  assert.strictEqual(groups.groups[0].chunks.length, 10);
  assert.deepStrictEqual(schedule.chunk_schedule.pronunciation_contrast, ['T01']);
  assert.deepStrictEqual(quiz.confirmed_reading_types, [ROJI_TYPE_THREE, ROJI_TYPE_MID, ROJI_TYPE_FINAL]);
  assert.strictEqual(quiz.classification.submit_label, '提交');
  assert.strictEqual(quiz.classification.fail_message, '分類不對');
  assert.strictEqual(quiz.classification.success_message, SEMAI_SUCCESS);
  assert.deepStrictEqual(semaiSuccessCodes(quiz.classification.success_message), [0x7b54, 0x5571, 0xff01, 3]);
  assert.strictEqual(quiz.classification.slides.length, 1);
  assert.strictEqual(quiz.classification.slides[0].id, 'reading_contrast');
  assert.deepStrictEqual(quiz.classification.slides[0].bins.map(function (bin) { return bin.id; }), [
    'three_sounds',
    'mid_compressed',
    'final_weakened',
  ]);
  assert.deepStrictEqual(quiz.classification.slides[0].bins.map(function (bin) { return bin.label; }), [
    ROJI_BIN_THREE,
    ROJI_BIN_MID,
    ROJI_BIN_FINAL,
  ]);
  assert.strictEqual(quiz.classification.placements[ROJI_TYPE_THREE].reading_contrast, 'three_sounds');
  assert.strictEqual(quiz.classification.placements[ROJI_TYPE_MID].reading_contrast, 'mid_compressed');
  assert.strictEqual(quiz.classification.placements[ROJI_TYPE_FINAL].reading_contrast, 'final_weakened');
  assertContrastShipShape(quiz, raw);
  assertReviewedClips(quiz, ROJI_CLIPS, 'youglish-rojino');
  assert.strictEqual(quiz.reading_type_pools[ROJI_TYPE_THREE].clips.length, 4);
  assert.strictEqual(quiz.reading_type_pools[ROJI_TYPE_MID].clips.length, 4);
  assert.strictEqual(quiz.reading_type_pools[ROJI_TYPE_FINAL].clips.length, 2);
  const squeezed = quiz.reading_type_pools[ROJI_TYPE_MID].clips.filter(function (clip) {
    return clip.file === '6bmFqqN0zEc-9-rojino.wav';
  })[0];
  assert.strictEqual(squeezed.sentence_name.charCodeAt(4), 0x3000);
  assert.ok(raw.indexOf('答啲') === -1);
  assert.ok(raw.indexOf('答啵') === -1);
  assert.ok(raw.indexOf('答嘯') === -1);
  assert.ok(raw.indexOf('sound_count') === -1);
});

test('路地の draws one slide, three clips, and does not shuffle the three bins', function () {
  const quiz = loadRojinoQuiz();
  const seenOrders = {};
  for (let n = 0; n < 40; n++) {
    const slides = QuizRunner.pronunciationContrastSlides(quiz);
    assert.strictEqual(slides.length, 1);
    assert.strictEqual(slides[0].type, 'contrast_classify');
    assert.strictEqual(slides[0].slide_id, 'reading_contrast');
    assert.strictEqual(slides[0].shuffle_bins, false);
    assert.deepStrictEqual(slides[0].bins.map(function (bin) { return bin.label; }), [
      ROJI_BIN_THREE,
      ROJI_BIN_MID,
      ROJI_BIN_FINAL,
    ]);
    const playback = slides[0].clips;
    assert.strictEqual(playback.length, 3);
    const types = playback.map(function (row) { return row.reading_type; });
    assert.strictEqual(new Set(types).size, 3);
    playback.forEach(function (row, index) {
      assert.strictEqual(row.label, '讀音' + (index + 1));
      assert.strictEqual(row.rate, 0.25);
      assert.strictEqual(row.replay, true);
      assert.strictEqual(row.auto_start, false);
      assert.strictEqual(row.show_name, false);
      assert.strictEqual(row.audio, row.clip.url);
      assert.ok(row.audio.indexOf('/' + ROJI_PIN + '/') !== -1);
      if (row.reading_type === ROJI_TYPE_THREE) assert.strictEqual(row.correct_bin, 'three_sounds');
      else if (row.reading_type === ROJI_TYPE_MID) assert.strictEqual(row.correct_bin, 'mid_compressed');
      else assert.strictEqual(row.correct_bin, 'final_weakened');
    });
    assert.ok(QuizRunner.contrastSentencesDiffer(playback[0].clip, playback[1].clip));
    assert.ok(QuizRunner.contrastSentencesDiffer(playback[0].clip, playback[2].clip));
    assert.ok(QuizRunner.contrastSentencesDiffer(playback[1].clip, playback[2].clip));
    seenOrders[types.join('>')] = true;
  }
  assert.ok(Object.keys(seenOrders).length >= 2);
});

test('路地の one classification slide fails with 分類不對 and succeeds with 答啱！', function () {
  installDom();
  const quiz = loadRojinoQuiz();
  const prevTimeout = global.setTimeout;
  const prevRandom = Math.random;
  Math.random = function () { return 0; };
  global.setTimeout = function (fn) { fn(); return 0; };
  try {
    const planned = QuizRunner.pronunciationContrastSlides(quiz);
    assert.strictEqual(planned.length, 1);
    assert.strictEqual(planned[0].clips.length, 3);
    const root = document.createElement('div');
    let passed = 0;
    QuizRunner.run(quiz, root, { onPass: function () { passed += 1; } });
    assert.ok(statusText(root).indexOf('1/1') !== -1, statusText(root));
    const text = bodyText(root);
    assert.ok(text.indexOf(ROJI_TYPE_THREE) === -1, text);
    assert.ok(text.indexOf(ROJI_TYPE_MID) === -1, text);
    assert.ok(text.indexOf(ROJI_TYPE_FINAL) === -1, text);
    assert.ok(text.indexOf('路地の') === -1, text);
    assert.deepStrictEqual(findAll(root, function (node) {
      return node.className === 'contrast-bin-heading';
    }).map(function (node) { return node.textContent; }), [ROJI_BIN_THREE, ROJI_BIN_MID, ROJI_BIN_FINAL]);
    const players = audiosOf(root);
    assert.strictEqual(players.length, 3);
    players.forEach(function (audio) {
      assert.strictEqual(audio.playbackRate, 0.25);
      assert.strictEqual(audio.controls, false);
      assert.strictEqual(audio.loop, false);
      audio.calls = [];
      audio.play = function () {
        audio.calls.push('play');
        return { catch: function () {} };
      };
    });
    assert.deepStrictEqual(players.map(function (audio) { return audio.calls.length; }), [0, 0, 0]);
    click(playButtons(root)[0]);
    assert.deepStrictEqual(players[0].calls, ['play']);
    assert.deepStrictEqual(players[1].calls, []);
    assert.deepStrictEqual(players[2].calls, []);
    click(find(root, function (node) { return node.textContent === '提交'; }));
    assert.strictEqual(feedbackText(root), '分類不對');
    assert.ok(feedbackText(root).indexOf('正確') === -1);
    assert.strictEqual(passed, 0);
    const labels = {
      three_sounds: ROJI_BIN_THREE,
      mid_compressed: ROJI_BIN_MID,
      final_weakened: ROJI_BIN_FINAL,
    };
    const swapped = {
      three_sounds: ROJI_BIN_MID,
      mid_compressed: ROJI_BIN_FINAL,
      final_weakened: ROJI_BIN_THREE,
    };
    planned[0].clips.forEach(function (clip) {
      placeItem(root, clip.label, swapped[clip.correct_bin]);
    });
    click(find(root, function (node) { return node.textContent === '提交'; }));
    assert.strictEqual(feedbackText(root), '分類不對');
    assert.ok(feedbackText(root).indexOf(ROJI_BIN_MID) === -1);
    assert.ok(statusText(root).indexOf('1/1') !== -1);
    assert.strictEqual(passed, 0);
    planned[0].clips.forEach(function (clip) {
      placeItem(root, clip.label, labels[clip.correct_bin]);
    });
    const queued = [];
    global.setTimeout = function (fn, ms) {
      queued.push({ fn: fn, ms: ms });
      return queued.length;
    };
    click(find(root, function (node) { return node.textContent === '提交'; }));
    assert.strictEqual(feedbackText(root), SEMAI_SUCCESS);
    assert.deepStrictEqual(semaiSuccessCodes(feedbackText(root)), [0x7b54, 0x5571, 0xff01, 3]);
    assert.ok(feedbackText(root).indexOf('到下一題') === -1);
    assert.strictEqual(feedbackText(root), QuizRunner.CONTRAST_DONE_MESSAGE);
    assert.strictEqual(passed, 0);
    assert.strictEqual(queued.length, 1);
    assert.strictEqual(queued[0].ms, 400);
    queued.shift().fn();
    assert.strictEqual(passed, 1);
    assert.strictEqual(feedbackText(root), SEMAI_SUCCESS);
  } finally {
    global.setTimeout = prevTimeout;
    Math.random = prevRandom;
  }
});

test('奥に stays on disk and keeps the leading filename characters', function () {
  const quiz = loadOkuniQuiz();
  const raw = read('data/quizzes/pronunciation-contrast-okuni-v1.json');
  const manifest = JSON.parse(read('data/manifest.json'));
  const groups = JSON.parse(read('data/groups.json'));
  assert.ok(fs.existsSync(path.join(root, 'data/quizzes/pronunciation-contrast-okuni-v1.json')));
  assert.ok(!manifest.quizzes.some(function (meta) {
    return meta.quiz_id === 'pronunciation-contrast-okuni-v1' ||
      meta.file === 'data/quizzes/pronunciation-contrast-okuni-v1.json';
  }));
  assert.strictEqual(quiz.quiz_id, 'pronunciation-contrast-okuni-v1');
  assert.strictEqual(quiz.objective, 'pronunciation_contrast');
  assert.strictEqual(quiz.q_number, 'Q33');
  assert.strictEqual(quiz.revision, 'classification-one-slide-v1');
  assert.strictEqual(quiz.not_written_to_chunk_quiz_objectives, true);
  assert.strictEqual(quiz.chunk.id, 4);
  assert.strictEqual(quiz.chunk.text, '奥に');
  assert.strictEqual(quiz.chunk.name, '奥に');
  assert.strictEqual(groups.groups[0].chunks[3].id, 4);
  assert.strictEqual(groups.groups[0].chunks[3].text, '奥に');
  assert.deepStrictEqual(quiz.confirmed_reading_types, [OKUNI_TYPE_THREE, OKUNI_TYPE_COMPRESSED]);
  assert.strictEqual(quiz.classification.submit_label, '提交');
  assert.strictEqual(quiz.classification.fail_message, '分類不對');
  assert.strictEqual(quiz.classification.success_message, SEMAI_SUCCESS);
  assert.deepStrictEqual(semaiSuccessCodes(quiz.classification.success_message), [0x7b54, 0x5571, 0xff01, 3]);
  assert.strictEqual(quiz.classification.slides.length, 1);
  assert.strictEqual(quiz.classification.slides[0].id, 'sound_count');
  assert.deepStrictEqual(quiz.classification.slides[0].bins.map(function (bin) { return bin.id; }), [
    'three_sounds',
    'fewer_than_three_sounds',
  ]);
  assert.deepStrictEqual(quiz.classification.slides[0].bins.map(function (bin) { return bin.label; }), [
    OKUNI_BIN_THREE,
    OKUNI_BIN_FEWER,
  ]);
  assert.strictEqual(quiz.classification.placements[OKUNI_TYPE_THREE].sound_count, 'three_sounds');
  assert.strictEqual(quiz.classification.placements[OKUNI_TYPE_COMPRESSED].sound_count, 'fewer_than_three_sounds');
  assertContrastShipShape(quiz, raw);
  assertReviewedClips(quiz, OKUNI_CLIPS, 'youglish-okuni');
  assert.strictEqual(quiz.reading_type_pools[OKUNI_TYPE_THREE].clips.length, 4);
  assert.strictEqual(quiz.reading_type_pools[OKUNI_TYPE_COMPRESSED].clips.length, 5);
  const underscored = quiz.reading_type_pools[OKUNI_TYPE_THREE].clips.filter(function (clip) {
    return clip.youtube_video_id === '_Ghejp17HoY';
  })[0];
  const hyphenated = quiz.reading_type_pools[OKUNI_TYPE_COMPRESSED].clips.filter(function (clip) {
    return clip.youtube_video_id === '-IhtF44fZoA';
  })[0];
  assert.strictEqual(underscored.file, '_Ghejp17HoY-628-okuni.wav');
  assert.strictEqual(underscored.clip_id, '_Ghejp17HoY-628-okuni');
  assert.ok(underscored.url.endsWith('/_Ghejp17HoY-628-okuni.wav'), underscored.url);
  assert.strictEqual(hyphenated.file, '-IhtF44fZoA-60-okuni.wav');
  assert.strictEqual(hyphenated.clip_id, '-IhtF44fZoA-60-okuni');
  assert.ok(hyphenated.url.endsWith('/-IhtF44fZoA-60-okuni.wav'), hyphenated.url);
  assert.ok(raw.indexOf('"_Ghejp17HoY-628-okuni.wav"') !== -1);
  assert.ok(raw.indexOf('"-IhtF44fZoA-60-okuni.wav"') !== -1);
  assert.strictEqual(raw.indexOf('"Ghejp17HoY-628-okuni'), -1);
  assert.strictEqual(raw.indexOf('"IhtF44fZoA-60-okuni'), -1);
  const spaced = quiz.reading_type_pools[OKUNI_TYPE_COMPRESSED].clips.filter(function (clip) {
    return clip.file === 'KqdT9J10rg0-403-okuni.wav';
  })[0];
  assert.strictEqual(spaced.sentence_name.charCodeAt(6), 0x20);
  assert.strictEqual(spaced.sentence_name.charCodeAt(10), 0x20);
  assert.ok(raw.indexOf('答啲') === -1);
  assert.ok(raw.indexOf('答啵') === -1);
  assert.ok(raw.indexOf('答嘯') === -1);
});

test('奥に draws one classification slide and can play the leading-character clips', function () {
  const quiz = loadOkuniQuiz();
  for (let n = 0; n < 40; n++) {
    const slides = QuizRunner.pronunciationContrastSlides(quiz);
    assert.strictEqual(slides.length, 1);
    assert.strictEqual(slides[0].type, 'contrast_classify');
    assert.strictEqual(slides[0].slide_id, 'sound_count');
    assert.strictEqual(slides[0].shuffle_bins, false);
    assert.deepStrictEqual(slides[0].bins.map(function (bin) { return bin.label; }), [OKUNI_BIN_THREE, OKUNI_BIN_FEWER]);
    const playback = slides[0].clips;
    assert.strictEqual(playback.length, 2);
    assert.notStrictEqual(playback[0].reading_type, playback[1].reading_type);
    assert.ok(QuizRunner.contrastSentencesDiffer(playback[0].clip, playback[1].clip));
    assert.strictEqual(playback[0].label, '讀音1');
    assert.strictEqual(playback[1].label, '讀音2');
    playback.forEach(function (row) {
      assert.strictEqual(row.rate, 0.25);
      assert.strictEqual(row.replay, true);
      assert.strictEqual(row.auto_start, false);
      assert.strictEqual(row.show_name, false);
      assert.strictEqual(row.audio, row.clip.url);
      if (row.reading_type === OKUNI_TYPE_THREE) assert.strictEqual(row.correct_bin, 'three_sounds');
      else assert.strictEqual(row.correct_bin, 'fewer_than_three_sounds');
    });
  }
  const underscored = quiz.reading_type_pools[OKUNI_TYPE_THREE].clips.filter(function (clip) {
    return clip.file === '_Ghejp17HoY-628-okuni.wav';
  })[0];
  const hyphenated = quiz.reading_type_pools[OKUNI_TYPE_COMPRESSED].clips.filter(function (clip) {
    return clip.file === '-IhtF44fZoA-60-okuni.wav';
  })[0];
  const onlySpecial = {
    objective: 'pronunciation_contrast',
    confirmed_reading_types: [OKUNI_TYPE_THREE, OKUNI_TYPE_COMPRESSED],
    classification: quiz.classification,
    reading_type_pools: {
      '3拍': { clips: [underscored] },
      '壓縮': { clips: [hyphenated] },
    },
  };
  const forced = QuizRunner.pronunciationContrastSlides(onlySpecial);
  assert.strictEqual(forced.length, 1);
  const forcedFiles = forced[0].clips.map(function (row) { return row.clip.file; }).sort();
  assert.deepStrictEqual(forcedFiles, ['-IhtF44fZoA-60-okuni.wav', '_Ghejp17HoY-628-okuni.wav']);
});

test('奥に one classification slide fails with 分類不對 and succeeds with 答啱！', function () {
  installDom();
  const quiz = loadOkuniQuiz();
  const prevTimeout = global.setTimeout;
  const prevRandom = Math.random;
  Math.random = function () { return 0; };
  global.setTimeout = function (fn) { fn(); return 0; };
  try {
    const planned = QuizRunner.pronunciationContrastSlides(quiz);
    assert.strictEqual(planned.length, 1);
    const root = document.createElement('div');
    let passed = 0;
    QuizRunner.run(quiz, root, { onPass: function () { passed += 1; } });
    assert.ok(statusText(root).indexOf('1/1') !== -1, statusText(root));
    const text = bodyText(root);
    assert.ok(text.indexOf('奥に') === -1, text);
    assert.ok(text.indexOf(OKUNI_TYPE_COMPRESSED) === -1, text);
    assert.deepStrictEqual(findAll(root, function (node) {
      return node.className === 'contrast-bin-heading';
    }).map(function (node) { return node.textContent; }), [OKUNI_BIN_THREE, OKUNI_BIN_FEWER]);
    const players = audiosOf(root);
    assert.strictEqual(players.length, 2);
    players.forEach(function (audio) {
      assert.strictEqual(audio.playbackRate, 0.25);
      audio.play = function () { return { catch: function () {} }; };
    });
    click(find(root, function (node) { return node.textContent === '提交'; }));
    assert.strictEqual(feedbackText(root), '分類不對');
    assert.strictEqual(passed, 0);
    const labels = { three_sounds: OKUNI_BIN_THREE, fewer_than_three_sounds: OKUNI_BIN_FEWER };
    const swapped = { three_sounds: OKUNI_BIN_FEWER, fewer_than_three_sounds: OKUNI_BIN_THREE };
    planned[0].clips.forEach(function (clip) {
      placeItem(root, clip.label, swapped[clip.correct_bin]);
    });
    click(find(root, function (node) { return node.textContent === '提交'; }));
    assert.strictEqual(feedbackText(root), '分類不對');
    assert.ok(feedbackText(root).indexOf('正確') === -1);
    assert.strictEqual(passed, 0);
    planned[0].clips.forEach(function (clip) {
      placeItem(root, clip.label, labels[clip.correct_bin]);
    });
    const queued = [];
    global.setTimeout = function (fn, ms) {
      queued.push({ fn: fn, ms: ms });
      return queued.length;
    };
    click(find(root, function (node) { return node.textContent === '提交'; }));
    assert.strictEqual(feedbackText(root), SEMAI_SUCCESS);
    assert.deepStrictEqual(semaiSuccessCodes(feedbackText(root)), [0x7b54, 0x5571, 0xff01, 3]);
    assert.ok(feedbackText(root).indexOf('到下一題') === -1);
    assert.strictEqual(passed, 0);
    assert.strictEqual(queued[0].ms, 400);
    queued.shift().fn();
    assert.strictEqual(passed, 1);
  } finally {
    global.setTimeout = prevTimeout;
    Math.random = prevRandom;
  }
});

const KIWO_PIN = 'b329a63ca84bd2e38ec31ab9bbe5058a3b259306';
const KIWO_BIN_CLEAR = '拍數清楚';
const KIWO_BIN_DENSE = '讀得較密';
const KIWO_TYPE_CLEAR = '清晰五拍';
const KIWO_TYPE_DENSE = '快讀壓縮';
const KIWO_CLIPS = [
  {
    type: '清晰五拍',
    clip_id: 'Z_ZYEW7s0uU-455-kiwonukuto',
    file: 'Z_ZYEW7s0uU-455-kiwonukuto.wav',
    sha256: 'b2c2673f67b646cd7e2affd724d482e375687e920ae718282fee8045ad26cd27',
    youtube_video_id: 'Z_ZYEW7s0uU',
    sentence_name: 'ちょっと気を抜くとこんなカーブになりやすいので気を付けてみてください。',
    passage_palace_url: 'https://app.notion.com/p/42f3b2a729568196a5a1e1adbba59b92',
  },
  {
    type: '清晰五拍',
    clip_id: 'Ho88wqvMyGk-248-kiwonukuto',
    file: 'Ho88wqvMyGk-248-kiwonukuto.wav',
    sha256: '098480d3a46d5e08a0f8b56c521fed6327e0368c4cfe6041de4076e972db4301',
    youtube_video_id: 'Ho88wqvMyGk',
    sentence_name: 'ちょっと気を抜くと　お椀状みたいに どっちかが開いちゃったりするので',
    passage_palace_url: 'https://app.notion.com/p/42f3b2a729568164871bdb6e3638fb86',
  },
  {
    type: '清晰五拍',
    clip_id: 'V7_ZH0c9qYo-851-kiwonukuto',
    file: 'V7_ZH0c9qYo-851-kiwonukuto.wav',
    sha256: 'e683c07235ec34a9d1c58e304054c48805292b53456235d41929970e61a92048',
    youtube_video_id: 'V7_ZH0c9qYo',
    sentence_name: '加えて先ほどちょっとでも 気を抜くとこのように申し上げたところでありまして',
    passage_palace_url: 'https://app.notion.com/p/42f3b2a72956811982d9e0f2e3d252e8',
  },
  {
    type: '快讀壓縮',
    clip_id: 'hiWplSRkxrQ-116-kiwonukuto',
    file: 'hiWplSRkxrQ-116-kiwonukuto.wav',
    sha256: '224904a72a7a68bc329061da776a1a6ec21df900f1f9ba7b3a46eb44ff45faab',
    youtube_video_id: 'hiWplSRkxrQ',
    sentence_name: '一瞬でも気を抜くと全てが水の泡になってしまうのが',
    passage_palace_url: 'https://app.notion.com/p/42f3b2a72956812ba470f05bc90216ed',
  },
  {
    type: '快讀壓縮',
    clip_id: 'a-TsrH5o_tU-313-kiwonukuto',
    file: 'a-TsrH5o_tU-313-kiwonukuto.wav',
    sha256: '9ee55fbab01f101343e4ca73a876e55a70c252d7f0829176a674bae6027c0a49',
    youtube_video_id: 'a-TsrH5o_tU',
    sentence_name: 'が、気を抜くと良くないと思うので',
    passage_palace_url: 'https://app.notion.com/p/42f3b2a72956819e968ff4b856209012',
  },
];

function loadKiwonukutoQuiz() {
  return JSON.parse(read('data/quizzes/pronunciation-contrast-kiwonukuto-v1.json'));
}

function kiwoAudioUrl(file) {
  return 'https://raw.githubusercontent.com/larryleungtsz/flashcard-app/' + KIWO_PIN + '/audio/youglish-kiwonukuto/' + file;
}

test('気を抜くと stays on disk and keeps the two-pole ship audio', function () {
  const quiz = loadKiwonukutoQuiz();
  const raw = read('data/quizzes/pronunciation-contrast-kiwonukuto-v1.json');
  const manifest = JSON.parse(read('data/manifest.json'));
  const groups = JSON.parse(read('data/groups.json'));
  const schedule = JSON.parse(read('data/schedule.json'));
  assert.strictEqual(manifest.quizzes.length, 76);
  assert.ok(fs.existsSync(path.join(root, 'data/quizzes/pronunciation-contrast-kiwonukuto-v1.json')));
  assert.deepStrictEqual(manifest.quizzes.filter(function (meta) {
    return meta.objective === 'pronunciation_contrast';
  }).map(function (meta) { return meta.quiz_id; }), ['pronunciation-contrast-goku-v1', 'pronunciation-contrast-goku-v1', 'pronunciation-contrast-goku-v1']);
  [
    'pronunciation-contrast-goku-v1',
    'pronunciation-contrast-semai-v1',
    'pronunciation-contrast-rojino-v1',
    'pronunciation-contrast-okuni-v1',
    'pronunciation-contrast-kiwonukuto-v1',
  ].forEach(function (id) {
    assert.ok(fs.existsSync(path.join(root, 'data/quizzes/' + id + '.json')), id);
    if (['q51-goku-yifa-to-meaning-object-link-v1','q50-goku-combined-image-to-meaning-object-v1','q56-goku-listen-sounding-pieces-combined-image-v1','q49-goku-sounding-mnemonic-to-combined-image-v1','sounding-roji-1-v1','q52-goku-sounding-short-to-sounding-split-link-v1','example-listen-roji-1-v1','q44-hear-tap-goku-v1','pronunciation-contrast-goku-v1','shadow-025-roji-1-v1','shadow-05-roji-1-v1','q59-goku-passage-yifa-to-yue-example-v1','yifa-to-spoken-target-goku-v1','yifa-to-yue-example-goku-v1','q51-goku-yifa-to-meaning-object-link-v1','meaning-object-roji-1-v1','q50-goku-combined-image-to-meaning-object-v1','q57-goku-combined-image-to-sounding-object-v1','q56-goku-listen-sounding-pieces-combined-image-v1','q55-goku-combined-image-to-sounding-short-bubbles-v1','q49-goku-sounding-mnemonic-to-combined-image-v1','q53-goku-sounding-object-description-to-sounding-split-v1','sounding-roji-1-v1','q52-goku-sounding-short-to-sounding-split-link-v1','q54-goku-sounding-mnemonic-to-spoken-japanese-v1','example-listen-roji-1-v1','q44-hear-tap-goku-v1','pronunciation-contrast-goku-v1','shadow-025-roji-1-v1','shadow-05-roji-1-v1','q39-cloze-speak-chunk-goku-v1','q59-goku-passage-yifa-to-yue-example-v1','yifa-to-spoken-target-goku-v1','q51-goku-yifa-to-meaning-object-link-v1','q50-goku-combined-image-to-meaning-object-v1','q56-goku-listen-sounding-pieces-combined-image-v1','q49-goku-sounding-mnemonic-to-combined-image-v1','sounding-roji-1-v1','q52-goku-sounding-short-to-sounding-split-link-v1','example-listen-roji-1-v1','q44-hear-tap-goku-v1','pronunciation-contrast-goku-v1','shadow-025-roji-1-v1','shadow-05-roji-1-v1','q59-goku-passage-yifa-to-yue-example-v1','yifa-to-spoken-target-goku-v1','yifa-to-yue-example-goku-v1','meaning-object-roji-1-v1','q57-goku-combined-image-to-sounding-object-v1','q55-goku-combined-image-to-sounding-short-bubbles-v1','q53-goku-sounding-object-description-to-sounding-split-v1','q54-goku-sounding-mnemonic-to-spoken-japanese-v1','q39-cloze-speak-chunk-goku-v1','yifa-to-yue-example-goku-v1','meaning-object-roji-1-v1','q57-goku-combined-image-to-sounding-object-v1','q55-goku-combined-image-to-sounding-short-bubbles-v1','q53-goku-sounding-object-description-to-sounding-split-v1','q54-goku-sounding-mnemonic-to-spoken-japanese-v1','q39-cloze-speak-chunk-goku-v1','yifa-to-yue-example-goku-v1','meaning-object-roji-1-v1','q57-goku-combined-image-to-sounding-object-v1','q55-goku-combined-image-to-sounding-short-bubbles-v1','q53-goku-sounding-object-description-to-sounding-split-v1','q54-goku-sounding-mnemonic-to-spoken-japanese-v1','shadow-025-roji-1-v1','q44-hear-tap-goku-v1','q59-goku-passage-yifa-to-yue-example-v1','yifa-to-spoken-target-goku-v1','q60-goku-yifa-to-sounding-object-v1','q61-goku-sounding-object-to-speaking-v1','q39-cloze-speak-chunk-goku-v1','q60-goku-yifa-to-sounding-object-v1','q61-goku-sounding-object-to-speaking-v1','q39-cloze-speak-chunk-goku-v1'].indexOf(id) === -1) assert.ok(!manifest.quizzes.some(function (meta) { return meta.quiz_id === id; }), id);
  });
  [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].forEach(function (chunkId) {
    const rows = manifest.quizzes.filter(function (meta) { return meta.chunk_id === chunkId; });
    var q39ByChunk = {
      1: 'q39-cloze-speak-chunk-goku-v1',
      2: 'q39-cloze-speak-chunk-semai-v1',
      3: 'q39-cloze-speak-chunk-rojino-v1',
      4: 'q39-cloze-speak-chunk-okuni-v1',
      5: 'q39-cloze-speak-chunk-hissorito-v1',
      6: 'q39-cloze-speak-chunk-aru-v1',
      7: 'q39-cloze-speak-chunk-misede-v1',
      8: 'q39-cloze-speak-chunk-sukoshidemo-v1',
      9: 'q39-cloze-speak-chunk-kiwonukuto-v1',
      10: 'q39-cloze-speak-chunk-miotoshiteshimau-v1',
    };
    var q40ByChunk = {
      1: 'q40-goku-mixed-chunk-meaning-v1',
      2: 'q40-semai-mixed-chunk-meaning-v1',
      3: 'q40-rojino-mixed-chunk-meaning-v1',
      4: 'q40-okuni-mixed-chunk-meaning-v1',
      5: 'q40-hissorito-mixed-chunk-meaning-v1',
      6: 'q40-aru-mixed-chunk-meaning-v1',
      7: 'q40-misede-mixed-chunk-meaning-v1',
      8: 'q40-sukoshidemo-mixed-chunk-meaning-v1',
      9: 'q40-kiwonukuto-mixed-chunk-meaning-v1',
      10: 'q40-miotoshiteshimau-mixed-chunk-meaning-v1',
    };
    var q41ByChunk = {
      1: 'q41-sounding-to-meaning-goku-v1',
      2: 'q41-sounding-to-meaning-semai-v1',
      3: 'q41-sounding-to-meaning-rojino-v1',
      4: 'q41-sounding-to-meaning-okuni-v1',
      5: 'q41-sounding-to-meaning-hissorito-v1',
      6: 'q41-sounding-to-meaning-aru-v1',
      7: 'q41-sounding-to-meaning-misede-v1',
      8: 'q41-sounding-to-meaning-sukoshidemo-v1',
      9: 'q41-sounding-to-meaning-kiwonukuto-v1',
      10: 'q41-sounding-to-meaning-miotoshiteshimau-v1',
    };
    var q42ByChunk = {
      1: 'q42-sounding-to-sounding-mnemonic-goku-v1',
      2: 'q42-sounding-to-sounding-mnemonic-semai-v1',
      3: 'q42-sounding-to-sounding-mnemonic-rojino-v1',
      4: 'q42-sounding-to-sounding-mnemonic-okuni-v1',
      5: 'q42-sounding-to-sounding-mnemonic-hissorito-v1',
      6: 'q42-sounding-to-sounding-mnemonic-aru-v1',
      7: 'q42-sounding-to-sounding-mnemonic-misede-v1',
      8: 'q42-sounding-to-sounding-mnemonic-sukoshidemo-v1',
      9: 'q42-sounding-to-sounding-mnemonic-kiwonukuto-v1',
      10: 'q42-sounding-to-sounding-mnemonic-miotoshiteshimau-v1',
    };
    var q43ByChunk = {
      1: 'q43-concept-bubbles-goku-v1',
      2: 'q43-concept-bubbles-semai-v1',
      3: 'q43-concept-bubbles-rojino-v1',
      4: 'q43-concept-bubbles-okuni-v1',
      5: 'q43-concept-bubbles-hissorito-v1',
      6: 'q43-concept-bubbles-aru-v1',
      7: 'q43-concept-bubbles-misede-v1',
      8: 'q43-concept-bubbles-sukoshidemo-v1',
      9: 'q43-concept-bubbles-kiwonukuto-v1',
      10: 'q43-concept-bubbles-miotoshiteshimau-v1',
    };
    var q44ByChunk = {
      1: 'q44-hear-tap-goku-v1',
      2: 'q44-hear-tap-semai-v1',
      3: 'q44-hear-tap-rojino-v1',
      4: 'q44-hear-tap-okuni-v1',
      5: 'q44-hear-tap-hissorito-v1',
      6: 'q44-hear-tap-aru-v1',
      7: 'q44-hear-tap-misede-v1',
      8: 'q44-hear-tap-sukoshidemo-v1',
      9: 'q44-hear-tap-kiwonukuto-v1',
    };
    var q9ByChunk = {
      1: 'q9-goku-type3-v1',
      2: 'q9-semai-type3-v1',
      3: 'q9-rojino-type3-v1',
      4: 'q9-okuni-type3-v1',
      5: 'q9-hissorito-type3-v1',
      6: 'q9-aru-type3-v1',
      7: 'q9-misede-type3-v1',
      8: 'q9-sukoshidemo-type3-v1',
      9: 'q9-kiwonukuto-type3-v1',
    };
    var q45ByChunk = {
      1: 'q45-goku-object-description-to-meaning-v1',
      2: 'q45-semai-object-description-to-meaning-v1',
      3: 'q45-rojino-object-description-to-meaning-v1',
      4: 'q45-okuni-object-description-to-meaning-v1',
      5: 'q45-hissorito-object-description-to-meaning-v1',
      6: 'q45-aru-object-description-to-meaning-v1',
      7: 'q45-misede-object-description-to-meaning-v1',
      8: 'q45-sukoshidemo-object-description-to-meaning-v1',
      9: 'q45-kiwonukuto-object-description-to-meaning-v1',
      10: 'q45-miotoshiteshimau-object-description-to-meaning-v1',
    };
    var expectedIds = chunkId === 1
      ? ['q51-goku-yifa-to-meaning-object-link-v1', 'q50-goku-combined-image-to-meaning-object-v1', 'q56-goku-listen-sounding-pieces-combined-image-v1', 'q49-goku-sounding-mnemonic-to-combined-image-v1', 'sounding-roji-1-v1', 'q52-goku-sounding-short-to-sounding-split-link-v1', 'example-listen-roji-1-v1', 'q44-hear-tap-goku-v1', 'pronunciation-contrast-goku-v1', 'shadow-025-roji-1-v1', 'shadow-05-roji-1-v1', 'q59-goku-passage-yifa-to-yue-example-v1', 'yifa-to-spoken-target-goku-v1', 'yifa-to-yue-example-goku-v1', 'q51-goku-yifa-to-meaning-object-link-v1', 'meaning-object-roji-1-v1', 'q50-goku-combined-image-to-meaning-object-v1', 'q57-goku-combined-image-to-sounding-object-v1', 'q56-goku-listen-sounding-pieces-combined-image-v1', 'q55-goku-combined-image-to-sounding-short-bubbles-v1', 'q49-goku-sounding-mnemonic-to-combined-image-v1', 'q53-goku-sounding-object-description-to-sounding-split-v1', 'sounding-roji-1-v1', 'q52-goku-sounding-short-to-sounding-split-link-v1', 'q54-goku-sounding-mnemonic-to-spoken-japanese-v1', 'example-listen-roji-1-v1', 'q44-hear-tap-goku-v1', 'pronunciation-contrast-goku-v1', 'shadow-025-roji-1-v1', 'shadow-05-roji-1-v1', 'q39-cloze-speak-chunk-goku-v1', 'q59-goku-passage-yifa-to-yue-example-v1', 'yifa-to-spoken-target-goku-v1', 'q51-goku-yifa-to-meaning-object-link-v1', 'q50-goku-combined-image-to-meaning-object-v1', 'q56-goku-listen-sounding-pieces-combined-image-v1', 'q49-goku-sounding-mnemonic-to-combined-image-v1', 'sounding-roji-1-v1', 'q52-goku-sounding-short-to-sounding-split-link-v1', 'example-listen-roji-1-v1', 'q44-hear-tap-goku-v1', 'pronunciation-contrast-goku-v1', 'shadow-025-roji-1-v1', 'shadow-05-roji-1-v1', 'q59-goku-passage-yifa-to-yue-example-v1', 'yifa-to-spoken-target-goku-v1', 'yifa-to-yue-example-goku-v1', 'meaning-object-roji-1-v1', 'q57-goku-combined-image-to-sounding-object-v1', 'q55-goku-combined-image-to-sounding-short-bubbles-v1', 'q53-goku-sounding-object-description-to-sounding-split-v1', 'q54-goku-sounding-mnemonic-to-spoken-japanese-v1', 'q39-cloze-speak-chunk-goku-v1', 'yifa-to-yue-example-goku-v1', 'meaning-object-roji-1-v1', 'q57-goku-combined-image-to-sounding-object-v1', 'q55-goku-combined-image-to-sounding-short-bubbles-v1', 'q53-goku-sounding-object-description-to-sounding-split-v1', 'q54-goku-sounding-mnemonic-to-spoken-japanese-v1', 'q39-cloze-speak-chunk-goku-v1', 'yifa-to-yue-example-goku-v1', 'meaning-object-roji-1-v1', 'q57-goku-combined-image-to-sounding-object-v1', 'q55-goku-combined-image-to-sounding-short-bubbles-v1', 'q53-goku-sounding-object-description-to-sounding-split-v1', 'q54-goku-sounding-mnemonic-to-spoken-japanese-v1', 'shadow-025-roji-1-v1', 'q44-hear-tap-goku-v1', 'q59-goku-passage-yifa-to-yue-example-v1', 'yifa-to-spoken-target-goku-v1', 'q60-goku-yifa-to-sounding-object-v1', 'q61-goku-sounding-object-to-speaking-v1', 'q39-cloze-speak-chunk-goku-v1', 'q60-goku-yifa-to-sounding-object-v1', 'q61-goku-sounding-object-to-speaking-v1', 'q39-cloze-speak-chunk-goku-v1']
      : [];
    assert.deepStrictEqual(rows.map(function (meta) { return meta.quiz_id; }), expectedIds);
    assert.ok(fs.existsSync(path.join(root, 'data/quizzes/' + q45ByChunk[chunkId] + '.json')));
    assert.ok(!rows.some(function (meta) { return meta.quiz_id === q45ByChunk[chunkId]; }));
    assert.ok(!rows.some(function (meta) { return meta.objective === 'object_description_to_meaning'; }));
    if (q9ByChunk[chunkId]) {
      assert.ok(fs.existsSync(path.join(root, 'data/quizzes/' + q9ByChunk[chunkId] + '.json')));
      assert.ok(!rows.some(function (meta) { return meta.quiz_id === q9ByChunk[chunkId]; }));
    } else {
      assert.ok(!fs.existsSync(path.join(root, 'data/quizzes/q9-miotoshiteshimau-type3-v1.json')));
    }
    assert.ok(!rows.some(function (meta) { return meta.objective === 'type3_same_utterance'; }));
    if (q44ByChunk[chunkId]) {
      assert.ok(fs.existsSync(path.join(root, 'data/quizzes/' + q44ByChunk[chunkId] + '.json')));
      if (chunkId === 1) assert.ok(rows.some(function (meta) { return meta.quiz_id === q44ByChunk[chunkId]; }));
      else assert.ok(!rows.some(function (meta) { return meta.quiz_id === q44ByChunk[chunkId]; }));
    } else {
      assert.ok(!fs.existsSync(path.join(root, 'data/quizzes/q44-hear-tap-miotoshiteshimau-v1.json')));
    }
    if (chunkId === 1) assert.ok(rows.some(function (meta) { return meta.objective === 'hear_and_tap'; }));
    else assert.ok(!rows.some(function (meta) { return meta.objective === 'hear_and_tap'; }));
    assert.ok(fs.existsSync(path.join(root, 'data/quizzes/' + q39ByChunk[chunkId] + '.json')));
    if (chunkId === 1) assert.ok(rows.some(function (meta) { return meta.quiz_id === q39ByChunk[chunkId]; }));
    else assert.ok(!rows.some(function (meta) { return meta.quiz_id === q39ByChunk[chunkId]; }));
    assert.ok(fs.existsSync(path.join(root, 'data/quizzes/' + q40ByChunk[chunkId] + '.json')));
    assert.ok(!rows.some(function (meta) { return meta.quiz_id === q40ByChunk[chunkId]; }));
    assert.ok(!rows.some(function (meta) { return meta.objective === 'mixed_stem_to_chunk_meaning'; }));
    assert.ok(fs.existsSync(path.join(root, 'data/quizzes/' + q41ByChunk[chunkId] + '.json')));
    assert.ok(!rows.some(function (meta) { return meta.quiz_id === q41ByChunk[chunkId]; }));
    assert.ok(!rows.some(function (meta) { return meta.objective === 'sounding_to_meaning'; }));
    assert.ok(fs.existsSync(path.join(root, 'data/quizzes/' + q42ByChunk[chunkId] + '.json')));
    assert.ok(!rows.some(function (meta) { return meta.quiz_id === q42ByChunk[chunkId]; }));
    assert.ok(!rows.some(function (meta) { return meta.objective === 'sounding_to_sounding_mnemonic'; }));
    assert.ok(fs.existsSync(path.join(root, 'data/quizzes/' + q43ByChunk[chunkId] + '.json')));
    assert.ok(!rows.some(function (meta) { return meta.quiz_id === q43ByChunk[chunkId]; }));
    assert.ok(!rows.some(function (meta) { return meta.objective === 'concept_bubbles'; }));
    if (chunkId === 1) assert.ok(rows.some(function (meta) { return meta.objective === 'pronunciation_contrast'; }));
    else assert.ok(!rows.some(function (meta) { return meta.objective === 'pronunciation_contrast'; }));
    if (chunkId === 1) {
      assert.ok(rows.some(function (meta) { return meta.objective === 'passage_yifa_to_yue_example'; }));
    } else {
      assert.ok(!rows.some(function (meta) { return meta.objective === 'sounding_mnemonic_to_spoken_japanese'; }));
    }
    assert.ok(!rows.some(function (meta) { return meta.objective === 'yifa_grid_memory_palace'; }));
    if (chunkId === 1) assert.ok(rows.some(function (meta) { return meta.objective === 'cloze_speak_chunk'; }));
    else assert.ok(!rows.some(function (meta) { return meta.objective === 'cloze_speak_chunk'; }));
    assert.ok(!rows.some(function (meta) { return meta.objective === 'yifa_to_mixed_sentence_pick'; }));
    if (chunkId === 1) {
      assert.ok(rows.some(function (meta) { return meta.objective === 'passage_yifa_to_yue_example'; }));
    } else {
      assert.ok(!rows.some(function (meta) { return meta.objective === 'passage_yifa_to_yue_example'; }));
    }
    assert.ok(!rows.some(function (meta) { return meta.objective === 'mixed_sentence_to_yifa_classification'; }));
  });
  assert.ok(!manifest.quizzes.some(function (meta) {
    return meta.objective === 'name_to_spoken_target' ||
      meta.objective === 'form_familiarity' ||
      meta.objective === 'handwriting_shadowing';
  }));
  assert.strictEqual(quiz.quiz_id, 'pronunciation-contrast-kiwonukuto-v1');
  assert.strictEqual(quiz.objective, 'pronunciation_contrast');
  assert.strictEqual(quiz.q_number, 'Q33');
  assert.strictEqual(quiz.revision, 'classification-one-slide-v1');
  assert.strictEqual(quiz.not_written_to_chunk_quiz_objectives, true);
  assert.strictEqual(quiz.level, 1);
  assert.strictEqual(quiz.variant, 1);
  assert.strictEqual(quiz.sentence, SENTENCE);
  assert.strictEqual(quiz.chunk.id, 9);
  assert.strictEqual(quiz.chunk.text, '気を抜くと');
  assert.strictEqual(quiz.chunk.name, '気を抜くと');
  assert.strictEqual(quiz.chunk.lexicon_url, 'https://app.notion.com/p/4113b2a72956813fb844f2a62cf4fb82');
  assert.strictEqual(groups.groups[0].chunks[8].id, 9);
  assert.strictEqual(groups.groups[0].chunks[8].text, '気を抜くと');
  assert.deepStrictEqual(schedule.chunk_schedule.pronunciation_contrast, ['T01']);
  assert.deepStrictEqual(quiz.confirmed_reading_types, [KIWO_TYPE_CLEAR, KIWO_TYPE_DENSE]);
  assert.strictEqual(quiz.classification.submit_label, '提交');
  assert.strictEqual(quiz.classification.fail_message, '分類不對');
  assert.strictEqual(quiz.classification.success_message, SEMAI_SUCCESS);
  assert.deepStrictEqual(semaiSuccessCodes(quiz.classification.success_message), [0x7b54, 0x5571, 0xff01, 3]);
  assert.strictEqual(quiz.classification.slides.length, 1);
  assert.strictEqual(quiz.classification.slides[0].id, 'reading_contrast');
  assert.deepStrictEqual(quiz.classification.slides[0].bins.map(function (bin) { return bin.id; }), [
    'clear_mora',
    'dense_reading',
  ]);
  assert.deepStrictEqual(quiz.classification.slides[0].bins.map(function (bin) { return bin.label; }), [
    KIWO_BIN_CLEAR,
    KIWO_BIN_DENSE,
  ]);
  assert.strictEqual(quiz.classification.placements[KIWO_TYPE_CLEAR].reading_contrast, 'clear_mora');
  assert.strictEqual(quiz.classification.placements[KIWO_TYPE_DENSE].reading_contrast, 'dense_reading');
  assertContrastShipShape(quiz, raw);
  KIWO_CLIPS.forEach(function (expected) {
    const clips = quiz.reading_type_pools[expected.type].clips;
    const clip = clips.filter(function (row) { return row.file === expected.file; })[0];
    assert.ok(clip, expected.file);
    assert.strictEqual(clip.clip_id, expected.clip_id, expected.file);
    assert.strictEqual(clip.sha256, expected.sha256, expected.file);
    assert.strictEqual(clip.youtube_video_id, expected.youtube_video_id, expected.file);
    assert.strictEqual(clip.sentence_name, expected.sentence_name, expected.file);
    assert.strictEqual(clip.passage_palace_url, expected.passage_palace_url, expected.file);
    assert.strictEqual(clip.url, kiwoAudioUrl(expected.file), expected.file);
    assert.ok(clip.url.indexOf('/' + KIWO_PIN + '/') !== -1, clip.url);
    assert.ok(clip.url.indexOf('/main/') === -1, clip.url);
  });
  assert.strictEqual(quiz.reading_type_pools[KIWO_TYPE_CLEAR].clips.length, 3);
  assert.strictEqual(quiz.reading_type_pools[KIWO_TYPE_DENSE].clips.length, 2);
  assert.deepStrictEqual(quiz.reading_type_pools[KIWO_TYPE_CLEAR].clips.map(function (clip) { return clip.clip_id; }), [
    'Z_ZYEW7s0uU-455-kiwonukuto',
    'Ho88wqvMyGk-248-kiwonukuto',
    'V7_ZH0c9qYo-851-kiwonukuto',
  ]);
  assert.deepStrictEqual(quiz.reading_type_pools[KIWO_TYPE_DENSE].clips.map(function (clip) { return clip.clip_id; }), [
    'hiWplSRkxrQ-116-kiwonukuto',
    'a-TsrH5o_tU-313-kiwonukuto',
  ]);
  const clip06 = quiz.reading_type_pools[KIWO_TYPE_CLEAR].clips[1];
  assert.strictEqual(clip06.youtube_video_id, 'Ho88wqvMyGk');
  assert.notStrictEqual(clip06.youtube_video_id, 'YJlxwa9tmbo');
  assert.strictEqual(clip06.sentence_name.charCodeAt(9), 0x3000);
  assert.strictEqual(clip06.sentence_name.charCodeAt(17), 0x20);
  const clip07 = quiz.reading_type_pools[KIWO_TYPE_CLEAR].clips[2];
  assert.strictEqual(clip07.sentence_name.charCodeAt(12), 0x20);
  assert.strictEqual(raw.indexOf('YJlxwa9tmbo'), -1);
  assert.strictEqual(raw.indexOf('/main/'), -1);
  assert.ok(raw.indexOf(KIWO_PIN) !== -1);
  assert.ok(raw.indexOf('答啲') === -1);
  assert.ok(raw.indexOf('答啵') === -1);
  assert.ok(raw.indexOf('答嘯') === -1);
});

test('気を抜くと draws one classification slide and does not shuffle the two bins', function () {
  const quiz = loadKiwonukutoQuiz();
  const seenOrders = {};
  for (let n = 0; n < 40; n++) {
    const slides = QuizRunner.pronunciationContrastSlides(quiz);
    assert.strictEqual(slides.length, 1);
    assert.strictEqual(slides[0].type, 'contrast_classify');
    assert.strictEqual(slides[0].slide_id, 'reading_contrast');
    assert.strictEqual(slides[0].shuffle_bins, false);
    assert.deepStrictEqual(slides[0].bins.map(function (bin) { return bin.label; }), [KIWO_BIN_CLEAR, KIWO_BIN_DENSE]);
    const playback = slides[0].clips;
    assert.strictEqual(playback.length, 2);
    assert.notStrictEqual(playback[0].reading_type, playback[1].reading_type);
    assert.ok(QuizRunner.contrastSentencesDiffer(playback[0].clip, playback[1].clip));
    assert.strictEqual(playback[0].label, '讀音1');
    assert.strictEqual(playback[1].label, '讀音2');
    playback.forEach(function (row) {
      assert.strictEqual(row.rate, 0.25);
      assert.strictEqual(row.replay, true);
      assert.strictEqual(row.auto_start, false);
      assert.strictEqual(row.show_name, false);
      assert.strictEqual(row.audio, row.clip.url);
      assert.ok(row.audio.indexOf('/' + KIWO_PIN + '/') !== -1);
      if (row.reading_type === KIWO_TYPE_CLEAR) assert.strictEqual(row.correct_bin, 'clear_mora');
      else assert.strictEqual(row.correct_bin, 'dense_reading');
    });
    seenOrders[playback.map(function (row) { return row.reading_type; }).join('>')] = true;
  }
  assert.ok(seenOrders[KIWO_TYPE_CLEAR + '>' + KIWO_TYPE_DENSE]);
  assert.ok(seenOrders[KIWO_TYPE_DENSE + '>' + KIWO_TYPE_CLEAR]);
});

test('気を抜くと one classification slide fails with 分類不對 and succeeds with 答啱！', function () {
  installDom();
  const quiz = loadKiwonukutoQuiz();
  const prevTimeout = global.setTimeout;
  const prevRandom = Math.random;
  Math.random = function () { return 0; };
  global.setTimeout = function (fn) { fn(); return 0; };
  try {
    const planned = QuizRunner.pronunciationContrastSlides(quiz);
    assert.strictEqual(planned.length, 1);
    const root = document.createElement('div');
    let passed = 0;
    QuizRunner.run(quiz, root, { onPass: function () { passed += 1; } });
    assert.ok(statusText(root).indexOf('1/1') !== -1, statusText(root));
    const text = bodyText(root);
    assert.ok(text.indexOf('気を抜くと') === -1, text);
    assert.ok(text.indexOf(KIWO_TYPE_CLEAR) === -1, text);
    assert.ok(text.indexOf(KIWO_TYPE_DENSE) === -1, text);
    assert.deepStrictEqual(findAll(root, function (node) {
      return node.className === 'contrast-bin-heading';
    }).map(function (node) { return node.textContent; }), [KIWO_BIN_CLEAR, KIWO_BIN_DENSE]);
    const players = audiosOf(root);
    assert.strictEqual(players.length, 2);
    players.forEach(function (audio) {
      assert.strictEqual(audio.playbackRate, 0.25);
      assert.strictEqual(audio.controls, false);
      audio.play = function () { return { catch: function () {} }; };
    });
    click(find(root, function (node) { return node.textContent === '提交'; }));
    assert.strictEqual(feedbackText(root), '分類不對');
    assert.ok(feedbackText(root).indexOf('正確') === -1);
    assert.strictEqual(passed, 0);
    const labels = { clear_mora: KIWO_BIN_CLEAR, dense_reading: KIWO_BIN_DENSE };
    const swapped = { clear_mora: KIWO_BIN_DENSE, dense_reading: KIWO_BIN_CLEAR };
    planned[0].clips.forEach(function (clip) {
      placeItem(root, clip.label, swapped[clip.correct_bin]);
    });
    click(find(root, function (node) { return node.textContent === '提交'; }));
    assert.strictEqual(feedbackText(root), '分類不對');
    assert.ok(feedbackText(root).indexOf(KIWO_BIN_CLEAR) === -1);
    assert.ok(feedbackText(root).indexOf(KIWO_BIN_DENSE) === -1);
    assert.strictEqual(passed, 0);
    planned[0].clips.forEach(function (clip) {
      placeItem(root, clip.label, labels[clip.correct_bin]);
    });
    const queued = [];
    global.setTimeout = function (fn, ms) {
      queued.push({ fn: fn, ms: ms });
      return queued.length;
    };
    click(find(root, function (node) { return node.textContent === '提交'; }));
    assert.strictEqual(feedbackText(root), SEMAI_SUCCESS);
    assert.deepStrictEqual(semaiSuccessCodes(feedbackText(root)), [0x7b54, 0x5571, 0xff01, 3]);
    assert.ok(feedbackText(root).indexOf('到下一題') === -1);
    assert.strictEqual(feedbackText(root), QuizRunner.CONTRAST_DONE_MESSAGE);
    assert.strictEqual(passed, 0);
    assert.strictEqual(queued[0].ms, 400);
    queued.shift().fn();
    assert.strictEqual(passed, 1);
  } finally {
    global.setTimeout = prevTimeout;
    Math.random = prevRandom;
  }
});

const ARU_PIN = '0bb30653268267ea70cc605d39c391bfc2ab2d16';
const ARU_BIN_FULL = '拍數飽滿';
const ARU_BIN_TIGHT = '讀得較緊';
const ARU_TYPE_FULL = '標準兩拍飽滿';
const ARU_TYPE_TIGHT = '兩拍較緊';
const ARU_CLIPS = [
  {
    type: '標準兩拍飽滿',
    clip_id: 's1VcJLdrygw-1203-aru',
    file: 's1VcJLdrygw-1203-aru.wav',
    sha256: '4d6ce6842975b4c7f60637b516b2b74a330c21a7553778a236f56cac6edc4f51',
    youtube_video_id: 's1VcJLdrygw',
    sentence_name: '皆さんの心の中にある 何かのスイッチを探しあてて',
    passage_palace_url: 'https://app.notion.com/p/4303b2a72956816fbbf4ddb5b86415cf',
  },
  {
    type: '標準兩拍飽滿',
    clip_id: 'JysrbxSFsAY-31-aru',
    file: 'JysrbxSFsAY-31-aru.wav',
    sha256: 'bbbe7fda404ba09876e4694f7a7a5e56890e892280751777c732ae137afc96c3',
    youtube_video_id: 'JysrbxSFsAY',
    sentence_name: '建築っていうのは お金のある人のために',
    passage_palace_url: 'https://app.notion.com/p/4303b2a72956818bbbc4dce9936ee120',
  },
  {
    type: '兩拍較緊',
    clip_id: '6rTt0Ak4nuA-731-aru',
    file: '6rTt0Ak4nuA-731-aru.wav',
    sha256: 'd2373a0ccda54662258491bf99e1a8fa1505aff331a8ad7991e6d3189a5edc2e',
    youtube_video_id: '6rTt0Ak4nuA',
    sentence_name: '一つはここにある1998年から始めた',
    passage_palace_url: 'https://app.notion.com/p/4303b2a7295681dcb94bf887492c03b7',
  },
  {
    type: '兩拍較緊',
    clip_id: 'ylEimFz8KOo-179-aru',
    file: 'ylEimFz8KOo-179-aru.wav',
    sha256: '150b12b434bc37c82c5abb73010f2fc7f2380c29fd2dd7bfd321abb62acbf138',
    youtube_video_id: 'ylEimFz8KOo',
    sentence_name: 'たまたま 神戸に落語教室がある というのを知りました',
    passage_palace_url: 'https://app.notion.com/p/4303b2a72956812ea8ccc8c97c65fb18',
  },
];

function loadAruQuiz() {
  return JSON.parse(read('data/quizzes/pronunciation-contrast-aru-v1.json'));
}

function aruAudioUrl(file) {
  return 'https://raw.githubusercontent.com/larryleungtsz/flashcard-app/' + ARU_PIN + '/audio/youglish-aru/' + file;
}

test('ある Q33 stays on disk and off the practice queue, and keeps the four pinned clips', function () {
  const quiz = loadAruQuiz();
  const raw = read('data/quizzes/pronunciation-contrast-aru-v1.json');
  const manifest = JSON.parse(read('data/manifest.json'));
  const groups = JSON.parse(read('data/groups.json'));
  const schedule = JSON.parse(read('data/schedule.json'));
  assert.strictEqual(manifest.quizzes.length, 76);
  assert.ok(fs.existsSync(path.join(root, 'data/quizzes/pronunciation-contrast-aru-v1.json')));
  assert.ok(!manifest.quizzes.some(function (meta) {
    return meta.quiz_id === 'pronunciation-contrast-aru-v1';
  }));
  assert.ok(manifest.quizzes.some(function (meta) {
    return meta.quiz_id === 'pronunciation-contrast-goku-v1' && meta.objective === 'pronunciation_contrast';
  }));
  const live = manifest.quizzes[0];
  assert.strictEqual(live.quiz_id, 'q51-goku-yifa-to-meaning-object-link-v1');
  assert.strictEqual(live.objective, 'yifa_to_meaning_object_link');
  assert.strictEqual(live.kind, 'chunk');
  assert.strictEqual(live.level, 1);
  assert.strictEqual(live.variant, 1);
  assert.strictEqual(live.chunk_id, 1);
  assert.strictEqual(live.sentence, SENTENCE);
  assert.strictEqual(live.file, 'data/quizzes/q51-goku-yifa-to-meaning-object-link-v1.json');
  [
    'pronunciation-contrast-goku-v1',
    'pronunciation-contrast-semai-v1',
    'pronunciation-contrast-rojino-v1',
    'pronunciation-contrast-okuni-v1',
    'pronunciation-contrast-kiwonukuto-v1',
  ].forEach(function (id) {
    assert.ok(fs.existsSync(path.join(root, 'data/quizzes/' + id + '.json')), id);
    if (['q51-goku-yifa-to-meaning-object-link-v1','q50-goku-combined-image-to-meaning-object-v1','q56-goku-listen-sounding-pieces-combined-image-v1','q49-goku-sounding-mnemonic-to-combined-image-v1','sounding-roji-1-v1','q52-goku-sounding-short-to-sounding-split-link-v1','example-listen-roji-1-v1','q44-hear-tap-goku-v1','pronunciation-contrast-goku-v1','shadow-025-roji-1-v1','shadow-05-roji-1-v1','q59-goku-passage-yifa-to-yue-example-v1','yifa-to-spoken-target-goku-v1','yifa-to-yue-example-goku-v1','q51-goku-yifa-to-meaning-object-link-v1','meaning-object-roji-1-v1','q50-goku-combined-image-to-meaning-object-v1','q57-goku-combined-image-to-sounding-object-v1','q56-goku-listen-sounding-pieces-combined-image-v1','q55-goku-combined-image-to-sounding-short-bubbles-v1','q49-goku-sounding-mnemonic-to-combined-image-v1','q53-goku-sounding-object-description-to-sounding-split-v1','sounding-roji-1-v1','q52-goku-sounding-short-to-sounding-split-link-v1','q54-goku-sounding-mnemonic-to-spoken-japanese-v1','example-listen-roji-1-v1','q44-hear-tap-goku-v1','pronunciation-contrast-goku-v1','shadow-025-roji-1-v1','shadow-05-roji-1-v1','q39-cloze-speak-chunk-goku-v1','q59-goku-passage-yifa-to-yue-example-v1','yifa-to-spoken-target-goku-v1','q51-goku-yifa-to-meaning-object-link-v1','q50-goku-combined-image-to-meaning-object-v1','q56-goku-listen-sounding-pieces-combined-image-v1','q49-goku-sounding-mnemonic-to-combined-image-v1','sounding-roji-1-v1','q52-goku-sounding-short-to-sounding-split-link-v1','example-listen-roji-1-v1','q44-hear-tap-goku-v1','pronunciation-contrast-goku-v1','shadow-025-roji-1-v1','shadow-05-roji-1-v1','q59-goku-passage-yifa-to-yue-example-v1','yifa-to-spoken-target-goku-v1','yifa-to-yue-example-goku-v1','meaning-object-roji-1-v1','q57-goku-combined-image-to-sounding-object-v1','q55-goku-combined-image-to-sounding-short-bubbles-v1','q53-goku-sounding-object-description-to-sounding-split-v1','q54-goku-sounding-mnemonic-to-spoken-japanese-v1','q39-cloze-speak-chunk-goku-v1','yifa-to-yue-example-goku-v1','meaning-object-roji-1-v1','q57-goku-combined-image-to-sounding-object-v1','q55-goku-combined-image-to-sounding-short-bubbles-v1','q53-goku-sounding-object-description-to-sounding-split-v1','q54-goku-sounding-mnemonic-to-spoken-japanese-v1','q39-cloze-speak-chunk-goku-v1','yifa-to-yue-example-goku-v1','meaning-object-roji-1-v1','q57-goku-combined-image-to-sounding-object-v1','q55-goku-combined-image-to-sounding-short-bubbles-v1','q53-goku-sounding-object-description-to-sounding-split-v1','q54-goku-sounding-mnemonic-to-spoken-japanese-v1','shadow-025-roji-1-v1','q44-hear-tap-goku-v1','q59-goku-passage-yifa-to-yue-example-v1','yifa-to-spoken-target-goku-v1','q60-goku-yifa-to-sounding-object-v1','q61-goku-sounding-object-to-speaking-v1','q39-cloze-speak-chunk-goku-v1','q60-goku-yifa-to-sounding-object-v1','q61-goku-sounding-object-to-speaking-v1','q39-cloze-speak-chunk-goku-v1'].indexOf(id) === -1) assert.ok(!manifest.quizzes.some(function (meta) { return meta.quiz_id === id; }), id);
  });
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
    if (['q51-goku-yifa-to-meaning-object-link-v1','q50-goku-combined-image-to-meaning-object-v1','q56-goku-listen-sounding-pieces-combined-image-v1','q49-goku-sounding-mnemonic-to-combined-image-v1','sounding-roji-1-v1','q52-goku-sounding-short-to-sounding-split-link-v1','example-listen-roji-1-v1','q44-hear-tap-goku-v1','pronunciation-contrast-goku-v1','shadow-025-roji-1-v1','shadow-05-roji-1-v1','q59-goku-passage-yifa-to-yue-example-v1','yifa-to-spoken-target-goku-v1','yifa-to-yue-example-goku-v1','q51-goku-yifa-to-meaning-object-link-v1','meaning-object-roji-1-v1','q50-goku-combined-image-to-meaning-object-v1','q57-goku-combined-image-to-sounding-object-v1','q56-goku-listen-sounding-pieces-combined-image-v1','q55-goku-combined-image-to-sounding-short-bubbles-v1','q49-goku-sounding-mnemonic-to-combined-image-v1','q53-goku-sounding-object-description-to-sounding-split-v1','sounding-roji-1-v1','q52-goku-sounding-short-to-sounding-split-link-v1','q54-goku-sounding-mnemonic-to-spoken-japanese-v1','example-listen-roji-1-v1','q44-hear-tap-goku-v1','pronunciation-contrast-goku-v1','shadow-025-roji-1-v1','shadow-05-roji-1-v1','q39-cloze-speak-chunk-goku-v1','q59-goku-passage-yifa-to-yue-example-v1','yifa-to-spoken-target-goku-v1','q51-goku-yifa-to-meaning-object-link-v1','q50-goku-combined-image-to-meaning-object-v1','q56-goku-listen-sounding-pieces-combined-image-v1','q49-goku-sounding-mnemonic-to-combined-image-v1','sounding-roji-1-v1','q52-goku-sounding-short-to-sounding-split-link-v1','example-listen-roji-1-v1','q44-hear-tap-goku-v1','pronunciation-contrast-goku-v1','shadow-025-roji-1-v1','shadow-05-roji-1-v1','q59-goku-passage-yifa-to-yue-example-v1','yifa-to-spoken-target-goku-v1','yifa-to-yue-example-goku-v1','meaning-object-roji-1-v1','q57-goku-combined-image-to-sounding-object-v1','q55-goku-combined-image-to-sounding-short-bubbles-v1','q53-goku-sounding-object-description-to-sounding-split-v1','q54-goku-sounding-mnemonic-to-spoken-japanese-v1','q39-cloze-speak-chunk-goku-v1','yifa-to-yue-example-goku-v1','meaning-object-roji-1-v1','q57-goku-combined-image-to-sounding-object-v1','q55-goku-combined-image-to-sounding-short-bubbles-v1','q53-goku-sounding-object-description-to-sounding-split-v1','q54-goku-sounding-mnemonic-to-spoken-japanese-v1','q39-cloze-speak-chunk-goku-v1','yifa-to-yue-example-goku-v1','meaning-object-roji-1-v1','q57-goku-combined-image-to-sounding-object-v1','q55-goku-combined-image-to-sounding-short-bubbles-v1','q53-goku-sounding-object-description-to-sounding-split-v1','q54-goku-sounding-mnemonic-to-spoken-japanese-v1','shadow-025-roji-1-v1','q44-hear-tap-goku-v1','q59-goku-passage-yifa-to-yue-example-v1','yifa-to-spoken-target-goku-v1','q60-goku-yifa-to-sounding-object-v1','q61-goku-sounding-object-to-speaking-v1','q39-cloze-speak-chunk-goku-v1','q60-goku-yifa-to-sounding-object-v1','q61-goku-sounding-object-to-speaking-v1','q39-cloze-speak-chunk-goku-v1'].indexOf(id) === -1) assert.ok(!manifest.quizzes.some(function (meta) { return meta.quiz_id === id; }), id);
  });
  assert.ok(!manifest.quizzes.some(function (meta) {
    return meta.objective === 'yifa_to_mixed_sentence_pick' ||
      meta.objective === 'mixed_sentence_to_yifa_classification' ||
      meta.objective === 'name_to_spoken_target' ||
      meta.objective === 'form_familiarity' ||
      meta.objective === 'handwriting_shadowing' ||
      meta.objective === 'yifa_grid_memory_palace';
  }));
  assert.strictEqual(quiz.quiz_id, 'pronunciation-contrast-aru-v1');
  assert.strictEqual(quiz.objective, 'pronunciation_contrast');
  assert.strictEqual(quiz.q_number, 'Q33');
  assert.strictEqual(quiz.revision, 'classification-one-slide-v1');
  assert.strictEqual(quiz.not_written_to_chunk_quiz_objectives, true);
  assert.strictEqual(quiz.level, 1);
  assert.strictEqual(quiz.variant, 1);
  assert.strictEqual(quiz.sentence, SENTENCE);
  assert.strictEqual(quiz.chunk.id, 6);
  assert.strictEqual(quiz.chunk.text, 'ある');
  assert.strictEqual(quiz.chunk.name, 'ある');
  assert.strictEqual(quiz.chunk.lexicon_url, 'https://app.notion.com/p/4013b2a7295681cd8108c4b3a4e31651');
  assert.strictEqual(groups.groups[0].chunks[5].id, 6);
  assert.strictEqual(groups.groups[0].chunks[5].text, 'ある');
  assert.deepStrictEqual(schedule.chunk_schedule.pronunciation_contrast, ['T01']);
  assert.deepStrictEqual(quiz.confirmed_reading_types, [ARU_TYPE_FULL, ARU_TYPE_TIGHT]);
  assert.strictEqual(quiz.classification.submit_label, '提交');
  assert.strictEqual(quiz.classification.fail_message, '分類不對');
  assert.strictEqual(quiz.classification.success_message, SEMAI_SUCCESS);
  assert.deepStrictEqual(semaiSuccessCodes(quiz.classification.success_message), [0x7b54, 0x5571, 0xff01, 3]);
  assert.ok(!Object.prototype.hasOwnProperty.call(quiz.classification, 'success_message_non_last_slide'));
  assert.strictEqual(quiz.classification.slides.length, 1);
  assert.strictEqual(quiz.classification.slides[0].id, 'reading_contrast');
  assert.ok(!Object.prototype.hasOwnProperty.call(quiz.classification.slides[0], 'shuffle_bins'));
  assert.deepStrictEqual(quiz.classification.slides[0].bins.map(function (bin) { return bin.id; }), [
    'full_mora',
    'tight_reading',
  ]);
  assert.deepStrictEqual(quiz.classification.slides[0].bins.map(function (bin) { return bin.label; }), [
    ARU_BIN_FULL,
    ARU_BIN_TIGHT,
  ]);
  assert.strictEqual(quiz.classification.placements[ARU_TYPE_FULL].reading_contrast, 'full_mora');
  assert.strictEqual(quiz.classification.placements[ARU_TYPE_TIGHT].reading_contrast, 'tight_reading');
  assertContrastShipShape(quiz, raw);
  ARU_CLIPS.forEach(function (expected) {
    const clips = quiz.reading_type_pools[expected.type].clips;
    const clip = clips.filter(function (row) { return row.file === expected.file; })[0];
    assert.ok(clip, expected.file);
    assert.strictEqual(clip.clip_id, expected.clip_id, expected.file);
    assert.strictEqual(clip.sha256, expected.sha256, expected.file);
    assert.strictEqual(clip.youtube_video_id, expected.youtube_video_id, expected.file);
    assert.strictEqual(clip.sentence_name, expected.sentence_name, expected.file);
    assert.strictEqual(clip.passage_palace_url, expected.passage_palace_url, expected.file);
    assert.strictEqual(clip.url, aruAudioUrl(expected.file), expected.file);
    assert.ok(clip.url.indexOf('/' + ARU_PIN + '/') !== -1, clip.url);
    assert.ok(clip.url.indexOf('/main/') === -1, clip.url);
  });
  assert.strictEqual(quiz.reading_type_pools[ARU_TYPE_FULL].clips.length, 2);
  assert.strictEqual(quiz.reading_type_pools[ARU_TYPE_TIGHT].clips.length, 2);
  assert.deepStrictEqual(quiz.reading_type_pools[ARU_TYPE_FULL].clips.map(function (clip) { return clip.clip_id; }), [
    's1VcJLdrygw-1203-aru',
    'JysrbxSFsAY-31-aru',
  ]);
  assert.deepStrictEqual(quiz.reading_type_pools[ARU_TYPE_TIGHT].clips.map(function (clip) { return clip.clip_id; }), [
    '6rTt0Ak4nuA-731-aru',
    'ylEimFz8KOo-179-aru',
  ]);
  assert.strictEqual(raw.indexOf('/main/'), -1);
  assert.ok(raw.indexOf(ARU_PIN) !== -1);
  assert.ok(raw.indexOf('答啲') === -1);
  assert.ok(raw.indexOf('draft_meta') === -1);
  assert.ok(raw.indexOf('success_message_non_last_slide') === -1);
});

test('ある draws one classification slide and does not shuffle the two bins', function () {
  const quiz = loadAruQuiz();
  const seenOrders = {};
  for (let n = 0; n < 40; n++) {
    const slides = QuizRunner.pronunciationContrastSlides(quiz);
    assert.strictEqual(slides.length, 1);
    assert.strictEqual(slides[0].type, 'contrast_classify');
    assert.strictEqual(slides[0].slide_id, 'reading_contrast');
    assert.strictEqual(slides[0].shuffle_bins, false);
    assert.deepStrictEqual(slides[0].bins.map(function (bin) { return bin.label; }), [ARU_BIN_FULL, ARU_BIN_TIGHT]);
    const playback = slides[0].clips;
    assert.strictEqual(playback.length, 2);
    assert.notStrictEqual(playback[0].reading_type, playback[1].reading_type);
    assert.ok(QuizRunner.contrastSentencesDiffer(playback[0].clip, playback[1].clip));
    assert.strictEqual(playback[0].label, '讀音1');
    assert.strictEqual(playback[1].label, '讀音2');
    playback.forEach(function (row) {
      assert.strictEqual(row.rate, 0.25);
      assert.strictEqual(row.replay, true);
      assert.strictEqual(row.auto_start, false);
      assert.strictEqual(row.show_name, false);
      assert.strictEqual(row.audio, row.clip.url);
      assert.ok(row.audio.indexOf('/' + ARU_PIN + '/') !== -1);
      if (row.reading_type === ARU_TYPE_FULL) assert.strictEqual(row.correct_bin, 'full_mora');
      else assert.strictEqual(row.correct_bin, 'tight_reading');
    });
    seenOrders[playback.map(function (row) { return row.reading_type; }).join('>')] = true;
  }
  assert.ok(seenOrders[ARU_TYPE_FULL + '>' + ARU_TYPE_TIGHT]);
  assert.ok(seenOrders[ARU_TYPE_TIGHT + '>' + ARU_TYPE_FULL]);
});

test('ある one classification slide fails with 分類不對 and succeeds with 答啱！', function () {
  installDom();
  const quiz = loadAruQuiz();
  const prevTimeout = global.setTimeout;
  const prevRandom = Math.random;
  Math.random = function () { return 0; };
  global.setTimeout = function (fn) { fn(); return 0; };
  try {
    const planned = QuizRunner.pronunciationContrastSlides(quiz);
    assert.strictEqual(planned.length, 1);
    const root = document.createElement('div');
    let passed = 0;
    QuizRunner.run(quiz, root, { onPass: function () { passed += 1; } });
    assert.ok(statusText(root).indexOf('1/1') !== -1, statusText(root));
    const text = bodyText(root);
    assert.ok(text.indexOf(ARU_TYPE_FULL) === -1, text);
    assert.ok(text.indexOf(ARU_TYPE_TIGHT) === -1, text);
    assert.deepStrictEqual(findAll(root, function (node) {
      return node.className === 'contrast-bin-heading';
    }).map(function (node) { return node.textContent; }), [ARU_BIN_FULL, ARU_BIN_TIGHT]);
    const players = audiosOf(root);
    assert.strictEqual(players.length, 2);
    players.forEach(function (audio) {
      assert.strictEqual(audio.playbackRate, 0.25);
      assert.strictEqual(audio.controls, false);
      audio.play = function () { return { catch: function () {} }; };
    });
    click(find(root, function (node) { return node.textContent === '提交'; }));
    assert.strictEqual(feedbackText(root), '分類不對');
    assert.ok(feedbackText(root).indexOf('正確') === -1);
    assert.strictEqual(passed, 0);
    const labels = { full_mora: ARU_BIN_FULL, tight_reading: ARU_BIN_TIGHT };
    const swapped = { full_mora: ARU_BIN_TIGHT, tight_reading: ARU_BIN_FULL };
    planned[0].clips.forEach(function (clip) {
      placeItem(root, clip.label, swapped[clip.correct_bin]);
    });
    click(find(root, function (node) { return node.textContent === '提交'; }));
    assert.strictEqual(feedbackText(root), '分類不對');
    assert.ok(feedbackText(root).indexOf(ARU_BIN_FULL) === -1);
    assert.ok(feedbackText(root).indexOf(ARU_BIN_TIGHT) === -1);
    assert.strictEqual(passed, 0);
    planned[0].clips.forEach(function (clip) {
      placeItem(root, clip.label, labels[clip.correct_bin]);
    });
    const queued = [];
    global.setTimeout = function (fn, ms) {
      queued.push({ fn: fn, ms: ms });
      return queued.length;
    };
    click(find(root, function (node) { return node.textContent === '提交'; }));
    assert.strictEqual(feedbackText(root), SEMAI_SUCCESS);
    assert.deepStrictEqual(semaiSuccessCodes(feedbackText(root)), [0x7b54, 0x5571, 0xff01, 3]);
    assert.ok(feedbackText(root).indexOf('到下一題') === -1);
    assert.strictEqual(feedbackText(root), QuizRunner.CONTRAST_DONE_MESSAGE);
    assert.strictEqual(passed, 0);
    assert.strictEqual(queued[0].ms, 400);
    queued.shift().fn();
    assert.strictEqual(passed, 1);
  } finally {
    global.setTimeout = prevTimeout;
    Math.random = prevRandom;
  }
});

function marksIn(root, className) {
  return findAll(root, function (node) {
    return node.className === className;
  });
}

function assertNoRightMarks(root) {
  assert.strictEqual(marksIn(root, 'contrast-mark').length, 0);
  assert.strictEqual(marksIn(root, 'contrast-bin-mark').length, 0);
}

function cardTexts(root, label) {
  const card = cardNamed(root, label);
  assert.ok(card, label);
  const parts = [];
  walk(card, function (node) {
    if (node.textContent) parts.push(node.textContent);
  });
  return parts;
}

function cardRightMarked(root, label) {
  return cardTexts(root, label).indexOf(QuizRunner.CONTRAST_RIGHT_MARK) !== -1 &&
    marksIn(cardNamed(root, label), 'contrast-mark').length === 1;
}

function binRightMarked(root, label) {
  const bin = binNamed(root, label);
  assert.ok(bin, label);
  const marks = marksIn(bin, 'contrast-bin-mark');
  return marks.length === 1 && marks[0].textContent === QuizRunner.CONTRAST_RIGHT_MARK;
}

function cardHome(root, label) {
  const card = cardNamed(root, label);
  let node = card && card.parentNode;
  while (node) {
    if (node.className === 'contrast-bin') {
      const heading = find(node, function (item) {
        return item.className === 'contrast-bin-heading';
      });
      return heading ? heading.textContent : '';
    }
    if (node.className === 'contrast-pool') return 'pool';
    node = node.parentNode;
  }
  return '';
}

function submitContrast(root) {
  const button = find(root, function (node) {
    return node.tagName === 'BUTTON' && node.textContent === '提交';
  });
  assert.ok(button, '提交');
  click(button);
  return button;
}

function assertFailMessageOnly(root) {
  const feedback = find(root, function (node) {
    return node.className && node.className.indexOf('quiz-feedback') !== -1;
  });
  assert.strictEqual(feedback.textContent, '分類不對');
  assert.strictEqual(feedback.className, 'quiz-feedback bad');
  assert.strictEqual(feedback.children.length, 0);
  assert.ok(feedback.textContent.indexOf('應該') === -1);
  assert.ok(feedback.textContent.indexOf('正確') === -1);
  assert.ok(statusText(root).indexOf('1/1') !== -1, statusText(root));
}

function unplaceItem(root, itemLabel) {
  const card = cardNamed(root, itemLabel);
  const pool = find(root, function (node) { return node.className === 'contrast-pool'; });
  assert.ok(card, itemLabel);
  assert.ok(pool);
  click(card);
  click(pool);
  assert.strictEqual(cardHome(root, itemLabel), 'pool');
}

function directContrastQuiz(bins, clips) {
  return {
    quiz_id: 'contrast-partial-direct',
    objective: 'contrast_partial_direct',
    level: 1,
    slides: [{
      type: 'contrast_classify',
      bins: bins,
      clips: clips,
      submit_label: '提交',
      fail_message: '分類不對',
    }],
  };
}

function directClip(ordinal, bin) {
  return {
    ordinal: ordinal,
    audio: 'https://example.com/contrast-' + ordinal + '.wav',
    correct_bin: bin,
  };
}

test('contrast partial credit ignores unplaced cards and contaminated bins', function () {
  assert.strictEqual(QuizRunner.CONTRAST_RIGHT_MARK, '啱');
  const clips = [
    { ordinal: 1, correct_bin: 'a' },
    { ordinal: 2, correct_bin: 'a' },
    { ordinal: 3, correct_bin: 'b' },
  ];
  assert.deepStrictEqual(QuizRunner.contrastPartialCredit({ 1: 'a', 2: 'b' }, clips), {
    cards: ['1'],
    bins: [],
  });
  assert.deepStrictEqual(QuizRunner.contrastPartialCredit({ 1: 'a', 2: 'a' }, clips), {
    cards: ['1', '2'],
    bins: ['a'],
  });
  assert.deepStrictEqual(QuizRunner.contrastPartialCredit({ 1: 'a', 2: 'a', 3: 'a' }, clips), {
    cards: ['1', '2'],
    bins: [],
  });
  assert.deepStrictEqual(QuizRunner.contrastPartialCredit({ 1: null, 2: '', 3: 'c' }, clips), {
    cards: [],
    bins: [],
  });
  assert.deepStrictEqual(QuizRunner.contrastPartialCredit({}, clips), {
    cards: [],
    bins: [],
  });
  assert.deepStrictEqual(QuizRunner.contrastPartialCredit({ 1: 'a', 2: 'a', 3: 'b' }, clips), {
    cards: ['1', '2', '3'],
    bins: ['a', 'b'],
  });
  const css = read('css/app.css');
  assert.ok(/\.contrast-bins \{[^}]*display:\s*flex/.test(css));
  assert.ok(/\.contrast-bins \{[^}]*flex-wrap:\s*nowrap/.test(css));
  assert.ok(/\.contrast-bin \{[^}]*flex:\s*1 1 0/.test(css));
  assert.ok(/\.contrast-bin \{[^}]*min-width:\s*0/.test(css));
  assert.ok(css.indexOf('.contrast-mark') !== -1);
  assert.ok(css.indexOf('.contrast-bin-mark') !== -1);
  assert.ok(/\.contrast-mark,\s*\.contrast-bin-mark \{[^}]*font-weight:\s*800/.test(css));
  assert.ok(/\.contrast-mark,\s*\.contrast-bin-mark \{[^}]*font-size:\s*1rem/.test(css));
});

test('a failed 3-bin submit marks only cards and complete bins already right', function () {
  installDom();
  const prevTimeout = global.setTimeout;
  const queued = [];
  global.setTimeout = function (fn, ms) {
    queued.push({ fn: fn, ms: ms });
    return queued.length;
  };
  const bins = [
    { id: 'a', label: '甲' },
    { id: 'b', label: '乙' },
    { id: 'c', label: '丙' },
  ];
  try {
    const root = document.createElement('div');
    let passed = 0;
    QuizRunner.run(directContrastQuiz(bins, [
      directClip(1, 'a'),
      directClip(2, 'a'),
      directClip(3, 'b'),
    ]), root, { onPass: function () { passed += 1; } });
    assert.strictEqual(find(root, function (node) { return node.className === 'contrast-bins'; }).children.length, 3);
    assertNoRightMarks(root);
    submitContrast(root);
    assertFailMessageOnly(root);
    assertNoRightMarks(root);
    assert.strictEqual(queued.length, 0);
    assert.strictEqual(passed, 0);

    placeItem(root, '讀音1', '甲');
    placeItem(root, '讀音2', '乙');
    submitContrast(root);
    assertFailMessageOnly(root);
    assert.strictEqual(cardRightMarked(root, '讀音1'), true);
    assert.strictEqual(cardRightMarked(root, '讀音2'), false);
    assert.strictEqual(cardRightMarked(root, '讀音3'), false);
    assert.strictEqual(binRightMarked(root, '甲'), false);
    assert.strictEqual(binRightMarked(root, '乙'), false);
    assert.strictEqual(binRightMarked(root, '丙'), false);
    assert.deepStrictEqual(cardTexts(root, '讀音2'), ['讀音2', '播放']);
    assert.deepStrictEqual(cardTexts(root, '讀音3'), ['讀音3', '播放']);
    assert.strictEqual(cardHome(root, '讀音1'), '甲');
    assert.strictEqual(cardHome(root, '讀音2'), '乙');
    assert.strictEqual(cardHome(root, '讀音3'), 'pool');
    assert.deepStrictEqual(findAll(root, function (node) {
      return node.className === 'contrast-bin-heading';
    }).map(function (node) { return node.textContent; }), ['甲', '乙', '丙']);
    assert.strictEqual(queued.length, 0);
    assert.strictEqual(passed, 0);

    placeItem(root, '讀音2', '甲');
    assert.strictEqual(feedbackText(root), '');
    assertNoRightMarks(root);
    submitContrast(root);
    assertFailMessageOnly(root);
    assert.strictEqual(cardRightMarked(root, '讀音1'), true);
    assert.strictEqual(cardRightMarked(root, '讀音2'), true);
    assert.strictEqual(cardRightMarked(root, '讀音3'), false);
    assert.strictEqual(binRightMarked(root, '甲'), true);
    assert.strictEqual(binRightMarked(root, '乙'), false);
    assert.strictEqual(binRightMarked(root, '丙'), false);
    assert.strictEqual(cardHome(root, '讀音3'), 'pool');
    const markedBin = binNamed(root, '甲');
    assert.strictEqual(markedBin.children[0].className, 'contrast-bin-heading');
    assert.strictEqual(markedBin.children[0].textContent, '甲');
    assert.strictEqual(markedBin.children[1].className, 'contrast-bin-mark');
    assert.strictEqual(markedBin.children[1].textContent, '啱');

    placeItem(root, '讀音3', '甲');
    assertNoRightMarks(root);
    assert.strictEqual(feedbackText(root), '');
    submitContrast(root);
    assertFailMessageOnly(root);
    assert.strictEqual(cardRightMarked(root, '讀音1'), true);
    assert.strictEqual(cardRightMarked(root, '讀音2'), true);
    assert.strictEqual(cardRightMarked(root, '讀音3'), false);
    assert.strictEqual(binRightMarked(root, '甲'), false);
    assert.strictEqual(binRightMarked(root, '乙'), false);
    assert.strictEqual(cardHome(root, '讀音3'), '甲');
    assert.ok(cardTexts(root, '讀音3').indexOf('乙') === -1);
    walk(cardNamed(root, '讀音3'), function (node) {
      const attrs = node.attributes || {};
      Object.keys(attrs).forEach(function (key) {
        assert.ok(key.toLowerCase().indexOf('correct') === -1, key);
        assert.ok(String(attrs[key]).indexOf('b') === -1, key);
      });
    });

    placeItem(root, '讀音3', '乙');
    assertNoRightMarks(root);
    const submit = submitContrast(root);
    assert.strictEqual(feedbackText(root), '答啱！');
    assert.strictEqual(feedbackText(root), QuizRunner.CONTRAST_DONE_MESSAGE);
    assert.ok(feedbackText(root).indexOf('到下一題') === -1);
    assert.strictEqual(find(root, function (node) {
      return node.className && node.className.indexOf('quiz-feedback') !== -1;
    }).className, 'quiz-feedback ok');
    assertNoRightMarks(root);
    assert.strictEqual(submit.disabled, true);
    assert.strictEqual(passed, 0);
    assert.strictEqual(queued.length, 1);
    assert.strictEqual(queued[0].ms, 400);
    click(submit);
    assert.strictEqual(queued.length, 1);
    queued.shift().fn();
    assert.strictEqual(passed, 1);
    assert.strictEqual(feedbackText(root), '答啱！');
  } finally {
    global.setTimeout = prevTimeout;
  }
});

test('a failed 2-bin submit marks a clean bin and clears marks when a card moves', function () {
  installDom();
  const prevTimeout = global.setTimeout;
  const queued = [];
  global.setTimeout = function (fn, ms) {
    queued.push({ fn: fn, ms: ms });
    return queued.length;
  };
  try {
    const root = document.createElement('div');
    let passed = 0;
    QuizRunner.run(directContrastQuiz([
      { id: 'one_sound', label: BIN_ONE },
      { id: 'two_sounds', label: BIN_TWO },
    ], [
      directClip(1, 'one_sound'),
      directClip(2, 'two_sounds'),
    ]), root, { onPass: function () { passed += 1; } });
    assert.strictEqual(find(root, function (node) { return node.className === 'contrast-bins'; }).children.length, 2);
    placeItem(root, '讀音1', BIN_ONE);
    placeItem(root, '讀音2', BIN_ONE);
    submitContrast(root);
    assertFailMessageOnly(root);
    assert.strictEqual(cardRightMarked(root, '讀音1'), true);
    assert.strictEqual(cardRightMarked(root, '讀音2'), false);
    assert.strictEqual(binRightMarked(root, BIN_ONE), false);
    assert.strictEqual(binRightMarked(root, BIN_TWO), false);
    assert.strictEqual(cardHome(root, '讀音2'), BIN_ONE);
    assert.deepStrictEqual(cardTexts(root, '讀音2'), ['讀音2', '播放']);

    unplaceItem(root, '讀音2');
    assert.strictEqual(feedbackText(root), '');
    assertNoRightMarks(root);
    submitContrast(root);
    assertFailMessageOnly(root);
    assert.strictEqual(cardRightMarked(root, '讀音1'), true);
    assert.strictEqual(cardRightMarked(root, '讀音2'), false);
    assert.strictEqual(binRightMarked(root, BIN_ONE), true);
    assert.strictEqual(binRightMarked(root, BIN_TWO), false);
    assert.strictEqual(cardHome(root, '讀音2'), 'pool');

    placeItem(root, '讀音1', BIN_ONE);
    assertNoRightMarks(root);
    assert.strictEqual(feedbackText(root), '');
    placeItem(root, '讀音2', BIN_TWO);
    submitContrast(root);
    assert.strictEqual(feedbackText(root), '答啱！');
    assert.strictEqual(feedbackText(root), QuizRunner.CONTRAST_DONE_MESSAGE);
    assertNoRightMarks(root);
    assert.strictEqual(passed, 0);
    assert.strictEqual(queued.length, 1);
    assert.strictEqual(queued[0].ms, 400);
    queued.shift().fn();
    assert.strictEqual(passed, 1);
  } finally {
    global.setTimeout = prevTimeout;
  }
});

test('路地の failed submit marks the placed-right card and not the contaminated bin', function () {
  installDom();
  const quiz = loadRojinoQuiz();
  const prevTimeout = global.setTimeout;
  const prevRandom = Math.random;
  Math.random = function () { return 0; };
  global.setTimeout = function (fn) { fn(); return 0; };
  try {
    const planned = QuizRunner.pronunciationContrastSlides(quiz);
    const clips = planned[0].clips;
    assert.strictEqual(clips.length, 3);
    const labels = {};
    planned[0].bins.forEach(function (bin) { labels[bin.id] = bin.label; });
    const root = document.createElement('div');
    let passed = 0;
    QuizRunner.run(quiz, root, { onPass: function () { passed += 1; } });
    assert.deepStrictEqual(findAll(root, function (node) {
      return node.className === 'contrast-bin-heading';
    }).map(function (node) { return node.textContent; }), [ROJI_BIN_THREE, ROJI_BIN_MID, ROJI_BIN_FINAL]);
    placeItem(root, clips[0].label, labels[clips[0].correct_bin]);
    placeItem(root, clips[1].label, labels[clips[0].correct_bin]);
    submitContrast(root);
    assert.strictEqual(feedbackText(root), '分類不對');
    assert.strictEqual(cardRightMarked(root, clips[0].label), true);
    assert.strictEqual(cardRightMarked(root, clips[1].label), false);
    assert.strictEqual(cardRightMarked(root, clips[2].label), false);
    assert.strictEqual(binRightMarked(root, labels[clips[0].correct_bin]), false);
    assert.strictEqual(binRightMarked(root, labels[clips[1].correct_bin]), false);
    assert.strictEqual(binRightMarked(root, labels[clips[2].correct_bin]), false);
    assert.strictEqual(cardHome(root, clips[1].label), labels[clips[0].correct_bin]);
    assert.strictEqual(cardHome(root, clips[2].label), 'pool');
    assert.ok(cardTexts(root, clips[1].label).indexOf(labels[clips[1].correct_bin]) === -1);
    assert.strictEqual(passed, 0);
    assert.ok(statusText(root).indexOf('1/1') !== -1);
    unplaceItem(root, clips[1].label);
    assert.strictEqual(feedbackText(root), '');
    assertNoRightMarks(root);
    placeItem(root, clips[0].label, labels[clips[0].correct_bin]);
    placeItem(root, clips[1].label, labels[clips[1].correct_bin]);
    placeItem(root, clips[2].label, labels[clips[2].correct_bin]);
    submitContrast(root);
    assert.strictEqual(feedbackText(root), '答啱！');
    assert.strictEqual(passed, 1);
  } finally {
    global.setTimeout = prevTimeout;
    Math.random = prevRandom;
  }
});

test('Q33 has no microphone and 跳過 leaves the item without a pass', function () {
  installDom();
  let mediaCalls = 0;
  Object.defineProperty(global, 'navigator', {
    configurable: true,
    writable: true,
    value: {
      mediaDevices: {
        getUserMedia: function () {
          mediaCalls += 1;
          return Promise.reject(new Error('denied'));
        },
      },
    },
  });
  const quiz = loadQuiz();
  const root = document.createElement('div');
  let passed = 0;
  let skipped = 0;
  const prevRandom = Math.random;
  Math.random = function () { return 0; };
  try {
    QuizRunner.run(quiz, root, {
      onPass: function () { passed += 1; },
      onSkip: function () { skipped += 1; },
    });
    assert.ok(statusText(root).indexOf('1/2') !== -1, statusText(root));
    assert.strictEqual(mediaCalls, 0);
    assert.ok(!find(root, function (node) { return node.textContent === '開始錄音'; }));
    assert.ok(!find(root, function (node) { return node.className === 'record-box'; }));
    const skip = find(root, function (node) {
      return node.tagName === 'BUTTON' && node.textContent === '跳過';
    });
    const submit = find(root, function (node) { return node.textContent === '提交'; });
    assert.ok(skip);
    assert.ok(submit);
    assert.notStrictEqual(skip, submit);
    click(skip);
    assert.strictEqual(skipped, 1);
    assert.strictEqual(passed, 0);
    assert.strictEqual(mediaCalls, 0);
    assert.ok(statusText(root).indexOf('1/2') !== -1, statusText(root));
  } finally {
    Math.random = prevRandom;
  }
});

if (failed.length) {
  console.error(failed.length + ' failed');
  process.exit(1);
}
console.log('all pronunciation-contrast tests passed');
