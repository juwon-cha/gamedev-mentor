'use strict';
/* Claude가 답안을 채점하고 힌트를 줍니다. Claude 아티팩트 안에서만 쓸 수 있고(Platform.cap('sample')),
   공개 사이트에서는 버튼이 보이지 않습니다. 채점 기준은 문제의 공식 채점표이며, 정답 코드를 대신 써 주지 않게 요청합니다. */
const Coach = (() => {
  const fence = (code, lang) => '```' + (lang && lang !== 'none' ? lang : '') + '\n' + String(code || '').replace(/\s+$/, '') + '\n```';
  const list = a => (a && a.length ? a.map(x => `- ${x}`).join('\n') : '- (없음)');
  const cut = (s, n) => (String(s || '').length > n ? String(s).slice(0, n) + '\n…(생략)' : String(s || ''));
  const available = async () => !!(await Platform.cap('sample'));
  const RULES = [
    '규칙:',
    '- 한국어로, 처음 배우는 사람이 읽을 수 있는 짧고 쉬운 문장으로 쓴다.',
    '- 완성된 정답 코드나 모범 답안을 그대로 보여 주지 않는다. 학습자가 직접 쓰도록 틀린 지점, 반례 입력, 질문과 힌트로 돕는다.',
    '- 확실하지 않은 엔진·언어 동작은 단정하지 않는다.',
  ].join('\n');

  /* 공식 채점표로 채점. 반환: { criteria:[충족한 id], deductions:[해당하는 감점 id], reasons:{id: 이유}, good:[], fix:[], question } */
  async function grade(p, answer, isCode, judgeSummary) {
    const sample = await Platform.cap('sample');
    if (!sample) throw { code: 'not_declared' };
    const rb = p.rubric;
    const prompt = [
      '너는 시니어 게임 클라이언트 프로그래머이자 기술 면접관이다. 아래 문제에 대한 학습자의 답안을 공식 채점표로 채점한다.',
      RULES,
      '- 채점표의 각 항목은 답안에 그 내용이 실제로 있을 때만 충족으로 본다. 애매하면 충족하지 않은 것으로 본다. 채점표에 없는 기준으로 점수를 주거나 깎지 않는다.',
      '- 치명적 감점은 답안이 그 실수를 실제로 했을 때만 고른다. 언급하지 않은 것은 감점이 아니다.',
      '- "참고용 모범 답안"은 채점할 때만 참고하고, 그 문장이나 코드를 피드백에 옮겨 적지 않는다.',
      '',
      `## 문제: ${p.title}`, '### 시나리오', cut(p.scenario, 6000), '',
      '### 제약 조건', list(p.constraints), '', '### 엣지 케이스', list(p.edgeCases), '',
      p.starterCode ? `### 주어진 초기 코드\n${fence(cut(p.starterCode, 8000), p.language)}\n` : '',
      '## 공식 채점표', ...rb.criteria.map(c => `- ${c.id} (${c.points}점, ${c.category}): ${c.description}`), '',
      '### 치명적 감점', ...((rb.criticalDeductions || []).map(d => `- ${d.id} (${d.penalty}점): ${d.description}`)), '',
      '## 참고용 모범 답안 (학습자에게 보여 주지 말 것)', p.solutionCode ? fence(cut(p.solutionCode, 12000), p.language) : '', cut(p.explanation, 8000), '',
      judgeSummary ? `## 실행 채점 결과 (실제로 실행한 결과이므로 사실로 취급)\n${judgeSummary}\n` : '',
      isCode ? '## 학습자의 코드' : '## 학습자의 답변', isCode ? fence(cut(answer, 20000), p.language) : cut(answer, 20000), '',
      '아래 형식의 JSON 하나만 답한다. id는 채점표의 id를 그대로 쓴다.',
      '{"criteria": ["충족한 항목 id"], "deductions": ["해당하는 치명적 감점 id"], "reasons": {"항목 또는 감점 id": "그렇게 판정한 이유 한 문장. 모든 항목과, 해당하는 감점에 대해 쓴다"}, "good": ["잘한 점 1~3개"], "fix": ["고칠 점 1~4개. 무엇이 빠졌는지와 떠올릴 질문"], "question": "다음에 스스로 답해 볼 꼬리질문 하나"}',
    ].join('\n');
    const j = await sample.json(prompt, { cache: false });
    if (!j || typeof j !== 'object') throw { code: 'invalid_json' };
    const ids = new Set(rb.criteria.map(c => c.id)), dids = new Set((rb.criticalDeductions || []).map(d => d.id));
    const strs = a => (Array.isArray(a) ? a.map(x => String(x)).filter(Boolean).slice(0, 6) : []);
    const reasons = {};
    if (j.reasons && typeof j.reasons === 'object') for (const [k, v] of Object.entries(j.reasons)) if (ids.has(k) || dids.has(k)) reasons[k] = String(v).slice(0, 400);
    return { criteria: strs(j.criteria).filter(x => ids.has(x)).concat(), deductions: strs(j.deductions).filter(x => dids.has(x)), reasons, good: strs(j.good), fix: strs(j.fix), question: String(j.question || '').slice(0, 400) };
  }

  /* 막혔을 때 힌트 하나. onText로 쓰이는 대로 보여 줍니다. 반환: 전체 글 */
  async function hint(p, answer, isCode, judgeSummary, onText) {
    const sample = await Platform.cap('sample');
    if (!sample) throw { code: 'not_declared' };
    const prompt = [
      '너는 게임 프로그래밍을 가르치는 친절한 선배다. 학습자가 아래 문제를 풀다가 막혔다. 지금 답안을 보고 다음 한 걸음을 내딛게 도와준다.',
      RULES,
      '- 답안에서 가장 먼저 고쳐야 할 한 가지만 짚는다. 어느 줄(또는 어느 문장)이 문제인지, 왜 그런지, 그리고 스스로 답해 볼 질문 하나를 준다.',
      '- 답이 되는 코드는 쓰지 않는다. 학습자가 직접 써야 한다. 이름(함수·변수·API 이름)은 말해도 되지만, 정답에 들어갈 줄이나 반복문·조건문의 뼈대를 대신 써 주지 않는다. 무엇을 해야 하는지는 말로 설명한다.',
      '- 답안이 비어 있으면 무엇부터 쓰면 좋을지 첫 단계만 알려 준다.',
      '- 5~8문장, 머리말이나 맺음말 없이 바로 쓴다. 마크다운 제목과 표는 쓰지 않는다.',
      '',
      `## 문제: ${p.title}`, cut(p.scenario, 6000), '',
      p.signature ? `### 만들 모양\n${fence(p.signature, p.language)}\n` : '',
      p.steps && p.steps.length ? `### 쓰는 순서\n${list(p.steps)}\n` : '',
      '## 참고용 정답 (학습자에게 보여 주지 말 것)', p.solutionCode ? fence(cut(p.solutionCode, 12000), p.language) : cut(p.explanation, 6000), '',
      judgeSummary ? `## 방금 실행 채점 결과\n${judgeSummary}\n` : '',
      isCode ? '## 학습자의 지금 코드' : '## 학습자의 지금 답변', String(answer || '').trim() ? (isCode ? fence(cut(answer, 20000), p.language) : cut(answer, 20000)) : '(아직 비어 있음)',
    ].join('\n');
    const r = await sample(prompt, { cache: false, onText: u => onText && onText(u.text) });
    return r.text;
  }
  return { available, grade, hint };
})();
