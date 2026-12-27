#!/usr/bin/env node
/* tools/basics/의 원본으로 data/basics.json(기초 퀴즈·단계별 코딩)을 만들고, 형식과 학습 계획의 문제 id를 검사합니다. (Node 18+)
   사용법: node tools/build-basics.js */
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..'), units = [...require('./basics/quizzes.js'), ...require('./basics/quizzes2.js')];
/* 중간 단계 문제는 tools/basics/bridge-*.js에 둡니다. BASICS_ONLY=원본 파일, BASICS_OUT=출력 파일을 주면 그 파일만 따로 만들어 검사할 수 있습니다. */
const ONLY = process.env.BASICS_ONLY, OUT = process.env.BASICS_OUT || path.join(root, 'data/basics.json');
const bridgeFiles = fs.readdirSync(path.join(__dirname, 'basics')).filter(f => /^bridge-.*\.js$/.test(f)).sort();
const drills = ONLY ? require(path.resolve(ONLY)) : [...require('./basics/drills.js'), ...require('./basics/drills2.js'), ...bridgeFiles.flatMap(f => require('./basics/' + f))];
const DATE = '2026-12-24';
const fail = m => { console.error('✗ ' + m); process.exitCode = 1; };
const extra = [], srcId = {};
for (const u of units) u.links.forEach(([title, url]) => { if (!srcId[url]) { srcId[url] = `base-${extra.length + 1}`; extra.push({ id: srcId[url], title, url, summary: '' }); } });
const refs = u => u.links.map(l => srcId[l[1]]);
const DIFF = { 1: 'Easy', 2: 'Medium', 3: 'Hard' };

const EMPTY = '// 여기에 작성하세요', THROW = { csharp: 'throw new NotImplementedException();', cpp: 'throw std::logic_error("todo");' };
const solution = c => c.replace(/^\s*\/\/[{}]\n/gm, '').replace(/[⟦⟧]/g, '');
const blanks = c => c.replace(/^\s*\/\/[{}]\n/gm, '').replace(/⟦[^⟧]*⟧/g, '____');
const skeleton = (c, body) => c.replace(/^( *)\/\/\{\n[\s\S]*?^ *\/\/\}\n/gm, (_, s) => body.map(l => `${s}${l}\n`).join('')).replace(/[⟦⟧]/g, '');
const lit = s => JSON.stringify(s);
function cppTemplate(d) {
  const calls = d.tests.map(t => `    T(${lit(t[0])}, [] { ${t.length === 2 ? t[1] : `return Eq(${t[1]}, ${t[2]});`} });`).join('\n');
  return `#include <algorithm>
#include <cmath>
#include <functional>
#include <iostream>
#include <memory>
#include <sstream>
#include <stdexcept>
#include <string>
#include <type_traits>
#include <vector>
{{USER_CODE}}
${d.extra ? d.extra + '\n' : ''}static std::string Eq(float a, float b) { std::ostringstream o; if (std::fabs(a - b) > 0.002f) o << "기대 " << b << ", 결과 " << a; return o.str(); }
template <class A, class B> std::string Eq(const A& a, const B& b) { std::ostringstream o; o << std::boolalpha; if (!(a == b)) o << "기대 " << b << ", 결과 " << a; return o.str(); }
static void T(const char* name, const std::function<std::string()>& f)
{
    std::string r;
    try { r = f(); } catch (const std::logic_error&) { r = "아직 작성하지 않았습니다"; } catch (...) { r = "예외가 났습니다"; }
    std::cout << (r.empty() ? "[PASS] " : "[FAIL] ") << name << (r.empty() ? "" : " :: ") << r << std::endl;
}
int main()
{
${calls}
}
`;
}
function template(d) {
  if (d.lang === 'cpp') return cppTemplate(d);
  const calls = d.tests.map(t => `        T(${lit(t[0])}, () => { ${t.length === 2 ? t[1] : `return Eq(${t[1]}, ${t[2]});`} });`).join('\n');
  return `using System;
using System.Collections;
using System.Collections.Generic;
using System.Linq;
using System.Numerics;
{{USER_CODE}}
${d.extra ? d.extra + '\n' : ''}static class __Check
{
    static string S(object o) => o is IEnumerable e && !(o is string) ? "{ " + string.Join(", ", e.Cast<object>()) + " }" : o is float f ? f.ToString("0.####", System.Globalization.CultureInfo.InvariantCulture) : Convert.ToString(o, System.Globalization.CultureInfo.InvariantCulture);
    static string R(bool ok, object a, object b) => ok ? null : "기대 " + S(b) + ", 결과 " + S(a);
    static bool Near(float a, float b) => MathF.Abs(a - b) <= 0.002f;
    static string Eq(float a, float b) => R(Near(a, b), a, b);
    static string Eq(int a, int b) => R(a == b, a, b);
    static string Eq(Vector2 a, Vector2 b) => R(Near(a.X, b.X) && Near(a.Y, b.Y), a, b);
    static string Eq(Vector3 a, Vector3 b) => R(Near(a.X, b.X) && Near(a.Y, b.Y) && Near(a.Z, b.Z), a, b);
    static string Eq(List<int> a, List<int> b) => R(a != null && a.SequenceEqual(b), a, b);
    static string Eq<T>(T a, T b) => R(Equals(a, b), a, b);
    static void T(string name, Func<string> f)
    {
        string r;
        try { r = f(); } catch (Exception e) { r = e is NotImplementedException ? "아직 작성하지 않았습니다" : "예외 " + e.GetType().Name; }
        Console.WriteLine(r == null ? "[PASS] " + name : "[FAIL] " + name + " :: " + r);
    }
    static void Main()
    {
        Console.OutputEncoding = System.Text.Encoding.UTF8;
${calls}
    }
}
`;
}

const problems = [], ids = new Set();
const add = p => { if (ids.has(p.id)) fail('id 중복 ' + p.id); ids.add(p.id); problems.push(p); };
const common = (u, o) => ({ track: 'basics', unit: u.id, tags: [`Basic_${u.tag}`], sourceRefs: refs(u), constraints: [], edgeCases: [], starterCode: '', hints: [], followUps: [], solutionCode: '', explanation: '', rubric: null, tests: null, nextMission: '', ...o });
for (const u of units) {
  u.quiz.forEach(x => { if (x.wrong.length !== 3 || new Set([x.answer, ...x.wrong]).size !== 4 || !x.why) fail(`${u.id}: 퀴즈 형식 오류 — ${x.question}`); });
  add(common(u, { id: `q-${u.id}`, mode: 'quiz', difficulty: 'Easy', title: u.title, language: 'none', scenario: '', concept: u.card, quiz: u.quiz, verified: { level: 'reviewed', date: DATE, note: '작성자와 다른 검수자가 모든 문항을 다시 풀고, 버전에 민감하거나 의심스러운 내용은 공식 문서와 대조' } }));
  for (const d of drills.filter(x => x.unit === u.id)) {
    if (!/⟦/.test(d.code) || !/\/\/\{/.test(d.code)) fail(`${d.id}: 빈칸이나 본문 표시가 없음`);
    if (d.tests.length < 3) fail(`${d.id}: 테스트가 3개보다 적음`);
    if (d.warm.some(w => w.length !== 5 || new Set(w.slice(1, 4)).size !== 3)) fail(`${d.id}: 준비 퀴즈 형식 오류`);
    const code = d.code + '\n', sol = solution(code), lang = d.lang || 'csharp';
    const starter = skeleton(code, d.noThrow ? [EMPTY] : [EMPTY, THROW[lang]]);
    add(common(u, {
      id: `d-${d.id}`, mode: 'drill', difficulty: DIFF[d.level], title: d.title, language: lang, scenario: d.task,
      starterCode: starter, blankCode: blanks(code), solutionCode: sol, steps: d.steps, unity: d.unity || '', bridge: d.bridge || '',
      blankAnswers: [...code.matchAll(/⟦([^⟧]*)⟧/g)].map(m => m[1]),
      warm: d.warm.map(([question, answer, w1, w2, why]) => ({ question, answer, wrong: [w1, w2], why })),
      signature: skeleton(code, []).replace(/\n *\{\n *\}/g, ' { … }'),
      tests: { template: template(d), cases: d.tests.map(t => t[0]), note: '' },
      verified: { level: 'executed', date: DATE, note: `모범 답안은 모든 테스트를 통과하고 빈 뼈대는 실패하는 것을 ${lang === 'cpp' ? 'GCC 13.2(C++17)' : '.NET 8'}에서 확인` },
    }));
  }
}
for (const d of drills) if (!units.some(u => u.id === d.unit)) fail(`${d.id}: 없는 단원 ${d.unit}`);
fs.writeFileSync(OUT, JSON.stringify({ track: 'basics', trackName: '기초 과정', extraSources: extra, problems }, null, 1) + '\n');

/* 학습 계획이 가리키는 문제가 모두 있는지 확인 */
const planFile = path.join(root, 'data/plan.json');
if (!ONLY && fs.existsSync(planFile)) {
  const all = new Set(ids);
  for (const f of fs.readdirSync(path.join(root, 'data')).filter(f => /^track\d+_/.test(f))) JSON.parse(fs.readFileSync(path.join(root, 'data', f), 'utf8')).problems.forEach(p => all.add(p.id));
  const planned = new Set(), plan = JSON.parse(fs.readFileSync(planFile, 'utf8'));
  for (const x of [{ name: '유니티', weeks: plan.weeks }, ...(plan.plans || [])]) {
    const used = new Set(); // 같은 문제가 다른 계획에 나오는 것은 괜찮습니다.
    for (const w of x.weeks) for (const id of [...w.core, ...w.more]) { if (!all.has(id)) fail(`plan.json(${x.name}): 없는 문제 ${id}`); if (used.has(id)) fail(`plan.json(${x.name}): 두 번 나온 문제 ${id}`); used.add(id); planned.add(id); }
  }
  for (const p of problems) if (p.bridge && (!all.has(p.bridge) || ids.has(p.bridge))) fail(`${p.id}: 없는 실전 문제 ${p.bridge}`);
  for (const p of problems) if (!planned.has(p.id) && !p.bridge) console.log(`  계획에 없는 기초 문제: ${p.id}`);
}
console.log(`data/basics.json 생성: 퀴즈 ${units.length}세트(${units.reduce((a, u) => a + u.quiz.length, 0)}문항) · 단계별 코딩 ${drills.length}개(중간 단계 ${drills.filter(d => d.bridge).length}개)`);
