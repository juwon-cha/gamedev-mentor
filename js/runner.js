'use strict';
/* C# 코드를 이 브라우저 안에서 컴파일·실행합니다 (tools/csrun으로 만든 fw/ 폴더가 있을 때만).
   .NET 런타임과 컴파일러는 작업 스레드(cs-worker.js)에서 돌고, 시간이 넘거나 죽으면 스레드를 새로 켭니다.
   fw/ 폴더가 없으면 ready()가 false를 돌려주고, 채점은 다른 방식으로 넘어갑니다(js/judge.js). */
const Runner = (() => {
  let w = null, state = 'idle', seq = 0;   // idle | booting | ready | none
  let onReady = [];
  const pending = new Map();
  const settle = ok => { state = ok ? 'ready' : 'none'; onReady.splice(0).forEach(f => f(ok)); };

  function boot() {
    state = 'booting';
    try { w = new Worker('./cs-worker.js', { type: 'module' }); } catch { return settle(false); }
    w.onerror = () => { if (state === 'booting') settle(false); };
    w.onmessage = e => {
      const d = e.data || {};
      if (d.ready) return settle(true);
      if (d.failed) { w.terminate(); return settle(false); }
      const f = pending.get(d.id); pending.delete(d.id);
      if (d.dead) restart();
      if (f) f(d.result);
    };
  }
  function restart() { if (w) w.terminate(); pending.clear(); boot(); }
  /* 쓸 수 있으면 true. 처음 부를 때 런타임을 불러옵니다(약 13MB, 이후에는 브라우저가 보관). */
  function ready() {
    if (state === 'ready') return Promise.resolve(true);
    if (state === 'none') return Promise.resolve(false);
    return new Promise(res => { onReady.push(res); if (state === 'idle') boot(); });
  }
  /* 전체 소스를 컴파일해 Main을 실행. 반환: { built, errors:[{line,col,id,text}], output, crash } | { timedOut } | { fatal } */
  async function run(source, ms = 10000) {
    if (!(await ready())) return null;
    return new Promise(res => {
      const id = ++seq;
      const t = setTimeout(() => { pending.delete(id); restart(); res({ timedOut: true }); }, ms);
      pending.set(id, text => { clearTimeout(t); try { res(JSON.parse(text)); } catch { res({ fatal: '결과를 읽지 못했습니다' }); } });
      w.postMessage({ id, source });
    });
  }
  return { ready, run, warm: () => { if (state === 'idle') ready(); } };
})();
