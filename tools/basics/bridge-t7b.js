'use strict';
/* 중간 단계 문제 2차: 트랙 7(CS 기초) 실전 문제로 가는 다리. 쉬움 7 · 보통 1 · 어려움 2.
   스레드·시간·난수 없이, 동시성 주제는 규칙(큐의 순서, 잠그는 순서)만 순수 로직으로 연습합니다. */
const d = (id, unit, level, title, task, o) => ({ id, unit, level, title, task, ...o });
const throws = (stmt, ex) => `try { ${stmt} } catch (${ex}) { return null; } return "예외가 나지 않았습니다";`;

const SAVE_EXTRA = `static class SaveTest
{
    // 올바른 파일을 만든다: 'S' 'V' + 길이 4바이트 + 체크섬 1바이트 + 본문
    public static byte[] Make(params int[] body)
    {
        var file = new byte[7 + body.Length];
        file[0] = (byte)'S'; file[1] = (byte)'V';
        file[2] = (byte)(body.Length & 0xFF); file[3] = (byte)((body.Length >> 8) & 0xFF);
        int sum = 0;
        for (int i = 0; i < body.Length; i++) { file[7 + i] = (byte)body[i]; sum += body[i]; }
        file[6] = (byte)(sum & 0xFF);
        return file;
    }
    public static string Decode(byte[] file)
    {
        byte[] body;
        bool ok = SaveFile.TryDecode(file, out body);
        return ok ? "ok:" + string.Join(",", body) : (body == null ? "fail" : "fail인데 payload가 null이 아님");
    }
}`;

module.exports = [
/* ---------- t7-impl-bounded-blocking-queue (Hard) ---------- */
d('b7-small-queue', 'cs-collection', 1, '용량이 정해진 큐: 가득 차면 거절, 비면 실패',
  '`ChunkQueue`는 최대 `capacity`개까지만 담는 큐입니다. 먼저 넣은 것이 먼저 나옵니다. (1) `TryEnqueue(item)`: 이미 `capacity`개가 들어 있으면 넣지 않고 `false`. 아니면 넣고 `true`. (2) `TryDequeue(out item)`: 비어 있으면 `item`을 0으로 두고 `false`. 아니면 가장 먼저 넣은 것을 `item`에 담고 `true`. 여기서는 기다리지 않습니다. 안 되면 바로 `false`를 돌려주는 규칙만 익힙니다.', {
  bridge: 't7-impl-bounded-blocking-queue',
  warm: [['큐에 용량 제한이 없고, 넣는 쪽이 꺼내는 쪽보다 계속 빠르면?', '큐가 끝없이 커져 메모리가 부족해진다', '넣는 쪽이 저절로 느려진다', '오래된 항목이 저절로 지워진다', '제한이 없으면 쌓이기만 합니다. 그래서 용량을 정해 두고, 가득 차면 넣는 쪽을 멈추게 합니다.']],
  steps: ['`TryEnqueue`: 가득 찼으면 `false`', '`TryEnqueue`: 아니면 넣고 `true`', '`TryDequeue`: `item`을 먼저 0으로 둔다', '`TryDequeue`: 비었으면 `false`, 아니면 꺼내서 담고 `true`'],
  code: `public class ChunkQueue
{
    private readonly Queue<int> items = new Queue<int>();
    private readonly int capacity;

    public ChunkQueue(int capacity) { this.capacity = capacity; }

    public int Count => items.Count;

    public bool TryEnqueue(int item)
    {
        //{
        if (items.Count ⟦>=⟧ capacity) return ⟦false⟧;
        items.⟦Enqueue⟧(item);
        return true;
        //}
    }

    public bool TryDequeue(out int item)
    {
        //{
        item = 0;
        if (items.Count ⟦== 0⟧) return false;
        item = items.⟦Dequeue⟧();
        return true;
        //}
    }
}`,
  tests: [
    ['먼저 넣은 것이 먼저 나온다', 'var q = new ChunkQueue(3); q.TryEnqueue(5); q.TryEnqueue(6); int a, b; q.TryDequeue(out a); q.TryDequeue(out b); return Eq(a * 10 + b, 56);'],
    ['자리가 있으면 true', 'var q = new ChunkQueue(2); return Eq(q.TryEnqueue(1) && q.TryEnqueue(2), true);'],
    ['가득 차면 false이고 들어가지 않는다', 'var q = new ChunkQueue(2); q.TryEnqueue(1); q.TryEnqueue(2); if (q.TryEnqueue(3)) return "가득 찼는데 true"; return Eq(q.Count, 2);'],
    ['비어 있으면 false이고 item은 0', 'var q = new ChunkQueue(2); int x = 99; bool ok = q.TryDequeue(out x); if (ok) return "비었는데 true"; return Eq(x, 0);'],
    ['꺼내면 다시 자리가 난다', 'var q = new ChunkQueue(1); q.TryEnqueue(1); int x; q.TryDequeue(out x); if (!q.TryEnqueue(2)) return "자리가 났는데 false"; q.TryDequeue(out x); return Eq(x, 2);'],
  ] }),

/* ---------- t7-debug-trade-deadlock (Medium) ---------- */
d('b7-lock-order', 'async', 1, '잠그는 순서 정하기: 번호가 작은 쪽 먼저',
  '두 인벤토리를 함께 잠가야 할 때, 누가 호출하든 같은 순서로 잠그면 서로를 기다리며 멈추는 일(교착)이 생기지 않습니다. 두 주인 번호 `idA`, `idB`를 받아 (먼저 잠글 번호, 나중에 잠글 번호)를 돌려주세요. 번호가 작은 쪽이 먼저입니다. 두 번호는 서로 다릅니다. 여기서는 실제로 잠그지 않고 순서만 정합니다.', {
  bridge: 't7-debug-trade-deadlock',
  warm: [['한 스레드는 3번 다음 7번, 다른 스레드는 7번 다음 3번 순서로 잠급니다. 일어날 수 있는 일은?', '각자 하나씩 잠근 채 서로의 것을 영원히 기다린다', '항상 문제없이 끝난다', '둘 다 예외를 던지고 끝난다', '첫 스레드가 3번을, 둘째가 7번을 잡은 순간 둘 다 상대가 가진 락을 기다립니다. 순서가 같으면 이런 엇갈림이 생기지 않습니다.']],
  steps: ['`idA`가 더 작으면 (`idA`, `idB`)', '아니면 (`idB`, `idA`)'],
  code: `public static class LockOrder
{
    public static (int first, int second) Of(int idA, int idB)
    {
        //{
        if (idA ⟦<⟧ idB) return (⟦idA⟧, idB);
        return (⟦idB⟧, idA);
        //}
    }
}`,
  tests: [
    ['이미 작은 쪽이 앞', 'LockOrder.Of(3, 7)', '(3, 7)'],
    ['큰 쪽이 앞이면 바꾼다', 'LockOrder.Of(7, 3)', '(3, 7)'],
    ['보내는 방향이 반대여도 순서는 같다', 'LockOrder.Of(12, 40)', 'LockOrder.Of(40, 12)'],
    ['음수 번호', 'LockOrder.Of(0, -5)', '(-5, 0)'],
  ] }),

/* ---------- t7-tutor-utf8-nickname-byte-limit (Easy) ---------- */
d('b7-utf8-size', 'cs-basic', 1, '글자 하나가 UTF-8로 몇 바이트인가',
  '코드 포인트(유니코드가 글자마다 붙인 번호) 하나를 UTF-8로 적을 때 필요한 바이트 수를 돌려주세요. 0 ~ 0x7F는 1바이트, 0x80 ~ 0x7FF는 2바이트, 0x800 ~ 0xFFFF는 3바이트, 0x10000 ~ 0x10FFFF는 4바이트입니다. `codePoint`는 0 이상 0x10FFFF 이하로 들어옵니다.', {
  bridge: 't7-tutor-utf8-nickname-byte-limit',
  warm: [['한글 `검`(코드 포인트 0xAC80)은 UTF-8로 몇 바이트?', '3바이트', '2바이트', '1바이트', '0xAC80은 0x800 ~ 0xFFFF 구간에 있어 3바이트입니다. 한글 음절은 모두 이 구간입니다.']],
  steps: ['0x80보다 작으면 1', '0x800보다 작으면 2', '0x10000보다 작으면 3', '나머지는 4'],
  code: `public static class Utf8
{
    public static int ByteCount(int codePoint)
    {
        //{
        if (codePoint ⟦< 0x80⟧) return 1;
        if (codePoint < ⟦0x800⟧) return 2;
        if (codePoint < 0x10000) return ⟦3⟧;
        return ⟦4⟧;
        //}
    }
}`,
  tests: [
    ['영문 A는 1바이트', 'Utf8.ByteCount(0x41)', '1'],
    ['1바이트와 2바이트의 경계', 'return Eq(Utf8.ByteCount(0x7F) * 10 + Utf8.ByteCount(0x80), 12);'],
    ['2바이트와 3바이트의 경계', 'return Eq(Utf8.ByteCount(0x7FF) * 10 + Utf8.ByteCount(0x800), 23);'],
    ['한글 검은 3바이트', 'Utf8.ByteCount(0xAC80)', '3'],
    ['3바이트와 4바이트의 경계', 'return Eq(Utf8.ByteCount(0xFFFF) * 10 + Utf8.ByteCount(0x10000), 34);'],
    ['이모지(0x1F600)는 4바이트', 'Utf8.ByteCount(0x1F600)', '4'],
  ] }),

/* ---------- t7-tutor-hash-encode-encrypt-fnv1a (Easy) ---------- */
d('b7-fnv1a-loop', 'cs-basic', 1, 'FNV-1a 해시: 바이트마다 XOR 하고 곱하기',
  '바이트 배열의 FNV-1a 32비트 해시를 구하세요. 해시는 `uint` 하나이고 2166136261에서 시작합니다. 바이트마다 두 가지를 이 순서로 합니다. (1) 해시와 바이트를 XOR(`^`)합니다. (2) 해시에 16777619를 곱합니다. 곱해서 32비트를 넘친 윗부분은 그냥 버려집니다(`uint` 곱셈이 원래 그렇게 동작하므로 따로 할 일은 없습니다). 빈 배열이면 시작값 그대로입니다.', {
  bridge: 't7-tutor-hash-encode-encrypt-fnv1a',
  warm: [['같은 바이트 배열을 두 번 해시하면 결과는?', '항상 같은 값', '부를 때마다 다른 값', '두 번째는 0', '해시는 입력만으로 정해지는 계산입니다. 그래서 저장해 둔 값과 다시 계산한 값을 비교해 내용이 바뀌었는지 알 수 있습니다.']],
  steps: ['해시를 시작값으로 만든다', '바이트를 앞에서부터 돈다', '먼저 XOR, 그다음 곱하기', '해시를 돌려준다'],
  code: `public static class Checksum
{
    public static uint Fnv1a(byte[] data)
    {
        //{
        uint hash = ⟦2166136261u⟧;
        foreach (byte b in ⟦data⟧)
        {
            hash ⟦^=⟧ b;
            hash ⟦*=⟧ 16777619u;
        }
        return hash;
        //}
    }
}`,
  tests: [
    ['빈 배열은 시작값', 'Checksum.Fnv1a(new byte[0])', '0x811C9DC5u'],
    ['글자 a 하나', 'Checksum.Fnv1a(new byte[] { 0x61 })', '0xE40C292Cu'],
    ['foobar', 'Checksum.Fnv1a(new byte[] { 0x66, 0x6F, 0x6F, 0x62, 0x61, 0x72 })', '0xBF9CF968u'],
    ['0x80 이상의 바이트가 섞여도 맞다', 'Checksum.Fnv1a(new byte[] { 0x48, 0x65, 0x6C, 0x6C, 0x6F, 0x21, 0x01, 0xFF, 0xED })', '0xFD9D3881u'],
    ['순서가 바뀌면 값도 바뀐다', 'Checksum.Fnv1a(new byte[] { 1, 2 }) != Checksum.Fnv1a(new byte[] { 2, 1 })', 'true'],
  ] }),

/* ---------- t7-debug-time-cooldown-daily-reset (Hard) ---------- */
d('b7-game-day', 'debug', 1, '일일 리셋 기준의 게임 날짜 번호',
  '일일 보상은 서버 지역의 현지 시각 `resetHour`시에 초기화됩니다. 그래서 "게임 날짜"는 현지 시각에서 `resetHour`시간을 뺀 날짜입니다. `utcSeconds`(정해진 기준 시각부터 흐른 초. 시간대와 무관한 UTC 기준), `zoneOffsetHours`(그 지역 시각이 UTC보다 몇 시간 앞서는지, 한국은 9), `resetHour`(0 ~ 23)를 받아 게임 날짜 번호를 돌려주세요. 계산: 현지 초 = `utcSeconds + zoneOffsetHours * 3600`, 여기서 `resetHour * 3600`을 빼고, 하루의 초 86400으로 나눈 몫입니다. 기기의 시간대는 쓰지 않습니다. 단순화: 여기서는 지역의 시차가 늘 같다고 봅니다. 실전 문제는 일광 절약 시간 때문에 시차가 계절에 따라 바뀌는 지역도 다루므로, 그 순간의 시차를 시간대 정보에서 얻어야 합니다. `utcSeconds`는 충분히 커서 중간 값이 음수가 되지 않습니다.', {
  bridge: 't7-debug-time-cooldown-daily-reset',
  warm: [['리셋이 한국 시각 05:00입니다. 한국 시각 03:00은 어느 게임 날짜에 속하나요?', '전날', '그날', '다음 날', '05:00이 되어야 날짜가 넘어갑니다. 5시간을 빼면 전날 22:00이므로 전날의 게임 날짜입니다.']],
  steps: ['UTC 초에 시간대 차이를 더해 현지 초를 만든다', '리셋 시각만큼 뺀다', '86400으로 나눈 몫을 돌려준다'],
  code: `public static class GameCalendar
{
    public static long GameDay(long utcSeconds, int zoneOffsetHours, int resetHour)
    {
        //{
        long local = utcSeconds ⟦+⟧ zoneOffsetHours * 3600L;
        long shifted = local ⟦-⟧ resetHour * 3600L;
        return shifted ⟦/ 86400⟧;
        //}
    }
}`,
  tests: [
    ['한국 04:59는 아직 전날', 'GameCalendar.GameDay(10 * 86400L + 19 * 3600 + 59 * 60, 9, 5)', '10L'],
    ['한국 05:00에 날짜가 넘어간다', 'GameCalendar.GameDay(10 * 86400L + 20 * 3600, 9, 5)', '11L'],
    ['자정을 넘겨도 05:00 전이면 같은 게임 날짜', 'return Eq(GameCalendar.GameDay(10 * 86400L + 14 * 3600, 9, 5), GameCalendar.GameDay(10 * 86400L + 18 * 3600, 9, 5));'],
    ['UTC보다 느린 지역(-5): 현지 04:59', 'GameCalendar.GameDay(10 * 86400L + 9 * 3600 + 59 * 60, -5, 5)', '9L'],
    ['UTC보다 느린 지역(-5): 현지 05:00', 'GameCalendar.GameDay(10 * 86400L + 10 * 3600, -5, 5)', '10L'],
    ['리셋이 0시이고 차이가 0이면 UTC 날짜 그대로', 'GameCalendar.GameDay(10 * 86400L + 86399, 0, 0)', '10L'],
  ] }),

/* ---------- t7-impl-atomic-save-writer (Hard) ---------- */
d('b7-read-int-le', 'save', 1, '바이트 4개를 정수 하나로: 리틀 엔디언 읽기',
  '`data`의 `offset`번부터 4바이트를 리틀 엔디언 `int`로 읽어 돌려주세요. 리틀 엔디언은 낮은 자리 바이트가 앞에 오는 순서입니다. 첫 바이트는 그대로, 둘째는 왼쪽으로 8비트, 셋째는 16비트, 넷째는 24비트 밀어서 모두 OR(`|`)로 합칩니다. `offset`부터 4바이트는 항상 배열 안에 있습니다.', {
  bridge: 't7-impl-atomic-save-writer',
  warm: [['바이트 `{ 0x00, 0x01, 0x00, 0x00 }`를 리틀 엔디언으로 읽으면?', '`256`', '`1`', '`65536`', '둘째 바이트는 8비트 밀린 자리입니다. 0x01 << 8 = 256입니다.']],
  steps: ['첫 바이트는 그대로 둔다', '둘째, 셋째, 넷째 바이트를 8, 16, 24비트씩 민다', '네 값을 `|`로 합친다'],
  code: `public static class Bytes
{
    public static int ReadInt32LE(byte[] data, int offset)
    {
        //{
        return data[offset]
            | (data[offset + 1] ⟦<< 8⟧)
            | (data[⟦offset + 2⟧] << 16)
            | (data[offset + 3] << ⟦24⟧);
        //}
    }
}`,
  unity: '.NET에는 같은 일을 하는 `System.Buffers.Binary.BinaryPrimitives.ReadInt32LittleEndian(data.AsSpan(offset))`이 있습니다. Unity 6에서도 쓸 수 있습니다.',
  tests: [
    ['첫 바이트가 가장 낮은 자리', 'Bytes.ReadInt32LE(new byte[] { 1, 0, 0, 0 }, 0)', '1'],
    ['둘째 바이트는 256의 자리', 'Bytes.ReadInt32LE(new byte[] { 0, 1, 0, 0 }, 0)', '256'],
    ['네 바이트 모두 쓰기', 'Bytes.ReadInt32LE(new byte[] { 0x78, 0x56, 0x34, 0x12 }, 0)', '0x12345678'],
    ['offset부터 읽는다', 'Bytes.ReadInt32LE(new byte[] { 9, 9, 5, 0, 0, 0, 9 }, 2)', '5'],
    ['모두 0xFF이면 -1', 'Bytes.ReadInt32LE(new byte[] { 0xFF, 0xFF, 0xFF, 0xFF }, 0)', '-1'],
  ] }),

/* ---------- t7-impl-main-thread-dispatcher (Medium) ---------- */
d('b7-pump-frame', 'async', 1, '프레임마다 한 번: 대기 목록을 통째로 맞바꿔 실행하기',
  '`FrameQueue`는 다른 곳에서 맡긴 작업을 `pending` 리스트에 모아 두었다가 프레임마다 `Pump()`에서 실행합니다. 리스트가 하나 더 있습니다. `running`은 평소에 비어 있습니다. `Pump()`를 완성하세요. (1) 먼저 `pending`과 `running`을 맞바꿉니다. 내용을 복사하지 않고 두 변수가 가리키는 리스트만 바꿉니다. 이제 쌓여 있던 작업은 `running`에 있고 `pending`은 비어 있습니다. (2) `running`의 작업을 맡긴 순서대로 실행합니다. 실행 중인 작업이 `Post`로 맡긴 새 작업은 `pending`에 쌓이므로 이번에 실행되지 않고 다음 `Pump()`에서 실행됩니다. (3) 실행한 작업 수를 기억해 두고 `running`을 비운 뒤 그 수를 돌려줍니다. 비우지 않으면 다음에 맞바꿀 때 실행한 작업이 `pending`으로 되돌아옵니다. `Post`와 `PendingCount`는 이미 있습니다. 작업 안에서 `Pump()`를 다시 부르는 일은 없습니다. 여기서는 스레드를 쓰지 않고 순서 규칙만 익힙니다. 실전 문제에서는 이 맞바꾸기만 락 안에서 하고 실행은 락 밖에서 해서, 작업이 오래 걸려도 다른 스레드의 `Post`가 기다리지 않게 합니다.', {
  bridge: 't7-impl-main-thread-dispatcher',
  warm: [['작업이 실행될 때마다 새 작업을 하나씩 맡깁니다. `Pump()`가 "큐가 빌 때까지" 돌면?', '`Pump()`가 끝나지 않아 그 프레임이 멈춘다', '한 번만 실행하고 끝난다', '새 작업이 버려진다', '꺼낼 때마다 하나가 다시 들어오니 큐가 비지 않습니다. 시작할 때 쌓여 있던 것만 따로 떼어 실행하면 반드시 끝납니다.']],
  steps: ['`pending`과 `running`을 맞바꾼다(임시 변수 하나 사용)', '`running`을 앞에서부터 돌며 실행한다', '실행한 수를 변수에 담고 `running`을 비운다', '그 수를 돌려준다'],
  code: `public class FrameQueue
{
    private List<Action> pending = new List<Action>();   // Post가 쌓는 곳
    private List<Action> running = new List<Action>();   // Pump가 실행하는 곳. 평소에는 비어 있다

    public int PendingCount => pending.Count;

    public void Post(Action job) { pending.Add(job); }

    public int Pump()
    {
        //{
        List<Action> batch = ⟦pending⟧;
        pending = ⟦running⟧;
        running = batch;
        foreach (Action job in ⟦running⟧)
            job();
        int count = running.Count;
        running.⟦Clear⟧();
        return count;
        //}
    }
}`,
  tests: [
    ['맡긴 순서대로 실행한다', 'var log = new List<int>(); var q = new FrameQueue(); q.Post(() => log.Add(1)); q.Post(() => log.Add(2)); q.Post(() => log.Add(3)); q.Pump(); return Eq(log, new List<int> { 1, 2, 3 });'],
    ['실행한 수를 돌려주고 대기 목록은 빈다', 'var q = new FrameQueue(); q.Post(() => { }); q.Post(() => { }); int n = q.Pump(); if (q.PendingCount != 0) return "남은 작업 " + q.PendingCount; return Eq(n, 2);'],
    ['빈 큐는 0', 'new FrameQueue().Pump()', '0'],
    ['실행을 시작할 때 대기 목록은 이미 비어 있다', 'var q = new FrameQueue(); int seen = -1; q.Post(() => seen = q.PendingCount); q.Post(() => { }); q.Post(() => { }); q.Pump(); return Eq(seen, 0);'],
    ['도중에 맡긴 작업은 이번에 실행하지 않는다', 'var log = new List<int>(); var q = new FrameQueue(); q.Post(() => { log.Add(1); q.Post(() => log.Add(2)); }); int n = q.Pump(); if (n != 1) return "돌려준 값 " + n + ", 기대 1"; if (q.PendingCount != 1) return "남은 작업 " + q.PendingCount + ", 기대 1"; return Eq(log, new List<int> { 1 });'],
    ['도중에 맡긴 작업은 다음 Pump에서 실행한다', 'var log = new List<int>(); var q = new FrameQueue(); q.Post(() => { log.Add(1); q.Post(() => log.Add(2)); }); q.Pump(); int n = q.Pump(); if (n != 1) return "두 번째 Pump가 돌려준 값 " + n; return Eq(log, new List<int> { 1, 2 });'],
    ['실행한 작업은 다시 실행하지 않는다(running 비우기)', 'var log = new List<int>(); var q = new FrameQueue(); q.Post(() => log.Add(1)); q.Pump(); q.Pump(); int n = q.Pump(); if (n != 0) return "세 번째 Pump가 돌려준 값 " + n + ", 기대 0"; return Eq(log, new List<int> { 1 });'],
  ] }),

/* ---------- t7-impl-debug-console-tokenizer (Medium) ---------- */
d('b7-is-integer', 'cs-basic', 2, '콘솔 토큰이 정수 모양인지 직접 검사하기',
  '`token` 전체가 정수 모양이면 `true`를 돌려주세요. 정수 모양은 "맨 앞에 `+`나 `-`가 0개 또는 1개, 그 뒤에 숫자가 1개 이상, 그 밖의 글자는 없음"입니다. 숫자는 ASCII `0` ~ `9`만 인정합니다. 전각 숫자(`１２`), 공백, 소수점, 쉼표가 하나라도 있으면 `false`입니다. 빈 문자열과 부호만 있는 것도 `false`입니다. 값이 `int` 범위에 들어가는지는 여기서 보지 않습니다(자릿수가 많아도 모양이 맞으면 `true`). `token`은 `null`이 아닙니다. `int.TryParse`와 `char.IsDigit`은 이 규칙과 다르게 판정하는 입력이 있으므로 글자를 직접 비교하세요.', {
  bridge: 't7-impl-debug-console-tokenizer',
  warm: [['`char.IsDigit(\'１\')`(전각 숫자 1)의 결과는?', '`true`', '`false`', '컴파일 오류', '`char.IsDigit`은 유니코드의 십진 숫자를 모두 숫자로 봅니다. ASCII 숫자만 받으려면 `c >= \'0\' && c <= \'9\'`로 비교합니다.']],
  steps: ['맨 앞이 부호이면 시작 위치를 1로 옮긴다', '시작 위치가 끝이면(숫자가 없으면) `false`', '남은 글자를 돌며 `0` ~ `9`가 아니면 `false`', '끝까지 통과하면 `true`'],
  code: `public static class ConsoleNumber
{
    public static bool IsInteger(string token)
    {
        //{
        int i = 0;
        if (token.Length > 0 && (token[0] == '+' || token[0] ⟦== '-'⟧)) i = ⟦1⟧;
        if (i ⟦== token.Length⟧) return false;
        for (; i < token.Length; i++)
        {
            if (token[i] ⟦< '0'⟧ || token[i] > ⟦'9'⟧) return false;
        }
        return true;
        //}
    }
}`,
  tests: [
    ['숫자만', `ConsoleNumber.IsInteger("42")`, 'true'],
    ['부호가 하나 붙은 숫자', `ConsoleNumber.IsInteger("-7") && ConsoleNumber.IsInteger("+40")`, 'true'],
    ['빈 문자열과 부호만 있는 것은 아니다', `ConsoleNumber.IsInteger("") || ConsoleNumber.IsInteger("+") || ConsoleNumber.IsInteger("-")`, 'false'],
    ['다른 글자가 섞이면 아니다', `ConsoleNumber.IsInteger("12a") || ConsoleNumber.IsInteger("1.5") || ConsoleNumber.IsInteger("1,000") || ConsoleNumber.IsInteger("--3") || ConsoleNumber.IsInteger("3-")`, 'false'],
    ['공백이 붙은 것과 전각 숫자는 아니다', `ConsoleNumber.IsInteger(" 5") || ConsoleNumber.IsInteger("5 ") || ConsoleNumber.IsInteger("１２")`, 'false'],
    ['범위는 보지 않는다: 자릿수가 많아도 모양이 맞으면 true', `ConsoleNumber.IsInteger("99999999999999999999")`, 'true'],
  ] }),

/* ---------- t7-impl-bounded-blocking-queue (Hard) ---------- */
d('b7-ring-complete', 'cs-collection', 3, '원형 버퍼 큐와 "이제 그만 넣는다" 선언',
  '배열 하나를 돌려 쓰는 큐 `RingQueue`를 완성하세요. `head`는 다음에 꺼낼 칸, `count`는 들어 있는 개수입니다. 넣을 칸은 `(head + count)`를 배열 길이로 나눈 나머지입니다. (1) 생성자: `capacity`가 1보다 작으면 `ArgumentOutOfRangeException`. 아니면 그 길이의 배열을 만듭니다. (2) `TryEnqueue(item)`: `Complete()`가 불린 뒤이거나 가득 찼으면 넣지 않고 `false`. 아니면 넣고 `true`. (3) `TryDequeue(out item)`: 비어 있으면 `item`을 0으로 두고 `false`. 아니면 가장 먼저 넣은 것을 꺼내고 `head`를 한 칸 옮기는데, 배열 끝을 넘으면 0번으로 돌아갑니다. `Complete()` 뒤에도 남아 있는 것은 계속 꺼낼 수 있습니다. (4) `IsFinished`: `Complete()`가 불렸고 비어 있을 때만 `true`. `Complete()`와 `Count`는 이미 있습니다.', {
  bridge: 't7-impl-bounded-blocking-queue',
  warm: [['길이 3인 배열에서 `head`가 2이고 `count`가 2입니다. 다음에 넣을 칸은?', '`1`', '`4`', '`0`', '(2 + 2) % 3 = 1입니다. 2번, 0번에 들어 있고 그다음 빈 칸이 1번입니다.']],
  steps: ['생성자: 1보다 작으면 예외, 아니면 배열을 만든다', '`TryEnqueue`: 끝났거나 가득 찼으면 `false`', '`TryEnqueue`: 넣을 칸을 나머지로 구해 넣고 개수를 늘린다', '`TryDequeue`: 비었으면 `false`, 아니면 `head` 칸을 꺼낸다', '`TryDequeue`: `head`를 한 칸 옮기고(끝이면 0으로) 개수를 줄인다', '`IsFinished`: 끝났고 비어 있는지 본다'],
  code: `public class RingQueue
{
    private readonly int[] buffer;
    private int head;        // 다음에 꺼낼 칸
    private int count;       // 들어 있는 개수
    private bool completed;

    public RingQueue(int capacity)
    {
        //{
        if (capacity ⟦< 1⟧) throw new ArgumentOutOfRangeException(nameof(capacity));
        buffer = new int[capacity];
        //}
    }

    public int Count => count;

    public void Complete() { completed = true; }

    public bool IsFinished
    {
        get
        {
            //{
            return completed ⟦&&⟧ count == 0;
            //}
        }
    }

    public bool TryEnqueue(int item)
    {
        //{
        if (completed || count ⟦== buffer.Length⟧) return false;
        int tail = ⟦(head + count) % buffer.Length⟧;
        buffer[tail] = item;
        count++;
        return true;
        //}
    }

    public bool TryDequeue(out int item)
    {
        //{
        item = 0;
        if (count == 0) return false;
        item = buffer[⟦head⟧];
        head = ⟦(head + 1) % buffer.Length⟧;
        count--;
        return true;
        //}
    }
}`,
  tests: [
    ['먼저 넣은 것이 먼저 나오고, 가득 차면 거절한다', 'var q = new RingQueue(2); q.TryEnqueue(5); q.TryEnqueue(6); if (q.TryEnqueue(7)) return "가득 찼는데 true"; int a, b; q.TryDequeue(out a); q.TryDequeue(out b); return Eq(a * 10 + b, 56);'],
    ['배열 끝을 넘어 돌아가도 순서가 유지된다', 'var q = new RingQueue(3); var got = new List<int>(); int x; for (int i = 1; i <= 3; i++) q.TryEnqueue(i); q.TryDequeue(out x); got.Add(x); q.TryDequeue(out x); got.Add(x); if (!q.TryEnqueue(4) || !q.TryEnqueue(5)) return "자리가 있는데 false"; while (q.TryDequeue(out x)) got.Add(x); return Eq(got, new List<int> { 1, 2, 3, 4, 5 });'],
    ['여러 바퀴를 돌아도 맞다', 'var q = new RingQueue(2); var got = new List<int>(); int x; for (int i = 1; i <= 7; i++) { if (!q.TryEnqueue(i)) return i + "을 넣지 못함"; q.TryDequeue(out x); got.Add(x); } return Eq(got, new List<int> { 1, 2, 3, 4, 5, 6, 7 });'],
    ['비어 있으면 false이고 item은 0', 'var q = new RingQueue(2); int x = 99; if (q.TryDequeue(out x)) return "비었는데 true"; return Eq(x, 0);'],
    ['Complete 뒤에는 넣지 못하지만 남은 것은 꺼낼 수 있다', 'var q = new RingQueue(3); q.TryEnqueue(1); q.TryEnqueue(2); q.Complete(); if (q.TryEnqueue(3)) return "Complete 뒤에 들어감"; if (q.IsFinished) return "아직 남았는데 IsFinished"; int a, b; q.TryDequeue(out a); q.TryDequeue(out b); if (a != 1 || b != 2) return "꺼낸 값 " + a + ", " + b; return Eq(q.IsFinished, true);'],
    ['비어 있어도 Complete 전에는 끝난 것이 아니고, 용량 0은 예외', 'if (new RingQueue(1).IsFinished) return "Complete 전인데 IsFinished"; ' + throws('new RingQueue(0);', 'ArgumentOutOfRangeException')],
  ] }),

/* ---------- t7-impl-atomic-save-writer (Hard) ---------- */
d('b7-save-decode', 'save', 3, '세이브 파일 검증: 표식, 길이, 체크섬이 모두 맞을 때만',
  '세이브 파일은 머리 7바이트 뒤에 본문이 옵니다(실전 문제의 형식을 줄인 연습용입니다. 실전은 표식 4바이트, 길이 4바이트, CRC-32 체크섬 4바이트로 머리가 12바이트입니다). 0 ~ 1번은 표식 `\'S\'`, `\'V\'`. 2 ~ 5번은 본문 길이(리틀 엔디언 `int`: 2번 바이트가 가장 낮은 자리). 6번은 체크섬으로, 본문 바이트를 모두 더한 값의 아래 8비트(`& 0xFF`)입니다. 합은 두 바이트의 순서가 바뀌어도 같아서 실제로 쓰기에는 약합니다. 7번부터가 본문입니다. `TryDecode(file, out payload)`를 완성하세요. 아래가 모두 맞을 때만 `payload`에 본문의 복사본을 담고 `true`를 돌려줍니다. (1) `file`이 `null`이 아니고 7바이트 이상이다. (2) 표식이 맞다. (3) 적힌 길이가 0 이상이고, 파일의 남은 길이(전체 - 7)와 정확히 같다(모자라도, 남아도 안 됨). (4) 본문으로 다시 계산한 체크섬이 6번 바이트와 같다. 하나라도 틀리면 `payload`는 `null`, 결과는 `false`입니다. 어떤 입력에도 예외를 던지지 않습니다.', {
  bridge: 't7-impl-atomic-save-writer',
  warm: [['저장 도중 전원이 나가 파일의 뒤쪽 절반이 없습니다. 길이 검사 없이 적힌 길이만큼 읽으면?', '배열 범위를 벗어나 예외가 난다', '없는 부분은 0으로 읽힌다', '저절로 앞 절반만 읽는다', '배열은 범위를 벗어나면 `IndexOutOfRangeException`을 던집니다. 읽기 전에 "적힌 길이와 실제 길이가 같은지"부터 확인해야 합니다.']],
  steps: ['`payload`를 `null`로 두고, `null`이거나 7바이트보다 짧으면 `false`', '표식 두 바이트를 확인한다', '길이 4바이트를 리틀 엔디언으로 읽는다', '길이가 음수이거나 남은 길이와 다르면 `false`', '본문을 더해 아래 8비트가 6번 바이트와 같은지 본다', '본문을 새 배열에 복사하고 `true`'],
  code: `public static class SaveFile
{
    public const int HeaderSize = 7;

    public static bool TryDecode(byte[] file, out byte[] payload)
    {
        //{
        payload = null;
        if (file == null || file.Length ⟦< HeaderSize⟧) return false;
        if (file[0] != (byte)'S' || file[1] != (byte)'V') return false;
        int length = file[2] | (file[3] << 8) | (file[4] << 16) | (file[5] << 24);
        if (length < 0 || file.Length - HeaderSize ⟦!= length⟧) return false;
        int sum = 0;
        for (int i = 0; i < length; i++)
            sum += file[⟦HeaderSize + i⟧];
        if ((sum ⟦& 0xFF⟧) != file[6]) return false;
        payload = new byte[⟦length⟧];
        Array.Copy(file, HeaderSize, payload, 0, length);
        return true;
        //}
    }
}`,
  extra: SAVE_EXTRA,
  tests: [
    ['올바른 파일은 본문을 돌려준다(합이 255를 넘는 본문)', 'SaveTest.Decode(SaveTest.Make(200, 100, 7))', '"ok:200,100,7"'],
    ['본문이 없는 파일도 올바르다', 'SaveTest.Decode(SaveTest.Make())', '"ok:"'],
    ['null과 너무 짧은 파일은 예외 없이 실패', 'if (SaveTest.Decode(null) != "fail") return "null: " + SaveTest.Decode(null); return Eq(SaveTest.Decode(new byte[] { (byte)\'S\', (byte)\'V\', 0 }), "fail");'],
    ['뒤가 잘린 파일과 뒤에 군더더기가 붙은 파일은 실패', 'var good = SaveTest.Make(1, 2, 3); var cut = new byte[good.Length - 1]; Array.Copy(good, cut, cut.Length); var extra = new byte[good.Length + 1]; Array.Copy(good, extra, good.Length); if (SaveTest.Decode(cut) != "fail") return "잘린 파일: " + SaveTest.Decode(cut); return Eq(SaveTest.Decode(extra), "fail");'],
    ['본문이 한 바이트 바뀌면 체크섬에서 걸린다', 'var f = SaveTest.Make(1, 2, 3); f[8] = 9; return Eq(SaveTest.Decode(f), "fail");'],
    ['길이는 4바이트를 모두 읽는다: 256바이트가 넘는 본문', 'byte[] p; if (!SaveFile.TryDecode(SaveTest.Make(new int[300]), out p)) return "300바이트 본문을 거절함"; return Eq(p.Length, 300);'],
    ['길이의 윗바이트가 틀리면 예외 없이 실패(음수 길이 포함)', 'var big = SaveTest.Make(1, 2, 3); big[4] = 1; if (SaveTest.Decode(big) != "fail") return "길이 65539로 적힌 파일: " + SaveTest.Decode(big); var neg = SaveTest.Make(0, 0); neg[5] = 0x80; return Eq(SaveTest.Decode(neg), "fail");'],
    ['표식이 다르면 실패, 돌려준 본문은 복사본', 'var bad = SaveTest.Make(1, 2); bad[1] = (byte)\'X\'; if (SaveTest.Decode(bad) != "fail") return "표식이 틀린 파일: " + SaveTest.Decode(bad); var f = SaveTest.Make(4, 5); byte[] p; SaveFile.TryDecode(f, out p); f[7] = 0; return Eq((int)p[0], 4);'],
  ] }),
];
