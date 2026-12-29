/* 앱 셸과 문제 JSON을 캐시해 오프라인에서도 복습할 수 있게 합니다.
   네트워크 우선이라 문제를 추가해 push하면 다음 접속 때 바로 반영되고, 오프라인일 때만 캐시를 씁니다.
   GitHub Pages는 파일을 10분 동안 브라우저에 보관하게 하므로, no-cache로 매번 새 파일인지 서버에 확인합니다(안 바뀌었으면 304라 가볍습니다).
   배포할 때 CACHE 번호를 올리면, 이미 열려 있는 탭에도 새 버전 안내가 뜹니다. */
const CACHE = 'gdm-v15';
const SHELL = [
  './', './index.html', './css/style.css',
  './js/platform.js', './js/storage.js', './js/sync.js', './js/runner.js', './js/editor.js', './js/rubric.js', './js/judge.js', './js/coach.js', './js/promptBuilder.js', './js/learn.js', './js/app.js', './js/selftest.js',
  './data/sources.json', './data/tracks.json', './data/basics.json', './data/plan.json',
  './manifest.json', './icons/icon-192.png', './icons/icon-512.png',
];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL.map(u => new Request(u, { cache: 'no-cache' })))).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  // 페이지 이동 요청은 옵션을 덧붙일 수 없어 주소로 다시 요청합니다.
  const fresh = e.request.mode === 'navigate' ? fetch(e.request.url, { cache: 'no-cache' }) : fetch(e.request, { cache: 'no-cache' });
  e.respondWith(
    fresh.then(res => {
      if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); }
      return res;
    }).catch(() => caches.match(e.request, { ignoreSearch: true }).then(hit => hit || caches.match('./index.html')))
  );
});
