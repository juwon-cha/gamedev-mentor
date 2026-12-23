'use strict';
/* 실행 환경의 차이를 한곳에서 처리합니다.
   - 공개 사이트(GitHub Pages): 기록은 이 기기에, 실행 채점은 Compiler Explorer로.
   - Claude 아티팩트(비공개): 기록은 계정에(js/sync.js), C#은 브라우저 안에서 실행(js/runner.js), 서술형과 C++은 Claude가 채점(js/coach.js).
   아티팩트 화면에서는 confirm()·파일 내려받기·외부 서버 요청이 막혀 있어 그 대신 쓸 것도 여기서 정합니다. */
const Platform = (() => {
  const artifact = !!(window.claude && typeof window.claude.use === 'function');
  const caps = {};
  /* 아티팩트 기능(db, user, sample). 쓸 수 없으면 null. */
  const cap = name => caps[name] || (caps[name] = artifact ? Promise.resolve().then(() => window.claude.use(name)).catch(() => null) : Promise.resolve(null));

  /* confirm() 대신 쓰는 확인 창. Promise<boolean> */
  function ask(message, okLabel = '확인') {
    return new Promise(res => {
      const d = document.getElementById('dlg-ask');
      if (!d || typeof d.showModal !== 'function') return res(true);
      d.querySelector('#ask-text').textContent = message;
      const ok = d.querySelector('#ask-ok'); ok.textContent = okLabel;
      const done = () => { d.removeEventListener('close', done); res(d.returnValue === 'ok'); };
      d.addEventListener('close', done);
      d.returnValue = ''; d.showModal(); ok.focus();
    });
  }
  return { artifact, cap, ask };
})();
