'use strict';
/* 중간 단계 문제: 트랙 8(네트워크). 형식은 drills.js와 같고, bridge는 이 문제가 준비시키는 실전 문제의 id입니다. */
const d = (id, unit, level, title, task, o) => ({ id, unit, level, title, task, ...o });

module.exports = [
/* ---------- 위치 양자화 ---------- */
d('b8-quantize-bits', 'net', 2, '0~1 비율을 원하는 비트 수의 정수로 바꾸기', '비율 `t`를 `bits`비트 정수로 바꾸는 `Quantize01`을 만드세요. `bits`비트로 담을 수 있는 가장 큰 값은 `maxInt = 2^bits - 1`입니다. `t`가 0보다 작으면 0으로, 1보다 크면 1로 바꾼 뒤 `floor(t × maxInt + 0.5)`를 돌려줍니다. 가장 가까운 정수로 반올림하되, 딱 중간이면 올린다는 뜻입니다. `bits`는 1 이상 16 이하로 들어옵니다.', {
  bridge: 't8-impl-quantize-position',
  warm: [['C#에서 `Math.Round(0.5)`의 결과는?', '`0`', '`1`', '`0.5`', '`Math.Round`는 기본으로 딱 중간인 값을 짝수 쪽으로 보냅니다. "중간이면 올림"이 필요하면 0.5를 더하고 `Floor`를 씁니다.']],
  steps: ['`1u << bits`에서 1을 빼 `maxInt`를 구한다', '`t`를 0~1로 자른다', '`maxInt`를 곱하고 0.5를 더한 뒤 `Floor`로 내린다'],
  code: `public static class Bits
{
    public static uint Quantize01(float t, int bits)
    {
        //{
        uint maxInt = (1u ⟦<<⟧ bits) ⟦- 1u⟧;
        if (t < 0f) t = 0f;
        if (t > 1f) t = ⟦1f⟧;
        return (uint)MathF.⟦Floor⟧(t * maxInt ⟦+ 0.5f⟧);
        //}
    }
}`,
  tests: [
    ['1비트에서 딱 중간은 올림', 'Bits.Quantize01(0.5f, 1)', '1u'],
    ['3비트에서 딱 중간은 올림', 'Bits.Quantize01(0.5f, 3)', '4u'],
    ['중간보다 작으면 내림', 'Bits.Quantize01(0.25f, 2)', '1u'],
    ['16비트의 가장 큰 값', 'Bits.Quantize01(1f, 16)', '65535u'],
    ['1보다 큰 비율', 'Bits.Quantize01(2.5f, 8)', '255u'],
    ['0보다 작은 비율', 'Bits.Quantize01(-1f, 8)', '0u'],
  ] }),

/* ---------- 스냅샷 보간 ---------- */
d('b8-snap-sample', 'net', 3, '여러 스냅샷 중 그릴 시각을 감싸는 둘을 골라 보간하기', '스냅샷(어느 시각의 위치 기록)이 시각 순서로 들어 있습니다. `times[i]`는 시각(ms), `xs[i]`는 그때의 위치이고, `times`는 뒤로 갈수록 커지며 두 배열의 길이는 같고 1 이상입니다. 시각 `renderTime`의 위치를 돌려주는 `Sample`을 만드세요.\n- `renderTime`이 첫 시각과 같거나 그보다 이르면 첫 위치입니다.\n- 마지막 시각과 같거나 그보다 늦으면 마지막 위치입니다.\n- 그 사이면 `times[i] <= renderTime < times[i + 1]`인 이웃한 두 스냅샷을 골라 `xs[i] + (xs[i + 1] - xs[i]) × (renderTime - times[i]) / (times[i + 1] - times[i])`를 돌려줍니다.\n- 시각은 1,700,000,000,000처럼 클 수 있습니다. 시각의 차이는 `long`끼리 먼저 뺀 다음 `float`으로 바꾸세요.', {
  bridge: 't8-impl-snapshot-interpolation',
  warm: [['시각 1,700,000,000,000과 1,700,000,000,050을 각각 `float`으로 바꾼 뒤 빼면?', '50이 나오지 않는다', '정확히 50이 나온다', '컴파일되지 않는다', '`float`이 정확히 담는 자릿수는 7자리쯤이라, 이렇게 큰 두 수는 같은 값으로 바뀝니다. 정수끼리 먼저 빼야 합니다.']],
  steps: ['첫 시각 이전이면 첫 위치를 돌려준다', '마지막 시각 이후면 마지막 위치를 돌려준다', '`times[i + 1]`이 `renderTime` 이하인 동안 `i`를 늘려 감싸는 구간을 찾는다', '`long`끼리 뺀 값을 `float`으로 바꿔 비율을 구한다', '두 위치 사이를 그 비율로 섞는다'],
  code: `public static class Snapshots
{
    public static float Sample(long[] times, float[] xs, long renderTime)
    {
        //{
        int last = times.Length - 1;
        if (renderTime <= times[0]) return xs[0];
        if (renderTime ⟦>=⟧ times[last]) return xs[⟦last⟧];
        int i = 0;
        while (times[⟦i + 1⟧] ⟦<=⟧ renderTime) i++;
        float t = (float)(⟦renderTime - times[i]⟧) / (times[i + 1] - times[i]);
        return xs[i] + (xs[i + 1] - xs[i]) * t;
        //}
    }
}`,
  tests: [
    ['둘째 구간의 가운데', 'Snapshots.Sample(new long[] { 0, 50, 100 }, new[] { 2f, 10f, 30f }, 75)', '20f'],
    ['스냅샷 시각과 정확히 같을 때', 'Snapshots.Sample(new long[] { 0, 50, 100 }, new[] { 2f, 10f, 30f }, 50)', '10f'],
    ['마지막 시각과 정확히 같을 때', 'Snapshots.Sample(new long[] { 0, 50, 100 }, new[] { 2f, 10f, 30f }, 100)', '30f'],
    ['첫 시각보다 이름', 'Snapshots.Sample(new long[] { 0, 50, 100 }, new[] { 2f, 10f, 30f }, -5)', '2f'],
    ['마지막 시각보다 늦음', 'Snapshots.Sample(new long[] { 0, 50, 100 }, new[] { 2f, 10f, 30f }, 400)', '30f'],
    ['간격이 벌어진 구간', 'Snapshots.Sample(new long[] { 0, 50, 200 }, new[] { 0f, 10f, 40f }, 125)', '25f'],
    ['아주 큰 시각', 'Snapshots.Sample(new long[] { 1700000000000, 1700000000050 }, new[] { 0f, 10f }, 1700000000025)', '5f'],
  ] }),

/* ---------- 패킷 직렬화 ---------- */
d('b8-u32-le', 'net', 2, '정수를 바이트 4개로 쓰고 다시 읽기 (리틀 엔디언)', '`uint` 하나를 바이트 4개로 나눠 `buf[offset]`부터 쓰는 `WriteU32`와, 그 4바이트를 다시 `uint`로 만드는 `ReadU32`를 만드세요. 순서는 리틀 엔디언입니다. 값의 가장 낮은 8비트가 `buf[offset]`에, 가장 높은 8비트가 `buf[offset + 3]`에 들어갑니다. `offset`부터 4바이트는 항상 배열 안에 있습니다. `BitConverter`는 쓰지 말고 `>>`와 `<<`로 직접 만드세요.', {
  bridge: 't8-impl-packet-serialize',
  warm: [['`0x12345678`을 리틀 엔디언으로 쓰면 첫 바이트는?', '`0x78`', '`0x12`', '`0x34`', '리틀 엔디언은 낮은 자리 바이트부터 씁니다.']],
  steps: ['값을 그대로 `byte`로 바꾸면 가장 낮은 8비트가 남는다', '8, 16, 24비트씩 오른쪽으로 밀어 나머지 바이트를 쓴다', '읽을 때는 각 바이트를 `uint`로 바꿔 같은 만큼 왼쪽으로 민다', '`|`로 모두 합친다'],
  code: `public static class Wire
{
    public static void WriteU32(byte[] buf, int offset, uint value)
    {
        //{
        buf[offset] = (byte)value;
        buf[offset + 1] = (byte)(value ⟦>> 8⟧);
        buf[offset + 2] = (byte)(value >> 16);
        buf[offset + 3] = (byte)(value ⟦>> 24⟧);
        //}
    }

    public static uint ReadU32(byte[] buf, int offset)
    {
        //{
        return buf[offset]
            | ((uint)buf[offset + 1] ⟦<< 8⟧)
            | ((uint)buf[offset + 2] << 16)
            | ((uint)buf[⟦offset + 3⟧] << 24);
        //}
    }
}`,
  unity: '.NET에는 같은 일을 하는 `System.Buffers.Binary.BinaryPrimitives.WriteUInt32LittleEndian`과 `ReadUInt32LittleEndian`이 있습니다.',
  tests: [
    ['낮은 바이트가 앞에', 'var b = new byte[4]; Wire.WriteU32(b, 0, 0x12345678u); return Eq(BitConverter.ToString(b), "78-56-34-12");'],
    ['중간 위치에 쓰기', 'var b = new byte[6]; Wire.WriteU32(b, 1, 0xAABBCCDDu); return Eq(BitConverter.ToString(b), "00-DD-CC-BB-AA-00");'],
    ['읽기', 'Wire.ReadU32(new byte[] { 0x78, 0x56, 0x34, 0x12 }, 0)', '0x12345678u'],
    ['중간 위치에서 읽기', 'Wire.ReadU32(new byte[] { 9, 0, 0, 0, 1 }, 1)', '16777216u'],
    ['가장 큰 값 읽기', 'Wire.ReadU32(new byte[] { 255, 255, 255, 255 }, 0)', '4294967295u'],
    ['썼다가 읽기', 'var b = new byte[8]; Wire.WriteU32(b, 3, 3000000000u); return Eq(Wire.ReadU32(b, 3), 3000000000u);'],
  ] }),

d('b8-read-name', 'net', 3, '길이가 앞에 붙은 이름을 안전하게 읽기', '`src[offset]`부터 "길이 2바이트 + 이름"이 들어 있습니다. 길이는 리틀 엔디언(낮은 바이트가 앞) 2바이트 정수이고, 이름의 UTF-8 **바이트 수**입니다. 그 뒤에 이름이 그 바이트 수만큼 이어집니다. 이것을 읽는 `TryReadName`을 만드세요.\n- 성공하면 `name`에 이름, `consumed`에 읽은 바이트 수(2 + 길이)를 넣고 `true`를 돌려줍니다.\n- `offset`부터 남은 바이트가 2개보다 적거나, 길이가 `MaxNameBytes`(32)보다 크거나, 길이 뒤에 남은 바이트가 길이보다 적으면 실패입니다. 실패하면 `name`은 빈 문자열, `consumed`는 0이고 `false`를 돌려줍니다. 예외를 던지면 안 됩니다.\n- `offset`은 0 이상 `src.Length` 이하로 들어옵니다. 이름 뒤에 다른 데이터가 더 있어도 됩니다.', {
  bridge: 't8-impl-packet-serialize',
  warm: [['받은 패킷에 "이름 길이 = 60000"이라고 적혀 있고 실제로 남은 바이트는 10개입니다. 어떻게 해야 하나요?', '읽기 전에 남은 바이트 수와 비교해 보고 실패로 처리한다', '적힌 길이만큼 그대로 읽는다', '`try`/`catch`로 감싸 두고 그대로 읽는다', '네트워크로 온 길이는 상대가 적어 보낸 값일 뿐입니다. 읽기 전에 직접 확인해야 합니다. 예외에 기대면 조작된 패킷마다 예외 비용을 치르고, 큰 길이만큼 버퍼를 먼저 잡는 코드에서는 메모리부터 낭비됩니다.']],
  steps: ['결과를 실패 값으로 먼저 채운다', '길이 2바이트를 읽을 수 있는지 확인한다', '두 바이트를 합쳐 길이를 구하고 상한을 확인한다', '이름 바이트가 다 들어 있는지 확인한다', '이름을 문자열로 바꾸고 읽은 바이트 수를 넣는다'],
  code: `public static class Wire
{
    public const int MaxNameBytes = 32;

    public static bool TryReadName(byte[] src, int offset, out string name, out int consumed)
    {
        //{
        name = "";
        consumed = 0;
        if (src.Length - offset ⟦< 2⟧) return false;
        int len = src[offset] | (src[offset + 1] ⟦<< 8⟧);
        if (len > ⟦MaxNameBytes⟧) return false;
        if (src.Length - offset - 2 < ⟦len⟧) return false;
        name = System.Text.Encoding.UTF8.GetString(src, offset + 2, len);
        consumed = ⟦2 + len⟧;
        return true;
        //}
    }
}`,
  tests: [
    ['영문 이름', 'bool ok = Wire.TryReadName(new byte[] { 3, 0, 75, 105, 109 }, 0, out string n, out int c); return Eq(ok + "/" + n + "/" + c, "True/Kim/5");'],
    ['한글은 글자 수가 아니라 바이트 수', 'bool ok = Wire.TryReadName(new byte[] { 3, 0, 0xEA, 0xB0, 0x80 }, 0, out string n, out int c); return Eq(ok + "/" + n + "/" + c, "True/가/5");'],
    ['중간에서 시작하고 뒤에 다른 데이터가 있음', 'bool ok = Wire.TryReadName(new byte[] { 9, 2, 0, 65, 66, 7, 7 }, 1, out string n, out int c); return Eq(ok + "/" + n + "/" + c, "True/AB/4");'],
    ['길이의 높은 바이트도 합침', 'bool ok = Wire.TryReadName(new byte[] { 2, 1, 65, 66 }, 0, out string n, out int c); return Eq(ok + "/" + n + "/" + c, "False//0");'],
    ['이름이 잘린 버퍼', 'bool ok = Wire.TryReadName(new byte[] { 5, 0, 65, 66 }, 0, out string n, out int c); return Eq(ok + "/" + n + "/" + c, "False//0");'],
    ['길이를 읽을 바이트도 모자람', 'bool a = Wire.TryReadName(new byte[] { 3 }, 0, out string n1, out int c1); bool b = Wire.TryReadName(new byte[] { 1, 0, 65 }, 3, out string n2, out int c2); return Eq(a + "/" + c1 + "/" + b + "/" + c2, "False/0/False/0");'],
    ['32바이트는 되고 33바이트는 안 됨', 'var b32 = new byte[34]; b32[0] = 32; var b33 = new byte[35]; b33[0] = 33; bool a = Wire.TryReadName(b32, 0, out string n1, out int c1); bool b = Wire.TryReadName(b33, 0, out string n2, out int c2); return Eq(a + "/" + c1 + "/" + b + "/" + c2, "True/34/False/0");'],
  ] }),

/* ---------- 시퀀스 번호 ---------- */
d('b8-seq-newer', 'net', 2, '한 바퀴 도는 번호에서 어느 쪽이 더 새것인지 가리기', '패킷 번호는 `ushort`(0~65535)이고 65535 다음은 0으로 돌아갑니다.\n- `Ahead(from, to)`: `from`에 1을 몇 번 더하면 `to`가 되는지 돌려줍니다(0~65535). 예: `Ahead(65534, 2)`는 4입니다.\n- `IsNewer(a, b)`: `Ahead(b, a)`가 1 이상 32767 이하일 때만 `true`입니다. 같은 번호(0)와 정확히 반 바퀴 차이(32768)는 `false`입니다.', {
  bridge: 't8-debug-sequence-wraparound',
  warm: [['방금 받은 번호가 65535였고 이번에 0을 받았습니다. `0 > 65535`로 비교하면?', '`false`가 나와 새 패킷을 옛것으로 잘못 본다', '`true`가 나와 문제없다', '예외가 난다', '숫자 크기가 아니라 "몇 칸 앞서 있는가"로 비교해야 한 바퀴 돈 뒤에도 맞습니다.']],
  steps: ['`to - from`을 `ushort`로 바꾸면 한 바퀴 돈 경우도 앞선 칸 수가 된다', '`IsNewer`는 `b`에서 `a`까지 앞선 칸 수를 구한다', '0이 아니고 32768보다 작은지 확인한다'],
  code: `public static class Seq
{
    public static int Ahead(ushort from, ushort to)
    {
        //{
        return unchecked((⟦ushort⟧)(⟦to - from⟧));
        //}
    }

    public static bool IsNewer(ushort a, ushort b)
    {
        //{
        int d = Ahead(⟦b, a⟧);
        return d ⟦!= 0⟧ && d ⟦< 32768⟧;
        //}
    }
}`,
  tests: [
    ['세 칸 앞', 'Seq.Ahead(10, 13)', '3'],
    ['0을 넘어가는 네 칸', 'Seq.Ahead(65534, 2)', '4'],
    ['뒤에 있는 번호까지는 거의 한 바퀴', 'Seq.Ahead(13, 10)', '65533'],
    ['바로 다음 번호', 'Seq.IsNewer(101, 100) + "/" + Seq.IsNewer(100, 101)', '"True/False"'],
    ['한 바퀴 돈 직후', 'Seq.IsNewer(0, 65535) + "/" + Seq.IsNewer(65535, 0)', '"True/False"'],
    ['같은 번호와 반 바퀴', 'Seq.IsNewer(5, 5) + "/" + Seq.IsNewer(32768, 0) + "/" + Seq.IsNewer(0, 32768) + "/" + Seq.IsNewer(32767, 0)', '"False/False/False/True"'],
  ] }),

d('b8-ack-window', 'net', 3, '최근 64개 번호를 받았는지 비트로 기억하기', '`ulong` 하나(`mask`)로 최근 64개 패킷을 받았는지 기억합니다(이 64칸을 창이라고 부릅니다). `mask`의 n번 비트가 1이면 "가장 새 번호에서 n칸 전 번호를 받았다"는 뜻입니다(0번 비트는 가장 새 번호 자신).\n- `Advance(mask, shift)`: 가장 새 번호가 `shift`칸(1 이상) 앞으로 갔을 때의 새 `mask`를 돌려줍니다. 모든 비트를 `shift`만큼 왼쪽으로 밀고 0번 비트를 1로 만듭니다. `shift`가 `Size`(64) 이상이면 예전 기록은 모두 지워져 0번 비트만 남습니다.\n- `TryMark(ref mask, behind)`: 가장 새 번호보다 `behind`칸(0 이상) 뒤의 번호를 받았을 때 부릅니다. `behind`가 64 이상이면 `false`이고 `mask`는 그대로입니다. 그 비트가 이미 1이면 `false`입니다. 아니면 그 비트를 1로 만들고 `true`를 돌려줍니다.', {
  bridge: 't8-debug-sequence-wraparound',
  warm: [['C#에서 `ulong x = 1;`일 때 `x << 64`의 값은?', '`1`', '`0`', '예외가 난다', 'C#은 `ulong`을 밀 때 미는 칸 수의 아래 6비트만 씁니다. 64는 0칸으로 처리되므로 64칸 이상은 직접 0으로 만들어야 합니다.']],
  steps: ['`shift`가 64 이상이면 `mask`를 0으로 만들고, 아니면 왼쪽으로 민다', '0번 비트를 켠다', '`behind`가 64 이상이면 실패', '그 자리 비트가 이미 켜져 있으면 실패', '비트를 켜고 성공'],
  code: `public static class AckWindow
{
    public const int Size = 64;

    public static ulong Advance(ulong mask, int shift)
    {
        //{
        if (shift ⟦>= Size⟧) mask = 0UL;
        else mask ⟦<<=⟧ shift;
        return mask ⟦| 1UL⟧;
        //}
    }

    public static bool TryMark(ref ulong mask, int behind)
    {
        //{
        if (behind >= Size) return false;
        ulong bit = ⟦1UL << behind⟧;
        if ((mask ⟦&⟧ bit) != 0) return false;
        mask |= bit;
        return true;
        //}
    }
}`,
  tests: [
    ['세 칸 앞으로', 'AckWindow.Advance(5UL, 3)', '41UL'],
    ['정확히 64칸 앞으로', 'AckWindow.Advance(ulong.MaxValue, 64)', '1UL'],
    ['64칸보다 멀리', 'AckWindow.Advance(1UL, 70)', '1UL'],
    ['처음 받은 번호와 중복', 'ulong m = 1UL; bool a = AckWindow.TryMark(ref m, 3); bool b = AckWindow.TryMark(ref m, 3); return Eq(a + "/" + b + "/" + m, "True/False/9");'],
    ['창의 마지막 칸', 'ulong m = 0UL; bool a = AckWindow.TryMark(ref m, 63); return Eq(a + "/" + m, "True/9223372036854775808");'],
    ['창 밖의 번호', 'ulong m = 0UL; bool a = AckWindow.TryMark(ref m, 64); return Eq(a + "/" + m, "False/0");'],
  ] }),

/* ---------- 예측과 재조정 ---------- */
d('b8-drop-acked', 'cs-collection', 2, '서버가 처리한 입력을 보관 목록에서 빼기', '`pending`에는 서버로 보냈지만 아직 처리됐다는 답을 받지 못한 입력의 번호가 작은 것부터 들어 있습니다. 서버가 "`lastProcessed`번까지 처리했다"고 알려 왔을 때, 번호가 `lastProcessed` **이하**인 것을 모두 지우는 `DropAcked`를 만드세요. 남은 번호의 순서는 그대로입니다. 지울 것이 없으면 아무것도 바꾸지 않습니다.', {
  bridge: 't8-impl-prediction-reconcile-1d',
  warm: [['서버가 "3번까지 처리했다"고 알려 왔습니다. 3번 입력은?', '지운다. 서버가 보낸 위치에 이미 반영돼 있다', '남긴다. 한 번 더 적용해야 한다', '3번만 남기고 나머지를 지운다', '남겨 두면 서버 위치 위에 3번을 한 번 더 적용해 한 걸음 더 나가게 됩니다.']],
  steps: ['앞에서부터 `lastProcessed` 이하인 번호가 몇 개인지 센다', '그 개수만큼 앞에서 한 번에 지운다'],
  code: `public static class Predict
{
    public static void DropAcked(List<int> pending, int lastProcessed)
    {
        //{
        int n = 0;
        while (⟦n < pending.Count⟧ && pending[n] ⟦<=⟧ lastProcessed) n++;
        pending.⟦RemoveRange⟧(⟦0, n⟧);
        //}
    }
}`,
  tests: [
    ['앞의 세 개가 처리됨', 'var p = new List<int> { 1, 2, 3, 4, 5 }; Predict.DropAcked(p, 3); return Eq(p, new List<int> { 4, 5 });'],
    ['아직 아무것도 처리되지 않음', 'var p = new List<int> { 1, 2, 3 }; Predict.DropAcked(p, 0); return Eq(p, new List<int> { 1, 2, 3 });'],
    ['모두 처리됨', 'var p = new List<int> { 7, 8 }; Predict.DropAcked(p, 8); return Eq(p, new List<int>());'],
    ['목록에 없는 번호로 알려 옴', 'var p = new List<int> { 4, 6, 9 }; Predict.DropAcked(p, 5); return Eq(p, new List<int> { 6, 9 });'],
    ['빈 목록', 'var p = new List<int>(); Predict.DropAcked(p, 3); return Eq(p, new List<int>());'],
  ] }),

d('b8-replay-inputs', 'net', 3, '서버 위치에서 남은 입력을 다시 적용하기', '복도는 0~1000이고 한 번의 입력으로 10만큼 움직입니다.\n- `Step(x, dir)`: `x + dir × 10`을 0~1000 범위로 자른 값을 돌려줍니다. `dir`은 -1, 0, 1 중 하나입니다.\n- `Replay(serverX, pendingDirs)`: 서버가 알려 준 위치 `serverX`에서 시작해, 아직 처리되지 않은 입력 `pendingDirs`를 **앞에서부터 하나씩** `Step`으로 적용한 마지막 위치를 돌려줍니다. 목록이 비어 있으면 `serverX`입니다.', {
  bridge: 't8-impl-prediction-reconcile-1d',
  warm: [['위치 995에서 입력 `+1`, `-1`을 차례로 적용하면? (한 번에 10, 벽은 1000)', '`990`', '`995`', '`1000`', '`+1`은 벽에 막혀 1000이 되고, 거기서 `-1`을 적용해 990입니다. 방향을 먼저 다 더하면 995가 나와 틀립니다.']],
  steps: ['`Step`은 움직인 값을 0~1000으로 자른다', '`Replay`는 서버 위치에서 시작한다', '입력을 순서대로 하나씩 `Step`에 넣어 위치를 바꾼다'],
  code: `public static class Predict
{
    public static int Step(int x, int dir)
    {
        //{
        return Math.⟦Clamp⟧(⟦x + dir * 10⟧, 0, 1000);
        //}
    }

    public static int Replay(int serverX, List<int> pendingDirs)
    {
        //{
        int x = serverX;
        foreach (int dir in pendingDirs)
            x = ⟦Step(x, dir)⟧;
        return x;
        //}
    }
}`,
  tests: [
    ['한 걸음', 'Predict.Step(500, 1)', '510'],
    ['벽에 막힘', 'Predict.Step(995, 1) + "/" + Predict.Step(5, -1)', '"1000/0"'],
    ['입력 네 개를 다시 적용', 'Predict.Replay(100, new List<int> { 1, 1, 0, -1 })', '110'],
    ['남은 입력이 없음', 'Predict.Replay(300, new List<int>())', '300'],
    ['오른쪽 벽에 막힌 뒤 되돌아옴', 'Predict.Replay(995, new List<int> { 1, -1 })', '990'],
    ['왼쪽 벽에 막힌 뒤 되돌아옴', 'Predict.Replay(0, new List<int> { -1, -1, 1 })', '10'],
  ] }),

/* ---------- 관심 영역 ---------- */
d('b8-cell-range', 'net', 2, '좌표를 칸 번호로 바꾸고 주변 3×3 안인지 확인하기', '월드를 한 변이 `cellSize`인 정사각형 칸으로 나눕니다.\n- `CellOf(v, cellSize)`: 좌표 `v`의 칸 번호 `floor(v / cellSize)`를 돌려줍니다. 음수도 같은 규칙이라, 칸 크기가 32일 때 -0.01은 -1번 칸입니다. `cellSize`는 0보다 큽니다.\n- `Sees(ax, ay, ex, ey)`: 플레이어의 기준 칸이 (`ax`, `ay`)이고 대상이 칸 (`ex`, `ey`)에 있을 때, 대상이 기준 칸을 둘러싼 3×3칸 안에 있으면 `true`입니다. 가로 칸 차이와 세로 칸 차이가 **둘 다** 1 이하라는 뜻입니다(대각선 칸 포함).', {
  bridge: 't8-impl-aoi-grid-hysteresis',
  warm: [['C#에서 `(int)(-0.5f)`의 값은?', '`0`', '`-1`', '`-0.5`', '`int`로 바꾸면 0 쪽으로 잘립니다. 음수 좌표를 아래 칸으로 보내려면 `MathF.Floor`를 써야 합니다.']],
  steps: ['좌표를 칸 크기로 나눈다', '`MathF.Floor`로 내린 뒤 `int`로 바꾼다', '가로 칸 차이의 절댓값이 1 이하인지 본다', '세로도 같은지 보고 둘 다 맞아야 `true`'],
  code: `public static class Aoi
{
    public static int CellOf(float v, float cellSize)
    {
        //{
        return (int)MathF.⟦Floor⟧(⟦v / cellSize⟧);
        //}
    }

    public static bool Sees(int ax, int ay, int ex, int ey)
    {
        //{
        return Math.Abs(ax - ex) ⟦<= 1⟧ ⟦&&⟧ Math.Abs(⟦ay - ey⟧) <= 1;
        //}
    }
}`,
  tests: [
    ['양수 좌표', 'Aoi.CellOf(40f, 32f)', '1'],
    ['칸의 경계', 'Aoi.CellOf(32f, 32f) + "/" + Aoi.CellOf(31.9f, 32f)', '"1/0"'],
    ['0 바로 아래는 -1번 칸', 'Aoi.CellOf(-0.01f, 32f)', '-1'],
    ['음수 쪽 경계', 'Aoi.CellOf(-32f, 32f) + "/" + Aoi.CellOf(-32.5f, 32f)', '"-1/-2"'],
    ['대각선 칸과 같은 칸은 보임', 'Aoi.Sees(0, 0, 1, 1) + "/" + Aoi.Sees(3, 3, 3, 3) + "/" + Aoi.Sees(-1, -1, 0, 0)', '"True/True/True"'],
    ['두 칸 떨어지면 안 보임', 'Aoi.Sees(0, 0, 2, 0) + "/" + Aoi.Sees(0, 0, 0, -2) + "/" + Aoi.Sees(0, 0, 1, 2)', '"False/False/False"'],
  ] }),

d('b8-anchor-hysteresis', 'net', 3, '경계에서 흔들려도 기준 칸이 바뀌지 않게 하기', '한 줄짜리 월드를 `CellSize`(32) 크기의 칸으로 나눕니다. 좌표 `x`의 칸 번호는 `floor(x / 32)`입니다. 플레이어는 **기준 칸** `anchor`를 기억합니다. 새 위치 `x`를 받아 새 기준 칸을 돌려주는 `UpdateAnchor`를 만드세요.\n- `x`가 기준 칸을 양쪽으로 `Margin`(4)만큼 넓힌 범위 `[anchor × 32 - 4, (anchor + 1) × 32 + 4]` 안에 있으면(양 끝 포함) `anchor`를 그대로 돌려줍니다.\n- 그 밖이면 지금 서 있는 칸 번호를 돌려줍니다. 멀리 떨어져 있어도 한 번에 그 칸으로 바꿉니다.\n\n이렇게 들어올 때와 나갈 때의 기준을 다르게 두어 경계에서 값이 왔다 갔다 하지 않게 하는 방법을 히스테리시스라고 합니다.', {
  bridge: 't8-impl-aoi-grid-hysteresis',
  warm: [['기준 칸이 1(범위 32~64)인 플레이어가 `x = 30`으로 돌아왔습니다. 여유는 4입니다. 기준 칸은?', '`1` 그대로', '`0`으로 바뀐다', '`-1`이 된다', '넓힌 범위는 28~68이고 30은 그 안입니다. 28보다 작아져야 바뀝니다.']],
  steps: ['넓힌 범위의 왼쪽 끝을 구한다', '오른쪽 끝을 구한다', '`x`가 그 안이면(끝 포함) 기준 칸을 그대로 돌려준다', '아니면 지금 서 있는 칸 번호를 `Floor`로 구해 돌려준다'],
  code: `public static class Aoi
{
    public const float CellSize = 32f, Margin = 4f;

    public static int UpdateAnchor(int anchor, float x)
    {
        //{
        float min = anchor * CellSize ⟦- Margin⟧;
        float max = (⟦anchor + 1⟧) * CellSize + Margin;
        if (x ⟦>=⟧ min && x <= max) return ⟦anchor⟧;
        return (int)MathF.Floor(x / CellSize);
        //}
    }
}`,
  tests: [
    ['경계를 조금 넘음', 'Aoi.UpdateAnchor(0, 33f)', '0'],
    ['여유의 끝은 아직 안쪽', 'Aoi.UpdateAnchor(0, 36f) + "/" + Aoi.UpdateAnchor(0, -4f)', '"0/0"'],
    ['여유를 넘으면 바뀜', 'Aoi.UpdateAnchor(0, 36.5f) + "/" + Aoi.UpdateAnchor(0, -4.5f)', '"1/-1"'],
    ['돌아올 때도 여유가 있음', 'Aoi.UpdateAnchor(1, 30f) + "/" + Aoi.UpdateAnchor(1, 27.5f)', '"1/0"'],
    ['멀리 순간이동', 'Aoi.UpdateAnchor(0, 200f)', '6'],
    ['경계에서 왔다 갔다', 'int a = 0; var log = new List<int>(); foreach (float x in new[] { 31f, 37f, 31f, 33f, 27f }) { a = Aoi.UpdateAnchor(a, x); log.Add(a); } return Eq(log, new List<int> { 0, 1, 1, 1, 0 });'],
  ] }),
];
