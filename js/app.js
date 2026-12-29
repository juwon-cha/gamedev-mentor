'use strict';
/* GameDev Mentor — 정적 문제은행 PWA. 외부 AI를 호출하지 않으며, 문제는 data/*.json에서 읽습니다. */

// ---------- 설정: 트랙 목록은 data/tracks.json에서 읽습니다 ----------
let TRACKS = [];
const MODES = [
  { id: 'quiz', name: '기초 퀴즈' },
  { id: 'drill', name: '단계별 코딩' },
  { id: 'bridge', name: '중간 단계' },
  { id: 'tutoring', name: '과외·개념' },
  { id: 'interview', name: '압박 면접' },
  { id: 'debugging', name: '디버깅' },
  { id: 'implementation', name: '실전 구현' },
];
const STATUSES = [
  { id: 'due', name: '오늘 복습' },
  { id: 'todo', name: '미풀이' },
  { id: 'review', name: '복습 필요(오답)' },
  { id: 'done', name: '완료' },
];
const DIFFS = [{ id: 'Easy', name: '쉬움' }, { id: 'Medium', name: '보통' }, { id: 'Hard', name: '어려움' }];
const diffName = d => ({ Easy: '쉬움', Medium: '보통', Hard: '어려움', Junior: '보통', Mid: '어려움' }[d] || d || '');
// 트랙 1~10은 '쉬움'도 코드가 긴 실전 문제라서 기초 과정과 구분해 표시합니다.
const levelName = p => (Learn.isBasic(p) ? '기초' : `실전 ${diffName(p.difficulty)}`);
const STATUS_LABEL = { review: '복습 필요', unsure: '애매함', done: '완료' };
const HINT_LABELS = ['힌트 1단계: 개념·반례', '힌트 2단계: 문제 지점 축소', '힌트 3단계: 의사코드·핵심 구조'];
const RUNNERS = {
  csharp: { name: '.NET Fiddle', url: 'https://dotnetfiddle.net/' },
  cpp: { name: 'Compiler Explorer', url: 'https://godbolt.org/' },
};

// ---------- helpers ----------
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const trackOf = id => TRACKS.find(t => t.id === id) || { id, short: id };
const modeName = id => (MODES.find(m => m.id === id) || { name: id }).name;
const isCodeMode = p => (p.mode === 'drill' || p.mode === 'debugging' || p.mode === 'implementation' || (p.mode === 'tutoring' && !!p.starterCode)) && p.language !== 'none';
const safeUrl = u => (/^https?:\/\//i.test(String(u)) ? String(u) : '#');

let toastTimer;
function toast(msg) {
  const t = $('#toast'); t.textContent = msg; t.hidden = false;
  clearTimeout(toastTimer); toastTimer = setTimeout(() => { t.hidden = true; }, 2800);
}
async function copyText(text, okMsg = '복사했습니다') {
  try { await navigator.clipboard.writeText(text); toast(okMsg); return true; }
  catch {
    const ta = document.createElement('textarea'); ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
    document.body.appendChild(ta); ta.select();
    let ok = false; try { ok = document.execCommand('copy'); } catch { /* ignore */ }
    ta.remove(); toast(ok ? okMsg : '복사에 실패했습니다. 직접 선택해서 복사하세요.'); return ok;
  }
}
function download(name, text) {
  // Claude 아티팩트 화면에서는 파일 내려받기가 막혀 있어 복사로 대신합니다.
  if (Platform.artifact) return copyText(text, '학습 기록을 복사했습니다. 메모장에 붙여넣어 .json 파일로 저장하세요.');
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([text], { type: 'application/json' }));
  a.download = name; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

// ---------- markdown + 구문 강조 (외부 라이브러리 없이 오프라인 동작) ----------
const KEYWORDS = new Set('abstract as async await base bool break case catch char class const continue default delegate do double else enum event explicit extern false finally fixed float for foreach if implicit in int interface internal is lock long namespace new null object operator out override params private protected public readonly ref return sealed short sizeof static string struct switch this throw true try typeof uint ulong using var virtual void volatile while yield get set where auto constexpr delete friend inline mutable noexcept nullptr template typename typedef union unsigned signed final include define ifdef ifndef endif pragma'.split(' '));
function highlight(code) {
  const re = /(\/\/[^\n]*|\/\*[\s\S]*?(?:\*\/|$))|("(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*')|\b(\d[\w.]*)\b|\b([A-Za-z_]\w*)\b/g;
  let out = '', last = 0, m;
  while ((m = re.exec(code))) {
    out += esc(code.slice(last, m.index)); last = re.lastIndex;
    const tok = esc(m[0]);
    if (m[1]) out += `<span class="tk-com">${tok}</span>`;
    else if (m[2]) out += `<span class="tk-str">${tok}</span>`;
    else if (m[3]) out += `<span class="tk-num">${tok}</span>`;
    else if (KEYWORDS.has(m[4])) out += `<span class="tk-kw">${tok}</span>`;
    else if (code[re.lastIndex] === '(') out += `<span class="tk-fn">${tok}</span>`;
    else if (/^[A-Z]/.test(m[4])) out += `<span class="tk-type">${tok}</span>`;
    else out += tok;
  }
  return out + esc(code.slice(last));
}
function codeBlock(code, lang) {
  return `<div class="code"><div class="code-bar"><span>${esc(lang && lang !== 'none' ? lang : 'code')}</span><button type="button" class="mini" data-copy-code>복사</button></div><pre><code>${highlight(String(code).replace(/\n$/, ''))}</code></pre></div>`;
}
function inline(s) {
  const codes = [];
  s = s.replace(/`([^`\n]+)`/g, (_, c) => { codes.push(c); return `\u0000${codes.length - 1}\u0000`; });
  s = esc(s)
    .replace(/\*\*([^*\n]+)\*\*/g, '<strong>$1</strong>')
    .replace(/(^|[\s(])\*([^*\n]+)\*(?=[\s).,!?]|$)/g, '$1<em>$2</em>')
    .replace(/\[([^\]\n]+)\]\((https?:\/\/[^\s)]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>');
  return s.replace(/\u0000(\d+)\u0000/g, (_, i) => `<code>${esc(codes[+i])}</code>`);
}
function blocks(src) {
  const lines = src.split('\n'); let html = '', i = 0;
  const special = l => /^(#{1,6}\s|\s*[-*]\s+|\s*\d+[.)]\s+|>\s?|\|)/.test(l) || /^\s*(-{3,}|\*{3,})\s*$/.test(l);
  while (i < lines.length) {
    const l = lines[i];
    if (!l.trim()) { i++; continue; }
    let m;
    if ((m = l.match(/^(#{1,6})\s+(.*)$/))) { html += `<h4>${inline(m[2])}</h4>`; i++; continue; }
    if (/^\s*(-{3,}|\*{3,})\s*$/.test(l)) { html += '<hr>'; i++; continue; }
    if (/^\s*[-*]\s+/.test(l)) { html += '<ul>'; while (i < lines.length && /^\s*[-*]\s+/.test(lines[i])) html += `<li>${inline(lines[i++].replace(/^\s*[-*]\s+/, ''))}</li>`; html += '</ul>'; continue; }
    if (/^\s*\d+[.)]\s+/.test(l)) { html += '<ol>'; while (i < lines.length && /^\s*\d+[.)]\s+/.test(lines[i])) html += `<li>${inline(lines[i++].replace(/^\s*\d+[.)]\s+/, ''))}</li>`; html += '</ol>'; continue; }
    if (/^>\s?/.test(l)) { const q = []; while (i < lines.length && /^>\s?/.test(lines[i])) q.push(lines[i++].replace(/^>\s?/, '')); html += `<blockquote>${inline(q.join(' '))}</blockquote>`; continue; }
    if (/^\|/.test(l)) {
      const rows = []; while (i < lines.length && /^\|/.test(lines[i])) rows.push(lines[i++]);
      const cells = r => r.replace(/^\||\|\s*$/g, '').split('|').map(c => c.trim());
      const body = rows.filter(r => !/^\|[\s:|-]+\|?\s*$/.test(r));
      html += '<div class="tbl"><table>' + body.map((r, n) => '<tr>' + cells(r).map(c => (n === 0 ? `<th>${inline(c)}</th>` : `<td>${inline(c)}</td>`)).join('') + '</tr>').join('') + '</table></div>';
      continue;
    }
    const p = []; while (i < lines.length && lines[i].trim() && !special(lines[i])) p.push(lines[i++]);
    html += `<p>${p.map(inline).join('<br>')}</p>`;
  }
  return html;
}
function md(src) {
  return String(src || '').split('```').map((part, i) => {
    if (i % 2 === 0) return blocks(part);
    const nl = part.indexOf('\n');
    return codeBlock(nl >= 0 ? part.slice(nl + 1) : part, nl >= 0 ? part.slice(0, nl).trim() : '');
  }).join('');
}
const srcOf = id => state.sources[id] || null;
function srcBadge(id) {
  const s = srcOf(id);
  return s ? `<a class="src" href="${esc(safeUrl(s.url))}" target="_blank" rel="noopener" title="${esc(s.title)}">${esc(id)}</a>` : `<span class="src missing" title="sources.json에 없는 출처 ID">${esc(id)}</span>`;
}
const refsOf = p => (Array.isArray(p.sourceRefs) ? p.sourceRefs : []);
const RUBRIC_H = { esc, inline: s => inline(s), srcBadge };
const ul = arr => (arr && arr.length ? `<ul>${arr.map(x => `<li>${inline(String(x))}</li>`).join('')}</ul>` : '');

// ---------- state ----------
const state = {
  problems: [],
  sources: {},
  loadErrors: [],
  pending: [],
  filters: Object.assign({ track: 'all', mode: 'all', diff: 'all', status: 'all', tag: '', q: '' }, (Storage.ui.get().filters) || {}),
  currentId: Storage.ui.get().currentId || null,
};
const saveUi = () => Storage.ui.set({ ...Storage.ui.get(), filters: state.filters, currentId: state.currentId });
const current = () => state.problems.find(p => p.id === state.currentId) || null;
const statusBucket = e => (e.status === 'done' ? 'done' : e.status ? 'review' : 'todo');

// 검색은 제목·태그뿐 아니라 시나리오, 개념, 해설(흔한 오해 포함), 꼬리질문까지 봅니다.
const searchCache = new Map();
function searchText(p) {
  let t = searchCache.get(p.id);
  if (t === undefined) {
    t = [p.title, (p.tags || []).join(' '), p.scenario, p.concept, p.explanation, ...(p.followUps || []).map(f => f.question)].filter(Boolean).join(' ').toLowerCase();
    searchCache.set(p.id, t);
  }
  return t;
}
function filtered() {
  const f = state.filters, q = f.q.trim().toLowerCase();
  const list = state.problems.filter(p => {
    if (f.track !== 'all' && p.track !== f.track) return false;
    if (f.mode !== 'all' && (p.bridge ? 'bridge' : p.mode) !== f.mode) return false;
    if (f.diff !== 'all' && p.difficulty !== f.diff) return false;
    if (f.status === 'due' ? !Storage.isDue(Storage.get(p.id)) : f.status !== 'all' && statusBucket(Storage.get(p.id)) !== f.status) return false;
    if (f.tag && !(p.tags || []).includes(f.tag)) return false;
    if (q && !searchText(p).includes(q)) return false;
    return true;
  });
  return f.status === 'due' ? list.sort((a, b) => Storage.get(a.id).due.localeCompare(Storage.get(b.id).due)) : list;
}

// ---------- data ----------
async function loadData() {
  try {
    const res = await fetch('./data/sources.json', { cache: 'no-cache' });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    ((await res.json()).sources || []).forEach(s => { state.sources[s.id] = s; });
  } catch (e) { state.loadErrors.push(`./data/sources.json: ${e.message}`); }
  try {
    const res = await fetch('./data/tracks.json', { cache: 'no-cache' });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    TRACKS = (await res.json()).tracks || [];
  } catch (e) { state.loadErrors.push(`./data/tracks.json: ${e.message}`); }
  const results = await Promise.all(TRACKS.map(async t => {
    try {
      const res = await fetch(t.file, { cache: 'no-cache' });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const j = await res.json();
      // 트랙 파일이 자체 선언한 추가 출처를 레지스트리에 합칩니다.
      (j.extraSources || []).forEach(s => { if (s && s.id && !state.sources[s.id]) state.sources[s.id] = { kind: '레퍼런스', ...s, tracks: [t.id] }; });
      return (j.problems || []).map(p => ({ ...p, track: p.track || t.id, trackName: j.trackName || t.short }));
    } catch (e) { t.failed = true; return []; }
  }));
  // 문제 파일을 읽지 못한 트랙(아직 공개 전이거나 일시적 오류)은 목록에서 빼고 '준비 중'으로 안내합니다.
  state.pending = TRACKS.filter(t => t.failed).map(t => t.short);
  if (TRACKS.length && state.pending.length === TRACKS.length) state.loadErrors.push('문제 파일을 하나도 읽지 못했습니다. 인터넷 연결을 확인한 뒤 새로고침하세요.');
  TRACKS = TRACKS.filter(t => !t.failed);
  state.problems = results.flat().filter(p => p && p.id && p.title);
  await Learn.load();
}

// ---------- 복습 날짜 ----------
const dueDate = s => { const [, m, d] = s.split('-').map(Number); return `${m}월 ${d}일`; };
const dayGap = (a, b) => { const t = s => { const [y, m, d] = s.split('-').map(Number); return Date.UTC(y, m - 1, d); }; return Math.round((t(b) - t(a)) / 864e5); };
function dueLabel(e) {
  if (!e.status) return '';
  const n = dayGap(Storage.today(), e.due);
  return n < 0 ? `복습 ${-n}일 지남` : n === 0 ? '오늘 복습' : n === 1 ? '내일 복습' : `${dueDate(e.due)} 복습`;
}
const dueCount = () => state.problems.filter(p => Storage.isDue(Storage.get(p.id))).length;
function renderDueCount() {
  const n = dueCount();
  $$('.due-count').forEach(x => { x.hidden = !n; x.textContent = n; x.setAttribute('aria-label', `오늘 복습할 문제 ${n}개`); });
  const chip = $('#f-status [data-value="due"]'); if (chip) chip.textContent = n ? `오늘 복습 ${n}` : '오늘 복습';
}

// ---------- rendering: 목록·필터 ----------
function chipRow(el, items, key) {
  el.innerHTML = [{ id: 'all', name: '전체' }, ...items].map(o => `<button type="button" class="chip" data-filter="${key}" data-value="${o.id}" aria-pressed="${state.filters[key] === o.id}">${esc(o.name || o.short)}</button>`).join('');
}
function renderFilters() {
  chipRow($('#f-track'), TRACKS, 'track');
  chipRow($('#f-mode'), MODES, 'mode');
  chipRow($('#f-diff'), DIFFS, 'diff');
  chipRow($('#f-status'), STATUSES, 'status');
  const tags = [...new Set(state.problems.flatMap(p => p.tags || []))].sort();
  $('#f-tag').innerHTML = '<option value="">모든 태그</option>' + tags.map(t => `<option value="${esc(t)}" ${t === state.filters.tag ? 'selected' : ''}>${esc(t)}</option>`).join('');
  $('#f-q').value = state.filters.q;
  const on = ['track', 'mode', 'diff', 'status'].filter(k => state.filters[k] !== 'all').length + (state.filters.tag ? 1 : 0);
  $('#filter-sum').textContent = on ? `필터 ${on}개 적용 중` : '필터';
  $('#btn-filter-clear').hidden = !on;
}
function renderList() {
  renderDueCount();
  const list = filtered();
  $('#list-count').textContent = `${list.length}문제 / 전체 ${state.problems.length}문제` + (state.pending.length ? ` · 준비 중: ${state.pending.map(x => x.split(':')[0]).join(', ')}` : '');
  $('#problem-list').innerHTML = list.length ? list.map(p => {
    const e = Storage.get(p.id);
    return `<li><button type="button" class="pitem" data-open="${esc(p.id)}" aria-current="${p.id === state.currentId}">
      <span class="pitem-title"><i class="dot st-${statusBucket(e)}" title="${esc(STATUS_LABEL[e.status] || '미풀이')}"></i>${esc(p.title)}</span>
      <span class="pitem-meta">${esc(trackOf(p.track).short.split(':')[0])} · ${esc(modeName(p.mode))} · ${esc(levelName(p))}${Judge.can(p) ? ' · 실행 채점' + (e.judge && e.judge.total ? ` ${e.judge.passed}/${e.judge.total}` : '') : ''}${e.rubric ? ` · ${e.rubric.score}점` : ''}${e.status ? ` · <b class="${Storage.isDue(e) ? 'due' : 'later'}">${dueLabel(e)}</b>` : ''}</span>
    </button></li>`;
  }).join('') : `<li class="empty">${state.loadErrors.length ? state.loadErrors.map(esc).join('<br>') : state.filters.status === 'due' && !dueCount() ? '오늘 복습할 문제가 없습니다.' : '조건에 맞는 문제가 없습니다. 필터를 풀어 보세요.'}</li>`;
}

// ---------- rendering: 문제 ----------
// 열어 본 힌트·꼬리질문은 접고 펼 수 있다. 펼침 상태는 같은 문제를 보는 동안만 기억하고(저장하지 않음),
// 다른 문제를 봤다가 돌아오거나 새로 고치면 모두 접힌 채로 보인다. 열람 기록(몇 단계까지 열었는지)은 그대로 저장된다.
const expand = { id: null, open: new Set() };
function expandFor(id) { if (expand.id !== id) { expand.id = id; expand.open = new Set(); } return expand.open; }
function revealSecHead(title, kind, n, total, resetLabel) {
  return `<div class="sec-head"><h3>${esc(title)}${n ? ` <span class="muted small num">${n}/${total} 열람</span>` : ''}</h3>${n ? `<button type="button" class="btn ghost small" data-reveal="reset-${kind}">${esc(resetLabel)}</button>` : ''}</div>`;
}
function hintsHtml(p, e) {
  const hints = p.hints || []; if (!hints.length) return '';
  const open = expandFor(p.id), n = Math.min(e.reveal.hints, hints.length);
  let h = '<section class="sec">' + revealSecHead('단계별 힌트', 'hints', n, hints.length, '힌트 기록 초기화');
  hints.forEach((txt, i) => {
    const label = esc(HINT_LABELS[i] || `힌트 ${i + 1}단계`);
    if (i < e.reveal.hints) h += `<details class="reveal hint" data-exp="hints-${i}"${open.has('hints-' + i) ? ' open' : ''}><summary><b>${label}</b></summary>${md(txt)}</details>`;
    else h += `<button type="button" class="btn hint wide" data-reveal="hints" ${i > e.reveal.hints ? 'disabled' : ''}>${label}</button>`;
  });
  return h + '</section>';
}
function followHtml(p, e) {
  const fs = p.followUps || []; if (!fs.length) return '';
  const open = expandFor(p.id), n = Math.min(e.reveal.follow, fs.length);
  let h = '<section class="sec">' + revealSecHead('압박 꼬리질문', 'follow', n, fs.length, '꼬리질문 기록 초기화');
  fs.forEach((f, i) => {
    if (i < e.reveal.follow) h += `<details class="reveal follow" data-exp="follow-${i}"${open.has('follow-' + i) ? ' open' : ''}><summary><b>꼬리질문 ${i + 1}단계</b></summary>${md(f.question)}
      <details><summary>면접관이 노리는 의도</summary>${md(f.intent)}</details>
      <details><summary>모범 답변 핵심 포인트</summary>${md(f.keyAnswer)}</details></details>`;
    else h += `<button type="button" class="btn wide" data-reveal="follow" ${i > e.reveal.follow ? 'disabled' : ''}>꼬리질문 ${i + 1}단계 열기</button>`;
  });
  return h + '</section>';
}
function solutionHtml(p, e) {
  const label = p.mode === 'interview' ? '모범 답안 & 공식 채점표 열기' : p.mode === 'tutoring' ? '해설 & 공식 채점표 열기' : '정답 해설 & 공식 채점표 열기';
  if (!e.reveal.solution) return `<section class="sec"><button type="button" class="btn danger-soft wide" data-reveal="solution">${label}</button></section>`;
  return `<section class="sec reveal solution"><h3>${p.solutionCode ? '모범 코드' : '모범 답안'}</h3>
    ${p.solutionCode ? codeBlock(p.solutionCode, p.language) : ''}
    <h3>시니어 해설</h3>${md(p.explanation)}
    ${p.nextMission ? `<h3>다음 복습 미션</h3><p>${inline(p.nextMission)}</p>` : ''}
    <button type="button" class="btn small" data-reveal="reset">힌트·해설·채점표 다시 가리기</button></section>
    ${Rubric.render(p, e.rubric, RUBRIC_H)}`;
}
function renderProblem() {
  const p = current();
  $('#problem-empty').hidden = !!p; $('#problem').hidden = !p;
  document.body.dataset.pmode = p ? p.mode : '';
  if (!p) return;
  const e = Storage.get(p.id);
  if (Learn.isBasic(p)) { $('#problem').innerHTML = Learn.problemHtml(p, e); return; }
  $('#problem').innerHTML = `
    <button type="button" class="btn ghost small only-mobile" data-mnav="list">← 문제 목록</button>
    <header class="phead">
      <div class="badges"><span class="badge">${esc(trackOf(p.track).short)}</span><span class="badge mode-${esc(p.mode)}">${esc(modeName(p.mode))}</span><span class="badge diff-${esc(p.difficulty || '')}">${esc(levelName(p))}</span>${p.verified ? `<span class="badge st-done" title="${esc(p.verified.note || '')}">${p.verified.level === 'executed' ? '실행 검증됨' : '문서 대조 검수됨'}</span>` : ''}${e.status ? `<span class="badge st-${statusBucket(e)}">${esc(STATUS_LABEL[e.status])}</span>` : ''}</div>
      <h1>${esc(p.title)}</h1>
      <div class="tags">${(p.tags || []).map(t => `<button type="button" class="tag" data-tag="${esc(t)}">#${esc(t)}</button>`).join('')}</div>
      ${refsOf(p).length ? `<div class="srcs"><span class="muted small">검증 출처</span>${refsOf(p).map(id => { const s = srcOf(id); return s ? `<a class="src big" href="${esc(safeUrl(s.url))}" target="_blank" rel="noopener">${esc(s.title)}</a>` : srcBadge(id); }).join('')}</div>` : ''}
      ${e.rubric ? `<div class="muted small">최근 채점 <b class="num">${e.rubric.score}점</b> · ${esc(Rubric.gradeOf(e.rubric.score).label)}</div>` : ''}
    </header>
    ${e.status ? '' : Learn.prereqHtml(p)}
    ${Storage.isDue(e) ? `<div class="due-box"><p><b>${dueLabel(e)}</b> 해설을 보지 않고 다시 풀어 본 뒤 자가 평가를 누르세요.</p>${e.reveal.solution || e.reveal.hints || e.reveal.follow ? '<button type="button" class="btn small" data-reveal="reset">힌트·해설 가리기</button>' : ''}</div>` : ''}
    <section class="sec"><h3>${p.mode === 'interview' ? '면접 질문' : '시나리오'}</h3>${md(p.scenario)}</section>
    ${p.concept ? `<section class="sec concept"><h3>핵심 개념</h3>${md(p.concept)}</section>` : ''}
    ${(p.constraints || []).length ? `<section class="sec"><h3>제약 조건</h3>${ul(p.constraints)}</section>` : ''}
    ${(p.edgeCases || []).length ? `<section class="sec"><h3>엣지 케이스 체크리스트</h3><ul class="checks">${p.edgeCases.map((x, i) => `<li><label><input type="checkbox" id="edge-${i}"><span>${inline(String(x))}</span></label></li>`).join('')}</ul></section>` : ''}
    ${p.starterCode ? `<section class="sec"><h3>${p.mode === 'debugging' ? '버그가 숨어 있는 코드' : '초기 코드'}</h3>${codeBlock(p.starterCode, p.language)}</section>` : ''}
    ${(p.quiz || []).length ? `<section class="sec"><h3>셀프 체크 퀴즈</h3>${p.quiz.map((q, i) => `<div class="reveal quiz"><b>Q${i + 1}.</b>${md(q.question)}<details><summary>해설 보기</summary>${md(q.answer)}</details></div>`).join('')}</section>` : ''}
    ${followHtml(p, e)}
    ${hintsHtml(p, e)}
    ${solutionHtml(p, e)}
    <button type="button" class="btn primary wide only-mobile" data-mnav="work">작성·풀이로 이동</button>`;
}

// ---------- Claude 채점·힌트 (Claude 아티팩트 안에서만) ----------
function coachHtml(p, c) {
  if (!c || !Rubric.has(p)) return '';
  const g = Rubric.gradeOf(c.score), why = id => (c.reasons && c.reasons[id] ? `<em>${esc(c.reasons[id])}</em>` : '');
  return `<div class="jr coach-card grade-${esc(g.id)}"><b>Claude 채점 ${c.score}점 · ${esc(g.label)}</b>
    <ul>${p.rubric.criteria.map(x => `<li class="${c.criteria.includes(x.id) ? 'ok' : 'no'}"><span>${c.criteria.includes(x.id) ? '충족' : '부족'}</span><div>${inline(String(x.description))} <span class="num muted">${x.points}점</span>${why(x.id)}</div></li>`).join('')}
    ${(p.rubric.criticalDeductions || []).filter(x => c.deductions.includes(x.id)).map(x => `<li class="no"><span>감점</span><div>${inline(String(x.description))} <span class="num muted">${x.penalty}점</span>${why(x.id)}</div></li>`).join('')}</ul>
    ${c.good.length ? `<h4>잘한 점</h4><ul class="plain">${c.good.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}
    ${c.fix.length ? `<h4>고칠 점</h4><ul class="plain">${c.fix.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}
    ${c.question ? `<h4>스스로 답해 볼 질문</h4><p>${esc(c.question)}</p>` : ''}
    <div class="row-btns"><button type="button" class="btn small primary" id="btn-coach-apply">이 점수로 기록</button></div>
    <p class="small muted">Claude의 판정은 틀릴 수 있습니다. 정답 해설을 열면 채점표에서 항목을 직접 고칠 수 있습니다.</p></div>`;
}
function coachBusy(on, label) {
  $('#btn-coach-hint').disabled = on; $('#btn-coach-grade').disabled = on;
  if (on) $('#coach-out').innerHTML = `<p class="muted">${esc(label)}</p>`;
}
function coachHint() {
  const p = current(); if (!p) return;
  Editor.flush(); coachBusy(true, 'Claude가 답안을 읽는 중…');
  const box = document.createElement('div'); box.className = 'jr coach-text';
  const show = t => { if (current() !== p) return; if (!box.isConnected) { $('#coach-out').innerHTML = ''; $('#coach-out').appendChild(box); } box.textContent = t; };
  Coach.hint(p, Editor.getValue(), isCodeMode(p), Judge.summary(Storage.get(p.id).judge), show).then(show)
    .catch(e => { if (current() === p) $('#coach-out').innerHTML = `<div class="jr jr-bad"><p>${esc(Judge.claudeError(e))}</p></div>`; })
    .finally(() => { if (current() === p) { $('#btn-coach-hint').disabled = false; $('#btn-coach-grade').disabled = false; } });
}
function coachGrade() {
  const p = current(); if (!p || !Rubric.has(p)) return;
  const answer = Editor.getValue();
  if (!answer.trim()) return toast('답안을 먼저 적은 뒤 채점받으세요');
  Editor.flush(); coachBusy(true, 'Claude가 채점표로 채점하는 중… (1분쯤 걸릴 수 있습니다)');
  Coach.grade(p, answer, isCodeMode(p), Judge.summary(Storage.get(p.id).judge)).then(r => {
    const s = Rubric.compute(p, r.criteria, r.deductions);
    Storage.update(p.id, { coach: { ...r, score: s.score, grade: s.grade, at: Storage.today() } });
    if (current() === p) $('#coach-out').innerHTML = coachHtml(p, Storage.get(p.id).coach);
  }).catch(e => { if (current() === p) $('#coach-out').innerHTML = `<div class="jr jr-bad"><p>${esc(Judge.claudeError(e))}</p></div>`; })
    .finally(() => { if (current() === p) { $('#btn-coach-hint').disabled = false; $('#btn-coach-grade').disabled = false; } });
}

// ---------- rendering: 작성·풀이 ----------
function renderWork() {
  const p = current();
  const drill = p && p.mode === 'drill', wait = !p || p.mode === 'quiz' || (drill && Learn.stageOf(Storage.get(p.id)) === 1);
  $('#work-empty').hidden = !wait; $('#work').hidden = wait;
  $('#work-empty').textContent = drill ? '준비 퀴즈를 풀고 다음 단계로 가면 여기에 코드를 씁니다.' : '문제를 고르면 여기에 코드 에디터와 답변 메모장이 열립니다.';
  if (wait) return;
  const e = Storage.get(p.id), code = isCodeMode(p);
  $('#work-title').textContent = code ? '코드 에디터' : (p.mode === 'interview' ? '답변 초안 메모장' : '풀이 메모장');
  $('#work-lang').textContent = code ? (p.language === 'cpp' ? 'C++' : 'C#') : '메모';
  $('#btn-load-starter').hidden = !(code && p.starterCode);
  $('#btn-load-starter').textContent = drill ? '처음 상태로 되돌리기' : '초기 코드 불러오기';
  $('#ai-help').hidden = drill; $('#btn-next').hidden = !e.status;
  Editor.setMode(code, code ? '// 여기에 직접 작성하거나 IDE에서 짠 코드를 붙여넣으세요' : '핵심 키워드만이라도 먼저 적어 보세요. 꼬리질문을 열기 전에 내 답을 써 두는 것이 중요합니다.');
  Editor.setValue(drill ? Learn.draft(p, e) : e.draft || (code && p.mode === 'debugging' ? p.starterCode : ''));
  $('#memo').value = e.memo || '';
  $('#save-state').textContent = e.draft ? '작성 내용 자동 저장됨' : '';
  $$('#rate [data-rate]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.rate === e.status)));
  $('#rate-due').textContent = e.status ? `다음 복습: ${dueDate(e.due)}${Storage.isDue(e) ? ' (지금 할 차례)' : ` (${dayGap(Storage.today(), e.due)}일 뒤)`}` : '평가하면 다음 복습 날짜가 정해집니다. 어려움은 내일, 애매함은 3일 뒤, 완벽 이해는 7일 뒤부터 점점 늘어납니다.';
  const runner = code && RUNNERS[p.language];
  let rb = $('#btn-runner');
  if (!rb) { rb = document.createElement('a'); rb.id = 'btn-runner'; rb.className = 'btn small'; rb.target = '_blank'; rb.rel = 'noopener'; $('.work-tools').appendChild(rb); }
  rb.hidden = !runner;
  if (runner) { rb.href = runner.url; rb.textContent = `코드 복사 후 ${runner.name} 열기`; }
  $('#coach').hidden = !state.coach;
  $('#btn-coach-grade').hidden = !Rubric.has(p);
  $('#btn-coach-hint').disabled = false; $('#btn-coach-grade').disabled = false;
  $('#coach-out').innerHTML = coachHtml(p, e.coach);
  const judgeable = Judge.can(p);
  $('#judge').hidden = !judgeable; $('#judge-na').hidden = judgeable;
  if (judgeable) {
    const n = (p.tests.cases || []).length;
    $('#btn-judge').textContent = n ? `실행 채점 (테스트 ${n}개)` : '실행 채점';
    $('#btn-judge').disabled = false;
    $('#judge-note').textContent = `${p.tests.note ? p.tests.note + ' ' : ''}${Judge.note(p)}`;
    if (Platform.artifact && !Judge.usesClaude(p)) Runner.warm();
    $('#judge-result').innerHTML = Judge.render(e.judge, { esc });
  }
  $('#btn-ai-review').textContent = code ? '내 코드 + 공식 채점표 복사해서 AI 시니어 리뷰받기' : '내 답변 + 공식 채점표 복사해서 AI 시니어 리뷰받기';
}

// ---------- rendering: 오답노트 ----------
function reviewItems() {
  return state.problems.map(p => ({ p, e: Storage.get(p.id) })).filter(x => x.e.status === 'review' || x.e.status === 'unsure')
    .sort((a, b) => String(b.e.lastReviewed).localeCompare(String(a.e.lastReviewed)));
}
function notesMarkdown() {
  const items = reviewItems();
  if (!items.length) return '';
  return items.map(({ p, e }) => [
    `- **날짜 및 트랙:** ${e.lastReviewed || Storage.today()} | ${p.trackName || trackOf(p.track).short} | ${modeName(p.mode)}`,
    `- **취약 개념 태그:** ${(p.tags || []).map(t => '#' + t).join(', ')}`,
    `- **최종 채점 점수:** ${e.rubric ? `${e.rubric.score}점 (${Rubric.gradeOf(e.rubric.score).label})` : '채점 안 함'}`,
    `- **놓친 채점 기준:** ${e.rubric && Rubric.has(p) ? (Rubric.missed(p, e.rubric.criteria || []).map(c => `${c.description} (${c.points}점)`).join(' / ') || '없음') : '-'}`,
    `- **문제 제목 및 핵심 실수 메모:** ${p.title} — ${e.memo ? e.memo.replace(/\s*\n\s*/g, ' / ') : '(메모 없음)'}`,
    `- **다음 복습 미션:** ${p.nextMission || '-'}`,
  ].join('\n')).join('\n\n');
}
function renderNotes() {
  $('#track-progress').innerHTML = TRACKS.map(t => {
    const ps = state.problems.filter(p => p.track === t.id);
    const done = ps.filter(p => Storage.get(p.id).status === 'done').length;
    const pct = ps.length ? Math.round((done / ps.length) * 100) : 0;
    const scores = ps.map(p => Storage.get(p.id).rubric).filter(Boolean).map(r => r.score);
    const avg = scores.length ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) + '점' : '채점 없음';
    return `<div class="prog"><div class="prog-head"><span>${esc(t.short)}</span><span class="num">완료 ${done} / ${ps.length} · ${pct}% · 평균 ${avg}</span></div><div class="meter"><i style="width:${pct}%"></i></div></div>`;
  }).join('');
  const counts = {};
  state.problems.forEach(p => { const m = Storage.get(p.id).misses; if (m) (p.tags || []).forEach(t => { counts[t] = (counts[t] || 0) + m; }); });
  const tagRows = Object.entries(counts).sort((a, b) => b[1] - a[1]);
  const max = tagRows.length ? tagRows[0][1] : 1;
  $('#tag-stats').innerHTML = tagRows.length ? tagRows.map(([t, n]) => `<button type="button" class="tagrow" data-tag="${esc(t)}"><span class="tag">#${esc(t)}</span><span class="meter warn"><i style="width:${Math.round((n / max) * 100)}%"></i></span><span class="num">${n}회</span></button>`).join('')
    : '<div class="empty">아직 집계된 취약 태그가 없습니다. 문제를 풀고 자가 평가를 누르면 쌓입니다.</div>';
  const rated = state.problems.map(p => ({ p, e: Storage.get(p.id) })).filter(x => x.e.status).sort((a, b) => a.e.due.localeCompare(b.e.due));
  const cards = items => items.map(({ p, e }) => `<button type="button" class="pitem card" data-open="${esc(p.id)}">
      <span class="pitem-title"><i class="dot st-${statusBucket(e)}"></i>${esc(p.title)}</span>
      <span class="pitem-meta"><b class="${Storage.isDue(e) ? 'due' : 'later'}">${dueLabel(e)}</b> · ${esc(STATUS_LABEL[e.status])}${e.rubric ? ` · ${e.rubric.score}점` : ''} · ${esc(trackOf(p.track).short)} · ${esc(modeName(p.mode))}</span>
      ${e.memo ? `<span class="pitem-memo">${esc(e.memo)}</span>` : ''}</button>`).join('');
  $('#due-list').innerHTML = cards(rated.filter(x => Storage.isDue(x.e))) || '<div class="empty">오늘 복습할 문제가 없습니다.</div>';
  $('#review-list').innerHTML = cards(rated.filter(x => !Storage.isDue(x.e))) || '<div class="empty">예정된 복습이 없습니다. 문제를 풀고 자가 평가를 누르면 날짜가 정해집니다.</div>';
}

// ---------- rendering: 검증 자료 라이브러리 ----------
function renderLibrary() {
  const q = $('#lib-q').value.trim().toLowerCase();
  const all = Object.values(state.sources).filter(s => !q || `${s.id} ${s.title} ${s.summary || ''} ${s.kind || ''}`.toLowerCase().includes(q));
  const used = id => state.problems.filter(p => refsOf(p).includes(id) || (Rubric.has(p) && [...p.rubric.criteria, ...(p.rubric.criticalDeductions || [])].some(c => c.sourceId === id)));
  $('#lib-list').innerHTML = TRACKS.map(t => {
    const list = all.filter(s => (s.tracks || []).includes(t.id));
    if (!list.length) return '';
    return `<h2>${esc(t.short)}</h2>` + list.map(s => `<article class="srccard">
      <div class="srccard-head"><a href="${esc(safeUrl(s.url))}" target="_blank" rel="noopener">${esc(s.title)}</a><span class="badge">${esc(s.kind || '')}</span></div>
      <p>${esc(s.summary || '')}</p>
      <div class="srccard-foot"><code>${esc(s.id)}</code>${(s.links || []).map(l => `<a href="${esc(safeUrl(l.url))}" target="_blank" rel="noopener">${esc(l.label)}</a>`).join('')}
        ${used(s.id).map(p => `<button type="button" class="mini" data-open="${esc(p.id)}">${esc(p.title)}</button>`).join('')}</div>
    </article>`).join('');
  }).join('') || '<div class="empty">검색 결과가 없습니다.</div>';
}

// ---------- navigation ----------
function setView(v) {
  document.body.dataset.view = v;
  $$('.tab[data-view]').forEach(t => t.setAttribute('aria-current', String(t.dataset.view === v)));
  if (v === 'home') { Editor.flush(); Learn.renderHome(); }
  if (v === 'notes') renderNotes();
  if (v === 'library') renderLibrary();
  syncBottomNav();
}
function setMobilePane(pane) {
  if (pane === 'notes' || pane === 'home') { setView(pane); return window.scrollTo(0, 0); }
  if (pane === 'problem' && !current()) pane = 'list';
  if (pane === 'work' && !current()) { toast('먼저 문제를 고르세요'); pane = 'list'; }
  if (pane === 'work' && current().mode === 'quiz') pane = 'problem';
  document.body.dataset.mpane = pane;
  setView('study');
  window.scrollTo(0, 0);
}
function syncBottomNav() {
  const b = document.body.dataset, active = b.view === 'home' ? 'home' : b.view !== 'study' ? 'notes' : (b.mpane === 'work' ? 'work' : 'problem');
  $$('.bottom-nav [data-mnav]').forEach(x => x.setAttribute('aria-current', String(x.dataset.mnav === active)));
}
function openProblem(id) {
  Editor.flush();
  state.currentId = id; saveUi();
  document.body.dataset.drawer = '';
  renderList(); renderProblem(); renderWork();
  setMobilePane('problem');
  $('#pane-problem').scrollTop = 0;
}
function applyTheme(t) {
  document.documentElement.dataset.theme = t;
  $('#btn-theme').textContent = t === 'dark' ? '☀' : '☾';
  $('#btn-theme').title = t === 'dark' ? '라이트 모드로 전환' : '다크 모드로 전환';
  const meta = $('meta[name="theme-color"]'); if (meta) meta.content = t === 'dark' ? '#080c16' : '#16203a';
}

// ---------- 새 문제 프롬프트 모달 ----------
function newPromptText() {
  const t = trackOf($('#np-track').value);
  const full = state.problems.find(p => p.track === t.id);
  return PromptBuilder.newProblem({ track: t.id, trackName: (full && full.trackName) || t.short, mode: $('#np-mode').value, difficulty: $('#np-diff').value, language: t.language, tagPrefix: t.tagPrefix, topic: $('#np-topic').value.trim(), sources: $$('#np-sources input:checked').map(x => state.sources[x.value]).filter(Boolean) });
}
function renderNpSources() {
  const tid = $('#np-track').value;
  const list = Object.values(state.sources).filter(s => (s.tracks || []).includes(tid));
  $('#np-sources').innerHTML = list.map(s => `<label class="pick"><input type="checkbox" value="${esc(s.id)}" id="np-src-${esc(s.id)}"><span>${esc(s.title)}</span></label>`).join('') || '<span class="muted small">이 트랙에 등록된 자료가 없습니다.</span>';
}
function openNewPrompt() {
  $('#np-track').innerHTML = TRACKS.filter(t => t.id !== 'basics').map(t => `<option value="${t.id}">${esc(t.short)}</option>`).join('');
  $('#np-mode').innerHTML = MODES.filter(m => m.id !== 'quiz' && m.id !== 'drill' && m.id !== 'bridge').map(m => `<option value="${m.id}">${esc(m.name)}</option>`).join('');
  const p = current(); if (p && !Learn.isBasic(p)) { $('#np-track').value = p.track; $('#np-mode').value = p.mode; }
  renderNpSources();
  $('#np-preview').value = newPromptText();
  $('#dlg-new').showModal();
}

// ---------- events ----------
// 힌트·꼬리질문을 접거나 펼 때 상태를 기억한다(toggle 이벤트는 버블링되지 않아 캡처로 받는다).
document.addEventListener('toggle', e => {
  const el = e.target; if (!(el instanceof HTMLDetailsElement) || !el.dataset.exp) return;
  const p = current(); if (!p) return;
  const open = expandFor(p.id);
  if (el.open) open.add(el.dataset.exp); else open.delete(el.dataset.exp);
}, true);
document.addEventListener('click', e => {
  const el = e.target.closest('button, a.btn, a.brand'); if (!el) return;
  const d = el.dataset;
  if (d.view) { setView(d.view); return window.scrollTo(0, 0); }
  if (Learn.click(d)) return;
  if (d.mnav) return setMobilePane(d.mnav === 'problem' && document.body.dataset.view === 'study' && document.body.dataset.mpane === 'problem' ? 'list' : d.mnav);
  if (d.filter) { state.filters[d.filter] = d.value; saveUi(); renderFilters(); return renderList(); }
  if (d.open) return openProblem(d.open);
  if (d.tag) { state.filters = { track: 'all', mode: 'all', diff: 'all', status: 'all', tag: d.tag, q: '' }; saveUi(); renderFilters(); renderList(); document.body.dataset.drawer = 'open'; return setMobilePane('list'); }
  if (d.copyCode !== undefined) return copyText(el.closest('.code').querySelector('code').textContent);
  if (d.rate) {
    const p = current(); if (!p) return;
    Editor.flush(); Storage.update(p.id, { memo: $('#memo').value });
    Storage.rate(p.id, d.rate);
    renderList(); renderProblem(); renderWork();
    return toast(`${d.rate === 'done' ? '완료로 표시했습니다' : '오답노트에 추가했습니다'} · 다음 복습 ${dueDate(Storage.get(p.id).due)}`);
  }
  if (d.reveal) {
    const p = current(); if (!p) return;
    const r = { ...Storage.get(p.id).reveal };
    const open = expandFor(p.id);
    if (d.reveal === 'hints') open.add('hints-' + r.hints++);
    else if (d.reveal === 'follow') open.add('follow-' + r.follow++);
    else if (d.reveal === 'reset-hints') { r.hints = 0; [...open].filter(k => k.startsWith('hints-')).forEach(k => open.delete(k)); }
    else if (d.reveal === 'reset-follow') { r.follow = 0; [...open].filter(k => k.startsWith('follow-')).forEach(k => open.delete(k)); }
    else if (d.reveal === 'reset') { r.hints = 0; r.follow = 0; r.solution = false; open.clear(); }
    else if (d.reveal === 'solution') {
      return Platform.ask(p.mode === 'interview' ? '모범 답안을 볼까요? 먼저 내 답변을 적어 두는 것을 권합니다.' : '정답과 해설을 볼까요? 한 번 보면 스스로 찾는 연습 효과가 줄어듭니다.', '보기').then(ok => {
        if (!ok || current() !== p) return;
        Storage.update(p.id, { reveal: { ...Storage.get(p.id).reveal, solution: true } }); open.add('solution'); renderProblem();
      });
    }
    Storage.update(p.id, { reveal: r });
    return renderProblem();
  }
  switch (el.id) {
    case 'brand': e.preventDefault(); return setMobilePane('home');
    case 'btn-filter-clear': state.filters = { track: 'all', mode: 'all', diff: 'all', status: 'all', tag: '', q: state.filters.q }; saveUi(); renderFilters(); return renderList();
    case 'btn-theme': { const t = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'; applyTheme(t); try { localStorage.setItem('gdm.theme', t); } catch { /* ignore */ } return; }
    case 'btn-drawer': document.body.dataset.drawer = document.body.dataset.drawer === 'open' ? '' : 'open'; return;
    case 'btn-random': {
      const pool = filtered().filter(p => p.id !== state.currentId);
      const list = pool.length ? pool : filtered();
      if (!list.length) return toast('조건에 맞는 문제가 없습니다');
      return openProblem(list[Math.floor(Math.random() * list.length)].id);
    }
    case 'btn-load-starter': {
      const p = current(); if (!p) return;
      const drill = p.mode === 'drill', to = drill ? Learn.initial(p) : p.starterCode;
      const sure = !Editor.getValue().trim() || Editor.getValue() === to ? Promise.resolve(true) : Platform.ask(drill ? '작성한 내용을 지우고 처음 상태로 되돌릴까요?' : '작성한 내용을 지우고 초기 코드로 되돌릴까요?', '되돌리기');
      return sure.then(ok => {
        if (!ok || current() !== p) return;
        Editor.setValue(to);
        if (drill) return Editor.flush();
        Storage.update(p.id, { draft: to }); toast('초기 코드를 불러왔습니다');
      });
    }
    case 'btn-copy-answer': return copyText(Editor.getValue(), '작성 내용을 복사했습니다');
    case 'btn-runner': copyText(Editor.getValue(), '코드를 복사했습니다. 열린 사이트에 붙여넣어 실행하세요.'); return;
    case 'btn-ai-review': {
      const p = current(); if (!p) return;
      Editor.flush();
      return copyText(PromptBuilder.review(p, Editor.getValue(), $('#memo').value, state.sources, Judge.summary(Storage.get(p.id).judge)), '복사 완료! 구독 중인 제미나이/클로드 앱에 붙여넣으세요');
    }
    case 'btn-new-problem': return openNewPrompt();
    case 'btn-rubric-apply': {
      const p = current(); if (!p) return;
      const r = Rubric.read(p, $('#rubric'));
      Editor.flush();
      Storage.update(p.id, { memo: $('#memo').value, rubric: { criteria: r.criteria, deductions: r.deductions, score: r.score, grade: r.grade, savedAt: Storage.today() } });
      Storage.rate(p.id, r.grade === 'pass' ? 'done' : r.grade === 'borderline' ? 'unsure' : 'review');
      renderList(); renderProblem(); renderWork();
      return toast(`${r.score}점 · ${r.gradeLabel} — ${r.grade === 'pass' ? '완료로 표시했습니다' : '오답노트에 추가했습니다'} · 다음 복습 ${dueDate(Storage.get(p.id).due)}`);
    }
    case 'btn-library': return setView('library');
    case 'btn-judge': {
      const p = current(); if (!p || !Judge.can(p)) return;
      const code = Editor.getValue();
      if (!code.trim()) return toast('코드를 작성한 뒤 실행하세요');
      if (p.mode === 'drill' && code.includes('____')) return toast('빈칸 ____ 을 모두 채운 뒤 실행하세요');
      Editor.flush();
      const btn = $('#btn-judge'), label = btn.textContent;
      btn.disabled = true; btn.textContent = Judge.usesClaude(p) ? 'Claude가 판정하는 중… (1분쯤 걸릴 수 있습니다)' : '컴파일·실행 중…';
      $('#judge-result').innerHTML = '';
      return Judge.run(p, code).then(r => {
        if (current() !== p) return;
        if (r.status !== 'network') Storage.update(p.id, { judge: { ...r, at: Storage.today() } });
        btn.disabled = false; btn.textContent = label;
        $('#judge-result').innerHTML = Judge.render(r, { esc });
        renderList();
        if (p.mode === 'drill') { if (r.status === 'done' && r.total && r.passed === r.total) Learn.judged(p); else if (r.status === 'done') toast(`테스트 ${r.total}개 중 ${r.passed}개 통과`); return; }
        if (r.status === 'done') toast(r.passed === r.total ? '모든 테스트를 통과했습니다. 채점표로 설계까지 점검해 보세요.' : `테스트 ${r.total}개 중 ${r.passed}개 통과`);
      });
    }
    case 'np-copy': return copyText(newPromptText(), '프롬프트를 복사했습니다. 공식 문서와 함께 AI에 붙여넣으세요.');
    case 'btn-copy-md': { const t = notesMarkdown(); return t ? copyText(t, '복사했습니다. 구글 문서에 붙여넣으세요.') : toast('복습이 필요한 문제가 아직 없습니다'); }
    case 'btn-export': return download(`gamedev-mentor-progress-${Storage.today()}.json`, Storage.exportJson());
    case 'btn-reset':
      return Platform.ask(`${Sync.active() ? '계정에 저장된 기록까지 포함해 ' : '이 기기의 '}학습 진도, 오답 메모, 작성 중인 답안을 모두 지울까요? 되돌릴 수 없습니다.`, '모두 지우기').then(ok => {
        if (!ok) return;
        Storage.clear(); renderList(); renderProblem(); renderWork(); renderNotes(); toast('학습 기록을 지웠습니다');
      });
    case 'btn-coach-hint': return coachHint();
    case 'btn-coach-grade': return coachGrade();
    case 'btn-coach-apply': {
      const p = current(), c = p && Storage.get(p.id).coach; if (!c) return;
      Editor.flush();
      Storage.update(p.id, { memo: $('#memo').value, rubric: { criteria: c.criteria, deductions: c.deductions, score: c.score, grade: c.grade, savedAt: Storage.today() } });
      Storage.rate(p.id, c.grade === 'pass' ? 'done' : c.grade === 'borderline' ? 'unsure' : 'review');
      renderList(); renderProblem(); renderWork();
      return toast(`${c.score}점으로 기록했습니다 · 다음 복습 ${dueDate(Storage.get(p.id).due)}`);
    }
  }
});
$('#backdrop').addEventListener('click', () => { document.body.dataset.drawer = ''; });
$('#f-tag').addEventListener('change', e => { state.filters.tag = e.target.value; saveUi(); renderFilters(); renderList(); });
$('#f-q').addEventListener('input', e => { state.filters.q = e.target.value; saveUi(); renderList(); });
$('#memo').addEventListener('input', () => { const p = current(); if (p) Storage.update(p.id, { memo: $('#memo').value }); });
['np-track', 'np-mode', 'np-diff', 'np-topic', 'np-sources'].forEach(id => $('#' + id).addEventListener('input', () => { if (id === 'np-track') renderNpSources(); $('#np-preview').value = newPromptText(); }));
$('#lib-q').addEventListener('input', renderLibrary);
// 채점표 체크 → 점수 즉시 계산·저장
$('#problem').addEventListener('change', e => {
  if (!e.target.matches('[data-rubric]')) return;
  const p = current(); if (!p) return;
  const r = Rubric.read(p, $('#rubric'));
  Storage.update(p.id, { rubric: { criteria: r.criteria, deductions: r.deductions, score: r.score, grade: r.grade, savedAt: Storage.today() } });
  const box = $('#rb-result'); box.className = `rb-result grade-${r.grade}`;
  $('.rb-score', box).innerHTML = `${r.score}<small>점</small>`; $('.rb-grade', box).textContent = r.gradeLabel;
});
$('#import-input').addEventListener('change', async e => {
  const f = e.target.files[0]; e.target.value = ''; if (!f) return;
  try {
    const n = Storage.importJson(await f.text());
    renderList(); renderProblem(); renderWork(); renderNotes(); toast(`학습 기록 ${n}건을 불러와 합쳤습니다`);
  } catch { toast('불러올 수 없는 파일입니다. 이 앱에서 내보낸 JSON인지 확인하세요.'); }
});

// 앱을 켜 둔 채 날짜가 바뀌면 오늘 복습할 문제를 다시 셉니다.
let shownDay = Storage.today();
document.addEventListener('visibilitychange', () => {
  if (document.hidden || shownDay === Storage.today()) return;
  shownDay = Storage.today();
  Editor.flush(); renderList(); renderProblem(); renderWork();
  if (document.body.dataset.view === 'notes') renderNotes();
  if (document.body.dataset.view === 'home') Learn.renderHome();
});

// ---------- boot ----------
(async function boot() {
  // 이전 버전(API 연동판)이 남긴 데이터 정리 — 저장돼 있던 API 키도 함께 지웁니다.
  ['gdm.settings', 'gdm.session', 'gdm.data', 'gdm.pick'].forEach(k => { try { localStorage.removeItem(k); } catch { /* ignore */ } });
  applyTheme(document.documentElement.dataset.theme === 'light' ? 'light' : 'dark');
  Editor.mount({
    textarea: $('#answer'), gutter: $('#gutter'), wrap: $('#editor'),
    onSave: v => { const p = current(); if (!p) return; if (p.mode === 'quiz') return; const ok = p.mode === 'drill' ? Learn.saveDraft(p, v) : Storage.update(p.id, { draft: v }); $('#save-state').textContent = ok ? `자동 저장됨 ${new Date().toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' })}` : '저장 공간이 부족해 저장하지 못했습니다'; },
  });
  await loadData();
  if (!current()) state.currentId = null;
  if (state.filters.track !== 'all' && !TRACKS.some(t => t.id === state.filters.track)) state.filters.track = 'all';
  renderFilters(); renderList(); renderProblem(); renderWork();
  document.body.dataset.mpane = current() ? 'problem' : 'list';
  setView('home');
  SelfTest.start();
  Coach.available().then(ok => { state.coach = ok; if (ok) renderWork(); });
  Sync.start(ids => {
    // 다른 기기에서 고친 기록이 도착했을 때. 지금 쓰고 있는 문제는 건드리지 않습니다.
    renderList();
    const v = document.body.dataset.view;
    if (v === 'home') Learn.renderHome(); else if (v === 'notes') renderNotes();
    if (ids.includes(state.currentId) && document.activeElement !== $('#answer') && document.activeElement !== $('#memo')) { renderProblem(); renderWork(); }
  });
  document.addEventListener('visibilitychange', () => { if (document.hidden) { Editor.flush(); Sync.flush(); } });
  if (!Platform.artifact && 'serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
    const had = !!navigator.serviceWorker.controller; // 첫 방문 때는 안내하지 않음
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (!had || $('#update')) return;
      const b = document.createElement('button');
      b.id = 'update'; b.type = 'button'; b.className = 'btn primary update-bar'; b.textContent = '사이트가 업데이트됐습니다 · 새로고침';
      b.addEventListener('click', () => { Editor.flush(); location.reload(); });
      document.body.appendChild(b);
    });
    navigator.serviceWorker.register('./sw.js').then(reg => {
      document.addEventListener('visibilitychange', () => { if (!document.hidden) reg.update().catch(() => { /* 오프라인 */ }); });
    }).catch(() => { /* 캐시 없이도 동작 */ });
  }
})();
