// DSA Master — Modernized App
(function(){
  'use strict';

  // ===== Config & State =====
  const STORAGE_KEY = 'dsa_master_progress_v1';
  const THEME_KEY = 'dsa_theme';
  const QUESTIONS_URL = 'questions.json';

  let questionsData = {};
  let topics = [];
  let activeTopic = '';
  let progress = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');

  // Viewer state handled in viewer.js

  // ===== DOM =====
  const $ = (id) => document.getElementById(id);

  const el = {
    topicsList: $('topicsList'),
    topicTitle: $('topicTitle'),
    questionList: $('questionList'),
    filterSearch: $('filterSearch'),
    filterStatus: $('filterStatus'),
    difficultyFilter: $('difficultyFilter'),
    markAllDone: $('markAllDone'),
    exportBtn: $('exportBtn'),
    importBtn: $('importBtn'),
    fileInput: $('fileInput'),
    startDaily: $('startDaily'),
    randomQ: $('randomQ'),
    progressBar: $('progressBar'),
    progressText: $('progressText'),
    topicDropdown: $('topicDropdown'),
    themeToggle: $('themeToggle'),

    // Viewer
    viewer: $('viewer'),
    viewerTitle: $('viewerTitle'),
    viewerDifficulty: $('viewerDifficulty'),
    viewerId: $('viewerId'),
    viewerTags: $('viewerTags'),
    viewerBreadcrumbs: $('viewerBreadcrumbs'),
    viewerStatement: $('viewerStatement'),
    viewerExamples: $('viewerExamples'),
    viewerConstraints: $('viewerConstraints'),
    viewerEditorial: $('viewerEditorial'),
    viewerStatusBadge: $('viewerStatusBadge'),
    viewerPrev: $('viewerPrev'),
    viewerNext: $('viewerNext'),
    viewerClose: $('viewerClose'),
    viewerSetInProgress: $('viewerSetInProgress'),
    viewerSetDone: $('viewerSetDone'),
    viewerSetPending: $('viewerSetPending'),

    fabDaily: $('fabDaily'),
  };

  // ===== Utilities =====
  function saveProgress(){
    localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    updateSummary();
  }
  function setStatus(id, status){
    progress[id] = status;
    saveProgress();
    renderQuestions();
    if (window.Viewer) Viewer.refreshStatus();
  }
  function statusText(s){ return (s||'pending').toUpperCase(); }

  function applyTheme(theme){
    const t = theme || localStorage.getItem(THEME_KEY) || 'light';
    document.documentElement.setAttribute('data-theme', t);
    localStorage.setItem(THEME_KEY, t);
    if (el.themeToggle) {
      el.themeToggle.textContent = t === 'dark' ? 'Light Mode' : 'Dark Mode';
    }
  }

  // ===== Data normalization =====
  function toMapping(data){
    // Accepts either an array (new schema) or topic->array mapping (legacy)
    if (Array.isArray(data)){
      const map = {};
      for (const q of data){
        const topic = q.topic || 'Misc';
        if (!map[topic]) map[topic] = [];
        map[topic].push({
          id: q.id,
          title: q.title,
          difficulty: q.difficulty || 'medium',
          statement: q.statement || '',
          examples: Array.isArray(q.examples) ? q.examples : [],
          constraints: Array.isArray(q.constraints) ? q.constraints : []
        });
      }
      return map;
    }
    // Assume legacy mapping already topic->array
    return data || {};
  }

  function flattenForExport(map){
    const out = [];
    for (const topic of Object.keys(map||{})){
      for (const q of map[topic]){
        out.push({
          id: q.id,
          title: q.title,
          topic,
          difficulty: q.difficulty || 'medium',
          statement: q.statement || '',
          examples: Array.isArray(q.examples) ? q.examples : [],
          constraints: Array.isArray(q.constraints) ? q.constraints : []
        });
      }
    }
    return out;
  }

  function mergeImportedQuestionsIntoMap(map, imported){
    if (Array.isArray(imported)){
      const existingIds = new Set(Object.values(map).flat().map(x => x.id));
      for (const q of imported){
        const topic = q.topic || 'Misc';
        if (!map[topic]) map[topic] = [];
        if (!existingIds.has(q.id)){
          map[topic].push({
            id: q.id,
            title: q.title,
            difficulty: q.difficulty || 'medium',
            statement: q.statement || '',
            examples: Array.isArray(q.examples) ? q.examples : [],
            constraints: Array.isArray(q.constraints) ? q.constraints : []
          });
          existingIds.add(q.id);
        }
      }
      return;
    }
    // Legacy object mapping
    for (const k in imported){
      if (!map[k]) map[k] = imported[k];
      else {
        const ids = new Set(map[k].map(x => x.id));
        for (const it of imported[k]) if (!ids.has(it.id)) map[k].push(it);
      }
    }
  }

  // ===== Rendering =====
  function renderTopics(){
    if (!el.topicsList) return;
    el.topicsList.innerHTML = '';
    topics.forEach(t => {
      const div = document.createElement('div');
      div.className = 'topic' + (t === activeTopic ? ' active' : '');
      div.textContent = `${t} (${questionsData[t].length})`;
      div.onclick = () => { activeTopic = t; syncTopicDropdown(); renderQuestions(); renderTopics(); };
      el.topicsList.appendChild(div);
    });
    syncTopicDropdown();
  }

  function syncTopicDropdown(){
    if (!el.topicDropdown) return;
    // populate once or when topics change
    if (!el.topicDropdown.dataset.ready) {
      el.topicDropdown.innerHTML = '';
      topics.forEach(t => {
        const opt = document.createElement('option');
        opt.value = t; opt.textContent = `${t} (${questionsData[t].length})`;
        el.topicDropdown.appendChild(opt);
      });
      el.topicDropdown.dataset.ready = '1';
    }
    el.topicDropdown.value = activeTopic;
  }

  function matchesFilters(q){
    const s = (el.filterSearch?.value || '').trim().toLowerCase();
    if (s) {
      const hay = `${q.title} ${q.statement}`.toLowerCase();
      if (!hay.includes(s)) return false;
    }
    const st = el.filterStatus?.value || 'all';
    if (st !== 'all') {
      const ps = progress[q.id] || 'pending';
      if (ps !== st) return false;
    }
    const diff = el.difficultyFilter?.value || 'all';
    if (diff !== 'all' && q.difficulty && q.difficulty !== diff) return false;
    return true;
  }

  function renderQuestions(){
    if (!el.questionList) return;
    const arr = questionsData[activeTopic] || [];
    const filtered = arr.filter(q => matchesFilters(q));
    if (window.Viewer){
      if (!el.viewer || el.viewer.hidden) { Viewer.setList(filtered); Viewer.setTopic(activeTopic); }
    }
    if (el.topicTitle) el.topicTitle.textContent = `${activeTopic} — ${arr.length} questions`;
    el.questionList.innerHTML = '';
    filtered.forEach((q, idx) => {
      const div = document.createElement('div'); div.className = 'question';
      const left = document.createElement('div'); left.className = 'q-left';
      const title = document.createElement('div'); title.className = 'q-title'; title.textContent = q.title;
      const snippet = document.createElement('div'); snippet.className = 'q-snippet';
      const txt = q.statement || '';
      snippet.textContent = txt.substring(0, 140) + (txt.length > 140 ? '…' : '');
      left.appendChild(title); left.appendChild(snippet);

      const controls = document.createElement('div'); controls.className = 'controls';
      const status = (progress[q.id] || 'pending');
      const statusEl = document.createElement('div'); statusEl.className = `status badge ${status}`; statusEl.textContent = statusText(status);
      const openBtn = document.createElement('button'); openBtn.className = 'btn ghost'; openBtn.textContent = 'Open';
      openBtn.onclick = () => { if (window.Viewer) Viewer.open(q); };
      controls.appendChild(statusEl); controls.appendChild(openBtn);

      div.appendChild(left); div.appendChild(controls); el.questionList.appendChild(div);
    });
    updateSummary();
  }

  function updateSummary(){
    let total = 0, done = 0;
    for (const t of topics) {
      const arr = questionsData[t] || [];
      total += arr.length;
      for (const q of arr) if ((progress[q.id] || 'pending') === 'done') done++;
    }
    const percent = total ? Math.round(done / total * 100) : 0;
    if (el.progressBar) el.progressBar.style.width = percent + '%';
    if (el.progressText) el.progressText.textContent = `${done}/${total} (${percent}%)`;
  }

  // ===== Events & Hooks =====
  function attachEvents(){
    // filters
    if (el.filterSearch) el.filterSearch.oninput = () => renderQuestions();
    if (el.filterStatus) el.filterStatus.onchange = () => renderQuestions();
    if (el.difficultyFilter) el.difficultyFilter.onchange = () => renderQuestions();
    if (el.markAllDone) el.markAllDone.onclick = () => { (questionsData[activeTopic]||[]).forEach(q => progress[q.id] = 'done'); saveProgress(); renderQuestions(); };

    // export/import
    if (el.exportBtn) el.exportBtn.onclick = () => {
      const data = { questions: flattenForExport(questionsData), progress };
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a'); a.href = url; a.download = 'dsa_master_export.json'; a.click();
      URL.revokeObjectURL(url);
    };
    if (el.importBtn && el.fileInput) el.importBtn.onclick = () => el.fileInput.click();
    if (el.fileInput) el.fileInput.onchange = async (e) => {
      const f = e.target.files[0]; if (!f) return;
      const txt = await f.text();
      try {
        const parsed = JSON.parse(txt);
        if (parsed.progress) progress = parsed.progress;
        if (parsed.questions) { mergeImportedQuestionsIntoMap(questionsData, parsed.questions); topics = Object.keys(questionsData); }
        saveProgress(); renderTopics(); renderQuestions();
        alert('Import successful');
      } catch { alert('Invalid JSON file'); }
    };

    // daily/random
    const chooseDaily = () => {
      const pool = (questionsData[activeTopic]||[]).filter(q => (progress[q.id] || 'pending') !== 'done');
      if (!pool.length) { alert('No pending questions in this topic'); return; }
      const chosen = []; const copy = pool.slice();
      while (chosen.length < 4 && copy.length) { const idx = Math.floor(Math.random() * copy.length); chosen.push(copy.splice(idx, 1)[0]); }
      if (window.Viewer) { Viewer.setList(chosen); Viewer.setTopic(activeTopic); Viewer.open(chosen[0]); }
    };
    if (el.startDaily) el.startDaily.onclick = chooseDaily;
    if (el.fabDaily) el.fabDaily.onclick = chooseDaily;
    if (el.randomQ) el.randomQ.onclick = () => {
      const entries = Object.entries(questionsData);
      if (!entries.length) return;
      const [topic, arr] = entries[Math.floor(Math.random() * entries.length)];
      if (!arr.length) return;
      const r = arr[Math.floor(Math.random() * arr.length)];
      if (window.Viewer) { Viewer.setList([r]); Viewer.setTopic(topic); Viewer.open(r); }
    };

    // theme
    if (el.themeToggle) el.themeToggle.onclick = () => { const cur = localStorage.getItem(THEME_KEY) || 'light'; applyTheme(cur === 'dark' ? 'light' : 'dark'); };

    // mobile topic
    if (el.topicDropdown) el.topicDropdown.onchange = (e) => { activeTopic = e.target.value; renderQuestions(); renderTopics(); };
  }

  // ===== Init =====
  async function init(){
    applyTheme();
    try {
      const res = await fetch(QUESTIONS_URL, { cache: 'no-store' });
      questionsData = await res.json();
    } catch (e) {
      console.error('Failed to load questions.json', e);
      questionsData = {};
    }
    // Fallback: parse legacy inline data if present (works when opened via file://)
    if (!questionsData || !Object.keys(questionsData).length) {
      const legacy = document.getElementById('legacy-inline');
      if (legacy) {
        try {
          const txt = legacy.textContent || '';
          const decl = 'const questionsData';
          const ds = txt.indexOf(decl);
          if (ds !== -1) {
            const braceStart = txt.indexOf('{', ds);
            const close = txt.indexOf('};', braceStart);
            if (braceStart !== -1 && close !== -1) {
              const jsonStr = txt.slice(braceStart, close + 1);
              questionsData = JSON.parse(jsonStr);
            }
          }
        } catch (e2) {
          console.error('Fallback parse of legacy data failed', e2);
        }
      }
    }
    questionsData = toMapping(questionsData);
    topics = Object.keys(questionsData);
    activeTopic = topics[0] || '';

    attachEvents();
    if (window.Viewer) Viewer.init({ getProgress: () => progress, setStatus });
    renderTopics();
    renderQuestions();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
