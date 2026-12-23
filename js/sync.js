'use strict';
/* 학습 기록을 Claude 계정에 저장해 기기끼리 이어지게 합니다 (Claude 아티팩트 안에서만 동작).
   문제 하나가 문서 하나이고, 경로는 본인만 읽고 쓸 수 있는 data/users/<내 id>/<문제 id> 입니다.
   같은 문제의 기록이 양쪽에 있으면 더 나중에 고친 쪽(at)을 남깁니다. 공개 사이트에서는 아무 일도 하지 않습니다. */
const Sync = (() => {
  let col = null, loaded = false, onRemote = () => {}, stateText = '';
  const dirty = new Set(), timers = new Map(), writing = new Set(), remoteAt = new Map();
  const label = t => { stateText = t; const el = document.getElementById('sync-state'); if (el) { el.textContent = t; el.hidden = !t; } };
  const okId = id => /^[A-Za-z0-9_\-.~:@+]{1,200}$/.test(id) && id !== '.' && id !== '..';

  async function start(handler) {
    onRemote = handler || onRemote;
    if (!Platform.artifact) return;
    label('기록 불러오는 중…');
    const [db, user] = await Promise.all([Platform.cap('db'), Platform.cap('user')]);
    const uid = user ? await Promise.resolve().then(() => user.id()).catch(() => null) : null;
    if (!db || !uid) return label('기록: 이 기기에만 저장');
    try { col = db.collection('data/users/' + uid); } catch { return label('기록: 이 기기에만 저장'); }
    const slow = setTimeout(() => { if (!loaded) label('계정의 기록을 아직 불러오지 못했습니다'); }, 10000);
    col.limit(1000).onSnapshot(snap => {
      const changed = [];
      for (const d of snap.docs) {
        const e = d.data(); if (!e) continue;
        const at = Number(e.at) || 0;
        remoteAt.set(d.id, at);
        if (!dirty.has(d.id) && !writing.has(d.id) && Storage.applyRemote(d.id, e)) changed.push(d.id);
      }
      if (!snap.metadata.fromCache && !loaded) {
        loaded = true; clearTimeout(slow);
        // 계정에 없거나 이 기기 쪽이 더 새로운 기록을 올립니다.
        for (const [id, e] of Object.entries(Storage.all())) if (e && (Number(e.at) || 0) > (remoteAt.get(id) || 0) || (e && !remoteAt.has(id) && hasContent(e))) touch(id, 300);
        if (!dirty.size) label('기록: 계정에 저장됨');
      }
      if (changed.length) onRemote(changed);
    }, () => { clearTimeout(slow); label('기록: 이 기기에만 저장 (계정 연결 끊김)'); col = null; });
  }
  const hasContent = e => !!(e.status || e.draft || e.memo || e.quiz || e.stage || (e.drafts && Object.keys(e.drafts).length));

  /* Storage가 기록을 고칠 때마다 부릅니다. 잠깐 모았다가 한 번에 씁니다. */
  function touch(id, wait = 2000) {
    if (!Platform.artifact || !okId(id)) return;
    dirty.add(id);
    clearTimeout(timers.get(id));
    timers.set(id, setTimeout(() => push(id), wait));
    if (col && loaded) label('기록 저장 중…');
  }
  async function push(id) {
    timers.delete(id);
    if (!col || !loaded) return;                       // 계정의 기록을 읽기 전에는 덮어쓰지 않습니다.
    if (writing.has(id)) return;                        // 한 문서에는 한 번에 하나만 씁니다. 끝나면 다시 확인합니다.
    const e = Storage.all()[id];
    dirty.delete(id); writing.add(id);
    try {
      if (e) { await col.doc(id).set(JSON.parse(JSON.stringify(e))); remoteAt.set(id, Number(e.at) || 0); }
    } catch (x) {
      dirty.add(id);
      writing.delete(id);
      return label(x && x.code === 'quota_exceeded' ? '저장 공간이 가득 차 계정에 저장하지 못했습니다' : '계정에 저장하지 못했습니다. 이 기기에는 저장돼 있습니다');
    }
    writing.delete(id);
    if (dirty.has(id)) return push(id);
    if (!dirty.size && !writing.size) label('기록: 계정에 저장됨');
  }
  /* 화면을 떠날 때: 기다리던 저장을 바로 보냅니다. */
  function flush() { for (const id of [...timers.keys()]) { clearTimeout(timers.get(id)); push(id); } }
  return { start, touch, flush, active: () => !!col, text: () => stateText };
})();
