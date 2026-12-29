/**
 * Q61 sounding object → Speaking for 極く.
 * Copied from single-quiz-testing, then adapted so submit and 暫時跳過
 * continue the practice schedule instead of returning to that site's home.
 */
(function (global) {
  var IMAGE =
    'https://raw.githubusercontent.com/larryleungtsz/flashcard-app/9bb9cbac845d0da464e3e275835569e4dcc6cc10/images/goku-combined-v1.jpeg';
  var CHUNK_NAME = '極く';
  var REMEMBER_LABEL = '已記住張圖';
  var INSTRUCTION = '請錄低日文讀音';
  var RECORD_LABEL = '開始錄音';
  var STOP_LABEL = '停止錄音';
  var REDO_LABEL = '再錄';
  var SUBMIT_LABEL = '提交';
  var SKIP_LABEL = '暫時跳過';
  var REPLAY_LABEL = '重聽自己';
  var STATUS_IDLE = '錄音將會分析你嘅語言能力';
  var STATUS_REC = '錄音中…';
  var STATUS_DONE = '可以重聽自己。錄音將會分析你嘅語言能力';
  var STATUS_UNSUPPORTED = '呢個瀏覽器未支援錄音。';
  var STATUS_NO_MIC = '未開到咪。';
  var STATUS_NO_STOP = '停唔到錄音。';
  var HOTSPOT = { left: 52.33, top: 5.73, width: 38.37, height: 93.75 };
  var QUIZ_ID = 'q61-goku-sounding-object-to-speaking-v1';
  var OBJECTIVE = 'sounding_object_to_speaking';
  var Q_NUMBER = 'Q61';
  // Same test-site relay Q54 uses. The live worker currently accepts Q34,
  // Q35, Q4, Q7, and Q54 only, so a Q61 post comes back invalid_quiz.
  // A failed post must not block leaving the question.
  var RELAY_URL = 'https://q34-test-site-relay.larrytesting.workers.dev';

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = text;
    return node;
  }

  function pad(n) {
    return (n < 10 ? '0' : '') + n;
  }

  /** Asia/Hong_Kong has no daylight-saving shift. yyyyMMdd-HHmmss from UTC+8. */
  function formatHktStamp(date) {
    var ms = date instanceof Date ? date.getTime() : Number(date);
    if (!isFinite(ms)) ms = Date.now();
    var hkt = new Date(ms + 8 * 60 * 60 * 1000);
    return (
      String(hkt.getUTCFullYear()) +
      pad(hkt.getUTCMonth() + 1) +
      pad(hkt.getUTCDate()) +
      '-' +
      pad(hkt.getUTCHours()) +
      pad(hkt.getUTCMinutes()) +
      pad(hkt.getUTCSeconds())
    );
  }

  function recordingExtension(mimeType) {
    var mime = String(mimeType || '')
      .toLowerCase()
      .split(';')[0]
      .trim();
    if (mime === 'audio/webm' || mime === 'video/webm') return 'webm';
    if (mime === 'audio/mp4' || mime === 'video/mp4') return 'mp4';
    if (mime === 'audio/m4a' || mime === 'audio/x-m4a' || mime === 'audio/aac') return 'm4a';
    if (mime === 'audio/ogg' || mime === 'audio/opus') return 'ogg';
    if (mime === 'audio/wav' || mime === 'audio/wave' || mime === 'audio/x-wav') return 'wav';
    if (mime === 'audio/mpeg' || mime === 'audio/mp3') return 'mp3';
    var sub = mime.indexOf('/') === -1 ? '' : mime.split('/')[1];
    sub = sub.replace(/^x-/, '').replace(/[^a-z0-9]/g, '');
    return sub || 'webm';
  }

  function recordingFilename(spec) {
    spec = spec || {};
    var stamp = formatHktStamp(spec.at || new Date());
    var ext = spec.ext || recordingExtension(spec.mimeType);
    var chunkName = spec.chunkName || CHUNK_NAME;
    return Q_NUMBER + '_' + chunkName + '_' + stamp + '_HKT.' + ext;
  }

  function bytesToBase64(bytes) {
    var alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
    var out = '';
    var i = 0;
    var len = bytes ? bytes.length : 0;
    while (i + 2 < len) {
      var n = (bytes[i] << 16) | (bytes[i + 1] << 8) | bytes[i + 2];
      out += alphabet.charAt((n >> 18) & 63);
      out += alphabet.charAt((n >> 12) & 63);
      out += alphabet.charAt((n >> 6) & 63);
      out += alphabet.charAt(n & 63);
      i += 3;
    }
    if (i < len) {
      var a = bytes[i];
      var b = i + 1 < len ? bytes[i + 1] : 0;
      var rest = (a << 16) | (b << 8);
      out += alphabet.charAt((rest >> 18) & 63);
      out += alphabet.charAt((rest >> 12) & 63);
      out += i + 1 < len ? alphabet.charAt((rest >> 6) & 63) : '=';
      out += '=';
    }
    return out;
  }

  function blobToBase64(blob) {
    return new Promise(function (resolve, reject) {
      if (!blob || typeof blob.arrayBuffer !== 'function') {
        reject(new Error('no audio'));
        return;
      }
      blob.arrayBuffer().then(function (buf) {
        resolve(bytesToBase64(new Uint8Array(buf)));
      }, reject);
    });
  }

  function createAudioRecorder(stream) {
    var mime = '';
    if (typeof MediaRecorder !== 'undefined' && MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported('audio/webm')) {
      mime = 'audio/webm';
    }
    return mime ? new MediaRecorder(stream, { mimeType: mime }) : new MediaRecorder(stream);
  }

  /**
   * Fire-and-forget POST of the take currently shown. Stop and 再錄 do not
   * call this. A missing take posts nothing. The live relay currently
   * rejects Q61 with invalid_quiz; that rejection is not a reason to skip
   * the post, and a network or HTTP failure is ignored so the learner
   * still leaves.
   */
  function postQ61Recording(take) {
    if (!take || !take.blob) return;
    var filename = take.filename == null ? '' : String(take.filename);
    if (filename.indexOf('Q61_') !== 0) return;
    var relayFetch = global.fetch;
    if (typeof relayFetch !== 'function') return;
    var timeHkt = formatHktStamp(new Date()) + ' HKT';
    var mime = take.mimeType == null ? '' : String(take.mimeType).trim();
    try {
      return blobToBase64(take.blob).then(function (audio) {
        var payload = {
          filename: filename,
          chunk: take.chunkName == null ? CHUNK_NAME : String(take.chunkName),
          quiz_id: take.quizId || QUIZ_ID,
          time_hkt: timeHkt,
          audio: audio,
          q_number: Q_NUMBER,
          objective: OBJECTIVE,
          prompt: INSTRUCTION,
        };
        if (mime) payload.mime = mime;
        var body = JSON.stringify(payload);
        var started;
        try {
          started = relayFetch(RELAY_URL, {
            method: 'POST',
            credentials: 'omit',
            keepalive: true,
            headers: { 'Content-Type': 'application/json' },
            body: body,
          });
        } catch (eKeepalive) {
          started = relayFetch(RELAY_URL, {
            method: 'POST',
            credentials: 'omit',
            headers: { 'Content-Type': 'application/json' },
            body: body,
          });
        }
        if (started && typeof started.then === 'function') {
          started.then(
            function () {},
            function () {}
          );
        }
      });
    } catch (err) {
      return Promise.resolve();
    }
  }

  function quizImage(quiz) {
    if (quiz && quiz.image) return String(quiz.image);
    if (quiz && quiz.slides && quiz.slides[0] && quiz.slides[0].image) return String(quiz.slides[0].image);
    return IMAGE;
  }

  function quizHotspot(quiz) {
    if (quiz && quiz.hotspot) return quiz.hotspot;
    if (quiz && quiz.slides && quiz.slides[0] && quiz.slides[0].hotspot) return quiz.slides[0].hotspot;
    return HOTSPOT;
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
        copied.z = hotspotZValue(poly, index);
        copied.index = index;
        boxes.push(copied);
      });
      return boxes;
    }
    var one = copyHotspot(source);
    if (!one) return [];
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

  function paintPreviewBox(wrap, hotspot) {
    var points = hotspotPolygonPoints(hotspot);
    if (points) {
      var svg = document.createElementNS
        ? document.createElementNS('http://www.w3.org/2000/svg', 'svg')
        : document.createElement('svg');
      svg.setAttribute('class', 'hotspot-hint q61-hotspot hotspot-polygon');
      svg.setAttribute('viewBox', '0 0 100 100');
      svg.setAttribute('preserveAspectRatio', 'none');
      svg.setAttribute('aria-hidden', 'true');
      var polygon = document.createElementNS
        ? document.createElementNS('http://www.w3.org/2000/svg', 'polygon')
        : document.createElement('polygon');
      polygon.setAttribute('points', points.map(function (pt) {
        return pt[0] + ',' + pt[1];
      }).join(' '));
      svg.appendChild(polygon);
      wrap.appendChild(svg);
      return svg;
    }
    var box = el('div', 'hotspot-hint q61-hotspot');
    box.style.left = hotspot.left + '%';
    box.style.top = hotspot.top + '%';
    box.style.width = hotspot.width + '%';
    box.style.height = hotspot.height + '%';
    wrap.appendChild(box);
    return box;
  }

  function quizChunkName(quiz) {
    if (quiz && quiz.chunk && quiz.chunk.name) return String(quiz.chunk.name);
    if (quiz && quiz.chunk && quiz.chunk.text) return String(quiz.chunk.text);
    return CHUNK_NAME;
  }

  function quizIdOf(quiz) {
    if (quiz && quiz.quiz_id) return String(quiz.quiz_id);
    return QUIZ_ID;
  }

  function run(quiz, root, hooks) {
    hooks = hooks || {};
    var slide = 1;
    var recorder = null;
    var finished = false;
    var image = quizImage(quiz);
    var hotspot = quizHotspot(quiz);
    var boxes = quizSoundingBoxes(quiz);
    var chunkName = quizChunkName(quiz);
    var quizId = quizIdOf(quiz);

    function finishPass() {
      if (finished) return;
      finished = true;
      disposeRecorder();
      if (typeof hooks.onPass === 'function') hooks.onPass();
    }

    function finishSkip() {
      if (finished) return;
      finished = true;
      disposeRecorder();
      if (typeof hooks.onSkip === 'function') hooks.onSkip();
      else if (typeof hooks.onPass === 'function') hooks.onPass();
    }

    function disposeRecorder() {
      if (recorder && typeof recorder.dispose === 'function') recorder.dispose();
      recorder = null;
    }

    function renderSlide1() {
      disposeRecorder();
      root.innerHTML = '';
      slide = 1;
      var wrap = el('div', 'tap-wrap q61-preview');
      var img = document.createElement('img');
      img.src = image;
      img.alt = '';
      img.className = 'tap-img';
      img.draggable = false;
      img.width = 2752;
      img.height = 1536;
      wrap.appendChild(img);
      var previewBoxes = boxes.length ? boxes.slice() : soundingBoxesFromSource(hotspot);
      previewBoxes.sort(function (a, b) {
        if (a.z !== b.z) return a.z - b.z;
        return a.index - b.index;
      });
      previewBoxes.forEach(function (box) {
        paintPreviewBox(wrap, box);
      });
      root.appendChild(wrap);
      var remember = el('button', 'btn btn-primary q61-remember', REMEMBER_LABEL);
      remember.type = 'button';
      remember.addEventListener('click', function () {
        slide = 2;
        renderSlide2();
      });
      root.appendChild(remember);
    }

    function mountRecorder(parent) {
      var rec = null;
      var chunks = [];
      var objectUrl = null;
      var stream = null;
      var disposed = false;
      var arming = false;
      var hasTake = false;
      var submitted = false;
      var finishedTake = null;
      var status = el('p', 'record-status', STATUS_IDLE);
      var recordBtn = el('button', 'btn q4-record q61-record', RECORD_LABEL);
      recordBtn.type = 'button';
      var playback = el('div', 'record-playback');
      var recordBox = el('div', 'record-box q4-record-box q61-record-box');
      var actions = el('div', 'q61-record-actions');
      var submit = el('button', 'btn btn-primary q61-submit', SUBMIT_LABEL);
      submit.type = 'button';
      submit.hidden = true;
      var skip = el('button', 'btn q61-skip', SKIP_LABEL);
      skip.type = 'button';
      skip.hidden = true;

      function revoke() {
        if (objectUrl) {
          try {
            URL.revokeObjectURL(objectUrl);
          } catch (e) {
            /* already gone */
          }
          objectUrl = null;
        }
      }

      function stopTracks() {
        if (!stream) return;
        try {
          stream.getTracks().forEach(function (track) {
            track.stop();
          });
        } catch (e) {
          /* ignore */
        }
        stream = null;
      }

      function showSubmit() {
        submit.hidden = false;
      }

      function hideSubmit() {
        submit.hidden = true;
      }

      function syncSkip() {
        skip.hidden = status.textContent !== STATUS_NO_MIC;
      }

      function failMic(msg) {
        status.textContent = msg;
        recordBtn.textContent = hasTake ? REDO_LABEL : RECORD_LABEL;
        syncSkip();
      }

      recordBtn.addEventListener('click', function () {
        if (disposed || arming || submitted) return;
        if (rec && rec.state === 'recording') {
          try {
            rec.stop();
          } catch (e) {
            failMic(STATUS_NO_STOP);
          }
          return;
        }
        var devices = navigator.mediaDevices;
        if (!devices || typeof devices.getUserMedia !== 'function' || typeof MediaRecorder === 'undefined') {
          failMic(STATUS_UNSUPPORTED);
          return;
        }
        arming = true;
        devices.getUserMedia({ audio: true }).then(
          function (nextStream) {
            arming = false;
            if (disposed) {
              try {
                nextStream.getTracks().forEach(function (track) {
                  track.stop();
                });
              } catch (e) {
                /* ignore */
              }
              return;
            }
            stopTracks();
            stream = nextStream;
            var nextRec;
            try {
              nextRec = createAudioRecorder(nextStream);
            } catch (eCreate) {
              stopTracks();
              failMic(STATUS_UNSUPPORTED);
              return;
            }
            chunks = [];
            nextRec.ondataavailable = function (event) {
              if (event.data && event.data.size) chunks.push(event.data);
            };
            nextRec.onstop = function () {
              var mimeType = nextRec && nextRec.mimeType ? nextRec.mimeType : 'audio/webm';
              var take = chunks.slice();
              chunks = [];
              stopTracks();
              if (disposed) return;
              var blob = new Blob(take, { type: mimeType });
              revoke();
              objectUrl = URL.createObjectURL(blob);
              playback.innerHTML = '';
              var taken = document.createElement('audio');
              taken.controls = true;
              taken.src = objectUrl;
              playback.appendChild(el('p', 'hint', REPLAY_LABEL));
              playback.appendChild(taken);
              status.textContent = STATUS_DONE;
              syncSkip();
              recordBtn.textContent = REDO_LABEL;
              finishedTake = {
                blob: blob,
                mimeType: mimeType,
                chunkName: chunkName,
                quizId: quizId,
                filename: recordingFilename({ mimeType: mimeType, chunkName: chunkName }),
              };
              hasTake = true;
              showSubmit();
            };
            try {
              nextRec.start();
            } catch (eStart) {
              rec = null;
              stopTracks();
              failMic(STATUS_NO_MIC);
              return;
            }
            rec = nextRec;
            hasTake = false;
            finishedTake = null;
            hideSubmit();
            revoke();
            playback.innerHTML = '';
            recordBtn.textContent = STOP_LABEL;
            status.textContent = STATUS_REC;
            syncSkip();
          },
          function () {
            arming = false;
            if (!disposed) failMic(STATUS_NO_MIC);
          }
        );
      });

      submit.addEventListener('click', function () {
        if (submitted || submit.hidden) return;
        if (!hasTake || !finishedTake) return;
        submitted = true;
        var take = finishedTake;
        var leaving = false;
        function leaveOnce() {
          if (leaving) return;
          leaving = true;
          dispose();
          finishPass();
        }
        var posted;
        try {
          posted = postQ61Recording(take);
        } catch (ePost) {
          posted = null;
        }
        if (posted && typeof posted.then === 'function') {
          posted.then(leaveOnce, leaveOnce);
        } else {
          leaveOnce();
        }
      });

      skip.addEventListener('click', function () {
        if (disposed || skip.hidden || submitted) return;
        submitted = true;
        dispose();
        finishSkip();
      });

      actions.appendChild(recordBtn);
      actions.appendChild(skip);
      actions.appendChild(submit);
      recordBox.appendChild(status);
      recordBox.appendChild(playback);
      recordBox.appendChild(actions);
      parent.appendChild(recordBox);

      function dispose() {
        disposed = true;
        chunks = [];
        if (rec && rec.state === 'recording') {
          rec.ondataavailable = null;
          var stopped = rec;
          rec = null;
          stopped.onstop = function () {
            stopTracks();
          };
          try {
            stopped.stop();
          } catch (e) {
            stopTracks();
          }
        } else {
          stopTracks();
        }
        revoke();
        playback.innerHTML = '';
      }
      dispose.box = recordBox;
      dispose.submit = submit;
      return dispose;
    }

    function renderSlide2() {
      disposeRecorder();
      root.innerHTML = '';
      slide = 2;
      root.appendChild(el('p', 'instruction q61-instruction', INSTRUCTION));
      recorder = mountRecorder(root);
    }

    renderSlide1();
    return { slide: function () { return slide; } };
  }

  var api = {
    run: run,
    quizSoundingBoxes: quizSoundingBoxes,
    IMAGE: IMAGE,
    HOTSPOT: HOTSPOT,
    REMEMBER_LABEL: REMEMBER_LABEL,
    INSTRUCTION: INSTRUCTION,
    RECORD_LABEL: RECORD_LABEL,
    STOP_LABEL: STOP_LABEL,
    REDO_LABEL: REDO_LABEL,
    SUBMIT_LABEL: SUBMIT_LABEL,
    SKIP_LABEL: SKIP_LABEL,
    STATUS_NO_MIC: STATUS_NO_MIC,
    STATUS_UNSUPPORTED: STATUS_UNSUPPORTED,
    REPLAY_LABEL: REPLAY_LABEL,
    QUIZ_ID: QUIZ_ID,
    OBJECTIVE: OBJECTIVE,
    RELAY_URL: RELAY_URL,
    formatHktStamp: formatHktStamp,
    recordingFilename: recordingFilename,
    recordingExtension: recordingExtension,
    postQ61Recording: postQ61Recording,
  };
  global.Q61 = api;
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  }
})(typeof window !== 'undefined' ? window : globalThis);
