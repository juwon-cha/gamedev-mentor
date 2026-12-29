'use strict';
/* 오늘 할 일(첫 화면), 기초 퀴즈, 단계별 코딩. 계획은 data/plan.json, 문제는 data/basics.json에서 읽습니다. */
const Learn = (() => {
  const DAILY = 1; // 하루에 새로 푸는 문제 수
  const STAGES = [
    { n: 1, name: '준비 퀴즈', tip: '코드를 쓰기 전에 핵심 하나를 확인합니다.' },
    { n: 2, name: '빈칸 채우기', tip: '코드의 ____ 부분만 채우고 실행해 보세요.' },
    { n: 3, name: '힌트 보고 쓰기', tip: '아래 순서를 보면서 본문을 직접 써 보세요.' },
    { n: 4, name: '백지에서 쓰기', tip: '아래 모양만 보고 처음부터 끝까지 써 보세요. 통과하면 완료되고 7일 뒤에 다시 나옵니다.' },
  ];
  let plan = { weeks: [], prereq: {} };
  let plans = []; // 고를 수 있는 계획. 첫 번째가 기본(유니티)입니다.
  const find = id => state.problems.find(p => p.id === id);
  const isBasic = p => !!p && (p.mode === 'quiz' || p.mode === 'drill');
  const DIFF_KO = { Easy: '쉬움', Medium: '보통', Hard: '어려움' }, DIFF_N = { Easy: 0, Medium: 1, Hard: 2 };
  // 한 실전 문제에 딸린 중간 단계는 쉬운 것부터 보여 줍니다.
  const bridgesOf = id => state.problems.filter(x => x.bridge === id).sort((a, b) => DIFF_N[a.difficulty] - DIFF_N[b.difficulty]);
  const seen = id => !!Storage.get(id).status;
  const started = id => { const e = Storage.get(id); return !e.status && !!(e.quiz || e.stage || e.draft); };

  async function load() {
    try {
      const res = await fetch('./data/plan.json', { cache: 'no-cache' });
      if (res.ok) plan = await res.json();
    } catch { /* 계획이 없어도 문제 목록은 쓸 수 있습니다 */ }
    plans = [{ id: 'unity', name: '유니티', note: 'C#과 유니티로 게임을 만드는 순서입니다.', weeks: plan.weeks }, ...(plan.plans || [])];
    plans.forEach(x => x.weeks.forEach(w => { w.core = w.core.filter(find); w.more = w.more.filter(find); }));
  }

  // ---------- 무엇을 풀지 정하기 ----------
  const left = w => w.core.filter(id => !seen(id));
  const active = () => plans.find(x => x.id === Storage.ui.get().plan) || plans[0];
  // 고른 단계는 계획마다 따로 기억합니다. 기본 계획은 예전 기록과 이어지도록 week를 그대로 씁니다.
  const weekKey = x => (x.id === 'unity' ? 'week' : `week-${x.id}`);
  function weekIndex() {
    const { weeks } = active(), picked = Storage.ui.get()[weekKey(active())];
    if (Number.isInteger(picked) && weeks[picked] && left(weeks[picked]).length) return picked;
    const i = weeks.findIndex(w => left(w).length);
    return i < 0 ? weeks.length - 1 : i;
  }
  const dueItems = () => state.problems.filter(p => Storage.isDue(Storage.get(p.id))).sort((a, b) => Storage.get(a.id).due.localeCompare(Storage.get(b.id).due));
  const freshToday = () => state.problems.filter(p => Storage.get(p.id).firstRated === Storage.today()).length;
  const freshItems = () => (plan.weeks.length ? left(active().weeks[weekIndex()]).map(find) : []);
  function next(exceptId) {
    return [...dueItems(), ...freshItems()].find(p => p.id !== exceptId) || null;
  }

  // ---------- 첫 화면 ----------
  function kind(p) {
    return p.mode === 'quiz' ? `개념 퀴즈 ${p.quiz.length}문항` : p.mode === 'drill' ? `${p.bridge ? `중간 단계 · ${DIFF_KO[p.difficulty] || ''}` : '단계별 코딩'}${p.language === 'cpp' ? ' · C++' : ''}` : `${modeName(p.mode)} · ${levelName(p)}`;
  }
  function row(p, note) {
    const e = Storage.get(p.id);
    return `<button type="button" class="todo${e.status && !Storage.isDue(e) ? ' did' : ''}" data-open="${esc(p.id)}"><i class="dot st-${statusBucket(e)}"></i><span class="todo-t">${esc(p.title)}<small>${esc(kind(p))}${e.status ? ` · ${dueLabel(e)}` : started(p.id) ? ' · 푸는 중' : ''}</small></span>${note ? `<span class="badge">${esc(note)}</span>` : ''}</button>`;
  }
  function renderHome() {
    const el = $('#home');
    if (!plan.weeks.length) { el.innerHTML = '<div class="empty">학습 계획을 읽지 못했습니다. 위의 “문제”에서 바로 풀 수 있습니다.</div>'; return; }
    const cur = active(), wi = weekIndex(), due = dueItems(), did = freshToday();
    const fresh = freshItems().slice(0, Math.max(0, DAILY - did));
    const first = due[0] || fresh[0] || next(), any = Object.values(Storage.all()).some(e => e && e.status);
    const finished = !due.length && !fresh.length;
    el.innerHTML = `
      ${any ? '' : `<section class="intro"><h2>처음이라면 이렇게 하세요</h2><ol>
        <li><b>시작하기</b>를 누르고 짧은 개념 퀴즈를 풉니다. 틀려도 바로 이유가 나옵니다.</li>
        <li>같은 코드를 <b>빈칸 → 힌트 → 백지</b> 순서로 써 봅니다.</li>
        <li>풀어 본 문제는 잊을 때쯤 <b>오늘 할 일</b>에 다시 나옵니다. 하루 30분이면 충분합니다.</li></ol></section>`}
      <section class="today">
        <h1>오늘 할 일</h1>
        <p class="muted">${finished ? (first ? '오늘 목표를 모두 마쳤습니다. 이제 프로젝트에 적용해 보세요.' : '계획한 문제를 모두 풀었습니다.') : `복습 ${due.length}개 · 새 문제 ${fresh.length}개${did ? ` · 오늘 새로 푼 문제 ${did}개` : ''}`}</p>
        ${first ? `<button type="button" class="btn ${finished ? '' : 'primary '}start" data-open="${esc(first.id)}">${finished ? '하나 더 풀기' : started(first.id) ? '이어서 하기' : '시작하기'}<small>${esc(first.title)}</small></button>` : ''}
        ${finished ? '' : `<div class="stack">${due.slice(0, 5).map(p => row(p, '복습')).join('')}${due.length > 5 ? `<button type="button" class="btn small" data-view="notes">복습할 문제 ${due.length - 5}개 더 보기</button>` : ''}${fresh.map(p => row(p, '새 문제')).join('')}</div>`}
      </section>
      <section class="plan">
        <h2>학습 계획</h2>
        ${plans.length > 1 ? `<div class="row-btns" role="group" aria-label="학습 계획 고르기">${plans.map(x => `<button type="button" class="chip" data-plan="${esc(x.id)}" aria-pressed="${x === cur}">${esc(x.name)}</button>`).join('')}</div>` : ''}
        <p>${esc(cur.note)}</p>
        <p class="muted small">순서대로 진행됩니다. 다른 단계를 먼저 하고 싶으면 펼쳐서 “여기부터 하기”를 누르세요.</p>
        ${cur.weeks.map((x, i) => {
          const done = x.core.length - left(x).length;
          return `<details class="week${i === wi ? ' now' : ''}"${i === wi ? ' open' : ''}><summary><span class="week-n">${esc(x.name)}</span><span class="week-t">${esc(x.title)}</span><span class="num small muted">${done === x.core.length ? '끝냄' : `${done}/${x.core.length}`}</span></summary>
            <p>${esc(x.goal)}</p><p class="apply"><b>프로젝트에서</b> ${esc(x.project)}</p>
            ${i === wi || done === x.core.length ? '' : `<button type="button" class="btn small" data-week="${i}">여기부터 하기</button>`}
            <div class="stack">${x.core.map(id => row(find(id))).join('')}</div>
            ${x.more.length ? `<h3>기초를 끝낸 뒤 도전 <span class="small">어려우면 넘어가도 됩니다</span></h3><div class="stack">${x.more.map(id => row(find(id))).join('')}</div>` : ''}</details>`;
        }).join('')}
      </section>
      ${bridgeHome()}
      <section class="row-btns"><button type="button" class="btn" data-interview>면접 질문 하나 뽑기</button><button type="button" class="btn" data-view="study">모든 문제 보기</button></section>`;
  }
  /* 중간 단계: 실전 문제 하나를 작은 함수 두세 개로 나눈 연습. 트랙별로 묶어 보여 줍니다. */
  function bridgeHome() {
    const targets = [...new Set(state.problems.filter(p => p.bridge).map(p => p.bridge))].map(find).filter(Boolean);
    if (!targets.length) return '';
    const groups = TRACKS.map(t => ({ t, list: targets.filter(p => p.track === t.id).sort((a, b) => DIFF_N[a.difficulty] - DIFF_N[b.difficulty]) })).filter(g => g.list.length);
    return `<section class="plan"><h2>중간 단계</h2>
      <p class="muted small">실전 문제 하나를 작은 함수 두세 개로 나눈 연습입니다. 쉬운 실전 문제부터 차례로 놓여 있습니다. 기초를 푼 분야부터 골라서 하고, 다 풀면 바로 아래의 실전 문제에 도전하세요.</p>
      ${groups.map(g => {
        const all = g.list.flatMap(p => bridgesOf(p.id)), done = all.filter(x => seen(x.id)).length;
        return `<details class="week"><summary><span class="week-t">${esc(g.t.short)}</span><span class="num small muted">${done === all.length ? '끝냄' : `${done}/${all.length}`}</span></summary>
          ${g.list.map(p => `<div class="stack">${bridgesOf(p.id).map(x => row(x)).join('')}${row(p, '실전')}</div>`).join('')}</details>`;
      }).join('')}</section>`;
  }
  function interview() {
    const all = state.problems.filter(p => p.mode === 'interview');
    const fresh = all.filter(p => !seen(p.id)), pool = fresh.length ? fresh : all;
    return pool[Math.floor(Math.random() * pool.length)];
  }

  // ---------- 퀴즈 ----------
  const itemsOf = p => (p.mode === 'quiz' ? p.quiz : p.warm);
  function shuffle(n) { const a = [...Array(n).keys()]; for (let i = n - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
  const newQuiz = p => ({ i: 0, order: itemsOf(p).map(x => shuffle(x.wrong.length + 1)), picks: [] });
  // 문항 수가 바뀐 옛 기록은 처음부터 다시 풉니다.
  function quizOf(p, e) { const q = e.quiz, items = itemsOf(p); return q && Array.isArray(q.order) && q.order.length === items.length && q.order.every((o, i) => o.length === items[i].wrong.length + 1) ? q : null; }
  const score = q => q.picks.filter(x => x === 0).length;
  function questionHtml(p, q) {
    const items = itemsOf(p), x = items[q.i], opts = [x.answer, ...x.wrong], pick = q.picks[q.i], answered = pick !== undefined;
    return `<section class="sec q"><div class="q-top"><span class="num small muted">${q.i + 1} / ${items.length}</span><span class="meter"><i style="width:${((q.i + (answered ? 1 : 0)) / items.length) * 100}%"></i></span></div>
      <div class="q-text">${md(x.question)}</div>
      <div class="stack">${q.order[q.i].map((k, n) => `<button type="button" class="opt${answered ? (k === 0 ? ' ok' : k === pick ? ' no' : '') : ''}" data-pick="${k}" ${answered ? 'disabled' : ''}><b>${n + 1}</b><span>${inline(opts[k])}</span></button>`).join('')}</div>
      ${answered ? `<div class="why ${pick === 0 ? 'ok' : 'no'}" role="status"><b>${pick === 0 ? '맞았습니다' : '아쉬워요'}</b>${md(x.why)}</div><button type="button" class="btn primary wide" id="quiz-next" data-quiz="next">${q.i + 1 < items.length ? '다음 문제' : '결과 보기'}</button>` : ''}</section>`;
  }
  function resultHtml(p, q, e) {
    const items = itemsOf(p), s = score(q), wrong = items.map((x, i) => ({ x, i })).filter(o => q.picks[o.i] !== 0);
    return `<section class="sec q"><h2>${items.length}문항 중 ${s}개 맞음</h2>
      ${p.mode === 'quiz' && e.status ? `<p class="muted">다음 복습은 ${dueDate(e.due)}입니다.</p>` : ''}
      ${wrong.length ? `<h3>다시 볼 문항</h3>${wrong.map(({ x }) => `<div class="reveal">${md(x.question)}<p><b>정답</b> ${inline(x.answer)}</p>${md(x.why)}</div>`).join('')}` : ''}
      <div class="row-btns">${p.mode === 'quiz' ? '<button type="button" class="btn primary" data-next>다음 할 일</button>' : '<button type="button" class="btn primary" data-stage="2">빈칸 채우기로</button>'}<button type="button" class="btn" data-quiz="restart">다시 풀기</button></div></section>`;
  }
  const quizHtml = (p, q, e) => (q.i >= itemsOf(p).length ? resultHtml(p, q, e) : questionHtml(p, q));

  // ---------- 문제 화면 ----------
  const stageOf = e => e.stage || 1;
  const initial = p => { const n = stageOf(Storage.get(p.id)); return n === 2 ? p.blankCode : n === 3 ? p.starterCode : ''; };
  function draft(p, e) { const d = (e.drafts || {})[stageOf(e)]; return d === undefined ? initial(p) : d; }
  const links = p => `<div class="srcs"><span class="muted small">공식 자료</span>${refsOf(p).map(id => { const s = srcOf(id); return s ? `<a class="src big" href="${esc(safeUrl(s.url))}" target="_blank" rel="noopener">${esc(s.title)}</a>` : ''; }).join('')}</div>`;
  function problemHtml(p, e) {
    const head = `<button type="button" class="btn ghost small" data-view="home">← 오늘 할 일</button>
      <header class="phead"><div class="badges"><span class="badge">${esc(kind(p))}</span>${e.status ? `<span class="badge st-${statusBucket(e)}">${esc(STATUS_LABEL[e.status])}</span>` : ''}</div><h1>${esc(p.title)}</h1></header>`;
    if (p.mode === 'quiz') {
      const q = quizOf(p, e), again = Storage.isDue(e) && q && q.i >= p.quiz.length;
      if (!q || again) return `${head}<section class="sec concept"><h3>먼저 읽기</h3>${md(p.concept)}</section>${links(p)}<button type="button" class="btn primary wide" data-quiz="restart">${again ? '복습 퀴즈 풀기' : '퀴즈 시작'} (${p.quiz.length}문항)</button>`;
      return `${head}${quizHtml(p, q, e)}<details class="sec"><summary>개념 다시 보기</summary>${md(p.concept)}${links(p)}</details>`;
    }
    const n = stageOf(e), passed = e.passed || [], q = quizOf(p, e) || newQuiz(p);
    if (n === 1 && !quizOf(p, e)) Storage.update(p.id, { quiz: q });
    const target = p.bridge && find(p.bridge), sibs = target ? bridgesOf(target.id) : [];
    const unit = find('q-' + p.unit), show = e.reveal.solution || passed.includes(4), justPassed = passed.includes(n);
    return `${head}
      ${Storage.isDue(e) ? `<div class="due-box"><p><b>${dueLabel(e)}</b> 백지에서 다시 써 보세요.</p><button type="button" class="btn small" data-again>백지에서 다시 쓰기</button></div>` : ''}
      <section class="sec"><h3>할 일</h3>${md(p.scenario)}</section>
      ${target ? `<p class="muted small">실전 문제 <button type="button" class="link" data-open="${esc(target.id)}">${esc(target.title)}</button>를 작게 나눈 연습입니다 (${sibs.indexOf(p) + 1}/${sibs.length}).</p>` : ''}
      <nav class="steps" aria-label="연습 단계">${STAGES.map(s => `<button type="button" data-stage="${s.n}" ${s.n === n ? 'aria-current="step"' : ''} class="${passed.includes(s.n) || (s.n === 1 && q.i >= p.warm.length) ? 'done' : ''}"><b>${s.n}</b>${s.name}</button>`).join('')}</nav>
      <p class="muted">${STAGES[n - 1].tip}</p>
      ${n === 1 ? quizHtml(p, q, e) : ''}
      ${n === 2 ? `<details class="reveal hint"><summary><b>빈칸 답 보기 (위에서부터)</b></summary><ol>${p.blankAnswers.map(a => `<li><code>${esc(a)}</code></li>`).join('')}</ol></details>` : ''}
      ${n === 3 ? `<section class="sec concept"><h3>쓰는 순서</h3><ol>${p.steps.map(s => `<li>${inline(s)}</li>`).join('')}</ol></section>` : ''}
      ${n === 4 ? `<section class="sec"><h3>만들 모양</h3>${codeBlock(p.signature, p.language)}</section>` : ''}
      ${n > 1 ? '<button type="button" class="btn primary wide only-mobile" data-mnav="work">코드 쓰기</button>' : ''}
      ${justPassed && n > 1 ? `<div class="why ok"><b>${n}단계 통과</b><p>${n < 4 ? '이어서 다음 단계에 도전하거나, 내일 이어서 해도 됩니다.' : `다음 복습은 ${dueDate(e.due)}입니다.`}</p></div><div class="row-btns">${n < 4 ? `<button type="button" class="btn primary" data-stage="${n + 1}">${STAGES[n].name}로</button>` : `<button type="button" class="btn primary" data-next>${target ? (sibs.some(x => x !== p && !seen(x.id)) ? '다음 중간 단계' : '실전 문제에 도전') : '다음 할 일'}</button>`}</div>` : ''}
      ${show ? `<details class="reveal solution" data-exp="solution"${expandFor(p.id).has('solution') ? ' open' : ''}><summary><b>정답 코드</b></summary>${codeBlock(p.solutionCode, p.language)}</details>` : n > 2 ? '<button type="button" class="btn danger-soft wide" data-reveal="solution">정답 코드 보기</button>' : ''}
      ${p.unity && (show || passed.length) ? `<section class="sec concept"><h3>${p.language === 'cpp' ? '더 알기' : '실제로 쓸 때'}</h3>${md(p.unity)}</section>` : ''}
      ${unit ? `<details class="sec"><summary>개념 다시 보기: ${esc(unit.title)}</summary>${md(unit.concept)}${links(p)}</details>` : ''}`;
  }
  function prereqHtml(p) {
    const br = bridgesOf(p.id), list = (plan.prereq[p.track] || []).map(find).filter(Boolean).filter(x => !seen(x.id));
    if (br.length) return `<div class="prereq"><p><b>어렵다면 작게 나눠서 연습하세요.</b> 이 문제에 필요한 함수를 하나씩 써 보는 중간 단계 ${br.length}개입니다.</p><div class="row-btns">${br.map(x => `<button type="button" class="btn small" data-open="${esc(x.id)}">${seen(x.id) ? '✓ ' : ''}${esc(x.title)}</button>`).join('')}</div></div>`;
    return list.length ? `<div class="prereq"><p><b>실전 문제입니다.</b> 어렵다면 기초부터 풀어 보세요.</p><div class="row-btns">${list.map(x => `<button type="button" class="btn small" data-open="${esc(x.id)}">${esc(x.title)}</button>`).join('')}</div></div>` : '';
  }

  // ---------- 동작 ----------
  function redraw() { renderList(); renderProblem(); renderWork(); }
  function setStage(p, n, patch) {
    Editor.flush();
    expandFor(p.id).delete('solution'); // 앞 단계에서 펼친 정답이 다음 단계에 그대로 보이지 않게 접는다. 본 기록(reveal.solution)은 남는다.
    Storage.update(p.id, { stage: n, judge: null, ...patch });
    redraw(); $('#pane-problem').scrollTop = 0;
    if (document.body.dataset.mpane === 'work') setMobilePane('problem');
  }
  /* 처리했으면 true */
  function click(d) {
    if (d.plan) { Storage.ui.set({ ...Storage.ui.get(), plan: d.plan }); renderHome(); $(`#home [data-plan="${d.plan}"]`).focus(); return true; }
    if (d.week !== undefined) { Storage.ui.set({ ...Storage.ui.get(), [weekKey(active())]: +d.week }); renderHome(); window.scrollTo(0, 0); $('#pane-home').scrollTop = 0; return true; }
    if (d.interview !== undefined) { const p = interview(); if (p) openProblem(p.id); return true; }
    const p = current();
    if (d.next !== undefined && p && p.bridge && find(p.bridge)) { Editor.flush(); openProblem((bridgesOf(p.bridge).find(x => x !== p && !seen(x.id)) || find(p.bridge)).id); return true; }
    if (d.next !== undefined) { Editor.flush(); const n = next(p && p.id); if (n && (dueItems().length || freshToday() < DAILY)) openProblem(n.id); else setView('home'); return true; }
    if (!isBasic(p)) return false;
    if (d.stage) { setStage(p, +d.stage); return true; }
    if (d.again !== undefined) { setStage(p, 4, {}); Storage.update(p.id, { drafts: {}, passed: [], reveal: { hints: 0, follow: 0, solution: false } }); redraw(); return true; }
    if (d.quiz === 'restart') { Storage.update(p.id, { quiz: newQuiz(p) }); renderProblem(); return true; }
    const q = quizOf(p, Storage.get(p.id));
    if (!q) return false;
    if (d.pick !== undefined) {
      const picks = [...q.picks]; picks[q.i] = +d.pick;
      Storage.update(p.id, { quiz: { ...q, picks } });
      renderProblem(); $('#quiz-next').focus({ preventScroll: true }); $('#quiz-next').scrollIntoView({ block: 'nearest' });
      return true;
    }
    if (d.quiz === 'next') {
      const to = { ...q, i: q.i + 1 };
      Storage.update(p.id, { quiz: to });
      if (p.mode === 'quiz' && to.i >= p.quiz.length) {
        const s = score(to);
        Storage.rate(p.id, s === p.quiz.length ? 'done' : s >= p.quiz.length * 0.7 ? 'unsure' : 'review');
        renderList();
      }
      renderProblem(); return true;
    }
    return false;
  }
  /* 테스트를 모두 통과했을 때. 정답을 본 뒤 통과하면 애매함으로 기록합니다. */
  function judged(p) {
    const e = Storage.get(p.id), n = stageOf(e);
    Storage.update(p.id, { passed: [...new Set([...(e.passed || []), n])] });
    if (n === 4) { Storage.rate(p.id, e.reveal.solution ? 'unsure' : 'done'); expandFor(p.id).add('solution'); }
    renderList(); renderProblem(); renderWork();
    toast(n === 4 ? `백지에서 완성했습니다 · 다음 복습 ${dueDate(Storage.get(p.id).due)}` : `${n}단계를 통과했습니다`);
  }
  function saveDraft(p, v) { const e = Storage.get(p.id), n = stageOf(e); return n < 2 ? true : Storage.update(p.id, { drafts: { ...(e.drafts || {}), [n]: v } }); }
  return { load, isBasic, renderHome, problemHtml, prereqHtml, click, judged, initial, draft, saveDraft, stageOf };
})();
