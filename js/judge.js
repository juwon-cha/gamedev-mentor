'use strict';
/* 실행 채점: 내 코드를 문제의 숨은 테스트(tests.template)에 끼워 넣어 컴파일·실행하고,
   표준 출력의 [PASS]/[FAIL] 줄을 읽어 결과를 만듭니다. 어디서 실행할지는 run()이 고릅니다.
   Compiler Explorer의 컴파일러 설정은 tools/check-tests.js와 같아야 합니다. */
const Judge = (() => {
  const COMPILERS = {
    csharp: { id: 'dotnet80csharpcoreclr', args: '', label: '.NET 8' },
    cpp: { id: 'g132', args: '-std=c++17 -O1', label: 'GCC 13.2 · C++17' },
  };
  const ENDPOINT = 'https://godbolt.org/api/compiler';
  const text = arr => (arr || []).map(x => x.text).join('\n');
  const can = p => !!(p && p.tests && typeof p.tests.template === 'string' && p.tests.template.includes('{{USER_CODE}}') && COMPILERS[p.language]);
  const info = p => COMPILERS[p.language];

  function parse(stdout, cases) {
    const seen = {};
    for (const line of String(stdout).split('\n')) {
      const m = line.match(/^\[(PASS|FAIL)\]\s+(.+?)(?:\s+::\s+(.*))?$/);
      if (m) seen[m[2].trim()] = { pass: m[1] === 'PASS', detail: m[3] || '' };
    }
    const names = cases && cases.length ? cases : Object.keys(seen);
    return names.map(name => ({ name, ...(seen[name] || { pass: false, detail: '결과가 출력되지 않았습니다. 실행이 중간에 멈췄을 수 있습니다.' }) }));
  }

  const fail = message => ({ status: 'network', cases: [], passed: 0, total: 0, message });
  const done = (r, engine) => ({ ...r, engine, passed: r.cases.filter(x => x.pass).length, total: r.cases.length });

  /* 채점 방식은 세 가지이고, 쓸 수 있는 것을 위에서부터 고릅니다. 결과 모양은 모두 같습니다.
     local  : C#을 이 브라우저 안에서 컴파일·실행 (js/runner.js, fw/ 폴더가 있을 때)
     remote : Compiler Explorer로 보내 실행 (공개 사이트)
     claude : Claude가 코드를 읽고 테스트를 따라가며 판정 (아티팩트의 C++처럼 실행할 방법이 없을 때)
     반환: { status: 'done'|'build'|'timeout'|'network', engine, cases, passed, total, message } */
  /* 브라우저 실행기(WebAssembly)로 돌리면 실제 .NET과 테스트 결과가 달라지는 문제들. 스레드를 실제로 여러 개 돌리거나
     할당량·시간을 재는 테스트가 여기에 듭니다. tools/csrun/README.md의 비교 절차로 만든 data/norun.json에서 읽습니다. */
  const skipLocal = new Set();
  fetch('./data/norun.json').then(r => r.ok ? r.json() : null).then(j => { for (const id of (j && j.ids) || []) skipLocal.add(id); }).catch(() => {});
  async function run(p, code) {
    const source = p.tests.template.replace('{{USER_CODE}}', () => code);
    if (p.language === 'csharp' && !skipLocal.has(p.id) && await Runner.ready()) return local(p, source, code);
    if (!Platform.artifact) return remote(p, source);
    return byClaude(p, source, code);
  }
  function note(p) {
    if (!Platform.artifact) return `코드는 Compiler Explorer(godbolt.org)로 전송되어 ${COMPILERS[p.language].label}에서 실행됩니다.`;
    if (p.language === 'csharp' && skipLocal.has(p.id)) return '이 문제의 테스트는 여러 스레드를 실제로 돌리거나 할당량·시간을 재서, 이 화면의 실행기로는 정확히 채점할 수 없습니다. Claude가 코드를 읽고 테스트를 하나씩 따라가며 판정합니다. 실제 실행 결과와 다를 수 있습니다.';
    return p.language === 'csharp' ? '코드는 이 브라우저 안에서 .NET 8로 컴파일·실행됩니다. 처음 한 번은 준비에 몇 초 걸립니다.'
      : 'C++은 이 화면에서 실행할 수 없어 Claude가 코드를 읽고 테스트를 하나씩 따라가며 판정합니다. 실제 실행 결과와 다를 수 있습니다.';
  }

  async function local(p, source, code) {
    const r = await Runner.run(source);
    const total = (p.tests.cases || []).length;
    if (!r) return fail('C# 실행 준비에 실패했습니다. 화면을 새로 고친 뒤 다시 시도하세요.');
    if (r.timedOut) return { ...done({ status: 'timeout', cases: parse('', p.tests.cases), message: '실행 시간이 10초를 넘어 중단했습니다. 끝나지 않는 반복문이 없는지 확인하세요.' }, 'local') };
    if (r.fatal) return done({ status: 'done', cases: parse('', p.tests.cases), message: '프로그램이 비정상 종료했습니다. 끝나지 않는 재귀 호출이나 빈 무한 반복이 없는지 확인하세요.' }, 'local');
    if (!r.built) {
      // 오류 줄 번호를 "내 코드 몇 번째 줄"로 바꿉니다. 테스트 코드 쪽 오류는 대개 클래스·메서드 이름이 달라서 생깁니다.
      const before = p.tests.template.split('{{USER_CODE}}')[0].split('\n').length - 1, mine = code.split('\n').length;
      const lines = (r.errors || []).slice(0, 12).map(e => {
        const n = e.line - before;
        return n >= 1 && n <= mine ? `내 코드 ${n}번째 줄, ${e.col}번째 칸: ${e.id} ${e.text}` : `테스트 코드에서: ${e.id} ${e.text} (테스트가 쓰는 클래스·메서드 이름이나 매개변수가 내 코드와 다를 때 생깁니다)`;
      });
      return { status: 'build', engine: 'local', cases: [], passed: 0, total, message: lines.join('\n') || '컴파일에 실패했습니다.' };
    }
    return done({ status: 'done', cases: parse(r.output, p.tests.cases), message: r.crash ? `실행 중 예외가 났습니다.\n${String(r.crash).split('\n').slice(0, 4).join('\n')}` : '' }, 'local');
  }

  async function remote(p, source) {
    const c = COMPILERS[p.language];
    let j;
    try {
      const res = await fetch(`${ENDPOINT}/${c.id}/compile`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ source, options: { userArguments: c.args, compilerOptions: { executorRequest: true }, filters: { execute: true } } }),
      });
      if (!res.ok) return fail(`실행 서비스가 요청을 거절했습니다 (HTTP ${res.status}). 잠시 뒤 다시 시도하세요.`);
      j = await res.json();
    } catch {
      return fail('실행 서비스에 연결하지 못했습니다. 인터넷 연결을 확인하세요. 실행 채점은 온라인에서만 됩니다.');
    }
    if (j.buildResult && j.buildResult.code !== 0) {
      return { status: 'build', engine: 'remote', cases: [], passed: 0, total: (p.tests.cases || []).length, message: text(j.buildResult.stderr) || text(j.buildResult.stdout) || '컴파일에 실패했습니다.' };
    }
    const cases = parse(text(j.stdout), p.tests.cases);
    if (j.timedOut) return done({ status: 'timeout', cases, message: '실행 시간이 제한을 넘었습니다. 무한 루프나 지나치게 느린 연산이 없는지 확인하세요.' }, 'remote');
    return done({ status: 'done', cases, message: j.code !== 0 ? `프로그램이 종료 코드 ${j.code}로 끝났습니다.\n${text(j.stderr)}`.trim() : '' }, 'remote');
  }

  /* 실행할 방법이 없을 때: Claude가 컴파일러와 실행기 역할을 맡아 테스트별 결과를 판정합니다. */
  async function byClaude(p, source, code) {
    const sample = await Platform.cap('sample');
    if (!sample) return fail('이 화면에서는 이 언어를 실행 채점할 수 없습니다.');
    const names = p.tests.cases || [];
    const prompt = [
      `너는 ${COMPILERS[p.language].label} 컴파일러와 실행기 역할을 한다. 아래 "전체 프로그램"은 학습자의 코드를 테스트 코드에 끼워 넣은 것이다.`,
      '이 프로그램을 실제로 컴파일하고 실행했을 때의 결과를 한 줄씩 따라가며 판정하라.',
      '- 컴파일되지 않으면 compiles를 false로 하고 compileError에 컴파일러가 낼 오류를 한국어로 한두 문장 적는다.',
      '- 테스트마다 실제 값을 계산해 기대값과 비교한다. 확신이 없으면 pass를 false로 하고 이유를 적는다. 추측으로 통과시키지 않는다.',
      '- detail에는 실패한 이유(기대값과 실제값)를 한국어 한 문장으로 적는다. 고친 코드나 정답 코드는 쓰지 않는다. 통과한 테스트의 detail은 빈 문자열.',
      `- cases의 name은 다음 목록과 순서·글자가 정확히 같아야 한다: ${JSON.stringify(names)}`,
      '',
      '아래 형식의 JSON 하나만 답한다:',
      '{"compiles": true, "compileError": "", "cases": [{"name": "테스트 이름", "pass": true, "detail": ""}]}',
      '',
      '## 학습자 코드', '```', code, '```', '',
      '## 전체 프로그램', '```', source, '```',
    ].join('\n');
    let j;
    try { j = await sample.json(prompt, { cache: false }); }
    catch (e) { return fail(claudeError(e)); }
    if (!j || typeof j !== 'object') return fail('Claude의 답을 읽지 못했습니다. 다시 시도하세요.');
    if (j.compiles === false) return { status: 'build', engine: 'claude', cases: [], passed: 0, total: names.length, message: String(j.compileError || '컴파일되지 않는 코드로 판정했습니다.') };
    const got = Array.isArray(j.cases) ? j.cases : [];
    const cases = names.map(name => { const c = got.find(x => x && String(x.name).trim() === name); return c ? { name, pass: c.pass === true, detail: c.pass === true ? '' : String(c.detail || '') } : { name, pass: false, detail: '판정 결과가 없습니다.' }; });
    return done({ status: 'done', cases, message: '' }, 'claude');
  }
  /* Claude 호출 실패를 사용자에게 보여 줄 문장으로 */
  function claudeError(e) {
    const code = e && e.code;
    if (code === 'not_granted' || code === 'sampling_disabled' || code === 'not_declared' || code === 'capability_disabled' || code === 'capability_removed') return 'Claude 사용이 허용되지 않아 채점하지 못했습니다. 허용 창이 다시 뜨면 허용을 눌러 주세요.';
    if (code === 'rate_limited') return e.reason === 'usage_limit' ? 'Claude 사용량 한도에 도달했습니다. 한도가 풀린 뒤 다시 시도하세요.' : '요청이 너무 잦습니다. 잠시 뒤 다시 시도하세요.';
    if (code === 'session_expired') return 'Claude 로그인이 만료됐습니다. 다시 로그인한 뒤 시도하세요.';
    if (code === 'refused') return 'Claude가 이 입력에 답하지 않았습니다. 내용을 바꿔 다시 시도하세요.';
    if (code === 'invalid_json' || code === 'empty_completion') return 'Claude의 답을 읽지 못했습니다. 다시 시도하세요.';
    if (code === 'cancelled') return '취소했습니다.';
    return 'Claude에 연결하지 못했습니다. 잠시 뒤 다시 시도하세요.';
  }

  function render(r, h) {
    if (!r) return '';
    if (r.status === 'network') return `<div class="jr jr-bad"><b>실행하지 못했습니다</b><p>${h.esc(r.message)}</p></div>`;
    if (r.status === 'build') return `<div class="jr jr-bad"><b>컴파일 실패</b><p class="small">시그니처(클래스·메서드 이름과 매개변수)를 바꾸지 않았는지도 확인하세요.</p><pre>${h.esc(r.message.slice(0, 3000))}</pre></div>`;
    const all = r.total > 0 && r.passed === r.total;
    return `<div class="jr ${all ? 'jr-ok' : 'jr-bad'}"><b>테스트 ${r.passed} / ${r.total} 통과${all ? ' — 모두 통과' : ''}</b>
      ${r.engine === 'claude' ? '<p class="small">Claude가 코드를 읽고 판정한 결과입니다. 실제로 실행한 것이 아니어서 틀릴 수 있습니다.</p>' : ''}
      <ul>${r.cases.map(c => `<li class="${c.pass ? 'ok' : 'no'}"><span>${c.pass ? '통과' : '실패'}</span><code>${h.esc(c.name)}</code>${c.detail ? `<em>${h.esc(c.detail)}</em>` : ''}</li>`).join('')}</ul>
      ${r.message ? `<pre>${h.esc(r.message.slice(0, 2000))}</pre>` : ''}</div>`;
  }
  function summary(r) {
    if (!r) return '';
    if (r.status === 'build') return '컴파일 실패';
    if (r.status === 'network') return '';
    return `테스트 ${r.passed}/${r.total} 통과` + (r.cases.some(c => !c.pass) ? ` (실패: ${r.cases.filter(c => !c.pass).map(c => c.name + (c.detail ? ' — ' + c.detail : '')).join('; ')})` : '');
  }
  const usesClaude = p => Platform.artifact && (p.language !== 'csharp' || skipLocal.has(p.id));
  return { can, info, run, note, usesClaude, render, summary, claudeError, COMPILERS };
})();
