'use strict';
/* 브라우저 안에서 C#을 컴파일·실행하는 런타임 묶음(fw/)을 만듭니다. .NET 8 SDK가 필요합니다.
     node tools/csrun/build.js
   결과: 저장소 루트의 fw/ (git에는 올리지 않음). .wasm 파일 190여 개를 gzip 묶음 fw.bin 하나로 합칩니다:
   [4바이트 색인 길이][색인 JSON {이름: [위치, 길이]}][파일들]. cs-worker.js가 이 묶음을 읽습니다. */
const fs = require('fs'), path = require('path'), zlib = require('zlib'), { execFileSync } = require('child_process');
const here = __dirname, root = path.join(here, '../..'), out = path.join(here, 'out'), dst = path.join(root, 'fw');

// 컴파일할 때 참조할 표준 라이브러리(참조 어셈블리)를 설치된 .NET SDK에서 가져옵니다.
const REFS = ['System.Runtime', 'System.Collections', 'System.Linq', 'System.Console', 'System.Numerics.Vectors', 'System.Memory', 'System.Collections.Concurrent',
  'System.Threading', 'System.ObjectModel', 'System.Text.RegularExpressions', 'System.Runtime.InteropServices', 'System.Diagnostics.Debug', 'System.Runtime.Extensions',
  'System.Linq.Expressions', 'System.Threading.Tasks', 'System.Runtime.Numerics', 'System.Collections.Immutable', 'System.Diagnostics.StackTrace', 'System.Text.Json', 'System.Buffers',
  'System.Threading.Thread', 'System.Threading.ThreadPool', 'System.Threading.Timer', 'System.Runtime.CompilerServices.Unsafe', 'System.Collections.Specialized', 'System.Runtime.Intrinsics',
  'System.Text.Encoding.Extensions', 'System.Threading.Channels', 'System.ComponentModel.Primitives', 'System.Private.Uri', 'System.IO.Pipelines', 'System.Threading.Overlapped'];
const dotnetRoot = path.dirname(execFileSync(process.platform === 'win32' ? 'where' : 'which', ['dotnet']).toString().split(/\r?\n/)[0]);
const packs = path.join(dotnetRoot, 'packs/Microsoft.NETCore.App.Ref');
const ver = fs.readdirSync(packs).filter(v => v.startsWith('8.')).sort().pop();
if (!ver) throw new Error('.NET 8 참조 팩을 찾지 못했습니다: ' + packs);
fs.rmSync(path.join(here, 'refs'), { recursive: true, force: true }); fs.mkdirSync(path.join(here, 'refs'));
for (const n of REFS) { const f = path.join(packs, ver, 'ref/net8.0', n + '.dll'); if (fs.existsSync(f)) fs.copyFileSync(f, path.join(here, 'refs', n + '.dll')); }

fs.rmSync(out, { recursive: true, force: true });
execFileSync('dotnet', ['publish', path.join(here, 'CsRun.csproj'), '-c', 'Release', '-o', out, '-nologo', '-v', 'q'], { stdio: 'inherit' });

const src = path.join(out, 'wwwroot/_framework');
fs.rmSync(dst, { recursive: true, force: true }); fs.mkdirSync(dst);
const idx = {}, parts = []; let off = 0;
for (const f of fs.readdirSync(src)) {
  const b = fs.readFileSync(path.join(src, f));
  if (f.endsWith('.wasm')) { idx[f] = [off, b.length]; parts.push(b); off += b.length; }
  else if (f !== 'blazor.webassembly.js') fs.writeFileSync(path.join(dst, f), b);
}
const head = Buffer.from(JSON.stringify(idx)), len = Buffer.alloc(4); len.writeUInt32LE(head.length);
const gz = zlib.gzipSync(Buffer.concat([len, head, ...parts]), { level: 9 });
fs.writeFileSync(path.join(dst, 'fw.bin'), gz);
console.log(`fw/ 생성: 어셈블리 ${Object.keys(idx).length}개 ${(off / 1e6).toFixed(1)}MB → fw.bin ${(gz.length / 1e6).toFixed(1)}MB, 그 밖의 파일 ${fs.readdirSync(dst).length - 1}개`);
