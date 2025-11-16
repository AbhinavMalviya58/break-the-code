// DSA Master — Viewer Module
(function(){
  'use strict';
  const $ = (id) => document.getElementById(id);

  const els = {
    viewer: $('viewer'),
    title: $('viewerTitle'),
    difficulty: $('viewerDifficulty'),
    id: $('viewerId'),
    tags: $('viewerTags'),
    breadcrumbs: $('viewerBreadcrumbs'),
    statement: $('viewerStatement'),
    examples: $('viewerExamples'),
    constraints: $('viewerConstraints'),
    editorial: $('viewerEditorial'),
    status: $('viewerStatusBadge'),
    prev: $('viewerPrev'),
    next: $('viewerNext'),
    close: $('viewerClose'),
    setInProgress: $('viewerSetInProgress'),
    setDone: $('viewerSetDone'),
    setPending: $('viewerSetPending'),
  };

  const state = {
    list: [],
    index: -1,
    topic: '',
    getProgress: null,
    setStatus: null,
  };

  function cap(s){ return s ? s.charAt(0).toUpperCase() + s.slice(1) : ''; }

  function generateExamples(q){
    const title = (q.title||'').toLowerCase();
    if (q.examples && q.examples.length) return q.examples.join('\n\n');
    if (title.includes('two sum')){
      return 'Input: nums = [2,7,11,15], target = 9\nOutput: [0,1]\nExplanation: nums[0] + nums[1] = 9';
    }
    if (title.includes('maximum subarray')){
      return 'Input: nums = [-2,1,-3,4,-1,2,1,-5,4]\nOutput: 6\nExplanation: subarray [4,-1,2,1] has the largest sum 6';
    }
    return 'Example 1\nInput: <your input here>\nOutput: <expected output>\nExplanation: <short explanation>';
  }

  function render(q){
    if (!els.viewer) return;
    els.title.textContent = q.title;
    const diff = q.difficulty || '';
    els.difficulty.className = `badge difficulty ${diff}`;
    els.difficulty.textContent = cap(diff);
    els.id.className = 'badge';
    els.id.textContent = `ID: ${q.id}`;

    els.tags.innerHTML = '';
    const tag = document.createElement('span'); tag.className = 'tag'; tag.textContent = state.topic; els.tags.appendChild(tag);

    els.breadcrumbs.textContent = `Topics / ${state.topic} / ${q.title}`;

    els.statement.textContent = q.statement || '';
    els.examples.textContent = generateExamples(q);

    els.constraints.innerHTML = '';
    const constraints = Array.isArray(q.constraints) && q.constraints.length ? q.constraints : [
      '1 <= n <= 1e5',
      'Values within 32-bit integer range',
      'Time: aim optimal for difficulty',
      'Space: reasonable for approach'
    ];
    constraints.forEach(c => { const li = document.createElement('li'); li.textContent = c; els.constraints.appendChild(li); });

    refreshStatus();
  }

  function refreshStatus(){
    if (!els.status || state.index < 0 || state.index >= state.list.length) return;
    const q = state.list[state.index];
    const st = state.getProgress ? (state.getProgress()[q.id] || 'pending') : 'pending';
    els.status.className = `status badge ${st}`;
    els.status.textContent = st.toUpperCase();
  }

  function open(q){
    if (!els.viewer) return;
    const idx = state.list.findIndex(x => x.id === q.id);
    state.index = idx >= 0 ? idx : 0;
    render(state.list[state.index]);
    els.viewer.hidden = false;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function close(){ if (els.viewer) els.viewer.hidden = true; }

  function nav(delta){
    if (!state.list.length) return;
    state.index = (state.index + delta + state.list.length) % state.list.length;
    render(state.list[state.index]);
  }

  function bind(){
    if (els.close) els.close.onclick = close;
    if (els.prev) els.prev.onclick = () => nav(-1);
    if (els.next) els.next.onclick = () => nav(1);
    if (els.setInProgress) els.setInProgress.onclick = () => { const q = state.list[state.index]; if (q) state.setStatus(q.id, 'inprogress'); };
    if (els.setDone) els.setDone.onclick = () => { const q = state.list[state.index]; if (q) state.setStatus(q.id, 'done'); };
    if (els.setPending) els.setPending.onclick = () => { const q = state.list[state.index]; if (q) state.setStatus(q.id, 'pending'); };

    document.addEventListener('keydown', (e) => {
      if (!els.viewer || els.viewer.hidden) return;
      if (e.key === 'Escape') close();
      else if (e.key === 'ArrowLeft') nav(-1);
      else if (e.key === 'ArrowRight') nav(1);
    });
  }

  window.Viewer = {
    init({ getProgress, setStatus }){ state.getProgress = getProgress; state.setStatus = setStatus; bind(); },
    setList(list){ state.list = Array.isArray(list) ? list.slice() : []; },
    setTopic(topic){ state.topic = topic || ''; },
    open,
    refreshStatus,
  };
})();
