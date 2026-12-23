'use strict';
/* 자가 진단 (Claude 아티팩트 전용). 아티팩트 화면은 밖에서 눌러 볼 수 없어서, 저장소(db)의 debug/selftest 문서에
   새 token이 들어오면 화면이 스스로 채점·저장 기능을 한 번 돌려 보고 결과를 debug/result에 적습니다.
   평소에는 그 문서를 지켜보기만 합니다. Claude 호출은 요청 문서에 ask: true가 있을 때만 시험합니다. */
const SelfTest = (() => {
  async function start() {
    if (!Platform.artifact) return;
    const db = await Platform.cap('db'); if (!db) return;
    let busy = false;
    db.doc('debug/selftest').onSnapshot(async snap => {
      const req = snap.exists ? snap.data() : null;
      if (busy || snap.metadata.fromCache || !req || !req.token) return;
      busy = true;
      try {
        const r = await db.doc('debug/result').get();
        if (!(r.exists && r.data().token === req.token)) await run(db, String(req.token), !!req.ask, !!req.sync);
      } catch { /* 진단은 실패해도 화면에 영향을 주지 않습니다 */ }
      busy = false;
    }, () => {});
  }
  async function run(db, token, ask, sync) {
    const out = { token, at: new Date().toISOString(), problems: state.problems.length, loadErrors: state.loadErrors.length, steps: {} };
    const step = async (name, f) => { const t = performance.now(); try { out.steps[name] = { ok: true, value: await f(), ms: Math.round(performance.now() - t) }; } catch (e) { out.steps[name] = { ok: false, error: String((e && (e.message || e.code)) || e).slice(0, 300) }; } };
    const cs = state.problems.find(p => p.mode === 'drill' && p.language === 'csharp'), cpp = state.problems.find(p => p.mode === 'drill' && p.language === 'cpp');
    const brief = r => `${r.status}/${r.engine || '-'} ${r.passed}/${r.total} ${String(r.message || '').slice(0, 120)}`;
    await step('csharpSolution', async () => brief(await Judge.run(cs, cs.solutionCode)));
    await step('csharpAgain', async () => brief(await Judge.run(cs, cs.solutionCode)));
    await step('csharpBlank', async () => brief(await Judge.run(cs, cs.blankCode)));
    await step('csharpSkeleton', async () => brief(await Judge.run(cs, cs.starterCode)));
    await step('csharpLoop', async () => brief(await Judge.run(cs, cs.solutionCode.replace(/\{/, '{ static int Spin() { int i = 0; while (true) { i++; } } static int spin = Spin();'))));
    await step('csharpAfterLoop', async () => brief(await Judge.run(cs, cs.solutionCode)));
    await step('claude', async () => ({ available: await Coach.available(), cppNote: cpp ? Judge.note(cpp) : '' }));
    await step('sync', async () => ({ active: Sync.active(), text: Sync.text() }));
    const find = id => state.problems.find(p => p.id === id);
    await step('threadWatchdogProblem', async () => brief(await Judge.run(find('t5-impl-knapsack-01-inventory'), find('t5-impl-knapsack-01-inventory').solutionCode)));
    await step('bridgeDrill', async () => { const p = state.problems.find(x => x.bridge && x.language === 'csharp'); return p.id + ' ' + brief(await Judge.run(p, p.solutionCode)); });
    await step('skipList', async () => ({ deadlockUsesClaude: Judge.usesClaude(find('t7-debug-trade-deadlock')), knapsackUsesClaude: Judge.usesClaude(find('t5-impl-knapsack-01-inventory')), bridges: state.problems.filter(x => x.bridge).length }));
    if (sync) await step('syncRoundTrip', async () => {
      const user = await Platform.cap('user'), uid = await user.id(), id = 'selftest-probe', mark = 'probe-' + token;
      Storage.update(id, { memo: mark });
      await new Promise(r => setTimeout(r, 4000));
      const snap = await db.doc(`data/users/${uid}/${id}`).get();
      const saved = snap.exists ? snap.data().memo : null;
      Storage.update(id, { memo: '' });
      return { saved: saved === mark, text: Sync.text() };
    });
    if (ask) {
      const within = (pr, ms) => Promise.race([pr, new Promise((_, no) => setTimeout(() => no(new Error(`${ms / 1000}초 안에 답이 오지 않음`)), ms))]);
      const real = state.problems.find(p => !p.bridge && p.mode !== 'quiz' && p.mode !== 'drill' && p.rubric);
      await step('claudeJudgeCppSolution', async () => brief(await within(Judge.run(cpp, cpp.solutionCode), 120000)));
      await step('claudeJudgeCppSkeleton', async () => brief(await within(Judge.run(cpp, cpp.starterCode), 120000)));
      await step('claudeGradeEmptyish', async () => { const g = await within(Coach.grade(real, '잘 모르겠습니다. GC가 느려서 그런 것 같습니다.', false, ''), 120000); return { id: real.id, keys: Object.keys(g), fix: String(g.fix || '').slice(0, 200), question: String(g.question || '').slice(0, 120) }; });
      await step('claudeHint', async () => String(await within(Coach.hint(real, '', false, '', () => {}), 120000)).slice(0, 200));
    }
    await step('dialog', async () => typeof document.getElementById('dlg-ask').showModal);
    await step('storage', async () => { try { localStorage.setItem('gdm.t', '1'); localStorage.removeItem('gdm.t'); return 'localStorage ok'; } catch (e) { return 'localStorage 없음: ' + e.name; } });
    try { await db.doc('debug/result').set(out); } catch { /* 결과를 못 적어도 화면은 그대로 */ }
  }
  return { start };
})();
