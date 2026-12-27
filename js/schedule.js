/** Completion-based SRS stage unlock (Asia/Hong_Kong). Does not use added_at. */
(function (global) {
  const HOUR_MS = 3600 * 1000;
  const DAY_MS = 24 * HOUR_MS;
  const SENTENCE_WAIT_MS = 1 * DAY_MS;

  /** Dense stages: T01, T02, T03 (indices 0–2). At most one chunk in dense at a time. */
  const DENSE_MAX_INDEX = 2;
  /** T1 stage index (after T03). Next chunk may start T01 when previous unlocks T1. */
  const T1_STAGE_INDEX = 3;

  /**
   * Ordered chunk-style stage labels: T01, T02, T03, T1 … T{last}.
   * Chunk dues use the default (T19). Sentence units pass 30.
   */
  function chunkStageLabels(lastNumbered) {
    const last = lastNumbered == null ? 19 : lastNumbered | 0;
    const labels = ['T01', 'T02', 'T03'];
    for (let i = 1; i <= last; i++) labels.push('T' + i);
    return labels;
  }

  /** T01 / T02 / T03 / T1 … Tn. Passage labels are T+N and do not match. */
  function isChunkStyleStageLabel(label) {
    return /^T\d+$/.test(String(label));
  }

  /**
   * Wait AFTER finishing all dues at completedStageIndex, before next stage unlocks.
   * T01→T02: 1h, T02→T03: 3h, T03→T1: 24h, T1→T2: 1.5d, T2→T3: 2.25d,
   * then each wait × 1.5.
   */
  function chunkWaitAfterStage(completedStageIndex) {
    if (completedStageIndex < 0) return 0;
    if (completedStageIndex === 0) return 1 * HOUR_MS;
    if (completedStageIndex === 1) return 3 * HOUR_MS;
    if (completedStageIndex === 2) return 24 * HOUR_MS;
    if (completedStageIndex === 3) return 1.5 * DAY_MS;
    // completedStageIndex >= 4 (finished T2 or later): 2.25d × 1.5^(n-4)
    let interval = 2.25 * DAY_MS;
    for (let i = 4; i < completedStageIndex; i++) interval *= 1.5;
    return interval;
  }

  /** Default chunk timeline state when never practiced. */
  function defaultChunkState() {
    return { lastCompletedAt: null, stageIndex: 0 };
  }

  /** Default Passage timeline state when never practiced. */
  function defaultPassageState() {
    return { lastCompletedAt: null, stageIndex: 0 };
  }

  /**
   * Legacy name for the Passage cursor. Still the whole-passage timeline,
   * not the middle Sentence layer (`defaultSentenceUnitState`).
   */
  function defaultSentenceState() {
    return defaultPassageState();
  }

  /** Default per-sentence unit cursor. Same shape as a Passage cursor. */
  function defaultSentenceUnitState() {
    return { lastCompletedAt: null, stageIndex: 0 };
  }

  /**
   * Whether the chunk's current stageIndex is unlocked at `now`.
   * T01 (index 0) is immediate; later stages need lastCompletedAt + wait.
   */
  function isChunkStageReady(chunkState, now) {
    const state = chunkState || defaultChunkState();
    const si = state.stageIndex | 0;
    if (si < 0) return false;
    if (si === 0) return true;
    if (!state.lastCompletedAt) return false;
    const unlockedAt =
      new Date(state.lastCompletedAt).getTime() + chunkWaitAfterStage(si - 1);
    return now >= unlockedAt;
  }

  /**
   * Move the chunk cursor only when this stage is unlocked and no quiz
   * on the chunk is still due. Completing an earlier catch-up while the
   * current stage is waiting must leave stageIndex and lastCompletedAt
   * alone. hasRemainingDue is checked after the pass is recorded.
   */
  function shouldAdvanceChunk(chunkState, now, hasRemainingDue) {
    if (hasRemainingDue) return false;
    return isChunkStageReady(chunkState, now);
  }

  /** ISO / ms when the chunk's current stage becomes ready (null if already or unknown). */
  function chunkStageReadyAt(chunkState) {
    const state = chunkState || defaultChunkState();
    const si = state.stageIndex | 0;
    if (si === 0) return null;
    if (!state.lastCompletedAt) return null;
    return new Date(state.lastCompletedAt).getTime() + chunkWaitAfterStage(si - 1);
  }

  /** True while stageIndex is still T01 / T02 / T03 (dense window). */
  function isChunkInDense(chunkState) {
    const si = (chunkState || defaultChunkState()).stageIndex | 0;
    return si >= 0 && si <= DENSE_MAX_INDEX;
  }

  /**
   * Previous chunk has unlocked through T1: finished T03 and either already past T1,
   * or currently at T1 with the 24h wait elapsed (T1 ready).
   */
  function hasUnlockedThroughT1(chunkState, now) {
    const state = chunkState || defaultChunkState();
    const si = state.stageIndex | 0;
    if (si > T1_STAGE_INDEX) return true;
    if (si < T1_STAGE_INDEX) return false;
    return isChunkStageReady(state, now);
  }

  /**
   * Chunk already introduced in a prior group (or marked shared): does not
   * occupy the dense T01–T03 slot and does not gate the next *new* chunk.
   */
  function isAlreadyIntroduced(chunk) {
    return !!(
      chunk &&
      (chunk.already_introduced === true || chunk.shared_with_prior_group)
    );
  }

  /**
   * Chunk marked skip / skipped in groups.json: never emits quiz dues,
   * counts as admitted for join-ORDER (does not block the next chunk),
   * and does not occupy dense T01–T03.
   */
  function isSkipped(chunk) {
    return !!(chunk && (chunk.skip === true || chunk.skipped === true));
  }

  /** Skipped or already_introduced: no dense occupancy / dense gate role. */
  function ignoresDense(chunk) {
    return isSkipped(chunk) || isAlreadyIntroduced(chunk);
  }

  /**
   * Left dense: SKIP, reuse (already_introduced / shared_with_prior_group),
   * or unlocked through T1 — the same unlock the chunk layer uses before the
   * next chunk may start. Still in T01–T03, or at T1 before the 24h wait,
   * has not left dense. A missing chunk row has not.
   */
  function chunkHasLeftDense(chunk, chunkState, now) {
    if (!chunk) return false;
    if (ignoresDense(chunk)) return true;
    return hasUnlockedThroughT1(chunkState, now);
  }

  /**
   * Per-sentence under-chunk gate. Every Keep chunk in `sentence.chunk_ids`
   * must have left dense. Other sentences' chunks are not consulted.
   * Empty chunk_ids passes. A missing sentence, or a chunk id with no row,
   * fails closed.
   */
  function sentenceKeepChunksLeftDense(sentence, chunks, getChunkState, now) {
    if (!sentence || !Array.isArray(sentence.chunk_ids)) return false;
    const byId = new Map();
    (chunks || []).forEach((chunk) => {
      if (chunk && chunk.id != null) byId.set(chunk.id, chunk);
    });
    for (let i = 0; i < sentence.chunk_ids.length; i++) {
      const id = sentence.chunk_ids[i];
      const chunk = byId.get(id);
      const state = typeof getChunkState === 'function' ? getChunkState(id) : null;
      if (!chunkHasLeftDense(chunk, state, now)) return false;
    }
    return true;
  }

  /**
   * Chunks array is join order. Two gates:
   * 1) ORDER: chunk i is admitted only after chunk i-1 has been admitted
   *    (entered T01 or later). Applies to new, already_introduced, and skip.
   *    Skipped chunks are treated as already admitted once ORDER allows,
   *    so they never block the next chunk. Never jump past an earlier chunk.
   * 2) DENSE: at most one *new* (non-skip, non-already_introduced) chunk
   *    in T01–T03. A new chunk waits until the nearest previous dense-eligible
   *    chunk has unlocked through T1. skip / already_introduced do NOT count
   *    toward dense occupancy (but still obey ORDER).
   * getChunkState(chunkId) → progress state for that chunk.
   */
  function isChunkAdmitted(chunks, chunkId, getChunkState, now) {
    return admittedChunkIds(chunks, getChunkState, now).has(chunkId);
  }

  /** Set of admitted chunk ids for a group at `now` (order + dense). */
  function admittedChunkIds(chunks, getChunkState, now) {
    const list = chunks || [];
    const out = new Set();
    for (let i = 0; i < list.length; i++) {
      const c = list[i];
      // ORDER: previous chunk must already be admitted
      if (i > 0 && !out.has(list[i - 1].id)) continue;
      // skip / already_introduced: admitted for ORDER; no dense wait
      if (isSkipped(c) || isAlreadyIntroduced(c)) {
        out.add(c.id);
        continue;
      }
      // DENSE: new chunk waits for nearest prior dense-eligible chunk → T1
      let ok = true;
      for (let j = i - 1; j >= 0; j--) {
        if (ignoresDense(list[j])) continue;
        ok = hasUnlockedThroughT1(getChunkState(list[j].id), now);
        break;
      }
      if (ok) out.add(c.id);
    }
    return out;
  }

  /**
   * Passage objectives live on `passage_schedule`.
   * A file that has not been migrated yet still has them on `sentence_schedule`
   * and no `passage_schedule` key — read that only as a fallback.
   * Once `passage_schedule` exists, `sentence_schedule` is the middle Sentence
   * layer and must not feed Passage dues.
   */
  function passageScheduleTable(schedule) {
    if (
      schedule &&
      Object.prototype.hasOwnProperty.call(schedule, 'passage_schedule') &&
      schedule.passage_schedule &&
      typeof schedule.passage_schedule === 'object'
    ) {
      return schedule.passage_schedule;
    }
    return (schedule && schedule.sentence_schedule) || {};
  }

  /**
   * Middle Sentence layer (Q20–Q26 stages). A stage is due only when a
   * manifest quiz uses that objective; missing quizzes are not invented.
   * If `passage_schedule` is absent, `sentence_schedule` is still the legacy
   * Passage table — do not treat it as Sentence objectives.
   *
   * A ready stage with no quiz for that sentence unit is already complete.
   * `vacuousSentenceAdvanceCount` is 1 in that case so callers can step the
   * cursor once; the chunk wait then applies. Full-suite units stop on the
   * stage that has a quiz. Showing those quizzes also requires every Keep
   * chunk under the sentence to have left dense.
   */
  function sentenceScheduleTable(schedule) {
    if (
      !schedule ||
      !Object.prototype.hasOwnProperty.call(schedule, 'passage_schedule')
    ) {
      return {};
    }
    const table = schedule.sentence_schedule;
    return table && typeof table === 'object' ? table : {};
  }

  function isTimelineStageReady(state, now, waitMs) {
    const cursor = state || defaultPassageState();
    const si = cursor.stageIndex | 0;
    if (si < 0) return false;
    if (si === 0) return true;
    if (!cursor.lastCompletedAt) return false;
    const unlockedAt = new Date(cursor.lastCompletedAt).getTime() + waitMs;
    return now >= unlockedAt;
  }

  function timelineStageReadyAt(state, waitMs) {
    const cursor = state || defaultPassageState();
    const si = cursor.stageIndex | 0;
    if (si === 0) return null;
    if (!cursor.lastCompletedAt) return null;
    return new Date(cursor.lastCompletedAt).getTime() + waitMs;
  }

  /** Passage wait is 1 day, so T+N lines up with day N. */
  function isPassageStageReady(passageState, now) {
    return isTimelineStageReady(passageState, now, SENTENCE_WAIT_MS);
  }

  /** Legacy name. Passage timeline, not the Sentence layer. */
  function isSentenceStageReady(sentenceState, now) {
    return isPassageStageReady(sentenceState, now);
  }

  /**
   * Flat day wait kept for older callers. Sentence units use chunk waits
   * (`chunkWaitAfterStage`), not this constant. Passage still uses 1 day.
   */
  const SENTENCE_UNIT_WAIT_MS = SENTENCE_WAIT_MS;

  /**
   * Sentence-unit waits match chunk: 1h → 3h → 24h → 1.5d → 2.25d → ×1.5.
   * Passage stays on the 1-day wait.
   */
  function isSentenceUnitStageReady(unitState, now) {
    return isChunkStageReady(unitState || defaultSentenceUnitState(), now);
  }

  function passageStageReadyAt(passageState) {
    return timelineStageReadyAt(passageState, SENTENCE_WAIT_MS);
  }

  function sentenceStageReadyAt(sentenceState) {
    return passageStageReadyAt(sentenceState);
  }

  function sentenceUnitStageReadyAt(unitState) {
    return chunkStageReadyAt(unitState || defaultSentenceUnitState());
  }

  /** Union of a schedule table's stage labels, sorted by T+N. Empty table → T+1..T+30. */
  function orderedStageLabels(table) {
    const keys = Object.keys(table || {});
    if (!keys.length) {
      const labels = [];
      for (let d = 1; d <= 30; d++) labels.push('T+' + d);
      return labels;
    }
    const seen = new Set();
    for (const k of keys) {
      for (const s of table[k] || []) {
        if (s) seen.add(s);
      }
    }
    if (!seen.size) {
      const labels = [];
      for (let d = 1; d <= 30; d++) labels.push('T+' + d);
      return labels;
    }
    return Array.from(seen).sort((a, b) => {
      const na = parseInt(String(a).replace(/^T\+/, ''), 10);
      const nb = parseInt(String(b).replace(/^T\+/, ''), 10);
      if (Number.isFinite(na) && Number.isFinite(nb) && na !== nb) return na - nb;
      return String(a).localeCompare(String(b));
    });
  }

  function passageStageLabels(schedule) {
    return orderedStageLabels(passageScheduleTable(schedule));
  }

  /** Legacy name for Passage stage labels. */
  function sentenceStageLabels(schedule) {
    return passageStageLabels(schedule);
  }

  /**
   * Chunk-style sentence tables (T01 / T02 / T03 / T1 …) walk the same
   * ordered labels as chunks, through T30, so stageIndex lines up with
   * chunkWaitAfterStage. A table that is still T+N keeps that order.
   */
  function sentenceUnitStageLabels(schedule) {
    const table = sentenceScheduleTable(schedule);
    const present = [];
    Object.keys(table).forEach((key) => {
      (table[key] || []).forEach((label) => {
        if (label) present.push(label);
      });
    });
    if (present.some(isChunkStyleStageLabel)) return chunkStageLabels(30);
    return orderedStageLabels(table);
  }

  function quizOccupiesSentenceStage(q, schedule, sentenceId, label) {
    if (!q || q.kind !== 'sentence') return false;
    if (q.sentence_id !== sentenceId) return false;
    const planned = (sentenceScheduleTable(schedule) || {})[q.objective] || [];
    if (!planned.includes(label)) return false;
    if (
      Array.isArray(q.schedule_stages) &&
      q.schedule_stages.length &&
      !q.schedule_stages.includes(label)
    ) {
      return false;
    }
    return true;
  }

  /**
   * 1 when the sentence unit's current stage is ready and no manifest quiz
   * uses it; 0 otherwise. At most one, because stepping starts the wait.
   * Does not advance past the last label.
   */
  function vacuousSentenceAdvanceCount({ schedule, quizzes, sentenceId, state, now }) {
    const labels = sentenceUnitStageLabels(schedule);
    const cursor = state || defaultSentenceUnitState();
    const si = cursor.stageIndex | 0;
    if (si < 0 || si >= labels.length - 1) return 0;
    if (!isSentenceUnitStageReady(cursor, now)) return 0;
    const label = labels[si];
    const occupies = (quizzes || []).some((q) =>
      quizOccupiesSentenceStage(q, schedule, sentenceId, label)
    );
    return occupies ? 0 : 1;
  }

  /**
   * Step every sentence whose current stage has no quiz. `advance` must
   * persist one stage and stamp lastCompletedAt so the next call sees the wait.
   */
  function fastForwardVacuousSentenceUnits({
    schedule,
    quizzes,
    sentences,
    now,
    getState,
    advance,
    keepChunksLeftDense,
  }) {
    (sentences || []).forEach((s) => {
      if (!s || s.id == null || s.id === '') return;
      if (typeof keepChunksLeftDense === 'function' && !keepChunksLeftDense(s)) return;
      let guard = 0;
      while (guard++ < 48) {
        const state = getState(s.id);
        if (
          !vacuousSentenceAdvanceCount({
            schedule,
            quizzes,
            sentenceId: s.id,
            state,
            now,
          })
        ) {
          break;
        }
        advance(s.id);
      }
    });
  }

  function dueOnTimeline(labels, state, ready, planned, scheduleStages, done) {
    const cursor = state || defaultPassageState();
    const si = cursor.stageIndex | 0;
    if (si < 0 || si >= labels.length) return [];
    if (!ready) return [];
    const label = labels[si];
    if (!planned.includes(label)) return [];
    if (
      Array.isArray(scheduleStages) &&
      scheduleStages.length &&
      !scheduleStages.includes(label)
    ) {
      return [];
    }
    if (done.has(label)) return [];
    return [label];
  }

  /**
   * Earliest planned chunk label at or before the current stage that this
   * quiz has not completed. One label only. The current label is due only
   * when that stage is ready. An earlier missed label is due even while the
   * current stage is still waiting, so a quiz planned only at T01 still
   * appears after the chunk has moved on. Passage and sentence timelines
   * do not use this.
   */
  function chunkCatchUpLabel(labels, stageIndex, planned, done, state, now) {
    let earliest = null;
    let earliestIndex = Infinity;
    for (let i = 0; i < planned.length; i++) {
      const label = planned[i];
      const idx = labels.indexOf(label);
      if (idx < 0 || idx > stageIndex) continue;
      if (done.has(label)) continue;
      if (idx < earliestIndex) {
        earliestIndex = idx;
        earliest = label;
      }
    }
    if (!earliest) return [];
    if (earliestIndex === stageIndex && !isChunkStageReady(state, now)) return [];
    return [earliest];
  }

  /**
   * Due stage labels for one quiz under completion-based unlock.
   * Passage and sentence: only the timeline's current stage can be due
   * (once ready and not yet marked on that quiz).
   * Chunk: the current stage, plus catch-up of the earliest uncompleted
   * planned label at or before that stage. One label, not every miss.
   * Pass admitted=false to suppress chunk dues for a chunk not yet admitted.
   * Pass underChunkGate, or underChunksLeftDense=false, to hide sentence-layer
   * dues until every Keep chunk under that sentence has left dense.
   * That is every objective on sentence_schedule, including Q26
   * sentence_usage_feature_judgment. The left-dense rule itself is unchanged.
   * Passage dues ignore both.
   */
  function dueStages({
    objective,
    kind,
    schedule,
    chunkState,
    sentenceState,
    passageState,
    sentenceUnitState,
    completedStages,
    now,
    admitted,
    skipped,
    scheduleStages,
    underChunksLeftDense,
    underChunkGate,
  }) {
    const done = new Set(completedStages || []);
    if (kind === 'passage') {
      const state = passageState || sentenceState || defaultPassageState();
      const planned = (passageScheduleTable(schedule) || {})[objective] || [];
      return dueOnTimeline(
        passageStageLabels(schedule),
        state,
        isPassageStageReady(state, now),
        planned,
        scheduleStages,
        done
      );
    }
    if (kind === 'sentence') {
      if (underChunkGate) {
        const open = sentenceKeepChunksLeftDense(
          underChunkGate.sentence,
          underChunkGate.chunks,
          underChunkGate.getChunkState,
          now
        );
        if (!open) return [];
      } else if (underChunksLeftDense === false) {
        return [];
      }
      const state = sentenceUnitState || defaultSentenceUnitState();
      const planned = (sentenceScheduleTable(schedule) || {})[objective] || [];
      return dueOnTimeline(
        sentenceUnitStageLabels(schedule),
        state,
        isSentenceUnitStageReady(state, now),
        planned,
        scheduleStages,
        done
      );
    }

    // skip / skipped chunks never emit dues (even if admitted for ORDER)
    if (skipped === true) return [];
    if (admitted === false) return [];

    const labels = chunkStageLabels();
    const state = chunkState || defaultChunkState();
    const si = state.stageIndex | 0;
    if (si < 0 || si >= labels.length) return [];
    const planned = (schedule.chunk_schedule || {})[objective] || [];
    return chunkCatchUpLabel(labels, si, planned, done, state, now);
  }

  function latestDueStage(due) {
    if (!due.length) return null;
    return due[due.length - 1];
  }

  /**
   * Explicit same-chunk objective order. When two due quizzes use
   * objectives that are both in this list, the earlier entry is practiced
   * first. Q37 yifa_to_mixed_sentence_pick stays ahead of the older
   * Q37 mixed_sentence_to_yifa_classification, which stays ahead of
   * Q36 yifa_to_yue_example, which stays ahead of Q33
   * pronunciation_contrast. On the same chunk, Q49
   * sounding_mnemonic_to_combined_image stays ahead of Q50
   * combined_image_to_meaning_object, which stays ahead of Q51
   * yifa_to_meaning_object_link, which stays ahead of Q52
   * sounding_short_to_sounding_split_link, which stays ahead of Q53
   * sounding_object_description_to_sounding_split, which stays ahead of Q54
   * sounding_mnemonic_to_spoken_japanese, which stays ahead of Q55
   * combined_image_to_sounding_short_bubbles, which stays ahead of Q56
   * listen_sounding_pieces_combined_image, which stays ahead of Q57
   * combined_image_to_sounding_object, which stays ahead of Q58
   * passage_yifa_to_scene, which stays ahead of Q59
   * passage_yifa_to_yue_example, which stays ahead of Q34
   * yifa_to_spoken_target. Alphabetical localeCompare would
   * put Q33 first, and would put Q50 ahead of Q49. Objectives outside
   * this list, and a listed objective compared with an unlisted one,
   * keep localeCompare, so unrelated objectives stay where they were.
   */
  const OBJECTIVE_PRACTICE_ORDER = [
    'yifa_to_mixed_sentence_pick',
    'mixed_sentence_to_yifa_classification',
    'yifa_to_yue_example',
    'pronunciation_contrast',
    'sounding_mnemonic_to_combined_image',
    'combined_image_to_meaning_object',
    'yifa_to_meaning_object_link',
    'sounding_short_to_sounding_split_link',
    'sounding_object_description_to_sounding_split',
    'sounding_mnemonic_to_spoken_japanese',
    'combined_image_to_sounding_short_bubbles',
    'listen_sounding_pieces_combined_image',
    'combined_image_to_sounding_object',
    'passage_yifa_to_scene',
    'passage_yifa_to_yue_example',
    'yifa_to_spoken_target',
  ];

  function compareObjectives(a, b) {
    const left = a || '';
    const right = b || '';
    if (left === right) return 0;
    const ia = OBJECTIVE_PRACTICE_ORDER.indexOf(left);
    const ib = OBJECTIVE_PRACTICE_ORDER.indexOf(right);
    if (ia !== -1 && ib !== -1 && ia !== ib) return ia - ib;
    return String(left).localeCompare(String(right));
  }

  /**
   * Due-queue order: kind (chunk, then sentence, then passage), then
   * level, then chunk_id, then sentence_id, then objective, then quiz_id.
   * Kind, level, and chunk_id are unchanged. Objective order is
   * compareObjectives, not a bare localeCompare.
   */
  /**
   * Test-site practice sequence. When every manifest row has a sequence
   * number, the practice page walks that list in sequence order.
   * Repeats stay as separate steps. SRS due filtering, waits, and
   * OBJECTIVE_PRACTICE_ORDER do not drop or reshuffle those steps.
   * Returns null when the manifest is not a fixed sequence.
   */
  function quizzesForPracticeChunk(quizzes, chunkId) {
    const list = quizzes || [];
    if (chunkId == null || chunkId === '') return list;
    const id = chunkId | 0;
    return list.filter(function (row) {
      return row && (row.chunk_id | 0) === id;
    });
  }

  function fixedPracticeSequence(quizzes) {
    const list = quizzes || [];
    if (!list.length) return null;
    for (let i = 0; i < list.length; i++) {
      if (!list[i] || list[i].sequence == null || list[i].sequence === '') return null;
    }
    return list.slice().sort(function (a, b) {
      const chunkDelta = (a.chunk_id | 0) - (b.chunk_id | 0);
      if (chunkDelta) return chunkDelta;
      return (a.sequence | 0) - (b.sequence | 0);
    });
  }

  /** T1 finished → T2 waits 6 hours. Each later gap is the previous gap × 1.5. */
  const PRACTICE_T1_T2_WAIT_MS = 6 * HOUR_MS;
  const PRACTICE_T2_T3_WAIT_MS = 9 * HOUR_MS;
  const PRACTICE_T3_T4_WAIT_MS = PRACTICE_T2_T3_WAIT_MS * 1.5;
  const PRACTICE_T4_T5_WAIT_MS = PRACTICE_T3_T4_WAIT_MS * 1.5;
  const PRACTICE_T5_T6_WAIT_MS = PRACTICE_T4_T5_WAIT_MS * 1.5;
  const PRACTICE_SLOT_ORDER = [];
  const PRACTICE_WAIT_AFTER_SLOT = {};
  const PRACTICE_FINISH_KEY = {};
  (function buildPracticeSlots() {
    let wait = PRACTICE_T1_T2_WAIT_MS;
    for (let n = 1; n <= 17; n++) {
      const slot = 'T' + n;
      PRACTICE_SLOT_ORDER.push(slot);
      PRACTICE_FINISH_KEY[slot] = 't' + n + 'FinishedAt';
      if (n === 1) {
        PRACTICE_WAIT_AFTER_SLOT[slot] = PRACTICE_T1_T2_WAIT_MS;
      } else if (n === 2) {
        PRACTICE_WAIT_AFTER_SLOT[slot] = PRACTICE_T2_T3_WAIT_MS;
        wait = PRACTICE_T2_T3_WAIT_MS;
      } else if (n < 17) {
        wait = wait * 1.5;
        PRACTICE_WAIT_AFTER_SLOT[slot] = wait;
      }
    }
  })();

  function practiceSlotRows(sequence, slot) {
    return (sequence || []).filter(function (row) {
      return row && row.schedule_slot === slot;
    });
  }

  function completedSequenceSet(state) {
    const done = Object.create(null);
    const list = state && Array.isArray(state.completedSequences) ? state.completedSequences : [];
    for (let i = 0; i < list.length; i++) done[list[i] | 0] = true;
    return done;
  }

  function practiceSlotComplete(sequence, state, slot) {
    const rows = practiceSlotRows(sequence, slot);
    if (!rows.length) return false;
    const done = completedSequenceSet(state);
    for (let i = 0; i < rows.length; i++) {
      if (!done[rows[i].sequence | 0]) return false;
    }
    return true;
  }

  function unfinishedSlotSteps(sequence, state, slot) {
    const done = completedSequenceSet(state);
    return practiceSlotRows(sequence, slot).filter(function (row) {
      return !done[row.sequence | 0];
    });
  }

  function practiceWaitHoursLabel(waitMs) {
    const hours = waitMs / HOUR_MS;
    if (Math.abs(hours - Math.round(hours)) < 1e-9) return String(Math.round(hours));
    return String(hours);
  }

  function practiceWaitMessage(nextSlot, previousSlot, waitMs, readyAt) {
    return (
      nextSlot +
      ' 未到。' +
      previousSlot +
      ' 完成之後要等 ' +
      practiceWaitHoursLabel(waitMs) +
      ' 小時，可以喺 ' +
      formatHKT(readyAt) +
      ' 開始。'
    );
  }

  function practiceSlotFinished(sequence, slotState, slot) {
    const finishKey = PRACTICE_FINISH_KEY[slot];
    return practiceSlotComplete(sequence, slotState, slot) && isIsoTime(slotState[finishKey]);
  }

  /** T1 is finished when every T1 sequence step is completed. The T2 wait is separate. */
  function practiceT1Finished(quizzes, state) {
    const sequence = fixedPracticeSequence(quizzes);
    if (!sequence) return false;
    return practiceSlotComplete(sequence, state || {}, 'T1');
  }

  /**
   * True when this chunk is already on T2 or later: any T2+ sequence step
   * is stored, or a T2+ finish stamp exists. Used so a later chunk stays
   * admitted even if the T1 finish stamp is missing.
   */
  function practicePastT2Start(quizzes, state) {
    const sequence = fixedPracticeSequence(quizzes);
    if (!sequence) return false;
    const slotState = state || {};
    const done = completedSequenceSet(slotState);
    for (let i = 0; i < PRACTICE_SLOT_ORDER.length; i++) {
      const slot = PRACTICE_SLOT_ORDER[i];
      if (slot === 'T1') continue;
      if (isIsoTime(slotState[PRACTICE_FINISH_KEY[slot]])) return true;
      const rows = practiceSlotRows(sequence, slot);
      for (let r = 0; r < rows.length; r++) {
        if (done[rows[r].sequence | 0]) return true;
      }
    }
    return false;
  }

  /**
   * The next practice chunk may be added when this chunk's T2 can start:
   * T1 is finished and the stored T1 finish time plus 6 hours has elapsed.
   * Opening or answering T2 is not required. If this chunk is already past
   * that T2 start, the next chunk stays admitted.
   */
  function practiceChunkAllowsNext(quizzes, state, now) {
    const slotState = state || {};
    if (practicePastT2Start(quizzes, slotState)) return true;
    const sequence = fixedPracticeSequence(quizzes);
    if (!sequence) return false;
    if (!practiceSlotFinished(sequence, slotState, 'T1')) return false;
    const nowMs = now == null ? Date.now() : now;
    const readyAt = Date.parse(slotState.t1FinishedAt) + PRACTICE_T1_T2_WAIT_MS;
    return nowMs >= readyAt;
  }

  /** Cross-sentence wait: 1 hour after the previous sentence's first practice chunk finished T1. */
  const PRACTICE_CROSS_SENTENCE_WAIT_MS = 1 * HOUR_MS;

  /**
   * The next sentence's first practice chunk may unlock when the previous
   * sentence's first practice chunk has finished T1 and 1 hour has passed.
   * Finished T1 uses the same clock as the next-chunk gate: every T1 step
   * is stored and t1FinishedAt is set. Opening T2 is not required. A chunk
   * already past T2 stays finished, so existing progress is not relocked.
   */
  function practiceChunkAllowsNextSentence(quizzes, state, now) {
    const slotState = state || {};
    if (practicePastT2Start(quizzes, slotState)) return true;
    const sequence = fixedPracticeSequence(quizzes);
    if (!sequence) return false;
    if (!practiceSlotFinished(sequence, slotState, 'T1')) return false;
    const nowMs = now == null ? Date.now() : now;
    const readyAt = Date.parse(slotState.t1FinishedAt) + PRACTICE_CROSS_SENTENCE_WAIT_MS;
    return nowMs >= readyAt;
  }

  /**
   * Practice chunks with V2 materials, in passage order.
   * The first chunk is available at the start. Each later chunk is added
   * only when the previous chunk has finished T1 and the 6-hour wait after
   * T1 has elapsed — the moment that previous chunk's T2 can start.
   */
  /**
   * Temporary unlock for sentences already on the site. Each listed group's
   * first practice chunk is admitted immediately, even when the previous
   * sentence's first chunk has not finished T1 plus 1 hour. Later chunks
   * inside the same sentence still wait 6 hours after the previous chunk's
   * T1. Sentences added later are not listed here, so they still follow
   * PRACTICE_GROUP_PREDECESSOR and the 1-hour cross-sentence wait.
   */
  const PRACTICE_TEMP_UNLOCK_CURRENT_FIRST_CHUNKS = {
    'goku-semai-roji': true,
    'chuushajou-kara-kekkou-hanaretemasune': true,
    'iika-minna-kyouwa-tadano-bbq-janaizo': true,
    'aruimi-taisetsuna-shoudan-demoarunda': true,
    'taisetsuna-shoudan-nanoni': true,
    'doushitemo-tsureteikette-urusakutena': true,
    'asokossune-chotto-tsukuno-hayakattadesukane': true,
    'iyaiya-kouiu-kotoni-hayasugirutte-kotowa-naizo': true,
    'arewa-tashika-beigetsushojino': true,
    'korewa-futabashojino-noharasan-janaidesuka': true,
    'ohisashiburidesune-batsudasan-moshikashite-sochiramo-tareisanno-osasoide': true,
    'moshikashite-sochiramo-tareisanno-osasoide': true,
    'masaka-raibaruno-made-yobareteitanante': true,
    'touchan-oratachimo-hayaku-youishite-oniku-tabeyo': true,
  };

  function firstPracticeChunkTempUnlocked(groupSlug) {
    return !!(groupSlug && PRACTICE_TEMP_UNLOCK_CURRENT_FIRST_CHUNKS[groupSlug]);
  }

  /**
   * Cross-sentence follow-on. The first practice chunk of a later sentence
   * waits for the previous sentence's first practice chunk: that chunk
   * finished T1 and the 1-hour wait after T1 has elapsed. The previous
   * sentence's last chunk is not required. Non-practice chunks that are
   * not in the practice list, such as ちょっと, are skipped.
   * 「大切な商談なのに 連れてきちゃったんすか」 skips 大切な and 商談, so its
   * first practice chunk is なのに, which follows ある意味.
   * Current sentences listed in PRACTICE_TEMP_UNLOCK_CURRENT_FIRST_CHUNKS
   * skip this wait for their first practice chunk only.
   */
  const PRACTICE_GROUP_PREDECESSOR = {
    'taisetsuna-shoudan-nanoni': {
      slug: 'aruimi-taisetsuna-shoudan-demoarunda',
      chunkId: 1,
    },
    'doushitemo-tsureteikette-urusakutena': {
      slug: 'taisetsuna-shoudan-nanoni',
      chunkId: 1,
    },
    'asokossune-chotto-tsukuno-hayakattadesukane': {
      slug: 'doushitemo-tsureteikette-urusakutena',
      chunkId: 1,
    },
    'iyaiya-kouiu-kotoni-hayasugirutte-kotowa-naizo': {
      slug: 'asokossune-chotto-tsukuno-hayakattadesukane',
      chunkId: 1,
    },
    'arewa-tashika-beigetsushojino': {
      slug: 'iyaiya-kouiu-kotoni-hayasugirutte-kotowa-naizo',
      chunkId: 1,
    },
    'korewa-futabashojino-noharasan-janaidesuka': {
      slug: 'arewa-tashika-beigetsushojino',
      chunkId: 1,
    },
    'ohisashiburidesune-batsudasan-moshikashite-sochiramo-tareisanno-osasoide': {
      slug: 'korewa-futabashojino-noharasan-janaidesuka',
      chunkId: 1,
    },
    'moshikashite-sochiramo-tareisanno-osasoide': {
      slug: 'ohisashiburidesune-batsudasan-moshikashite-sochiramo-tareisanno-osasoide',
      chunkId: 1,
    },
    'masaka-raibaruno-made-yobareteitanante': {
      slug: 'moshikashite-sochiramo-tareisanno-osasoide',
      chunkId: 3,
    },
    'touchan-oratachimo-hayaku-youishite-oniku-tabeyo': {
      slug: 'masaka-raibaruno-made-yobareteitanante',
      chunkId: 1,
    },
  };

  /**
   * Quiz rows still store the sentence they were packed with.
   * After a card split, group.sentence is the displayed sentence and
   * group.legacySentence keeps the packed sentence so existing quizzes load.
   */
  function quizMatchesGroupSentence(quiz, group) {
    if (!quiz || !group) return false;
    if (quiz.sentence === group.sentence) return true;
    if (group.legacySentence && quiz.sentence === group.legacySentence) return true;
    return false;
  }

  function admittedPracticeChunkIds(chunkIds, quizzesByChunk, getSlotState, now, followOn, groupSlug) {
    const ids = chunkIds || [];
    const out = [];
    for (let i = 0; i < ids.length; i++) {
      const id = ids[i];
      if (i === 0) {
        if (
          followOn &&
          !firstPracticeChunkTempUnlocked(groupSlug) &&
          !practiceChunkAllowsNextSentence(followOn.quizzes || [], followOn.state || null, now)
        ) {
          break;
        }
        out.push(id);
        continue;
      }
      const prev = ids[i - 1];
      const quizzes = typeof quizzesByChunk === 'function' ? quizzesByChunk(prev) : [];
      const state = typeof getSlotState === 'function' ? getSlotState(prev) : null;
      if (!practiceChunkAllowsNext(quizzes, state, now)) break;
      out.push(id);
    }
    return out;
  }

  /**
   * Which practice-sequence steps are available now.
   * Start shows only unfinished T1. Each later T stays hidden until the
   * previous T's stored finish time plus that gap. T2 waits 6 hours after
   * T1, T3 waits 9 hours after T2, then each later gap is × 1.5.
   * The clock uses the stored finish time, not the page-open time.
   * Returns null when the manifest is not a fixed sequence.
   */
  function practiceSequenceGate(quizzes, state, now) {
    const sequence = fixedPracticeSequence(quizzes);
    if (!sequence) return null;
    const nowMs = now == null ? Date.now() : now;
    const slotState = state || {};
    for (let i = 0; i < PRACTICE_SLOT_ORDER.length; i++) {
      const slot = PRACTICE_SLOT_ORDER[i];
      if (i > 0) {
        const previous = PRACTICE_SLOT_ORDER[i - 1];
        if (!practiceSlotFinished(sequence, slotState, previous)) {
          return {
            slot: previous,
            steps: unfinishedSlotSteps(sequence, slotState, previous),
            waitingFor: null,
            readyAt: null,
            message: '',
          };
        }
        const waitMs = PRACTICE_WAIT_AFTER_SLOT[previous];
        const readyAt = Date.parse(slotState[PRACTICE_FINISH_KEY[previous]]) + waitMs;
        if (nowMs < readyAt) {
          return {
            slot: null,
            steps: [],
            waitingFor: slot,
            readyAt: readyAt,
            message: practiceWaitMessage(slot, previous, waitMs, readyAt),
          };
        }
      }
      if (!practiceSlotFinished(sequence, slotState, slot) || i === PRACTICE_SLOT_ORDER.length - 1) {
        return {
          slot: slot,
          steps: unfinishedSlotSteps(sequence, slotState, slot),
          waitingFor: null,
          readyAt: null,
          message: '',
        };
      }
    }
    return {
      slot: 'T6',
      steps: unfinishedSlotSteps(sequence, slotState, 'T6'),
      waitingFor: null,
      readyAt: null,
      message: '',
    };
  }

  function isIsoTime(value) {
    return typeof value === 'string' && value !== '' && !isNaN(Date.parse(value));
  }

  function compareDueQueueItems(a, b) {
    const rank = (kind) => (kind === 'sentence' ? 1 : kind === 'passage' ? 2 : 0);
    const ka = rank(a.meta.kind);
    const kb = rank(b.meta.kind);
    if (ka !== kb) return ka - kb;
    if (ka === 0) {
      const oa = a.meta.objective || '';
      const ob = b.meta.objective || '';
      // Q9 type 3 is practiced in passage order across chunks, then the
      // registered Q33. Chunk id still orders two type 3 quizzes.
      if (
        (oa === 'type3_same_utterance' && ob === 'pronunciation_contrast') ||
        (ob === 'type3_same_utterance' && oa === 'pronunciation_contrast')
      ) {
        return oa === 'type3_same_utterance' ? -1 : 1;
      }
      const la = a.meta.level ?? 99;
      const lb = b.meta.level ?? 99;
      if (la !== lb) return la - lb;
      const ca = a.meta.chunk_id ?? 0;
      const cb = b.meta.chunk_id ?? 0;
      if (ca !== cb) return ca - cb;
    }
    if (ka === 1) {
      const sa = String(a.meta.sentence_id || '');
      const sb = String(b.meta.sentence_id || '');
      if (sa !== sb) return sa.localeCompare(sb);
    }
    return (
      compareObjectives(a.meta.objective, b.meta.objective) ||
      a.meta.quiz_id.localeCompare(b.meta.quiz_id)
    );
  }

  function formatHKT(ms) {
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

  const api = {
    chunkStageLabels,
    chunkWaitAfterStage,
    defaultChunkState,
    defaultPassageState,
    defaultSentenceState,
    defaultSentenceUnitState,
    isChunkStageReady,
    shouldAdvanceChunk,
    chunkStageReadyAt,
    isChunkInDense,
    isAlreadyIntroduced,
    isSkipped,
    ignoresDense,
    chunkHasLeftDense,
    sentenceKeepChunksLeftDense,
    hasUnlockedThroughT1,
    isChunkAdmitted,
    admittedChunkIds,
    passageScheduleTable,
    sentenceScheduleTable,
    isPassageStageReady,
    isSentenceStageReady,
    isSentenceUnitStageReady,
    passageStageReadyAt,
    sentenceStageReadyAt,
    sentenceUnitStageReadyAt,
    passageStageLabels,
    sentenceStageLabels,
    sentenceUnitStageLabels,
    vacuousSentenceAdvanceCount,
    fastForwardVacuousSentenceUnits,
    dueStages,
    latestDueStage,
    OBJECTIVE_PRACTICE_ORDER,
    compareObjectives,
    compareDueQueueItems,
    quizzesForPracticeChunk,
    quizMatchesGroupSentence,
    fixedPracticeSequence,
    practiceSequenceGate,
    practiceSlotComplete,
    practiceT1Finished,
    practiceChunkAllowsNext,
    practiceChunkAllowsNextSentence,
    admittedPracticeChunkIds,
    firstPracticeChunkTempUnlocked,
    PRACTICE_TEMP_UNLOCK_CURRENT_FIRST_CHUNKS,
    PRACTICE_GROUP_PREDECESSOR,
    PRACTICE_T1_T2_WAIT_MS,
    PRACTICE_CROSS_SENTENCE_WAIT_MS,
    PRACTICE_T2_T3_WAIT_MS,
    PRACTICE_T3_T4_WAIT_MS,
    PRACTICE_T4_T5_WAIT_MS,
    PRACTICE_T5_T6_WAIT_MS,
    PRACTICE_SLOT_ORDER,
    PRACTICE_WAIT_AFTER_SLOT,
    formatHKT,
    HOUR_MS,
    DAY_MS,
    SENTENCE_WAIT_MS,
    SENTENCE_UNIT_WAIT_MS,
    DENSE_MAX_INDEX,
    T1_STAGE_INDEX,
  };
  global.Schedule = api;
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  }
})(typeof window !== 'undefined' ? window : globalThis);
