/**
 * Q60 譯法 → sounding object for 極く.
 * Copied from single-quiz-testing, then adapted so a scheduled pass
 * continues to the next practice step instead of that site's home list.
 */
(function (global) {
  var IMAGE =
    'https://raw.githubusercontent.com/larryleungtsz/flashcard-app/9bb9cbac845d0da464e3e275835569e4dcc6cc10/images/goku-combined-v1.jpeg';
  var YIFA = '極之';
  var REMEMBER_LABEL = '我已經記住咗';
  var INSTRUCTION = '喺張圖點番同發音有關既物件';
  var OK_MARK = '啱';
  var NEXT_LABEL = '下一題';
  var FAIL = '錯咗';
  var REVEAL_MS = 1200;
  var HOTSPOT = { left: 52.33, top: 5.73, width: 38.37, height: 93.75 };

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = text;
    return node;
  }

  function hotspotPolygonPoints(hotspot) {
    if (!hotspot || typeof hotspot !== 'object') return null;
    var raw = hotspot.points || hotspot.vertices || hotspot.polygon || hotspot.points_pct;
    if (!Array.isArray(raw) || raw.length < 3) return null;
    var out = [];
    for (var i = 0; i < raw.length; i++) {
      var item = raw[i];
      var x;
      var y;
      if (Array.isArray(item) && item.length >= 2) {
        x = Number(item[0]);
        y = Number(item[1]);
      } else if (item && typeof item === 'object') {
        x = Number(item.x);
        y = Number(item.y);
      } else {
        return null;
      }
      if (!isFinite(x) || !isFinite(y)) return null;
      out.push([x, y]);
    }
    return out;
  }

  function pointOnSegment(point, a, b) {
    var cross = (point.y - a[1]) * (b[0] - a[0]) - (point.x - a[0]) * (b[1] - a[1]);
    if (Math.abs(cross) > 1e-7) return false;
    var dot = (point.x - a[0]) * (b[0] - a[0]) + (point.y - a[1]) * (b[1] - a[1]);
    if (dot < -1e-7) return false;
    var len2 = (b[0] - a[0]) * (b[0] - a[0]) + (b[1] - a[1]) * (b[1] - a[1]);
    return dot - len2 <= 1e-7;
  }

  function pointInPolygon(point, points) {
    if (!point || !points || points.length < 3) return false;
    var inside = false;
    for (var i = 0, j = points.length - 1; i < points.length; j = i++) {
      var a = points[j];
      var b = points[i];
      if (pointOnSegment(point, a, b)) return true;
      var intersect = ((a[1] > point.y) !== (b[1] > point.y)) &&
        (point.x < (b[0] - a[0]) * (point.y - a[1]) / ((b[1] - a[1]) || 1e-12) + a[0]);
      if (intersect) inside = !inside;
    }
    return inside;
  }

  function pointInHotspot(point, hotspot) {
    if (!point || !hotspot) return false;
    var points = hotspotPolygonPoints(hotspot);
    if (points) return pointInPolygon(point, points);
    return (
      point.x >= hotspot.left &&
      point.x <= hotspot.left + hotspot.width &&
      point.y >= hotspot.top &&
      point.y <= hotspot.top + hotspot.height
    );
  }

  function quizImage(quiz) {
    if (quiz && quiz.image) return String(quiz.image);
    if (quiz && quiz.slides && quiz.slides[1] && quiz.slides[1].image) return String(quiz.slides[1].image);
    return IMAGE;
  }

  function quizYifa(quiz) {
    if (quiz && quiz.passage_yifa) return String(quiz.passage_yifa);
    if (quiz && quiz.slides && quiz.slides[0] && quiz.slides[0].shown_text) return String(quiz.slides[0].shown_text);
    return YIFA;
  }

  function quizHotspot(quiz) {
    if (quiz && quiz.hotspot) return quiz.hotspot;
    return HOTSPOT;
  }

  function isMultiPolygonHotspot(hotspot) {
    return !!(hotspot && typeof hotspot === 'object' && Array.isArray(hotspot.polygons) && hotspot.polygons.length);
  }

  function hotspotZValue(hotspot, index) {
    if (hotspot && hotspot.z != null && isFinite(Number(hotspot.z))) return Number(hotspot.z);
    if (hotspot && hotspot.z_index != null && isFinite(Number(hotspot.z_index))) return Number(hotspot.z_index);
    if (hotspot && hotspot.order != null && isFinite(Number(hotspot.order))) return Number(hotspot.order);
    return index;
  }

  function copyHotspot(hotspot) {
    if (!hotspot || typeof hotspot !== 'object') return null;
    var points = hotspotPolygonPoints(hotspot);
    if (points) {
      return { shape: 'polygon', unit: hotspot.unit || 'percent', points: points };
    }
    var left = Number(hotspot.left);
    var top = Number(hotspot.top);
    var width = Number(hotspot.width);
    var height = Number(hotspot.height);
    if (![left, top, width, height].every(function (n) { return isFinite(n); })) return null;
    if (width <= 0 || height <= 0) return null;
    return { left: left, top: top, width: width, height: height, unit: hotspot.unit || 'percent' };
  }

  function soundingBoxesFromSource(source) {
    if (!source || typeof source !== 'object') return [];
    if (isMultiPolygonHotspot(source)) {
      var boxes = [];
      source.polygons.forEach(function (poly, index) {
        var copied = copyHotspot(poly);
        if (!copied) return;
        copied.id = poly.id != null && poly.id !== ''
          ? String(poly.id)
          : (poly.part != null && poly.part !== '' ? String(poly.part) : String(index));
        copied.z = hotspotZValue(poly, index);
        copied.index = index;
        boxes.push(copied);
      });
      return boxes;
    }
    var one = copyHotspot(source);
    if (!one) return [];
    one.id = source.id != null && source.id !== '' ? String(source.id) : '0';
    one.z = hotspotZValue(source, 0);
    one.index = 0;
    return [one];
  }

  function firstMultiSoundingSource(quiz) {
    var candidates = [];
    if (quiz) {
      candidates.push(quiz.sounding_whole, quiz.hotspot);
      (quiz.slides || []).forEach(function (slide) {
        if (!slide) return;
        candidates.push(slide.sounding_whole, slide.hotspot);
      });
    }
    for (var i = 0; i < candidates.length; i++) {
      if (isMultiPolygonHotspot(candidates[i])) return candidates[i];
    }
    return null;
  }

  function quizSoundingBoxes(quiz) {
    var multi = firstMultiSoundingSource(quiz);
    if (multi) return soundingBoxesFromSource(multi);
    return soundingBoxesFromSource(quizHotspot(quiz));
  }

  function frontSoundingBoxAt(point, boxes) {
    var best = null;
    (boxes || []).forEach(function (box) {
      if (!pointInHotspot(point, box)) return;
      if (!best) {
        best = box;
        return;
      }
      if (box.z > best.z || (box.z === best.z && box.index > best.index)) best = box;
    });
    return best;
  }

  function run(quiz, root, hooks) {
    hooks = hooks || {};
    var slide = 1;
    var locked = false;
    var hint = null;
    var correctBox = null;
    var revealTimer = null;
    var finished = false;
    var image = quizImage(quiz);
    var yifa = quizYifa(quiz);
    var hotspot = quizHotspot(quiz);
    var boxes = quizSoundingBoxes(quiz);
    var multi = boxes.length > 1;
    var collected = {};
    var selectedBoxes = {};

    function clearTimer() {
      if (revealTimer != null) {
        clearTimeout(revealTimer);
        revealTimer = null;
      }
    }

    function finish() {
      if (finished) return;
      finished = true;
      clearTimer();
      if (typeof hooks.onPass === 'function') hooks.onPass();
    }

    function renderSlide1() {
      root.innerHTML = '';
      locked = false;
      hint = null;
      correctBox = null;
      clearTimer();
      root.appendChild(el('p', 'q60-yifa', yifa));
      var remember = el('button', 'btn btn-primary q60-remember', REMEMBER_LABEL);
      remember.type = 'button';
      remember.addEventListener('click', function () {
        slide = 2;
        renderSlide2();
      });
      root.appendChild(remember);
    }

    function paintBox(wrap, hotspot, className) {
      var points = hotspotPolygonPoints(hotspot);
      if (points) {
        var svg = document.createElementNS
          ? document.createElementNS('http://www.w3.org/2000/svg', 'svg')
          : document.createElement('svg');
        svg.setAttribute('class', className + ' hotspot-polygon');
        svg.setAttribute('viewBox', '0 0 100 100');
        svg.setAttribute('preserveAspectRatio', 'none');
        svg.setAttribute('aria-hidden', 'true');
        var polygon = document.createElementNS
          ? document.createElementNS('http://www.w3.org/2000/svg', 'polygon')
          : document.createElement('polygon');
        polygon.setAttribute('points', points.map(function (pt) { return pt[0] + ',' + pt[1]; }).join(' '));
        svg.appendChild(polygon);
        wrap.appendChild(svg);
        return svg;
      }
      var box = el('div', className);
      box.style.left = hotspot.left + '%';
      box.style.top = hotspot.top + '%';
      box.style.width = hotspot.width + '%';
      box.style.height = hotspot.height + '%';
      wrap.appendChild(box);
      return box;
    }

    function renderSlide2() {
      root.innerHTML = '';
      locked = false;
      hint = null;
      correctBox = null;
      collected = {};
      selectedBoxes = {};
      clearTimer();

      root.appendChild(el('p', 'instruction', INSTRUCTION));
      var wrap = el('div', 'tap-wrap q60-combined');
      var img = document.createElement('img');
      img.src = image;
      img.alt = '';
      img.className = 'tap-img';
      img.draggable = false;
      img.width = 2752;
      img.height = 1536;
      wrap.appendChild(img);
      root.appendChild(wrap);

      var feedback = el('div', 'quiz-feedback');
      feedback.setAttribute('aria-live', 'polite');
      root.appendChild(feedback);
      var hints = [];

      function clearHint() {
        if (hint) {
          hint.remove();
          hint = null;
        }
        hints.forEach(function (node) {
          if (node && node.remove) node.remove();
        });
        hints = [];
      }

      function clearFeedback() {
        feedback.textContent = '';
        feedback.className = 'quiz-feedback';
      }

      function collectedCount() {
        var n = 0;
        boxes.forEach(function (box) {
          if (collected[box.id]) n += 1;
        });
        return n;
      }

      function markCollected(box) {
        if (!box || collected[box.id]) return;
        collected[box.id] = true;
        selectedBoxes[box.id] = paintBox(wrap, box, 'hotspot-selected q60-correct-box');
      }

      function showCorrectUi() {
        locked = true;
        clearHint();
        clearFeedback();
        clearTimer();
        if (!multi) correctBox = paintBox(wrap, hotspot, 'hotspot-selected q60-correct-box');
        var mark = el('p', 'q60-ok-line', OK_MARK);
        var nextBtn = el('button', 'btn btn-primary q60-next', NEXT_LABEL);
        nextBtn.type = 'button';
        nextBtn.addEventListener('click', function () {
          finish();
        });
        root.appendChild(mark);
        root.appendChild(nextBtn);
      }

      img.addEventListener('click', function (evt) {
        if (locked) return;
        var rect = img.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        var point = {
          x: ((evt.clientX - rect.left) / rect.width) * 100,
          y: ((evt.clientY - rect.top) / rect.height) * 100,
        };
        if (!multi && pointInHotspot(point, hotspot)) {
          showCorrectUi();
          return;
        }
        if (multi) {
          var hit = frontSoundingBoxAt(point, boxes);
          if (hit) {
            if (!collected[hit.id]) markCollected(hit);
            if (collectedCount() >= boxes.length) showCorrectUi();
            return;
          }
        }
        locked = true;
        clearHint();
        feedback.textContent = FAIL;
        feedback.className = 'quiz-feedback bad q60-fail';
        if (multi) {
          boxes.forEach(function (box) {
            if (collected[box.id]) return;
            hints.push(paintBox(wrap, box, 'hotspot-hint q60-hotspot'));
          });
        } else {
          hint = paintBox(wrap, hotspot, 'hotspot-hint q60-hotspot');
        }
        clearTimer();
        revealTimer = setTimeout(function () {
          revealTimer = null;
          if (!wrap.parentNode) return;
          clearHint();
          clearFeedback();
          locked = false;
        }, REVEAL_MS);
      });
    }

    renderSlide1();
    return { slide: function () { return slide; }, correctBox: function () { return correctBox; } };
  }

  var api = {
    run: run,
    pointInHotspot: pointInHotspot,
    quizSoundingBoxes: quizSoundingBoxes,
    frontSoundingBoxAt: frontSoundingBoxAt,
    HOTSPOT: HOTSPOT,
    IMAGE: IMAGE,
    YIFA: YIFA,
    REMEMBER_LABEL: REMEMBER_LABEL,
    INSTRUCTION: INSTRUCTION,
  };
  global.Q60 = api;
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  }
})(typeof window !== 'undefined' ? window : globalThis);
