/**
 * Sort and present the site's pronunciation-analysis list.
 * No DOM, no browser storage, no cloud sync, no recordings.
 *
 * The stats page reads data/pronunciation-analyses.json. Each entry is
 * time, target word (目標詞), question, and comment. The comment is shown
 * as stored. When a recording could not be told to sound like the target,
 * that stored comment is exactly 未能分析.
 */
(function (root, factory) {
  var api = factory();
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  }
  if (root) root.PronunciationAnalyses = api;
})(typeof window !== 'undefined' ? window : globalThis, function () {
  'use strict';

  var UNANALYZED = '未能分析';
  var FIELDS = ['time', 'target_word', 'question', 'comment'];

  function timeMs(value) {
    var raw = String(value == null ? '' : value).trim();
    var match = raw.match(/^(\d{4}-\d{2}-\d{2})[ T](\d{2}:\d{2}:\d{2})(?:\s*HKT)?$/);
    if (!match) return NaN;
    return Date.parse(match[1] + 'T' + match[2] + '+08:00');
  }

  /**
   * Earliest received time first. Equal times keep their stored order.
   * Entries with an unreadable time stay after readable ones, in stored order.
   */
  function sortedEntries(list) {
    var rows = Array.isArray(list) ? list : [];
    return rows
      .map(function (entry, index) {
        return { entry: entry, index: index };
      })
      .sort(function (a, b) {
        var am = timeMs(a.entry && a.entry.time);
        var bm = timeMs(b.entry && b.entry.time);
        var aOk = isFinite(am);
        var bOk = isFinite(bm);
        if (aOk && bOk && am !== bm) return am - bm;
        if (aOk !== bOk) return aOk ? -1 : 1;
        return a.index - b.index;
      })
      .map(function (row) {
        return row.entry;
      });
  }

  function present(entry) {
    var row = entry || {};
    return {
      time: row.time,
      targetWord: row.target_word,
      question: row.question,
      comment: row.comment,
    };
  }

  return {
    UNANALYZED: UNANALYZED,
    FIELDS: FIELDS,
    timeMs: timeMs,
    sortedEntries: sortedEntries,
    present: present,
  };
});
