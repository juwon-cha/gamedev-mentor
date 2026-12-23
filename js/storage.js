'use strict';
/* 학습 진도·오답 메모·작성 중인 답안을 이 기기의 localStorage에 보관하고, JSON으로 백업/복원합니다.
   Claude 아티팩트 안에서는 js/sync.js가 같은 기록을 계정에도 저장합니다. 그때 어느 쪽이 새것인지는 at(고친 시각)으로 가립니다. */
const Storage = (() => {
  const KEY = 'gdm2.progress';
  const UI_KEY = 'gdm2.ui';
  const read = (k, d) => { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch { return d; } };
  const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } };

  let progress = read(KEY, {});
  const blank = () => ({ status: '', memo: '', draft: '', reveal: { hints: 0, follow: 0, solution: false }, misses: 0, lastReviewed: '', due: '', step: 0, stepBefore: 0, rubric: null, judge: null, firstRated: '', quiz: null, stage: 0, passed: [], drafts: {}, coach: null, at: 0 });
  const ymd = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const today = () => ymd(new Date());
  const isYmd = s => /^\d{4}-\d{2}-\d{2}$/.test(String(s));
  const addDays = (s, n) => { const [y, m, d] = s.split('-').map(Number); return ymd(new Date(y, m - 1, d + n)); };

  /* 복습 간격(일). 어려움은 내일, 애매함은 3일 뒤, 완벽 이해는 이어서 맞힐 때마다 7 → 14 → 30 → 60일 */
  const DAYS = { review: 1, unsure: 3, done: [7, 14, 30, 60] };
  /* 복습 날짜 기능 이전의 기록에는 due가 없으므로 마지막 복습일을 기준으로 채웁니다. */
  function withDue(e) {
    if (!e.status || isYmd(e.due)) return e;
    const done = e.status === 'done';
    return { ...e, step: done ? 1 : 0, due: isYmd(e.lastReviewed) ? addDays(e.lastReviewed, done ? DAYS.done[0] : DAYS[e.status] || 1) : today() };
  }

  function get(id) {
    const e = progress[id];
    return e ? withDue({ ...blank(), ...e, reveal: { ...blank().reveal, ...(e.reveal || {}) } }) : blank();
  }
  function update(id, patch) {
    const next = { ...get(id), ...patch, at: Date.now() };
    progress[id] = next;
    const ok = write(KEY, progress);
    if (typeof Sync !== 'undefined') Sync.touch(id);
    return ok || (typeof Sync !== 'undefined' && Sync.active()) ? next : null;
  }
  /* 자가 평가: review(어려움) / unsure(애매함) / done(완벽 이해). 다음 복습 날짜(due)도 함께 정합니다.
     step은 이어서 맞힌 횟수, stepBefore는 오늘 처음 평가하기 전의 step입니다. 같은 날 평가를 고치거나
     예정일 전에 다시 맞혀도 간격이 한꺼번에 늘지 않습니다. */
  function rate(id, status) {
    const cur = get(id), now = today();
    const before = cur.lastReviewed === now ? cur.stepBefore : cur.status === 'done' && cur.due > now ? Math.max(0, cur.step - 1) : cur.step;
    const done = status === 'done';
    const days = done ? DAYS.done[Math.min(before, DAYS.done.length - 1)] : DAYS[status];
    return update(id, {
      status, lastReviewed: now, firstRated: cur.status ? cur.firstRated : now, misses: cur.misses + (done ? 0 : 1),
      due: addDays(now, days), step: done ? Math.min(before + 1, DAYS.done.length) : 0, stepBefore: before,
    });
  }
  const isDue = e => !!e.status && e.due <= today();
  const all = () => progress;
  const ui = { get: () => read(UI_KEY, {}), set: v => write(UI_KEY, v) };

  function exportJson() {
    return JSON.stringify({ app: 'gamedev-mentor', version: 2, exported_at: new Date().toISOString(), progress }, null, 2);
  }
  /* 불러온 기록을 현재 기록에 합칩니다. 같은 문제는 더 최근에 복습한 쪽을 남깁니다. */
  function importJson(text) {
    const j = JSON.parse(text);
    if (!j || typeof j.progress !== 'object' || Array.isArray(j.progress)) throw new Error('format');
    let n = 0;
    for (const [id, e] of Object.entries(j.progress)) {
      if (!e || typeof e !== 'object') continue;
      const cur = progress[id];
      if (!cur || String(e.lastReviewed || '') >= String(cur.lastReviewed || '')) { progress[id] = { ...blank(), ...e, at: Date.now() }; n++; if (typeof Sync !== 'undefined') Sync.touch(id); }
    }
    write(KEY, progress);
    return n;
  }
  /* 지운 기록은 빈 기록으로 남깁니다. 그래야 다른 기기에 남아 있던 옛 기록이 계정으로 되살아나지 않습니다. */
  function clear() {
    const now = Date.now(), next = {};
    for (const id of Object.keys(progress)) { next[id] = { at: now }; }
    progress = next; write(KEY, progress);
    if (typeof Sync !== 'undefined') Object.keys(next).forEach(id => Sync.touch(id, 0));
  }
  /* 계정에서 온 기록이 더 새것이면 받아들입니다. 받아들였으면 true */
  function applyRemote(id, e) {
    if (!e || typeof e !== 'object' || (Number(e.at) || 0) <= (Number((progress[id] || {}).at) || 0)) return false;
    progress[id] = JSON.parse(JSON.stringify(e)); write(KEY, progress);
    return true;
  }

  return { get, update, rate, all, ui, exportJson, importJson, clear, applyRemote, today, isDue };
})();
