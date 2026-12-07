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
const PROMPT = '以下邊句例子啱';
const FAIL = '情況不對';
const TITLE = '譯法 → 揀返廣東話例子 (Q36)';
const CHUNKS = [
  ['goku', 1, '極く', 4, 'ecb1e56b8faa9233e11522e1b9bb805cb768e14dfa52cd51847ff2e8f1183552'],
  ['semai', 2, '狭い', 6, '7e7e41ac59c6b9a63d7908096b0ff208cf139d1e863261ffec17943c47bb9205'],
  ['rojino', 3, '路地の', 3, 'a1a729b83ecf3ac087c35d055799e01a170dcffe523c14774d6c261054faddc1'],
  ['okuni', 4, '奥に', 7, 'c4a8e76514beb7c7ceec8ec6e7477d62ebd78b5b0d44f6b5119c463f10e3e15f'],
  ['hissorito', 5, 'ひっそりと', 5, '4555bfdc902c8966d86ad2d6571419357d9e7a8d7282ba784458a67bac6046f0'],
  ['aru', 6, 'ある', 8, 'a25a9dde032fee39c1c44e503d01572ad538a3612e5ad9819db8cbeac02ef255'],
  ['misede', 7, '店で', 7, '44350109822a2fd688cbe503bab4e92db6dec2701463ba387d35c602ac0caa7a'],
  ['sukoshidemo', 8, '少しでも', 5, '4e1a883989584ac956acc2e15cfebd2e11f805142c7959240916dc196aa086d0'],
  ['kiwonukuto', 9, '気を抜くと', 5, '80e0f2c5a0f6bb1205f225ec8d4ed227576befdc70dd0fa328b30ca6d80f0918'],
  ['miotoshiteshimau', 10, '見落としてしまう', 4, '1fb68f44a640e3aa01ec1ba0a2743a5ad619e78dd88c031be5931fb1e437c07e'],
];

function loadQuiz(roman) {
  return JSON.parse(read('data/quizzes/yifa-to-yue-example-' + roman + '-v1.json'));
}

function optionHash(pages) {
  const lines = [];
  pages.forEach(function (page) {
    lines.push(page.tid + '\t' + page.yifa_short);
    page.correct_pool.forEach(function (item) {
      lines.push(item.id + '\t' + item.display_yue + '\t' + item.original_yue);
    });
    page.distractors.forEach(function (item) {
      lines.push(item.source_chunk + '\t' + item.source_eid + '\t' + item.source_yifa + '\t' + item.display_yue + '\t' + item.original_yue);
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
    assert.ok(quiz.question_title.indexOf('\u63c0') !== -1, roman);
    assert.strictEqual(quiz.question_title.indexOf('\u64bf'), -1, roman);
    assert.strictEqual(quiz.item_spec.prompt, PROMPT);
    assert.strictEqual(quiz.item_spec.learner_facing_prompt, PROMPT);
    assert.strictEqual(quiz.item_spec.prompt.indexOf('邊兩句'), -1);
    assert.strictEqual(quiz.item_spec.prompt.indexOf('場合'), -1);
    assert.strictEqual(quiz.item_spec.option_display_rule.field, 'display_yue');
    assert.strictEqual(quiz.item_spec.option_display_rule.do_not_show_cleaned_yue_to_learner, true);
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
      page.correct_pool.concat(page.distractors).forEach(function (item) {
        assert.strictEqual(String(item.display_yue).split('____').length - 1, 1, page.tid + ' ' + (item.id || item.source_eid));
        assert.strictEqual(item.blank_occurrences, 1);
        assert.strictEqual(item.display_yue.indexOf('＿'), -1);
        assert.notStrictEqual(item.display_yue, item.cleaned_yue);
        assert.notStrictEqual(item.display_yue, item.original_yue);
        assert.notStrictEqual(item.cleaned_yue, '');
        assert.notStrictEqual(item.cleaned_yue, item.original_yue);
        assert.ok(raw.indexOf(item.display_yue) !== -1);
        assert.ok(raw.indexOf(item.original_yue) !== -1);
        assert.ok(raw.indexOf(item.cleaned_yue) !== -1);
        assert.ok(!/[\u3040-\u30ff]/.test(item.display_yue), item.display_yue);
        assert.strictEqual(String(item.display_yue).indexOf('\u92ea'), -1);
        assert.strictEqual(String(item.original_yue).indexOf('\u92ea'), -1);
        assert.strictEqual(String(page.yifa_short).indexOf('\u92ea'), -1);
      });
      page.distractors.forEach(function (item) {
        assert.notStrictEqual(item.source_chunk, text, page.tid);
        assert.ok(item.source_eid);
        assert.ok(item.source_yifa);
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
  assert.strictEqual(QuizRunner.YUE_EXAMPLE_PROMPT, PROMPT);
  assert.strictEqual(read('js/quiz-runner.js').indexOf('撿'), -1);
  assert.strictEqual(read('js/quiz-runner.js').indexOf('\u64bf'), -1);
  assert.ok(read('js/group.js').indexOf(TITLE) !== -1);
  const gokuDisplay = '條路行到後段變得____窄，兩個人迎面行過都要側身。';
  const gokuOriginal = '條路行到後段變得極窄，兩個人迎面行過都要側身。';
  const oldOriginal = '條路去到後段變得極窄，兩個人打對面行過都要側身先過到。';
  const goku = loadQuiz('goku');
  const kept = goku.pages.some(function (page) {
    return page.correct_pool.some(function (item) {
      return item.display_yue === gokuDisplay && item.original_yue === gokuOriginal;
    });
  });
  assert.strictEqual(kept, true);
  assert.strictEqual(read('data/quizzes/yifa-to-yue-example-goku-v1.json').indexOf(oldOriginal), -1);
});

test('inherited residuals stay, and the three aligned source_yifa locks are unchanged', function () {
  const rojino = loadQuiz('rojino');
  const alley = rojino.pages.filter(function (page) { return page.tid === 'S1-T3'; })[0];
  const nonAlley = alley.distractors.filter(function (item) {
    return item.source_chunk === '極く' && item.source_eid === 'S1-T4-E3';
  })[0];
  assert.ok(nonAlley);
  assert.strictEqual(nonAlley.source_yifa, '非常');
  assert.strictEqual(nonAlley.display_yue, '大家會有呢個反應其實____自然，唔需要太介意。');

  const okuni = loadQuiz('okuni');
  const inward = okuni.pages.filter(function (page) { return page.tid === 'S2-T2'; })[0];
  const skippedFine = inward.distractors.filter(function (item) {
    return item.source_chunk === '狭い' && item.source_eid === 'S2-T2-E2';
  })[0];
  assert.ok(skippedFine);
  assert.strictEqual(skippedFine.source_yifa, '細');
  assert.strictEqual(skippedFine.display_yue, '本地設計界個圈子其實好____，兜兜轉轉大家總會識得同一個人。');

  const misede = loadQuiz('misede');
  const shop = misede.pages.filter(function (page) { return page.tid === 'S2-T2'; })[0];
  const eye = shop.distractors.filter(function (item) { return item.source_eid === 'S3-T2-E2'; })[0];
  assert.strictEqual(eye.source_chunk, '奥に');
  assert.strictEqual(eye.source_yifa, '…深處');
  assert.deepStrictEqual([...eye.source_yifa].map(function (ch) { return ch.codePointAt(0); }), [0x2026, 0x6df1, 0x8655]);
  assert.strictEqual(eye.display_yue, '佢笑住講冇事，但對眼____明顯藏住一絲疲態。');

  const kiwo = loadQuiz('kiwonukuto');
  const cavePage = kiwo.pages.filter(function (page) { return page.tid === 'S1-T3'; })[0];
  const cave = cavePage.distractors.filter(function (item) { return item.source_eid === 'S1-T1-E2'; })[0];
  assert.strictEqual(cave.source_chunk, '奥に');
  assert.strictEqual(cave.source_yifa, '…深處');
  assert.strictEqual(cave.display_yue, '石灰岩洞____長滿鐘乳石，入面氣溫比出面涼成五六度。');

  const tailorPage = kiwo.pages.filter(function (page) { return page.tid === 'S1-T2'; })[0];
  const tailor = tailorPage.distractors.filter(function (item) { return item.source_eid === 'S2-T1-E3'; })[0];
  assert.strictEqual(tailor.source_chunk, '店で');
  assert.strictEqual(tailor.source_yifa, '係一間…舖，');
  assert.ok([...tailor.source_yifa].some(function (ch) { return ch.codePointAt(0) === 0x8216; }));
  assert.ok(![...tailor.source_yifa].some(function (ch) { return ch.codePointAt(0) === 0x92ea; }));
  assert.strictEqual(tailor.display_yue, '嗰度____由度身到起貨大概要等三個禮拜。');
});

test('each attempt draws two of three and can leave any one of the pool out', function () {
  const quiz = loadQuiz('goku');
  const page = quiz.pages[0];
  const pool = page.correct_pool.map(function (item) { return item.display_yue; });
  const distractors = page.distractors.map(function (item) { return item.display_yue; });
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
      assert.deepStrictEqual(slide.distractors, source.distractors.map(function (item) { return item.display_yue; }));
      const texts = slide.correct.concat(slide.distractors);
      assert.strictEqual(new Set(texts).size, 4);
      source.correct_pool.concat(source.distractors).forEach(function (item) {
        assert.ok(texts.indexOf(item.original_yue) === -1);
        assert.ok(texts.indexOf(item.cleaned_yue) === -1);
      });
      texts.forEach(function (text) {
        assert.strictEqual(text.split('____').length - 1, 1, text);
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
