/**
 * Q38 譯法格 → Memory Palace for 極く on the test site.
 * One quiz is registered beside pronunciation-contrast-aru-v1.
 *   node test/yifa-grid-palace.test.js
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

const QUIZ_ID = 'q38-goku-yifa-grid-palace-v1';
const SENTENCE = '極く狭い路地の奥にひっそりとある店で、少しでも気を抜くと見落としてしまう。';
const ORDER = ['S1-T3', 'S1-T1', 'S1-T2', 'S1-T4'];
const SHORTS = { 'S1-T3': '極其', 'S1-T1': '極之', 'S1-T2': '極', 'S1-T4': '非常' };

function loadQuiz() {
  return JSON.parse(read('data/quizzes/' + QUIZ_ID + '.json'));
}

function installStorage() {
  const mem = {};
  global.localStorage = {
    getItem: function (key) {
      return Object.prototype.hasOwnProperty.call(mem, key) ? mem[key] : null;
    },
    setItem: function (key, value) { mem[key] = String(value); },
    removeItem: function (key) { delete mem[key]; },
  };
  return mem;
}

function savedPasses() {
  const raw = global.localStorage.getItem(QuizRunner.PALACE_STORAGE_KEY);
  if (!raw) return null;
  return JSON.parse(raw)[QUIZ_ID].passes;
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
    child.parentNode = this;
    this.children.push(child);
    return child;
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

function cells(rootNode) {
  return findAll(rootNode, function (node) {
    return String(node.className).split(/\s+/).indexOf('palace-cell') !== -1;
  });
}

function byRole(rootNode, role) {
  return cells(rootNode).filter(function (node) {
    return node.getAttribute('data-role') === role;
  });
}

test('極く palace is registered beside ある and keeps the fixed grid', function () {
  installStorage();
  const quiz = loadQuiz();
  const manifest = JSON.parse(read('data/manifest.json'));
  const schedule = JSON.parse(read('data/schedule.json'));
  const groups = JSON.parse(read('data/groups.json'));
  assert.strictEqual(quiz.quiz_id, QUIZ_ID);
  assert.strictEqual(quiz.objective, QuizRunner.PALACE_OBJECTIVE);
  assert.strictEqual(quiz.official_objective_id, null);
  assert.strictEqual(quiz.question_title, QuizRunner.PALACE_STEP_LABEL);
  assert.strictEqual(quiz.s1.target, '極く');
  assert.strictEqual(quiz.s1.prompt, QuizRunner.PALACE_PROMPT);
  assert.strictEqual(quiz.s1.fail_message, QuizRunner.PALACE_FAIL_MESSAGE);
  assert.strictEqual(quiz.color, '#E53935');
  assert.strictEqual(quiz.layout_seed, 2026120918);
  assert.strictEqual(quiz.grid.cols, 3);
  assert.strictEqual(quiz.grid.rows, 5);
  assert.strictEqual(quiz.fixed_grid_layout.length, 15);
  assert.strictEqual(quiz.chunk.id, 1);
  assert.strictEqual(quiz.chunk.text, '極く');
  assert.strictEqual(quiz.sentence, SENTENCE);
  assert.deepStrictEqual(quiz.unlock_order.map(function (row) { return row.tid; }), ORDER);
  assert.deepStrictEqual(quiz.pass_paths, [
    ['s1', 'q36'],
    ['s1', 'q36', 'q37'],
    ['s1', 'q37'],
  ]);
  const own = quiz.fixed_grid_layout.filter(function (cell) { return cell.role === 'own_yifa'; });
  assert.deepStrictEqual(own.map(function (cell) {
    return cell.cell_index + ':' + cell.yifa_short + ':' + cell.unlock_index;
  }), ['1:極其:1', '5:極之:2', '9:極:3', '14:非常:4']);
  assert.strictEqual(quiz.distractor_pool.length, 52);
  const ownShorts = QuizRunner.palaceOwnShorts(quiz);
  quiz.distractor_pool.forEach(function (item) {
    assert.notStrictEqual(item.chunk, '極く');
    assert.ok(ownShorts.indexOf(item.yifa_short) === -1, item.yifa_short);
    assert.notStrictEqual(item.yifa_short, '好');
  });
  ORDER.forEach(function (tid) {
    const pack = quiz.embeds[tid];
    assert.strictEqual(pack.yifa_short, SHORTS[tid]);
    assert.strictEqual(pack.q36.correct_pool.length, 3);
    assert.ok(pack.q36.distractor_pool.length >= 3);
    assert.strictEqual(pack.q37.correct_pool.length, 3);
    assert.strictEqual(pack.q37.distractor_pool.length, 4);
    assert.strictEqual(pack.q37.learner_surface.show_yifa_short, false);
    pack.q36.correct_pool.forEach(function (item) {
      assert.ok(item.display_yue.indexOf('____') !== -1, item.id);
    });
    pack.q37.correct_pool.forEach(function (item) {
      assert.ok(item.mixed_sentence.indexOf('極く') !== -1, item.id);
      assert.strictEqual(item.mixed_sentence.indexOf('____'), -1);
    });
  });
  const ids = manifest.quizzes.map(function (meta) { return meta.quiz_id; });
  assert.deepStrictEqual(ids, [QUIZ_ID, 'pronunciation-contrast-aru-v1']);
  const meta = manifest.quizzes[0];
  assert.strictEqual(meta.objective, 'yifa_grid_memory_palace');
  assert.strictEqual(meta.chunk_id, 1);
  assert.strictEqual(meta.file, 'data/quizzes/' + QUIZ_ID + '.json');
  assert.strictEqual(meta.sentence, groups.groups[0].sentence);
  assert.ok(fs.existsSync(path.join(root, 'data/quizzes/pronunciation-contrast-aru-v1.json')));
  assert.deepStrictEqual(schedule.chunk_schedule.yifa_grid_memory_palace, ['T01']);
  assert.ok(!schedule.passage_schedule.yifa_grid_memory_palace);
  assert.ok(!schedule.sentence_schedule.yifa_grid_memory_palace);
  const groupJs = read('js/group.js');
  assert.ok(groupJs.indexOf("item.meta.objective === 'yifa_grid_memory_palace') return;") !== -1);
  assert.ok(groupJs.indexOf('Progress.markPassed(item.meta.quiz_id, item.dueStages, nowIso)') !== -1);
  assert.ok(groupJs.indexOf(QuizRunner.PALACE_STEP_LABEL) !== -1);
  assert.ok(read('group.html').indexOf('js/quiz-runner.js?v=20261209q38scatter') !== -1);
  assert.ok(read('group.html').indexOf('css/app.css?v=20261209q38scatter') !== -1);
  assert.ok(/\.palace-cell \{[^}]*font-size:\s*1\.25rem/.test(read('css/app.css')));
  assert.strictEqual(QuizRunner.PALACE_STORAGE_KEY, 'website-manager-q38-palace-v1-test');
});

test('each pass follows S1 then the locked embed path, and distractors exclude 極く', function () {
  installStorage();
  const quiz = loadQuiz();
  const own = QuizRunner.palaceOwnShorts(quiz);
  let seenDifferent = false;
  let previous = null;
  ORDER.forEach(function (tid) {
    [1, 2, 3].forEach(function (passNumber) {
      const run = QuizRunner.buildPalaceRun(quiz);
      assert.strictEqual(run.mode, 'unlock');
      assert.strictEqual(run.tid, tid);
      assert.strictEqual(run.passNumber, passNumber);
      const types = run.slides.map(function (slide) { return slide.type; });
      if (passNumber === 1) assert.deepStrictEqual(types, ['yifa_grid_palace', 'yifa_yue_example']);
      if (passNumber === 2) {
        assert.deepStrictEqual(types, ['yifa_grid_palace', 'yifa_yue_example', 'yifa_mixed_pick']);
      }
      if (passNumber === 3) assert.deepStrictEqual(types, ['yifa_grid_palace', 'yifa_mixed_pick']);
      const grid = run.slides[0];
      assert.strictEqual(grid.target, '極く');
      assert.strictEqual(grid.prompt, '以下邊個係啱嘅譯法？');
      assert.strictEqual(grid.fail_message, '情況不對');
      assert.strictEqual(grid.color, '#E53935');
      assert.strictEqual(grid.review, false);
      assert.strictEqual(grid.cells.length, 15);
      const current = grid.cells.filter(function (cell) { return cell.role === 'current'; });
      assert.strictEqual(current.length, 1);
      assert.strictEqual(current[0].text, SHORTS[tid]);
      assert.strictEqual(current[0].colored, false);
      assert.strictEqual(current[0].pressable, true);
      assert.strictEqual(grid.correct_index, current[0].index);
      const locked = grid.cells.filter(function (cell) { return cell.role === 'locked'; });
      assert.strictEqual(locked.length, ORDER.indexOf(tid));
      locked.forEach(function (cell) {
        assert.strictEqual(cell.colored, true);
        assert.strictEqual(cell.pressable, false);
        assert.strictEqual(cell.text, SHORTS[cell.tid]);
      });
      const reserved = grid.cells.filter(function (cell) { return cell.role === 'reserved'; });
      assert.strictEqual(reserved.length, 4 - ORDER.indexOf(tid) - 1);
      reserved.forEach(function (cell) {
        assert.strictEqual(cell.text, '');
        assert.strictEqual(cell.pressable, false);
        assert.strictEqual(cell.colored, false);
      });
      const distractors = grid.cells.filter(function (cell) { return cell.role === 'distractor'; });
      assert.strictEqual(distractors.length, 11);
      distractors.forEach(function (cell) {
        assert.ok(cell.text);
        assert.strictEqual(cell.pressable, true);
        assert.strictEqual(cell.colored, false);
        assert.ok(own.indexOf(cell.text) === -1, cell.text);
        assert.notStrictEqual(cell.text, '好');
      });
      const joined = distractors.map(function (cell) { return cell.text; }).join('\n');
      if (previous != null && previous !== joined) seenDifferent = true;
      previous = joined;
      run.slides.slice(1).forEach(function (slide) {
        assert.strictEqual(slide.tid, tid);
        assert.ok(slide.draw_k >= 1 && slide.draw_k <= 3);
        assert.strictEqual(slide.correct.length, slide.draw_k);
        assert.strictEqual(slide.distractors.length, 4 - slide.draw_k);
        assert.strictEqual(slide.fail_message, '情況不對');
        if (slide.type === 'yifa_yue_example') {
          assert.strictEqual(slide.show_yifa_short, true);
          assert.strictEqual(slide.yifa_short, SHORTS[tid]);
          assert.strictEqual(slide.instruction, '以下邊句例子啱');
          slide.correct.concat(slide.distractors).forEach(function (line) {
            assert.ok(String(line).indexOf('____') !== -1);
          });
        }
        if (slide.type === 'yifa_mixed_pick') {
          assert.strictEqual(slide.show_yifa_short, false);
          assert.strictEqual(slide.yifa_short, '');
          assert.strictEqual(slide.label, '');
          assert.strictEqual(slide.instruction, '以下邊個正確');
          slide.correct.concat(slide.distractors).forEach(function (line) {
            assert.strictEqual(String(line).indexOf('____'), -1);
            assert.ok(String(line).indexOf('極く') !== -1);
          });
        }
      });
      run.commit();
    });
  });
  assert.ok(seenDifferent, 'distractor seats should be redrawn across S1 appearances');
  const done = QuizRunner.buildPalaceRun(quiz);
  assert.strictEqual(done.mode, 'review');
  assert.strictEqual(done.slides[0].review, true);
  assert.strictEqual(done.slides[0].correct_index, null);
  const shown = done.slides[0].cells.filter(function (cell) { return cell.text; });
  assert.strictEqual(shown.length, 4);
  shown.forEach(function (cell) {
    assert.strictEqual(cell.role, 'locked');
    assert.strictEqual(cell.colored, true);
    assert.strictEqual(cell.pressable, false);
  });
  done.slides[0].cells.filter(function (cell) { return !cell.text; }).forEach(function (cell) {
    assert.strictEqual(cell.pressable, false);
    assert.strictEqual(cell.colored, false);
  });
  assert.strictEqual(done.slides.length, 2);
  assert.ok(done.slides[1].type === 'yifa_yue_example' || done.slides[1].type === 'yifa_mixed_pick');
  assert.ok(ORDER.indexOf(done.slides[1].tid) !== -1);
  const before = savedPasses();
  done.commit();
  assert.deepStrictEqual(savedPasses(), before);
  ORDER.forEach(function (tid) { assert.strictEqual(before[tid], 3); });
});

test('a short distractor pool may repeat and still excludes this chunk', function () {
  const labels = QuizRunner.samplePalaceDistractors(['甲', '乙'], 5);
  assert.strictEqual(labels.length, 5);
  labels.forEach(function (label) {
    assert.ok(label === '甲' || label === '乙');
  });
  const counts = { 甲: 0, 乙: 0 };
  labels.forEach(function (label) { counts[label] += 1; });
  assert.ok(counts['甲'] >= 1 && counts['乙'] >= 1);
  assert.ok(counts['甲'] > 1 || counts['乙'] > 1);
});

test('a wrong tap stays, does not color the answer, and a full clear stores one pass', function () {
  installStorage();
  installDom();
  const quiz = loadQuiz();
  const previousRandom = Math.random;
  Math.random = function () { return 0.1; };
  const preview = QuizRunner.buildPalaceRun(quiz);
  const q36 = preview.slides[1];
  assert.strictEqual(q36.type, 'yifa_yue_example');
  const rootNode = document.createElement('div');
  let passed = 0;
  QuizRunner.run(quiz, rootNode, { onPass: function () { passed += 1; } });
  const status = findAll(rootNode, function (node) {
    return String(node.className).split(/\s+/).indexOf('quiz-status') !== -1;
  })[0];
  assert.ok(status.textContent.indexOf('譯法格 → Memory Palace') !== -1);
  assert.strictEqual(status.textContent.indexOf('yifa_grid_memory_palace'), -1);
  const target = findAll(rootNode, function (node) {
    return String(node.className).split(/\s+/).indexOf('palace-target') !== -1;
  })[0];
  assert.strictEqual(target.textContent, '極く');
  assert.strictEqual(byRole(rootNode, 'current').length, 1);
  assert.strictEqual(byRole(rootNode, 'current')[0].textContent, '極其');
  assert.strictEqual(byRole(rootNode, 'current')[0].className.indexOf('colored'), -1);
  assert.strictEqual(byRole(rootNode, 'distractor').length, 11);
  byRole(rootNode, 'distractor')[0].click();
  const feedback = findAll(rootNode, function (node) {
    return String(node.className).split(/\s+/).indexOf('quiz-feedback') !== -1;
  })[0];
  assert.strictEqual(feedback.textContent, '情況不對');
  assert.strictEqual(passed, 0);
  assert.strictEqual(savedPasses(), null);
  assert.strictEqual(byRole(rootNode, 'current')[0].className.indexOf('colored'), -1);
  byRole(rootNode, 'current')[0].click();
  assert.ok(byRole(rootNode, 'current')[0].className.indexOf('colored') !== -1);
  return new Promise(function (resolve) {
    setTimeout(function () {
      assert.strictEqual(passed, 0);
      const choices = findAll(rootNode, function (node) {
        return node.tagName === 'BUTTON' && String(node.className).split(/\s+/).indexOf('choice') !== -1;
      });
      assert.strictEqual(choices.length, 4);
      const page = choices.map(function (node) { return node.textContent; }).join('\n');
      assert.ok(page.indexOf('以下邊句例子啱') === -1);
      const prompt = findAll(rootNode, function (node) {
        return node.textContent === '極其';
      });
      assert.ok(prompt.length >= 1);
      const instruction = findAll(rootNode, function (node) {
        return node.textContent === '以下邊句例子啱';
      });
      assert.strictEqual(instruction.length, 1);
      choices[0].click();
      findAll(rootNode, function (node) {
        return node.tagName === 'BUTTON' && String(node.className).indexOf('yue-example-submit') !== -1;
      })[0].click();
      assert.strictEqual(feedback.textContent, '情況不對');
      assert.strictEqual(savedPasses(), null);
      choices.forEach(function (node) {
        const selected = String(node.className).split(/\s+/).indexOf('selected') !== -1;
        const wanted = q36.correct.indexOf(node.textContent) !== -1;
        if (selected !== wanted) node.click();
      });
      findAll(rootNode, function (node) {
        return node.tagName === 'BUTTON' && String(node.className).indexOf('yue-example-submit') !== -1;
      })[0].click();
      setTimeout(function () {
        assert.strictEqual(passed, 1);
        assert.strictEqual(savedPasses()['S1-T3'], 1);
        assert.strictEqual(savedPasses()['S1-T1'], 0);
        const again = QuizRunner.buildPalaceRun(quiz);
        assert.strictEqual(again.passNumber, 2);
        assert.strictEqual(again.slides.map(function (slide) { return slide.type; }).join(','),
          'yifa_grid_palace,yifa_yue_example,yifa_mixed_pick');
        assert.strictEqual(again.slides[0].cells.filter(function (cell) {
          return cell.role === 'current';
        })[0].colored, false);
        Math.random = previousRandom;
        resolve();
      }, QuizRunner.PALACE_ADVANCE_MS + 80);
    }, QuizRunner.PALACE_ADVANCE_MS + 80);
  });
});

test('after every 譯法 is locked, S1 is display-only and still offers one review embed', function () {
  installStorage();
  installDom();
  const quiz = loadQuiz();
  const passes = {};
  ORDER.forEach(function (tid) { passes[tid] = 3; });
  QuizRunner.writePalaceState(quiz, { passes: passes });
  const rootNode = document.createElement('div');
  let passed = 0;
  QuizRunner.run(quiz, rootNode, { onPass: function () { passed += 1; } });
  assert.strictEqual(byRole(rootNode, 'current').length, 0);
  assert.strictEqual(byRole(rootNode, 'distractor').length, 0);
  assert.strictEqual(byRole(rootNode, 'locked').length, 4);
  byRole(rootNode, 'locked').forEach(function (node) {
    assert.ok(node.className.indexOf('colored') !== -1);
    assert.strictEqual(node.tagName, 'DIV');
    assert.ok(node.textContent);
  });
  const blanks = cells(rootNode).filter(function (node) { return !node.textContent; });
  assert.strictEqual(blanks.length, 11);
  blanks.forEach(function (node) { assert.strictEqual(node.tagName, 'DIV'); });
  const next = findAll(rootNode, function (node) {
    return node.tagName === 'BUTTON' && node.textContent === '下一題';
  })[0];
  assert.ok(next);
  next.click();
  const instruction = findAll(rootNode, function (node) {
    return node.textContent === '以下邊句例子啱' || node.textContent === '以下邊個正確';
  });
  assert.strictEqual(instruction.length, 1);
  assert.strictEqual(passed, 0);
  assert.deepStrictEqual(savedPasses(), passes);
});

function finish() {
  if (failed.length) {
    console.error(failed.length + ' failed');
    process.exit(1);
  }
  console.log('all yifa-grid-palace tests passed');
}

runQueue().then(finish, function (err) {
  console.error(err && err.stack ? err.stack : err);
  process.exit(1);
});
