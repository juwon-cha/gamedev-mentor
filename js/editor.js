'use strict';
/* 코드 에디터: 줄 번호, 색 처리, 자동 들여쓰기, 괄호 자동 닫기, 입력 후 자동 임시저장. 면접·개념 문제에서는 일반 메모장으로 동작합니다.
   색은 글자가 투명한 입력칸(textarea) 뒤에 같은 글꼴로 색칠한 층을 겹쳐 보여 줍니다. 저장되는 값은 항상 textarea의 내용 그대로입니다. */
const Editor = (() => {
  const UNIT = '    ';
  let ta, gutter, wrap, paint, onSave, timer, codeMode = true, leaving = false, busy = false;

  function refresh() {
    if (!codeMode) return;
    const n = ta.value.split('\n').length;
    let s = ''; for (let i = 1; i <= n; i++) s += i + '\n';
    gutter.textContent = s;
    paint.innerHTML = highlight(ta.value);
    syncScroll();
  }
  function syncScroll() {
    gutter.scrollTop = ta.scrollTop;
    paint.style.transform = `translate(${-ta.scrollLeft}px, ${-ta.scrollTop}px)`;
  }
  function scheduleSave() {
    clearTimeout(timer);
    timer = setTimeout(() => onSave && onSave(ta.value), 500);
  }
  // from~to를 text로 바꿉니다. execCommand를 써야 실행 취소(Ctrl/Cmd+Z)가 끊기지 않습니다.
  function replace(from, to, text) {
    ta.setSelectionRange(from, to);
    if (from === to && !text) return;
    let ok = false;
    busy = true; // 아래 명령이 다시 beforeinput을 일으키는 브라우저에서 괄호 처리가 겹치지 않게 함
    try { ok = document.execCommand(text ? 'insertText' : 'delete', false, text); } catch { /* 아래에서 직접 바꿈 */ }
    busy = false;
    if (!ok) { ta.setRangeText(text, from, to, 'end'); refresh(); scheduleSave(); }
  }
  function newLine() {
    const v = ta.value, from = ta.selectionStart, to = ta.selectionEnd;
    const before = v.slice(v.lastIndexOf('\n', from - 1) + 1, from);
    const indent = before.match(/^[ \t]*/)[0];
    const opens = /\{\s*$/.test(before.replace(/\/\/.*$/, ''));
    const inner = '\n' + indent + (opens ? UNIT : '');
    const closing = opens && v.slice(to).match(/^[ \t]*(?=\})/); // {|} 사이에서 줄을 바꾸면 }는 다음 줄로
    if (!closing) return replace(from, to, inner);
    replace(from, to + closing[0].length, inner + '\n' + indent);
    ta.setSelectionRange(from + inner.length, from + inner.length);
  }
  // 고른 줄 전체를 한 단계 들이거나 내어 씁니다.
  function shiftLines(out) {
    const v = ta.value, a = ta.selectionStart, b = ta.selectionEnd;
    const start = v.lastIndexOf('\n', a - 1) + 1;
    const last = b > a && v[b - 1] === '\n' ? b - 1 : b; // 다음 줄 맨 앞에서 끝난 선택은 그 줄을 빼고 셈
    const nl = v.indexOf('\n', last), end = nl < 0 ? v.length : nl;
    const old = v.slice(start, end).split('\n');
    const now = old.map(l => out ? l.replace(/^(\t| {1,4})/, '') : l && UNIT + l);
    if (now.join('\n') === old.join('\n')) return;
    const first = now[0].length - old[0].length, total = now.join('\n').length - (end - start);
    replace(start, end, now.join('\n'));
    const s = Math.max(start, a + first);
    ta.setSelectionRange(s, Math.max(s, b + total));
  }
  function onKey(e) {
    if (!codeMode || e.isComposing || e.keyCode === 229) return; // 한글 조합 중에는 건드리지 않음
    if (e.key === 'Escape') { leaving = true; return; } // Esc 다음 Tab은 에디터 밖으로 이동(키보드 사용자용)
    const leave = leaving;
    if (e.key !== 'Shift') leaving = false;
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const a = ta.selectionStart, b = ta.selectionEnd;
    if (e.key === 'Tab') {
      if (leave) return;
      e.preventDefault();
      if (e.shiftKey || ta.value.slice(a, b).includes('\n')) shiftLines(e.shiftKey);
      else replace(a, b, UNIT);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      newLine();
    } else if (e.key === 'Backspace' && a === b && a > 0 && PAIRS[ta.value[a - 1]] === ta.value[a] && extra(ta.value[a - 1]) === 0) {
      e.preventDefault(); // 빈 괄호 한 쌍은 함께 지움
      replace(a - 1, a + 1, '');
    }
  }
  const PAIRS = { '{': '}', '(': ')', '[': ']' };
  // 코드 전체에서 여는 괄호가 닫는 괄호보다 몇 개 많은지(주석과 문자열은 빼고 셈)
  function extra(open) {
    const code = ta.value.replace(/\/\/[^\n]*|\/\*[\s\S]*?(?:\*\/|$)|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'/g, '');
    return code.split(open).length - code.split(PAIRS[open]).length;
  }
  // 괄호는 keydown 대신 beforeinput에서 처리해 한글 입력 상태에서도 되게 합니다.
  function onBeforeInput(e) {
    if (!codeMode || busy || e.isComposing || !e.cancelable || e.inputType !== 'insertText') return;
    const c = e.data, v = ta.value, a = ta.selectionStart, b = ta.selectionEnd;
    if (PAIRS[c]) {
      // 바로 뒤에 글자가 있거나 닫는 괄호가 이미 남아 있으면 여는 괄호만 넣습니다.
      if (a === b && (/[^\s)\]};,]/.test(v[b] || '') || extra(c) < 0)) return;
      e.preventDefault();
      replace(a, b, c + v.slice(a, b) + PAIRS[c]);
      ta.setSelectionRange(a + 1, b + 1);
      return;
    }
    const open = Object.keys(PAIRS).find(k => PAIRS[k] === c);
    if (!open || a !== b) return;
    const start = v.lastIndexOf('\n', a - 1) + 1, before = v.slice(start, a), blank = c === '}' && !/[^ \t]/.test(before);
    // 짝이 맞는 상태에서 닫는 괄호를 또 치면 새로 넣지 않고 이미 있는 것 뒤로 넘어갑니다. }는 다음 줄에 있어도 찾습니다.
    const gap = c === '}' ? v.slice(a).match(/^\s*/)[0] : '';
    if (v[a + gap.length] === c && extra(open) === 0) {
      e.preventDefault();
      let at = a + gap.length;
      if (blank && start > 0 && gap.includes('\n')) { // 남은 빈 줄은 지움
        const line = v.lastIndexOf('\n', at - 1);
        replace(start - 1, line, '');
        at -= line - (start - 1);
      }
      ta.setSelectionRange(at + 1, at + 1);
    } else if (blank && before) { // 빈 줄에서 }를 치면 한 단계 내어 씁니다.
      e.preventDefault();
      replace(start, a, before.replace(/(\t| {1,4})$/, '') + '}');
    }
  }
  function mount(opts) {
    ta = opts.textarea; gutter = opts.gutter; wrap = opts.wrap; onSave = opts.onSave;
    const area = document.createElement('div'), layer = document.createElement('pre');
    area.className = 'editor-area'; layer.className = 'editor-paint'; layer.setAttribute('aria-hidden', 'true');
    paint = document.createElement('code'); layer.appendChild(paint);
    ta.replaceWith(area); area.append(layer, ta);
    ta.addEventListener('input', () => { refresh(); scheduleSave(); });
    ta.addEventListener('scroll', syncScroll);
    ta.addEventListener('keydown', onKey);
    ta.addEventListener('beforeinput', onBeforeInput);
    ta.addEventListener('blur', () => { leaving = false; });
    // 탭을 닫거나 다른 문제로 넘어가기 직전에도 저장
    window.addEventListener('pagehide', flush);
  }
  function flush() { clearTimeout(timer); if (onSave && ta) onSave(ta.value); }
  function setMode(isCode, placeholder) {
    codeMode = isCode;
    wrap.classList.toggle('code', isCode);
    gutter.hidden = !isCode;
    ta.placeholder = placeholder || '';
    refresh();
  }
  function setValue(v) { ta.value = v || ''; ta.scrollTop = 0; ta.scrollLeft = 0; refresh(); }
  const getValue = () => ta.value;

  return { mount, setMode, setValue, getValue, flush };
})();
