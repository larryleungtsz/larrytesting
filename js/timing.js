/**
 * Practice timing (localStorage only — never Notion).
 * Key separate from Progress SRS.
 *
 * Session: 開始練習 → queue empty (or leave after ≥1 quiz).
 * Quiz: QuizRunner.run start → onPass end.
 * Chunk: sum of *counted* quiz durations for same chunk_id.
 * Passage (kind "passage", or legacy kind "sentence" with no sentenceId) sums
 * under "passage". A Sentence-layer quiz (kind "sentence" + sentenceId) sums
 * under "s:<sentenceId>".
 *
 * A completed quiz counts toward practice time only when its elapsed time is
 * <= MAX_VALID_QUIZ_MS (120000). Exactly 120000 ms is valid; 120001 ms is not.
 * Longer quizzes still complete (SRS is untouched) but are stored as
 * timingValid: false with durationMs: null, and are left out of chunk totals,
 * the session practice total, and any duration shown on the stats page.
 */
(function (global) {
  const KEY = 'website-manager-timing-v1-test';
  const MAX_SESSIONS = 200;
  /** Invalid when durationMs > 120000. Exactly 2:00.000 still counts. */
  const MAX_VALID_QUIZ_MS = 120000;

  function emptyRoot() {
    return { sessions: [] };
  }

  function isQuizDurationValid(durationMs) {
    return (
      typeof durationMs === 'number' &&
      isFinite(durationMs) &&
      durationMs >= 0 &&
      durationMs <= MAX_VALID_QUIZ_MS
    );
  }

  /** Counted in chunk totals, session practice total, and stats durations. */
  function isQuizCounted(quiz) {
    if (!quiz || quiz.timingValid === false) return false;
    return isQuizDurationValid(quiz.durationMs);
  }

  /** Keep in step with sync-merge.js timingLayer and stats-metrics.js. */
  function timingLayer(record) {
    if (!record || typeof record !== 'object') return 'chunk';
    if (record.kind === 'passage') return 'passage';
    if (record.kind === 'sentence') {
      if (record.sentenceId != null && record.sentenceId !== '') return 'sentence';
      return 'passage';
    }
    return 'chunk';
  }

  function chunkKeyFor(record) {
    const layer = timingLayer(record);
    if (layer === 'passage') return 'passage';
    if (layer === 'sentence') return 's:' + record.sentenceId;
    return 'c' + (record.chunkId != null ? record.chunkId : '?');
  }

  function aggregateChunks(quizzes) {
    const acc = Object.create(null);
    (quizzes || []).forEach((record) => {
      if (!isQuizCounted(record)) return;
      const key = chunkKeyFor(record);
      const layer = timingLayer(record);
      if (!acc[key]) {
        acc[key] = {
          key: key,
          chunkId: layer === 'chunk' ? record.chunkId : null,
          sentenceId: layer === 'sentence' ? record.sentenceId : null,
          kind: layer === 'chunk' ? record.kind : layer,
          label:
            layer === 'passage'
              ? '段落題'
              : layer === 'sentence'
                ? '句子 ' + record.sentenceId
                : 'chunk' + record.chunkId,
          totalMs: 0,
          quizCount: 0,
        };
      }
      acc[key].totalMs += record.durationMs;
      acc[key].quizCount += 1;
    });
    return Object.keys(acc)
      .sort()
      .map((k) => {
        const c = acc[k];
        return {
          key: c.key,
          chunkId: c.chunkId,
          sentenceId: c.sentenceId != null ? c.sentenceId : null,
          kind: c.kind,
          label: c.label,
          totalMs: c.totalMs,
          quizCount: c.quizCount,
        };
      });
  }

  /**
   * Session practice total. New sessions already exclude invalid quizzes.
   * Older rows that still store a duration above the cap are reduced here
   * so the stats page does not keep showing that time.
   */
  function practiceTotalMs(session) {
    if (!session) return 0;
    let extra = 0;
    (session.quizzes || []).forEach((q) => {
      if (!q || q.timingValid === false) return;
      const ms = q.durationMs;
      if (typeof ms === 'number' && isFinite(ms) && ms > MAX_VALID_QUIZ_MS) {
        extra += ms;
      }
    });
    const base =
      typeof session.totalMs === 'number' && isFinite(session.totalMs)
        ? session.totalMs
        : 0;
    return Math.max(0, base - extra);
  }

  function excludedQuizCount(session) {
    if (!session || !Array.isArray(session.quizzes)) return 0;
    let n = 0;
    session.quizzes.forEach((q) => {
      if (q && !isQuizCounted(q)) n += 1;
    });
    return n;
  }

  function chunksForSession(session) {
    if (session && Array.isArray(session.quizzes)) return aggregateChunks(session.quizzes);
    return (session && session.chunks) || [];
  }

  /**
   * Stats-page label for one quiz. Uncounted quizzes do not expose a duration
   * (or a start/end pair the page could subtract).
   */
  function quizTimePresentation(quiz) {
    if (isQuizCounted(quiz)) {
      return {
        counted: true,
        durationText: formatDuration(quiz.durationMs),
        note: '',
      };
    }
    const overCap =
      (quiz && quiz.timingValid === false) ||
      (quiz &&
        typeof quiz.durationMs === 'number' &&
        quiz.durationMs > MAX_VALID_QUIZ_MS);
    return {
      counted: false,
      durationText: '不計時',
      note: overCap ? '超過 2 分鐘，未計入用時' : '未計入用時',
    };
  }

  /**
   * Older sessions stored every completed duration inside totalMs and chunks.
   * Strip those over the cap once so stored totals match the rule.
   */
  function migrateSession(session) {
    if (!session || typeof session !== 'object' || !Array.isArray(session.quizzes)) {
      return { session: session, changed: false };
    }
    let changed = false;
    let legacyExcludedMs = 0;
    const quizzes = session.quizzes.map((q) => {
      if (!q || typeof q !== 'object') return q;
      if (q.timingValid === false) {
        if (q.durationMs != null) {
          changed = true;
          const copy = {};
          Object.keys(q).forEach((k) => {
            copy[k] = q[k];
          });
          copy.durationMs = null;
          return copy;
        }
        return q;
      }
      const ms = q.durationMs;
      if (typeof ms === 'number' && isFinite(ms) && ms > MAX_VALID_QUIZ_MS) {
        changed = true;
        legacyExcludedMs += ms;
        const copy = {};
        Object.keys(q).forEach((k) => {
          copy[k] = q[k];
        });
        copy.durationMs = null;
        copy.timingValid = false;
        return copy;
      }
      return q;
    });
    if (!changed) return { session: session, changed: false };
    const base =
      typeof session.totalMs === 'number' && isFinite(session.totalMs)
        ? session.totalMs
        : 0;
    const next = {};
    Object.keys(session).forEach((k) => {
      next[k] = session[k];
    });
    next.quizzes = quizzes;
    next.chunks = aggregateChunks(quizzes);
    next.totalMs = Math.max(0, base - legacyExcludedMs);
    return { session: next, changed: true };
  }

  function loadAll() {
    try {
      const raw = JSON.parse(localStorage.getItem(KEY) || 'null');
      if (!raw || typeof raw !== 'object') return emptyRoot();
      const sessions = Array.isArray(raw.sessions) ? raw.sessions : [];
      let changed = false;
      const nextSessions = sessions.map((s) => {
        const migrated = migrateSession(s);
        if (migrated.changed) changed = true;
        return migrated.session;
      });
      const data = { sessions: nextSessions };
      if (changed) saveAll(data);
      return data;
    } catch (_) {
      return emptyRoot();
    }
  }

  function notifyLocal(kind) {
    try {
      if (global.Sync && typeof global.Sync.onLocalWrite === 'function') {
        global.Sync.onLocalWrite(kind);
      }
    } catch (e) {}
  }

  function saveAll(data) {
    localStorage.setItem(KEY, JSON.stringify(data));
    notifyLocal('timing');
  }

  function uid() {
    return (
      Date.now().toString(36) +
      '-' +
      Math.random().toString(36).slice(2, 10)
    );
  }

  function formatDuration(ms) {
    if (ms == null || ms < 0 || !isFinite(ms)) return '—';
    const totalSec = Math.round(ms / 1000);
    const h = Math.floor(totalSec / 3600);
    const m = Math.floor((totalSec % 3600) / 60);
    const s = totalSec % 60;
    if (h > 0) {
      return h + ' 小時 ' + m + ' 分 ' + s + ' 秒';
    }
    if (m > 0) {
      return m + ' 分 ' + s + ' 秒';
    }
    return s + ' 秒';
  }

  /**
   * Trial display shape for a Q4 shadow result. Not a locked rubric.
   * Three statuses, one short comment, one next-try hint. No percentage.
   */
  var SHADOW_STATUS_LABELS = {
    close: '讀得幾準',
    retry: '差少少，建議再試',
    unclear: '聽唔清楚／似讀錯字',
  };

  function shadowLine(value) {
    var text = String(value == null ? '' : value).replace(/\s+/g, ' ').trim();
    if (text.length > 180) text = text.slice(0, 180);
    return text;
  }

  function shadowLooksScored(text) {
    return /\d+\s*%/.test(text) || /百分/.test(text) || /\/\s*100/.test(text);
  }

  function shadowReason(value) {
    var reason = String(value == null ? '' : value).trim();
    if (!/^[a-z0-9_]{1,40}$/.test(reason)) return 'request_failed';
    return reason;
  }

  /**
   * Text only. Audio, demo bytes, and numeric scores are dropped.
   * No recording stays a marker, not a made-up comment.
   */
  function sanitizeShadowAnalysis(input) {
    if (!input || typeof input !== 'object' || Array.isArray(input)) return null;
    if (input.recorded === false) return { recorded: false };
    if (input.outcome === 'pending') return { recorded: true, outcome: 'pending' };
    if (input.outcome === 'unavailable') {
      return { recorded: true, outcome: 'unavailable', reason: shadowReason(input.reason) };
    }
    if (input.outcome !== 'ready') return null;
    var status = input.status;
    if (!Object.prototype.hasOwnProperty.call(SHADOW_STATUS_LABELS, status)) {
      return { recorded: true, outcome: 'unavailable', reason: 'invalid_result' };
    }
    var comment = shadowLine(input.comment);
    var hint = shadowLine(input.hint);
    if (!comment || !hint || shadowLooksScored(comment) || shadowLooksScored(hint)) {
      return { recorded: true, outcome: 'unavailable', reason: 'rejected_result' };
    }
    return { recorded: true, outcome: 'ready', status: status, comment: comment, hint: hint };
  }

  function shadowAnalysisPresentation(quiz) {
    var analysis = quiz && quiz.shadowAnalysis;
    if (!analysis || typeof analysis !== 'object') return null;
    if (analysis.recorded === false) {
      return { kind: 'none', heading: 'Q4 跟讀', lines: ['呢題冇錄音，所以冇分析。'] };
    }
    if (analysis.outcome === 'pending') {
      return {
        kind: 'pending',
        heading: 'Q4 跟讀',
        lines: ['有錄音。分析結果未返到，所以暫時冇評語。'],
      };
    }
    if (analysis.outcome === 'ready' && SHADOW_STATUS_LABELS[analysis.status]) {
      return {
        kind: 'ready',
        heading: 'Q4 跟讀',
        status: SHADOW_STATUS_LABELS[analysis.status],
        comment: analysis.comment,
        hint: analysis.hint,
      };
    }
    if (analysis.outcome === 'unavailable') {
      return {
        kind: 'unavailable',
        heading: 'Q4 跟讀',
        lines: ['有錄音，但讀音分析未接通，所以冇評語。'],
      };
    }
    return null;
  }

  var liveSessions = Object.create(null);

  function shadowQuizMatches(record, quizId, attemptId) {
    if (!record || record.quizId !== quizId) return false;
    if (!attemptId) return true;
    return record.shadowAttempt === attemptId;
  }

  function patchSavedShadow(sessionId, quizId, attemptId, analysis) {
    var all = loadAll();
    var sessions = all.sessions || [];
    var session = null;
    for (var i = 0; i < sessions.length; i++) {
      if (sessions[i] && sessions[i].id === sessionId) {
        session = sessions[i];
        break;
      }
    }
    if (!session || !Array.isArray(session.quizzes)) return false;
    for (var q = session.quizzes.length - 1; q >= 0; q--) {
      if (!shadowQuizMatches(session.quizzes[q], quizId, attemptId)) continue;
      session.quizzes[q].shadowAnalysis = analysis;
      if (attemptId) session.quizzes[q].shadowAttempt = attemptId;
      saveAll(all);
      return true;
    }
    return false;
  }

  /**
   * Bind a Q4 text result to one practice session and one quiz attempt.
   * The live session is updated before it is saved. After finalize, the
   * same attempt is patched in localStorage. The recording is not stored.
   */
  function writeShadowAnalysis(sessionId, quizId, raw, attemptId) {
    var analysis = sanitizeShadowAnalysis(raw);
    if (!analysis || !sessionId || !quizId) return false;
    var live = liveSessions[sessionId];
    if (live) {
      var open = live._openQuiz;
      if (open && shadowQuizMatches(open, quizId, attemptId)) {
        open.shadowAnalysis = analysis;
        if (attemptId) open.shadowAttempt = attemptId;
        return true;
      }
      var quizzes = live.quizzes || [];
      for (var i = quizzes.length - 1; i >= 0; i--) {
        if (!shadowQuizMatches(quizzes[i], quizId, attemptId)) continue;
        quizzes[i].shadowAnalysis = analysis;
        if (attemptId) quizzes[i].shadowAttempt = attemptId;
        if (live._persisted) patchSavedShadow(sessionId, quizId, attemptId, analysis);
        return true;
      }
      if (attemptId) {
        live._shadowWait = live._shadowWait || Object.create(null);
        live._shadowWait[attemptId] = { quizId: quizId, analysis: analysis };
        return true;
      }
    }
    return patchSavedShadow(sessionId, quizId, attemptId, analysis);
  }

  function armShadowAttempt(sessionId, quizId, attemptId) {
    var live = liveSessions[sessionId];
    if (!live || !attemptId || !live._openQuiz) return false;
    if (live._openQuiz.quizId !== quizId) return false;
    live._openQuiz.shadowAttempt = attemptId;
    return true;
  }

  function formatHKT(ms) {
    if (typeof Schedule !== 'undefined' && Schedule.formatHKT) {
      return Schedule.formatHKT(ms);
    }
    return (
      new Date(ms).toLocaleString('zh-HK', {
        timeZone: 'Asia/Hong_Kong',
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
      }) + ' HKT'
    );
  }

  /**
   * Active session builder (in-memory until finalized).
   */
  function createSession(opts) {
    const startedAtMs = Date.now();
    const session = {
      id: uid(),
      groupSlug: opts.groupSlug || '',
      groupTitle: opts.groupTitle || '',
      startedAt: new Date(startedAtMs).toISOString(),
      startedAtMs: startedAtMs,
      endedAt: null,
      totalMs: 0,
      quizzes: [],
      chunks: [],
      _openQuiz: null,
      _excludedMs: 0,
      _heldMs: 0,
      _heldAt: null,
      _persisted: false,
      _shadowWait: null,
    };
    liveSessions[session.id] = session;

    function pendingHold(from, now) {
      if (from == null) return 0;
      return Math.max(0, now - from);
    }

    function sessionHeldMs(now) {
      return (session._heldMs || 0) + pendingHold(session._heldAt, now);
    }

    function quizHeldMs(open, now) {
      if (!open) return 0;
      return (open.heldMs || 0) + pendingHold(open.heldAt, now);
    }

    /** Pause practice timing while the Q32 demonstration overlay is open. */
    function holdPractice() {
      const now = Date.now();
      if (session._heldAt == null) session._heldAt = now;
      const open = session._openQuiz;
      if (open && open.heldAt == null) open.heldAt = now;
    }

    function releasePractice() {
      const now = Date.now();
      if (session._heldAt != null) {
        session._heldMs = (session._heldMs || 0) + pendingHold(session._heldAt, now);
        session._heldAt = null;
      }
      const open = session._openQuiz;
      if (open && open.heldAt != null) {
        open.heldMs = (open.heldMs || 0) + pendingHold(open.heldAt, now);
        open.heldAt = null;
      }
    }

    function startQuiz(meta) {
      const now = Date.now();
      // If a quiz was left open (shouldn't happen), close as abandoned
      if (session._openQuiz) {
        session._openQuiz = null;
      }
      session._openQuiz = {
        quizId: meta.quiz_id,
        objective: meta.objective || '',
        level: meta.level != null ? meta.level : null,
        kind: meta.kind || 'chunk',
        chunkId: meta.kind === 'chunk' ? meta.chunk_id : null,
        sentenceId:
          meta.kind === 'sentence' && meta.sentence_id != null && meta.sentence_id !== ''
            ? meta.sentence_id
            : null,
        startedAt: new Date(now).toISOString(),
        startedAtMs: now,
        heldMs: 0,
        heldAt: null,
      };
      if (session._heldAt != null) session._openQuiz.heldAt = Date.now();
      return session._openQuiz;
    }

    function endQuiz(meta) {
      const now = Date.now();
      const open = session._openQuiz;
      if (!open) return null;
      const elapsedMs = Math.max(0, now - open.startedAtMs - quizHeldMs(open, now));
      const timingValid = isQuizDurationValid(elapsedMs);
      const record = {
        quizId: open.quizId,
        objective: open.objective,
        level: open.level,
        kind: open.kind,
        chunkId: open.chunkId,
        sentenceId: open.sentenceId != null ? open.sentenceId : null,
        startedAt: open.startedAt,
        endedAt: new Date(now).toISOString(),
        // Drop the number when invalid so totals and the stats page cannot show it.
        durationMs: timingValid ? elapsedMs : null,
        timingValid: timingValid,
      };
      var waited = session._shadowWait && open.shadowAttempt
        ? session._shadowWait[open.shadowAttempt]
        : null;
      if (open.shadowAttempt) record.shadowAttempt = open.shadowAttempt;
      if (open.shadowAnalysis) record.shadowAnalysis = open.shadowAnalysis;
      else if (waited && waited.quizId === open.quizId) record.shadowAnalysis = waited.analysis;
      if (waited && open.shadowAttempt) delete session._shadowWait[open.shadowAttempt];
      session.quizzes.push(record);
      session._openQuiz = null;
      if (!timingValid) session._excludedMs += elapsedMs;
      return record;
    }

    function finalize(reason) {
      const now = Date.now();
      // Drop open quiz without counting (abandoned mid-quiz).
      session._openQuiz = null;
      session.endedAt = new Date(now).toISOString();
      // Wall clock from 開始練習, minus completed quizzes over the 2-minute cap.
      // Quizzes at exactly MAX_VALID_QUIZ_MS stay inside this total.
      const wallMs = Math.max(0, now - session.startedAtMs);
      session.totalMs = Math.max(0, wallMs - sessionHeldMs(now) - (session._excludedMs || 0));
      session.chunks = aggregateChunks(session.quizzes);
      // Strip internal fields before save
      const saved = {
        id: session.id,
        groupSlug: session.groupSlug,
        groupTitle: session.groupTitle,
        startedAt: session.startedAt,
        endedAt: session.endedAt,
        totalMs: session.totalMs,
        quizCount: session.quizzes.length,
        reason: reason || 'complete',
        quizzes: session.quizzes,
        chunks: session.chunks,
      };
      if (saved.quizCount === 0) {
        return null; // don't persist empty sessions
      }
      session._persisted = true;
      const all = loadAll();
      all.sessions.unshift(saved);
      if (all.sessions.length > MAX_SESSIONS) {
        all.sessions = all.sessions.slice(0, MAX_SESSIONS);
      }
      saveAll(all);
      return saved;
    }

    function getElapsedMs() {
      return Math.max(0, Date.now() - session.startedAtMs - sessionHeldMs(Date.now()));
    }

    return {
      id: session.id,
      startQuiz,
      endQuiz,
      finalize,
      holdPractice,
      releasePractice,
      getElapsedMs,
      get quizzes() {
        return session.quizzes;
      },
    };
  }

  function listSessions() {
    return loadAll().sessions.slice();
  }

  function getSession(id) {
    return loadAll().sessions.find((s) => s.id === id) || null;
  }

  function clearAll() {
    localStorage.removeItem(KEY);
  }

  global.Timing = {
    KEY,
    MAX_VALID_QUIZ_MS,
    isQuizDurationValid,
    isQuizCounted,
    practiceTotalMs,
    excludedQuizCount,
    chunksForSession,
    quizTimePresentation,
    sanitizeShadowAnalysis,
    shadowAnalysisPresentation,
    writeShadowAnalysis,
    armShadowAttempt,
    createSession,
    listSessions,
    getSession,
    clearAll,
    formatDuration,
    formatHKT,
    loadAll,
  };
})(window);
