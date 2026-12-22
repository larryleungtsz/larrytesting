(async function () {
  if (window.Sync && typeof Sync.ready === 'function') {
    await Sync.ready();
  }
  const list = document.getElementById('group-list');
  list.innerHTML = '';
  const [groupsRes, manifestRes, semaiManifestRes, rojinoManifestRes, okuniManifestRes] = await Promise.all([
    fetch('data/groups.json'),
    fetch('data/manifest.json?v=20261223v2'),
    fetch('data/manifest-semai.json?v=20261223v2'),
    fetch('data/manifest-rojino.json?v=20261223v2'),
    fetch('data/manifest-okuni.json?v=20261223v2'),
  ]);
  const groupsData = await groupsRes.json();
  const manifests = {
    1: await manifestRes.json(),
    2: await semaiManifestRes.json(),
    3: await rojinoManifestRes.json(),
    4: await okuniManifestRes.json(),
  };
  if (typeof Progress.reconcileEnteredT1 === 'function') {
    Progress.reconcileEnteredT1(groupsData);
  }
  const params = new URLSearchParams(location.search);
  const nowParam = params.get('now');
  const nowMs = nowParam ? new Date(nowParam).getTime() : Date.now();
  const group = (groupsData.groups || [])[0];
  if (!group) {
    list.innerHTML =
      '<p class="muted">測試題庫係空嘅。未有 Passage Group、chunk 或者句子。</p>';
    return;
  }

  const passage = group.title || group.sentence;
  const PRACTICE_CHUNK_IDS = [1, 2, 3, 4];
  const chunksById = {};
  (group.chunks || []).forEach(function (chunk) {
    if (chunk && chunk.id != null) chunksById[chunk.id] = chunk;
  });

  function quizzesForChunk(chunkId) {
    const source = manifests[chunkId | 0];
    if (!source) return [];
    return (source.quizzes || []).filter(function (q) {
      return q.sentence === group.sentence && (q.chunk_id | 0) === (chunkId | 0);
    });
  }

  function admittedIds() {
    if (typeof Schedule.admittedPracticeChunkIds === 'function') {
      return Schedule.admittedPracticeChunkIds(
        PRACTICE_CHUNK_IDS,
        quizzesForChunk,
        function (chunkId) {
          return typeof Progress.getPracticeSlot === 'function'
            ? Progress.getPracticeSlot(group.slug, chunkId)
            : null;
        },
        nowMs
      );
    }
    return [1];
  }

  function dueCountForChunk(chunkId) {
    const quizzes = quizzesForChunk(chunkId);
    const sequenced =
      typeof Schedule.fixedPracticeSequence === 'function'
        ? Schedule.fixedPracticeSequence(quizzes)
        : null;
    if (!sequenced) return 0;
    const gate =
      typeof Schedule.practiceSequenceGate === 'function'
        ? Schedule.practiceSequenceGate(
            quizzes,
            typeof Progress.getPracticeSlot === 'function'
              ? Progress.getPracticeSlot(group.slug, chunkId)
              : null,
            nowMs
          )
        : null;
    return gate ? gate.steps.length : sequenced.length;
  }

  function renderPassage() {
    list.innerHTML = '';
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'group-card passage-entry';
    button.innerHTML =
      '<div class="group-card-title">' + escapeHtml(passage) + '</div>';
    button.addEventListener('click', renderChunks);
    list.appendChild(button);
  }

  function renderChunks() {
    list.innerHTML = '';
    admittedIds().forEach(function (chunkId) {
      const chunk = chunksById[chunkId];
      if (!chunk) return;
      const dueCount = dueCountForChunk(chunk.id);
      const a = document.createElement('a');
      a.className = 'group-card';
      a.href =
        'group.html?slug=' +
        encodeURIComponent(group.slug) +
        '&chunk=' +
        encodeURIComponent(String(chunk.id));
      const dueMark =
        dueCount > 0
          ? '<span class="group-due-mark" title="有到期題目" aria-label="有到期題目">✅</span>'
          : '';
      a.innerHTML =
        '<div class="group-card-title">' +
        escapeHtml(chunk.text || '') +
        dueMark +
        '</div>' +
        '<div class="group-card-meta">到期 ' +
        dueCount +
        ' 題</div>';
      list.appendChild(a);
    });
  }

  renderPassage();

  function escapeHtml(s) {
    return String(s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  }
})();
