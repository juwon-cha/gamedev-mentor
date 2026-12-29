'use strict';
/* 코드 에디터: 줄 번호, 색 처리, 자동 들여쓰기, 입력 후 자동 임시저장. 면접·개념 문제에서는 일반 메모장으로 동작합니다.
   색은 글자가 투명한 입력칸(textarea) 뒤에 같은 글꼴로 색칠한 층을 겹쳐 보여 줍니다. 저장되는 값은 항상 textarea의 내용 그대로입니다. */
const Editor = (() => {
  const UNIT = '    ';
  let ta, gutter, wrap, paint, onSave, timer, codeMode = true, leaving = false;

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
    let ok = false;
    try { ok = document.execCommand(text ? 'insertText' : 'delete', false, text); } catch { /* 아래에서 직접 바꿈 */ }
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
    } else if (e.key === '}' && a === b) {
      // 빈 줄에서 }를 치면 한 단계 내어 씁니다.
      const start = ta.value.lastIndexOf('\n', a - 1) + 1, before = ta.value.slice(start, a);
      if (!before || /[^ \t]/.test(before)) return;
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
