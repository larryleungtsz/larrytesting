/**
 * Q36 譯法 → 揀返廣東話例子 on the test site.
 * Ten chunk quizzes, 54 pages, registered on goku-semai-roji.
 * The official objective id stays null. Two answers are drawn at runtime.
 *   node test/yifa-to-yue-example.test.js
 */
'use strict';

const assert = require('assert');
const crypto = require('crypto');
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
const PROMPT = '見到已確認譯法短名，揀返呢個譯法啱用嘅廣東話場合。選項用已刪走譯法短名嘅完整粵譯充當情況。';
const FAIL = '情況不對';
const TITLE = '譯法 → 揀返廣東話例子 (Q36)';
const CHUNKS = [
  ['goku', 1, '極く', 4, '52b49aa5d005e3c6c6cb3c27d965286380bb12396a0dd6a32ead6eb8840b7bc2'],
  ['semai', 2, '狭い', 6, '165075d0292beafcf14e637c736290585ad7c62a95ce1c060f712b04d46fca2c'],
  ['rojino', 3, '路地の', 3, '63d89c577a042a61799063023c2435bd1e9e6cfa3ef1686befe8db7907da9918'],
  ['okuni', 4, '奥に', 7, 'dfe049cf0d2b1b2414426e4d2c63132ee44dd9587181916c41f929c20c025d20'],
  ['hissorito', 5, 'ひっそりと', 5, '3bfb0f4b5d0c07f3b55ae7a4fb45f6f42103dd964221340fc986a1bcd2d6d69d'],
  ['aru', 6, 'ある', 8, 'baa272c4f1636fad1d3b02803af007e7e86bf6d9377b4c41be9b912f24d9837f'],
  ['misede', 7, '店で', 7, 'b0a15edf8913104d7205f0646d19a829a6efb2f3c164ff4e1e43e2b8c1b3e9e0'],
  ['sukoshidemo', 8, '少しでも', 5, '60b2e7256cc17ee6e59548cb90e06fcff5cf7dc1fe26de9f5fa36c4711474ddc'],
  ['kiwonukuto', 9, '気を抜くと', 5, '6eeb8c7972854f42f45f6206a3abea234a56ae58de1eb9f7e16df5223cc4dd91'],
  ['miotoshiteshimau', 10, '見落としてしまう', 4, 'db8f79fe70d52d23f0781cd1136fb0b92886390335bf411813fc833a8e4f27d9'],
];

function loadQuiz(roman) {
  return JSON.parse(read('data/quizzes/yifa-to-yue-example-' + roman + '-v1.json'));
}

function optionHash(pages) {
  const lines = [];
  pages.forEach(function (page) {
    page.correct_pool.forEach(function (item) {
      lines.push(item.cleaned_yue + '\t' + item.original_yue);
    });
    page.distractors.forEach(function (item) {
      lines.push(item.cleaned_yue + '\t' + item.original_yue);
    });
  });
  return crypto.createHash('sha256').update(lines.join('\n'), 'utf8').digest('hex');
}

function installDom() {
  function Node(tag) {
    this.tagName = String(tag || 'div').toUpperCase();
    this.className = '';
    this.id = '';
    this.hidden = false;
    this.type = '';
    this.disabled = false;
    this.children = [];
    this.parentNode = null;
    this.style = {};
    this.listeners = {};
    this.attributes = {};
    this._text = '';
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

function findAll(rootNode, pred) {
  const found = [];
  walk(rootNode, function (node) {
    if (pred(node)) found.push(node);
  });
  return found;
}

function find(rootNode, pred) {
  return findAll(rootNode, pred)[0] || null;
}

function choices(rootNode) {
  return findAll(rootNode, function (node) {
    return node.tagName === 'BUTTON' && String(node.className).split(/\s+/).indexOf('choice') !== -1;
  });
}

function submitButton(rootNode) {
  return find(rootNode, function (node) {
    return node.tagName === 'BUTTON' && node.textContent === '提交';
  });
}

function feedback(rootNode) {
  return find(rootNode, function (node) {
    return String(node.className || '').indexOf('quiz-feedback') !== -1;
  });
}

function statusText(rootNode) {
  const node = find(rootNode, function (item) { return item.className === 'quiz-status'; });
  return node ? node.textContent : '';
}

test('ten quizzes keep the draft pools, skips, and pending official id', function () {
  const manifest = JSON.parse(read('data/manifest.json'));
  const schedule = JSON.parse(read('data/schedule.json'));
  let pages = 0;
  CHUNKS.forEach(function (row) {
    const roman = row[0];
    const id = row[1];
    const text = row[2];
    const count = row[3];
    const hash = row[4];
    const quiz = loadQuiz(roman);
    pages += quiz.pages.length;
    assert.strictEqual(quiz.quiz_id, 'yifa-to-yue-example-' + roman + '-v1');
    assert.strictEqual(quiz.objective, 'yifa_to_yue_example');
    assert.strictEqual(quiz.official_objective_id, null);
    assert.strictEqual(quiz.objective_status, 'pending-lock');
    assert.strictEqual(quiz.q_number, 'Q36');
    assert.strictEqual(quiz.question_title, '譯法 → 揀返廣東話例子');
    assert.strictEqual(quiz.item_spec.prompt, PROMPT);
    assert.strictEqual(quiz.item_spec.prompt.indexOf('例子'), -1);
    assert.ok(quiz.item_spec.prompt.indexOf('揀返') !== -1);
    assert.strictEqual(quiz.item_spec.grading.on_fail_message, FAIL);
    assert.strictEqual(quiz.page_order, 'randomizable');
    assert.strictEqual(quiz.pages.length, count);
    assert.strictEqual(quiz.page_count, count);
    assert.strictEqual(quiz.chunk.id, id);
    assert.strictEqual(quiz.chunk.text, text);
    assert.strictEqual(quiz.sentence, SENTENCE);
    assert.strictEqual(optionHash(quiz.pages), hash, roman);
    const raw = read('data/quizzes/' + quiz.quiz_id + '.json');
    assert.strictEqual(raw.indexOf('撿'), -1, roman);
    quiz.pages.forEach(function (page) {
      assert.strictEqual(page.correct_pool.length, 3, page.tid);
      assert.strictEqual(page.distractors.length, 2, page.tid);
      assert.strictEqual(page.label, '譯法');
      assert.strictEqual(page.correct_answers_selection.locked, false);
      assert.strictEqual(page.correct_answers_selection.draw, 2);
      assert.notStrictEqual(page.yifa_short, '巷（省去「嘅」）');
      page.distractors.forEach(function (item) {
        assert.notStrictEqual(item.source_chunk, text, page.tid);
        assert.notStrictEqual(item.cleaned_yue, item.original_yue);
      });
      page.correct_pool.forEach(function (item) {
        assert.notStrictEqual(item.cleaned_yue, '');
        assert.ok(raw.indexOf(item.cleaned_yue) !== -1);
        assert.ok(raw.indexOf(item.original_yue) !== -1);
      });
    });
    const meta = manifest.quizzes.filter(function (item) { return item.quiz_id === quiz.quiz_id; });
    assert.strictEqual(meta.length, 1);
    assert.strictEqual(meta[0].objective, 'yifa_to_yue_example');
    assert.strictEqual(meta[0].kind, 'chunk');
    assert.strictEqual(meta[0].chunk_id, id);
    assert.strictEqual(meta[0].file, 'data/quizzes/' + quiz.quiz_id + '.json');
  });
  assert.strictEqual(pages, 54);
  const semai = loadQuiz('semai');
  assert.ok(semai.pages.some(function (page) {
    return page.tid === 'S1-T2' && page.yifa_short === '細';
  }));
  assert.ok(!semai.pages.some(function (page) { return page.tid === 'S2-T2'; }));
  assert.ok(semai.skipped_in_this_chunk.some(function (page) {
    return page.tid === 'S2-T2' && page.yifa_short === '細' && page.out_of_pages === true;
  }));
  const rojino = loadQuiz('rojino');
  assert.strictEqual(rojino.pages.length, 3);
  assert.ok(!rojino.pages.some(function (page) { return page.tid === 'S1-T4'; }));
  assert.ok(rojino.skipped_in_this_chunk.some(function (page) {
    return page.tid === 'S1-T4' && page.yifa_short === '巷（省去「嘅」）' && page.out_of_pages === true;
  }));
  assert.deepStrictEqual(schedule.chunk_schedule.yifa_to_yue_example, ['T01']);
  assert.ok(!schedule.passage_schedule.yifa_to_yue_example);
  assert.ok(!schedule.sentence_schedule.yifa_to_yue_example);
  assert.ok(!manifest.quizzes.some(function (item) {
    return item.objective === 'yifa_to_spoken_target' ||
      item.objective === 'name_to_spoken_target' ||
      item.objective === 'form_familiarity' ||
      item.objective === 'handwriting_shadowing';
  }));
  assert.strictEqual(QuizRunner.YUE_EXAMPLE_STEP_LABEL, TITLE);
  assert.strictEqual(QuizRunner.YUE_EXAMPLE_SENSE_LABEL, '譯法');
  assert.strictEqual(QuizRunner.YUE_EXAMPLE_FAIL_MESSAGE, FAIL);
  assert.strictEqual(read('js/quiz-runner.js').indexOf('撿'), -1);
  assert.ok(read('js/group.js').indexOf(TITLE) !== -1);
  const gokuCleaned = '條路去到後段變得窄，兩個人打對面行過都要側身先過到。';
  const gokuOriginal = '條路去到後段變得極窄，兩個人打對面行過都要側身先過到。';
  const goku = loadQuiz('goku');
  const kept = goku.pages.some(function (page) {
    return page.correct_pool.some(function (item) {
      return item.cleaned_yue === gokuCleaned && item.original_yue === gokuOriginal;
    });
  });
  assert.strictEqual(kept, true);
});

test('each attempt draws two of three and can leave any one of the pool out', function () {
  const quiz = loadQuiz('goku');
  const page = quiz.pages[0];
  const pool = page.correct_pool.map(function (item) { return item.cleaned_yue; });
  const distractors = page.distractors.map(function (item) { return item.cleaned_yue; });
  const leftOut = {};
  for (let n = 0; n < 40; n++) {
    const drawn = QuizRunner.drawYueExamplePair(page.correct_pool);
    assert.strictEqual(drawn.length, 2);
    drawn.forEach(function (text) {
      assert.ok(pool.indexOf(text) !== -1, text);
    });
    assert.notStrictEqual(drawn[0], drawn[1]);
    const missing = pool.filter(function (text) { return drawn.indexOf(text) === -1; });
    assert.strictEqual(missing.length, 1);
    leftOut[missing[0]] = true;
  }
  assert.strictEqual(Object.keys(leftOut).length, 3);
  const seenOrder = {};
  for (let n = 0; n < 24; n++) {
    const slides = QuizRunner.yifaToYueExampleSlides(quiz);
    assert.strictEqual(slides.length, quiz.pages.length);
    const tids = slides.map(function (slide) { return slide.tid; }).join(',');
    seenOrder[tids] = true;
    const pageTids = quiz.pages.map(function (item) { return item.tid; }).sort();
    assert.deepStrictEqual(slides.map(function (slide) { return slide.tid; }).sort(), pageTids);
    slides.forEach(function (slide) {
      const source = quiz.pages.filter(function (item) {
        return item.tid === slide.tid && item.yifa_short === slide.yifa_short;
      })[0];
      assert.ok(source);
      assert.strictEqual(slide.type, 'yifa_yue_example');
      assert.strictEqual(slide.label, '譯法');
      assert.strictEqual(slide.instruction, PROMPT);
      assert.strictEqual(slide.fail_message, FAIL);
      assert.strictEqual(slide.correct.length, 2);
      assert.strictEqual(slide.distractors.length, 2);
      assert.deepStrictEqual(slide.distractors, source.distractors.map(function (item) { return item.cleaned_yue; }));
      const texts = slide.correct.concat(slide.distractors);
      assert.strictEqual(new Set(texts).size, 4);
      source.correct_pool.forEach(function (item) {
        if (item.cleaned_yue !== item.original_yue) {
          assert.ok(texts.indexOf(item.original_yue) === -1);
        }
      });
      assert.ok(slide.yifa_short.indexOf(quiz.chunk.text) === -1);
      assert.ok(slide.instruction.indexOf(quiz.chunk.text) === -1);
      texts.forEach(function (text) {
        assert.ok(text.indexOf(quiz.chunk.text) === -1, text);
      });
    });
  }
  assert.ok(Object.keys(seenOrder).length > 1);
  assert.deepStrictEqual(distractors.length, 2);
});

test('submit checks two selections and does not reveal the answers', function () {
  installDom();
  const quiz = loadQuiz('goku');
  const previous = Math.random;
  Math.random = function () { return 0; };
  let passed = 0;
  let rootNode;
  let slides;
  try {
    slides = QuizRunner.yifaToYueExampleSlides(quiz);
    rootNode = document.createElement('div');
    QuizRunner.run(quiz, rootNode, {
      onPass: function () { passed += 1; },
      context: {
        groupTitle: SENTENCE,
        groupSlug: 'goku-semai-roji',
        kind: 'chunk',
        chunkId: 1,
        chunkText: '極く',
      },
    });
    const buttons = choices(rootNode);
    assert.strictEqual(buttons.length, 4);
    assert.strictEqual(buttons.map(function (node) { return node.textContent; }).sort().join('\n'), slides[0].correct.concat(slides[0].distractors).sort().join('\n'));
    const label = find(rootNode, function (node) { return node.className === 'yifa-sense-label'; });
    const prompt = find(rootNode, function (node) { return String(node.className).split(/\s+/).indexOf('yifa-prompt') !== -1; });
    const instruction = find(rootNode, function (node) { return node.className === 'instruction'; });
    assert.strictEqual(label.textContent, '譯法');
    assert.strictEqual(prompt.textContent, slides[0].yifa_short);
    assert.strictEqual(instruction.textContent, PROMPT);
    assert.ok(statusText(rootNode).indexOf(TITLE) !== -1, statusText(rootNode));
    assert.ok(statusText(rootNode).indexOf('步驟 1/4') !== -1, statusText(rootNode));
    assert.ok(statusText(rootNode).indexOf('yifa_to_yue_example') === -1);
    assert.ok(!find(rootNode, function (node) { return node.tagName === 'AUDIO'; }));
    assert.ok(!find(rootNode, function (node) { return node.textContent === '播放'; }));
    const body = find(rootNode, function (node) { return node.className === 'quiz-body'; });
    let bodyText = '';
    walk(body, function (node) { if (node._text) bodyText += node._text; });
    assert.ok(bodyText.indexOf('極く') === -1, bodyText);
    assert.ok(bodyText.indexOf(slides[0].yifa_short) !== -1);
    const lines = QuizRunner.reportLines(quiz, {
      groupTitle: SENTENCE,
      groupSlug: 'goku-semai-roji',
      kind: 'chunk',
      chunkId: 1,
      chunkText: '極く',
    });
    const report = lines.map(function (line) { return line.value; }).join('\n');
    assert.strictEqual(lines[0].value, TITLE);
    assert.ok(report.indexOf('極く') === -1, report);
    assert.ok(report.indexOf(SENTENCE) === -1, report);
    assert.ok(report.indexOf('yifa_to_yue_example') === -1, report);

    const submit = submitButton(rootNode);
    const correctButton = buttons.filter(function (node) {
      return node.textContent === slides[0].correct[0];
    })[0];
    const otherCorrect = buttons.filter(function (node) {
      return node.textContent === slides[0].correct[1];
    })[0];
    const wrongButton = buttons.filter(function (node) {
      return node.textContent === slides[0].distractors[0];
    })[0];
    const optionText = buttons.map(function (node) { return node.textContent; }).join('\n');

    submit.click();
    assert.strictEqual(passed, 0);
    assert.strictEqual(feedback(rootNode).textContent, FAIL);
    assert.ok(statusText(rootNode).indexOf('步驟 1/4') !== -1);

    correctButton.click();
    assert.strictEqual(feedback(rootNode).textContent, '');
    submit.click();
    assert.strictEqual(passed, 0);
    assert.strictEqual(feedback(rootNode).textContent, FAIL);
    assert.ok(statusText(rootNode).indexOf('步驟 1/4') !== -1);
    buttons.forEach(function (node) {
      assert.ok(String(node.className).indexOf('correct') === -1);
      assert.ok(node.textContent.indexOf('正確') === -1);
    });
    assert.strictEqual(feedback(rootNode).textContent, FAIL);
    assert.strictEqual(buttons.map(function (node) { return node.textContent; }).join('\n'), optionText);

    wrongButton.click();
    submit.click();
    assert.strictEqual(passed, 0);
    assert.strictEqual(feedback(rootNode).textContent, FAIL);
    assert.ok(statusText(rootNode).indexOf('步驟 1/4') !== -1);

    otherCorrect.click();
    assert.strictEqual(passed, 0);
    assert.ok(statusText(rootNode).indexOf('步驟 1/4') !== -1);
    submit.click();
    assert.strictEqual(passed, 0);
    assert.strictEqual(feedback(rootNode).textContent, FAIL);

    wrongButton.click();
    assert.strictEqual(passed, 0);
    assert.ok(statusText(rootNode).indexOf('步驟 1/4') !== -1);
    submit.click();
    assert.strictEqual(passed, 0);
    assert.ok(statusText(rootNode).indexOf('步驟 2/4') !== -1, statusText(rootNode));
    const nextPrompt = find(rootNode, function (node) {
      return String(node.className).split(/\s+/).indexOf('yifa-prompt') !== -1;
    });
    assert.strictEqual(nextPrompt.textContent, slides[1].yifa_short);
  } finally {
    Math.random = previous;
  }
  assert.strictEqual(passed, 0);
  assert.ok(rootNode);
});

test('both drawn answers pass the page, and the last page finishes the quiz', function () {
  installDom();
  const quiz = loadQuiz('rojino');
  const previous = Math.random;
  Math.random = function () { return 0; };
  let passed = 0;
  let rootNode;
  const slides = QuizRunner.yifaToYueExampleSlides(quiz);
  try {
    rootNode = document.createElement('div');
    QuizRunner.run(quiz, rootNode, { onPass: function () { passed += 1; } });
    slides.forEach(function (slide, index) {
      const buttons = choices(rootNode);
      assert.strictEqual(buttons.length, 4, 'page ' + index);
      buttons.forEach(function (node) {
        if (slide.correct.indexOf(node.textContent) !== -1) node.click();
      });
      assert.strictEqual(passed, 0);
      submitButton(rootNode).click();
      if (index < slides.length - 1) {
        assert.strictEqual(passed, 0);
        assert.ok(statusText(rootNode).indexOf('步驟 ' + (index + 2) + '/' + slides.length) !== -1);
      }
    });
  } finally {
    Math.random = previous;
  }
  return new Promise(function (resolve) {
    setTimeout(function () {
      assert.strictEqual(passed, 1);
      assert.strictEqual(feedback(rootNode).textContent, '正確！');
      resolve();
    }, 450);
  });
});

function finish() {
  if (failed.length) {
    console.error(failed.length + ' failed');
    process.exit(1);
  }
  console.log('all yifa-to-yue-example tests passed');
}

runQueue().then(finish, function (err) {
  console.error(err && err.stack ? err.stack : err);
  process.exit(1);
});
