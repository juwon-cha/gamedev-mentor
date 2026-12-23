// C# 컴파일러와 .NET 런타임을 작업 스레드에서 켭니다. 화면 쪽에서 시간이 넘으면 이 스레드를 끝냅니다.
import { dotnet } from './fw/dotnet.js';
const pack = (async () => {
  const r = await fetch(new URL('./fw/fw.bin', import.meta.url));
  if (!r.ok) throw new Error('묶음 ' + r.status);
  const buf = new Uint8Array(await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());
  const n = new DataView(buf.buffer).getUint32(0, true), idx = JSON.parse(new TextDecoder().decode(buf.subarray(4, 4 + n)));
  return name => { const e = idx[name]; return e ? buf.subarray(4 + n + e[0], 4 + n + e[0] + e[1]) : null; };
})();
try {
  const { getAssemblyExports, getConfig } = await dotnet.withResourceLoader((type, name) => (name.endsWith('.wasm')
    ? pack.then(get => { const b = get(name); if (!b) throw new Error('없음 ' + name); return new Response(b, { headers: { 'Content-Type': 'application/wasm' } }); })
    : undefined)).create();
  const ex = await getAssemblyExports(getConfig().mainAssemblyName);
  self.onmessage = e => { let result; try { result = ex.Runner.Run(e.data.source); } catch (x) { return self.postMessage({ id: e.data.id, dead: true, result: JSON.stringify({ built: false, errors: [], output: '', fatal: String((x && (x.message || x.stack)) || x) }) }); } self.postMessage({ id: e.data.id, result }); };
  self.postMessage({ ready: true });
} catch (x) { self.postMessage({ failed: String(x && x.stack || x) }); }
