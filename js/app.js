(async function () {
  if (window.Sync && typeof Sync.ready === 'function') {
    await Sync.ready();
  }
  const list = document.getElementById('group-list');
  list.innerHTML = '';
  const [groupsRes, manifestRes, semaiManifestRes, rojinoManifestRes, okuniManifestRes, scheduleRes] = await Promise.all([
    fetch('data/groups.json'),
    fetch('data/manifest.json?v=20261221semai'),
    fetch('data/manifest-semai.json?v=20261221semai'),
    fetch('data/manifest-rojino.json?v=20261221rojino'),
    fetch('data/manifest-okuni.json?v=20261221okuni'),
    fetch('data/schedule.json?v=20261221semai'),
  ]);
  const groupsData = await groupsRes.json();
  const manifest = await manifestRes.json();
  const semaiManifest = await semaiManifestRes.json();
  const rojinoManifest = await rojinoManifestRes.json();
  const okuniManifest = await okuniManifestRes.json();
  const schedule = await scheduleRes.json();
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
  const chunks = (group.chunks || []).filter(function (chunk) {
    return chunk && (chunk.id === 1 || chunk.id === 2 || chunk.id === 3 || chunk.id === 4);
  });

  function dueCountForChunk(chunkId) {
    const id = chunkId | 0;
    const source = id === 4 ? okuniManifest : id === 3 ? rojinoManifest : id === 2 ? semaiManifest : manifest;
    const quizzes = (source.quizzes || []).filter(function (q) {
      return q.sentence === group.sentence && (q.chunk_id | 0) === (chunkId | 0);
    });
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
    chunks.forEach(function (chunk) {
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
