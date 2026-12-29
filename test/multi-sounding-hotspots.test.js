/**
 * Sounding-object quizzes can keep one old hotspot, or store several
 * separate polygons. Old single-box Q55/Q57/Q60/Q61 stay as they are.
 *   node test/multi-sounding-hotspots.test.js
 */
'use strict';

const assert = require('assert');
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const QuizRunner = require(path.join(root, 'js/quiz-runner.js'));
const Q60 = require(path.join(root, 'js/q60.js'));
const Q61 = require(path.join(root, 'js/q61.js'));

function read(rel) {
  return fs.readFileSync(path.join(root, rel), 'utf8');
}

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

const Q57 = JSON.parse(read('data/quizzes/q57-goku-combined-image-to-sounding-object-v1.json'));
const Q55 = JSON.parse(read('data/quizzes/q55-goku-combined-image-to-sounding-short-bubbles-v1.json'));
const Q60_QUIZ = JSON.parse(read('data/quizzes/q60-goku-yifa-to-sounding-object-v1.json'));
const Q61_QUIZ = JSON.parse(read('data/quizzes/q61-goku-sounding-object-to-speaking-v1.json'));
const BBQ_Q57 = JSON.parse(read('data/quizzes/q57-bbq-combined-image-to-sounding-object-v1.json'));
const TADANO_Q57 = JSON.parse(read('data/quizzes/q57-tadano-combined-image-to-sounding-object-v1.json'));

const GO = { left: 52.33, top: 5.73, width: 38.37, height: 93.75 };

const BOX_A = {
  part: 'left',
  label: 'left object',
  points_pct: [[10, 10], [40, 10], [40, 40], [10, 40]],
};
const BOX_B = {
  part: 'right',
  label: 'right object',
  points_pct: [[60, 60], [90, 60], [90, 90], [60, 90]],
};
const BOX_BACK = {
  part: 'back',
  label: 'underneath',
  z: 1,
  points_pct: [[10, 10], [50, 10], [50, 50], [10, 50]],
};
const BOX_FRONT = {
  part: 'front',
  label: 'in front',
  z: 2,
  points_pct: [[30, 30], [70, 30], [70, 70], [30, 70]],
};

function multiHotspot(polygons) {
  return {
    type: 'multi_polygon',
    polygons: polygons,
  };
}

function installDom() {
  const timers = [];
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
    if (name === 'class') this.className = this.attributes[name];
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
  Node.prototype.click = function () {
    (this.listeners.click || []).slice().forEach(function (fn) {
      fn({ type: 'click', preventDefault: function () {} });
    });
  };
  global.document = {
    createElement: function (tag) { return new Node(tag); },
    createElementNS: function (_ns, tag) { return new Node(tag); },
    body: new Node('body'),
  };
  global.setTimeout = function (fn, ms) {
    const item = { fn: fn, ms: ms, cleared: false };
    timers.push(item);
    return item;
  };
  global.clearTimeout = function (id) {
    if (id) id.cleared = true;
  };
  global.__multiHotspotTimers = timers;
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

function tap(img, x, y) {
  (img.listeners.click || []).slice().forEach(function (fn) {
    fn({ clientX: x, clientY: y, preventDefault: function () {} });
  });
}

function selectedBoxes(host) {
  return findAll(host, function (node) {
    return node.className && String(node.className).indexOf('hotspot-selected') !== -1;
  });
}

function previewBoxes(host, classPart) {
  return findAll(host, function (node) {
    return node.className && String(node.className).indexOf(classPart) !== -1;
  });
}

function nextButton(host, label) {
  return find(host, function (node) {
    return node.tagName === 'BUTTON' && node._text === label;
  });
}

function mountQ57(quiz) {
  installDom();
  const host = document.createElement('div');
  const passed = { n: 0 };
  QuizRunner.run(quiz, host, {
    context: { groupTitle: quiz.sentence || '', kind: 'chunk', chunkId: 1, chunkText: '極く' },
    onPass: function () { passed.n += 1; },
  });
  const img = find(host, function (node) { return node.tagName === 'IMG'; });
  return { host: host, img: img, passed: passed };
}

function mountQ60(quiz) {
  installDom();
  const host = document.createElement('div');
  const passed = { n: 0 };
  Q60.run(quiz, host, { onPass: function () { passed.n += 1; } });
  const remember = find(host, function (node) {
    return node.tagName === 'BUTTON' && node._text === '我已經記住咗';
  });
  remember.click();
  const img = find(host, function (node) { return node.tagName === 'IMG'; });
  return { host: host, img: img, passed: passed };
}

function mountQ55(quiz) {
  installDom();
  const host = document.createElement('div');
  QuizRunner.run(quiz, host, {
    context: { groupTitle: quiz.sentence || '', kind: 'chunk', chunkId: 1, chunkText: '極く' },
  });
  return { host: host };
}

function mountQ61(quiz) {
  installDom();
  const host = document.createElement('div');
  Q61.run(quiz, host, {});
  return { host: host };
}

function q57Multi(polygons) {
  const quiz = clone(Q57);
  quiz.hotspot = multiHotspot(polygons);
  return quiz;
}

function q60Multi(polygons) {
  const quiz = clone(Q60_QUIZ);
  quiz.hotspot = multiHotspot(polygons);
  return quiz;
}

function q55Multi(polygons) {
  const quiz = clone(Q55);
  quiz.slides[0].hotspot = multiHotspot(polygons);
  return quiz;
}

function q61Multi(polygons) {
  const quiz = clone(Q61_QUIZ);
  quiz.hotspot = multiHotspot(polygons);
  if (quiz.slides && quiz.slides[0]) quiz.slides[0].hotspot = multiHotspot(polygons);
  return quiz;
}

assert.strictEqual(Q57.hotspot.left, GO.left);
assert.strictEqual(Q57.hotspot.width, GO.width);
assert.ok(!Q57.hotspot.polygons);
assert.strictEqual(BBQ_Q57.hotspot.type, 'multi_polygon');
assert.strictEqual(BBQ_Q57.hotspot.polygons.length, 3);
assert.ok(TADANO_Q57.hotspot);
assert.ok(!TADANO_Q57.hotspot.polygons);

const boxes = QuizRunner.copySoundingHotspots({ hotspot: multiHotspot([BOX_A, BOX_B]) }, null);
assert.strictEqual(boxes.length, 2);
assert.strictEqual(boxes[0].part, 'left');
assert.deepStrictEqual(boxes[0].points[0], [10, 10]);
assert.strictEqual(QuizRunner.copySoundingHotspots(Q57, null).length, 1);
assert.strictEqual(QuizRunner.copyHotspot(Q57.hotspot).left, GO.left);

const overlapHit = QuizRunner.frontSoundingBoxAt(
  { x: 40, y: 40 },
  QuizRunner.copySoundingHotspots({ hotspot: multiHotspot([BOX_BACK, BOX_FRONT]) }, null)
);
assert.strictEqual(overlapHit.part, 'front');
const underOnly = QuizRunner.frontSoundingBoxAt(
  { x: 15, y: 15 },
  QuizRunner.copySoundingHotspots({ hotspot: multiHotspot([BOX_BACK, BOX_FRONT]) }, null)
);
assert.strictEqual(underOnly.part, 'back');
console.log('ok  multi_polygon form is read, and old single hotspots stay one box');

const q57single = mountQ57(Q57);
tap(q57single.img, 77.035, 27.605);
assert.strictEqual(selectedBoxes(q57single.host).length, 1);
assert.ok(nextButton(q57single.host, '下一題'));
assert.strictEqual(q57single.passed.n, 0);
nextButton(q57single.host, '下一題').click();
assert.strictEqual(q57single.passed.n, 1);
console.log('ok  old single-box Q57 still completes on one correct tap');

const q60single = mountQ60(Q60_QUIZ);
tap(q60single.img, 77.035, 27.605);
assert.strictEqual(selectedBoxes(q60single.host).length, 1);
assert.ok(nextButton(q60single.host, '下一題'));
nextButton(q60single.host, '下一題').click();
assert.strictEqual(q60single.passed.n, 1);
console.log('ok  old single-box Q60 still completes on one correct tap');

const q57multi = mountQ57(q57Multi([BOX_A, BOX_B]));
tap(q57multi.img, 25, 25);
assert.strictEqual(selectedBoxes(q57multi.host).length, 1);
assert.strictEqual(nextButton(q57multi.host, '下一題'), null);
assert.strictEqual(q57multi.passed.n, 0);
tap(q57multi.img, 25, 25);
assert.strictEqual(selectedBoxes(q57multi.host).length, 1);
assert.strictEqual(nextButton(q57multi.host, '下一題'), null);
tap(q57multi.img, 75, 75);
assert.strictEqual(selectedBoxes(q57multi.host).length, 2);
assert.ok(nextButton(q57multi.host, '下一題'));
nextButton(q57multi.host, '下一題').click();
assert.strictEqual(q57multi.passed.n, 1);
console.log('ok  multi-box Q57 stays incomplete until every sounding box is tapped');

const q60multi = mountQ60(q60Multi([BOX_A, BOX_B]));
tap(q60multi.img, 25, 25);
assert.strictEqual(selectedBoxes(q60multi.host).length, 1);
assert.strictEqual(nextButton(q60multi.host, '下一題'), null);
tap(q60multi.img, 5, 5);
assert.strictEqual(selectedBoxes(q60multi.host).length, 1);
assert.strictEqual(nextButton(q60multi.host, '下一題'), null);
(global.__multiHotspotTimers || []).forEach(function (item) {
  if (!item.cleared) {
    item.cleared = true;
    item.fn();
  }
});
assert.strictEqual(selectedBoxes(q60multi.host).length, 1);
tap(q60multi.img, 75, 75);
assert.strictEqual(selectedBoxes(q60multi.host).length, 2);
assert.ok(nextButton(q60multi.host, '下一題'));
console.log('ok  multi-box Q60 keeps tapped boxes marked and waits for the rest');

const q57overlap = mountQ57(q57Multi([BOX_BACK, BOX_FRONT]));
tap(q57overlap.img, 40, 40);
assert.strictEqual(selectedBoxes(q57overlap.host).length, 1);
assert.strictEqual(nextButton(q57overlap.host, '下一題'), null);
tap(q57overlap.img, 40, 40);
assert.strictEqual(selectedBoxes(q57overlap.host).length, 1);
tap(q57overlap.img, 15, 15);
assert.strictEqual(selectedBoxes(q57overlap.host).length, 2);
assert.ok(nextButton(q57overlap.host, '下一題'));
console.log('ok  overlap tap counts for the front sounding box, not the one underneath');

const q60overlapBoxes = Q60.quizSoundingBoxes(q60Multi([BOX_BACK, BOX_FRONT]));
assert.strictEqual(Q60.frontSoundingBoxAt({ x: 40, y: 40 }, q60overlapBoxes).id, 'front');
assert.strictEqual(Q60.frontSoundingBoxAt({ x: 15, y: 15 }, q60overlapBoxes).id, 'back');
console.log('ok  Q60 overlap uses the front box');

const q55single = mountQ55(Q55);
assert.strictEqual(previewBoxes(q55single.host, 'q43-hotspot').length, 1);
const q55one = previewBoxes(q55single.host, 'q43-hotspot')[0];
assert.strictEqual(q55one.style.left, '52.33%');
assert.strictEqual(q55one.style.width, '38.37%');
console.log('ok  Q55 preview still draws the single sounding box');

const q55many = mountQ55(q55Multi([BOX_A, BOX_B]));
assert.strictEqual(previewBoxes(q55many.host, 'q43-hotspot').length, 2);
console.log('ok  Q55 preview draws every sounding box when several are stored');

const q61single = mountQ61(Q61_QUIZ);
assert.strictEqual(previewBoxes(q61single.host, 'q61-hotspot').length, 1);
const q61one = previewBoxes(q61single.host, 'q61-hotspot')[0];
assert.strictEqual(q61one.style.left, '52.33%');
console.log('ok  Q61 preview still draws the single sounding box');

const q61many = mountQ61(q61Multi([BOX_A, BOX_B]));
assert.strictEqual(previewBoxes(q61many.host, 'q61-hotspot').length, 2);
console.log('ok  Q61 preview draws every sounding box when several are stored');

const prepared = QuizRunner.combinedSoundingBubbleSlides(q55Multi([BOX_A, BOX_B]));
assert.strictEqual(prepared[0].hotspots.length, 2);
const q57slides = QuizRunner.combinedSoundingObjectSlides(q57Multi([BOX_A, BOX_B]));
assert.strictEqual(q57slides[0].hotspots.length, 2);
assert.strictEqual(QuizRunner.combinedSoundingObjectSlides(Q57)[0].hotspot.left, GO.left);

console.log('all ok');
