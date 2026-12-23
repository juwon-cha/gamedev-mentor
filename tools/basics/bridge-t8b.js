'use strict';
/* 중간 단계 문제 2차: 트랙 8(네트워크). 쉬운 첫걸음 7개, 보통 1개, 어려운 것 2개입니다. 형식은 drills.js와 같고, bridge는 이 문제가 준비시키는 실전 문제의 id입니다. */
const d = (id, unit, level, title, task, o) => ({ id, unit, level, title, task, ...o });

module.exports = [
/* ---------- 시계 맞추기 ---------- */
d('b8-time-offset', 'net', 1, '네 개의 시각으로 시계 차이와 왕복 지연 구하기', '클라이언트가 서버에 "지금 몇 시냐"고 묻고 답을 받았습니다. 시각은 모두 ms입니다.\n- `t1`: 클라이언트가 요청을 보낸 시각(클라이언트 시계)\n- `t2`: 서버가 요청을 받은 시각(서버 시계)\n- `t3`: 서버가 답을 보낸 시각(서버 시계)\n- `t4`: 클라이언트가 답을 받은 시각(클라이언트 시계)\n\n두 함수를 만드세요.\n- `Offset`: 서버 시계가 클라이언트 시계보다 얼마나 앞서 있는지의 추정값 `((t2 - t1) + (t3 - t4)) / 2`를 돌려줍니다. 서버 시계가 뒤에 있으면 음수입니다.\n- `RoundTrip`: 왕복 지연 `(t4 - t1) - (t3 - t2)`를 돌려줍니다. 서버 안에서 머문 시간은 뺀 값입니다.', {
  bridge: 't8-tutor-time-sync-offset',
  warm: [['`t1 = 2000`, `t2 = 9030`, `t3 = 9034`, `t4 = 2080`입니다. 왕복 지연은?', '`76`', '`80`', '`7030`', '클라이언트가 기다린 시간은 80이지만, 그중 4는 서버 안에서 머문 시간이라 뺍니다.']],
  steps: ['가는 길의 차이 `t2 - t1`과 오는 길의 차이 `t3 - t4`를 더해 2로 나눈다', '클라이언트가 기다린 시간 `t4 - t1`에서 서버가 쓴 시간 `t3 - t2`를 뺀다'],
  code: `public static class TimeSync
{
    public static double Offset(double t1, double t2, double t3, double t4)
    {
        //{
        return ((⟦t2 - t1⟧) + (⟦t3 - t4⟧)) / ⟦2.0⟧;
        //}
    }

    public static double RoundTrip(double t1, double t2, double t3, double t4)
    {
        //{
        return (⟦t4 - t1⟧) - (⟦t3 - t2⟧);
        //}
    }
}`,
  tests: [
    ['서버 시계가 앞서 있을 때의 차이', 'TimeSync.Offset(2000.0, 9030.0, 9034.0, 2080.0)', '6992.0'],
    ['서버에서 머문 시간은 빼기', 'TimeSync.RoundTrip(2000.0, 9030.0, 9034.0, 2080.0)', '76.0'],
    ['서버 시계가 뒤에 있으면 음수', 'TimeSync.Offset(5000.0, 1020.0, 1030.0, 5050.0)', '-4000.0'],
    ['두 시계가 같을 때', 'TimeSync.Offset(0.0, 30.0, 30.0, 60.0) * 1000.0 + TimeSync.RoundTrip(0.0, 30.0, 30.0, 60.0)', '60.0'],
    ['반 ms 단위의 차이', 'TimeSync.Offset(0.0, 10.0, 11.0, 20.0)', '0.5'],
  ] }),

/* ---------- 비트 단위 쓰기 ---------- */
d('b8-low-mask', 'net', 1, '아래 n비트만 1인 값 만들고, 값이 n비트에 들어가는지 확인하기', '값을 필요한 비트 수만큼만 보내려면 "아래 `bits`개 비트만 1인 값"(마스크)이 필요합니다. `bits`는 1 이상 32 이하로 들어옵니다.\n- `LowMask(bits)`: 아래 `bits`개 비트만 1인 `uint`를 돌려줍니다. 3이면 `0b111`(7)이고, 32이면 모든 비트가 1인 값(4294967295)입니다.\n- `Fits(value, bits)`: `value`가 `bits`비트에 들어가면 `true`입니다. 마스크 밖의 비트가 하나라도 1이면 들어가지 않는 것입니다. 3비트에 7은 들어가고 8은 들어가지 않습니다.', {
  bridge: 't8-impl-bit-packer',
  warm: [['C#에서 `1u << 32`의 값은?', '`1`', '`0`', '`4294967296`', 'C#은 `uint`를 밀 때 미는 칸 수의 아래 5비트만 씁니다. 32는 0칸으로 처리되어 1이 그대로 남습니다. 그래서 32비트는 따로 처리해야 합니다.']],
  steps: ['`bits`가 32이면 `uint.MaxValue`를 돌려준다', '아니면 1을 `bits`만큼 왼쪽으로 민 뒤 1을 뺀다', '`Fits`는 마스크를 뒤집어(`~`) 마스크 밖의 비트만 남기고, 그것이 0인지 본다'],
  code: `public static class BitUtil
{
    public static uint LowMask(int bits)
    {
        //{
        if (bits ⟦>= 32⟧) return uint.⟦MaxValue⟧;
        return (1u ⟦<<⟧ bits) ⟦- 1u⟧;
        //}
    }

    public static bool Fits(uint value, int bits)
    {
        //{
        return (value ⟦& ~⟧LowMask(bits)) ⟦== 0⟧;
        //}
    }
}`,
  tests: [
    ['3비트 마스크', 'BitUtil.LowMask(3)', '7u'],
    ['1비트와 31비트 마스크', 'BitUtil.LowMask(1) + "/" + BitUtil.LowMask(31)', '"1/2147483647"'],
    ['32비트 마스크는 모든 비트가 1', 'BitUtil.LowMask(32)', '4294967295u'],
    ['3비트에 7은 들어가고 8은 안 들어감', 'BitUtil.Fits(7u, 3) + "/" + BitUtil.Fits(8u, 3)', '"True/False"'],
    ['1비트에는 0과 1만', 'BitUtil.Fits(0u, 1) + "/" + BitUtil.Fits(1u, 1) + "/" + BitUtil.Fits(2u, 1)', '"True/True/False"'],
    ['32비트에는 무엇이든 들어감', 'BitUtil.Fits(4294967295u, 32) + "/" + BitUtil.Fits(4294967295u, 31)', '"True/False"'],
  ] }),

/* ---------- TCP 메시지 경계 ---------- */
d('b8-bytes-missing', 'net', 1, '첫 메시지가 다 오려면 몇 바이트가 더 필요한지 세기', 'TCP로 받는 메시지는 `[길이 2바이트][내용]` 모양입니다. 길이는 내용의 바이트 수이고 리틀 엔디언(낮은 바이트가 앞)입니다. TCP는 메시지를 아무 데서나 잘라 전달하므로, 지금까지 받은 것이 메시지 하나에 못 미칠 수 있습니다.\n\n`buf`의 앞 `count`바이트가 지금까지 받은 데이터입니다. `buf`의 그 뒤쪽에는 예전 내용이 남아 있을 수 있으니 읽으면 안 됩니다. **첫 메시지**를 다 받으려면 몇 바이트가 더 와야 하는지 돌려주는 `BytesMissing`을 만드세요.\n- 길이 2바이트도 다 오지 않았으면, 길이를 마저 받는 데 필요한 바이트 수(`2 - count`)를 돌려줍니다.\n- 길이가 다 왔으면 `2 + 길이 - count`를 돌려줍니다.\n- 첫 메시지가 이미 다 왔으면(뒤에 다음 메시지가 붙어 있어도) 0입니다.', {
  bridge: 't8-debug-tcp-stream-framing',
  warm: [['보내는 쪽이 `Send`를 두 번 불러 메시지 두 개를 보냈습니다. 받는 쪽의 `Receive` 한 번에는 무엇이 들어오나요?', '정해져 있지 않다. 메시지 반 개일 수도, 두 개가 붙어서 올 수도 있다', '항상 메시지 정확히 하나', '항상 메시지 두 개가 한꺼번에', 'TCP는 바이트가 순서대로 온다는 것만 지켜 줍니다. 어디서 끊어 전달할지는 정해져 있지 않아서, 받는 쪽이 길이를 보고 직접 나눠야 합니다.']],
  steps: ['받은 것이 2바이트보다 적으면 길이를 마저 받는 데 필요한 수를 돌려준다', '앞의 두 바이트를 합쳐 내용의 길이를 구한다', '메시지 전체 크기(2 + 길이)에서 받은 수를 뺀다', '0보다 작으면 0을 돌려준다'],
  code: `public static class Framing
{
    public const int HeaderSize = 2;

    public static int BytesMissing(byte[] buf, int count)
    {
        //{
        if (count ⟦< HeaderSize⟧) return HeaderSize ⟦- count⟧;
        int len = buf[0] | (buf[1] ⟦<< 8⟧);
        int need = ⟦HeaderSize + len⟧ - count;
        return need > 0 ? need : ⟦0⟧;
        //}
    }
}`,
  tests: [
    ['아무것도 받지 못함', 'Framing.BytesMissing(new byte[8], 0)', '2'],
    ['길이가 반만 옴 (뒤쪽의 옛 내용은 읽지 않음)', 'Framing.BytesMissing(new byte[] { 5, 9, 1, 1, 1, 1, 1 }, 1)', '1'],
    ['길이만 오고 내용은 아직', 'Framing.BytesMissing(new byte[] { 3, 0, 9, 9, 9 }, 2)', '3'],
    ['내용이 한 바이트 모자람', 'Framing.BytesMissing(new byte[] { 3, 0, 9, 9, 9 }, 4)', '1'],
    ['딱 맞게 왔거나 다음 메시지까지 붙어 옴', 'Framing.BytesMissing(new byte[] { 3, 0, 9, 9, 9 }, 5) * 10 + Framing.BytesMissing(new byte[] { 1, 0, 7, 4, 0, 1 }, 6)', '0'],
    ['길이가 256인 메시지와 길이가 0인 메시지', 'Framing.BytesMissing(new byte[] { 0, 1 }, 2) * 10 + Framing.BytesMissing(new byte[] { 0, 0 }, 2)', '2560'],
  ] }),

d('b8-framer', 'net', 3, '잘려서 오는 바이트를 모아 메시지 단위로 꺼내기', 'TCP로 받는 메시지는 `[길이 2바이트][내용]` 모양입니다. 길이는 내용의 바이트 수이고 리틀 엔디언(낮은 바이트가 앞)이며, 0이어도 됩니다(내용이 없는 메시지). 받은 조각 `chunk`를 차례로 넘겨받아 완성된 메시지의 내용을 `output` 끝에 추가하는 `Feed`를 만드세요.\n- 조각의 경계는 메시지의 경계와 아무 상관이 없습니다. 한 조각에 메시지 여러 개가 들어 있을 수도, 길이 2바이트가 두 조각에 나뉘어 올 수도 있습니다. 같은 바이트를 어떻게 잘라 넣든 `output`에 쌓이는 메시지는 같아야 합니다.\n- 아직 완성되지 않은 뒷부분은 `_pending`에 남겨 다음 `Feed`에서 이어 씁니다. 완성되어 꺼낸 메시지의 바이트는 `_pending`에서 지웁니다.\n- 길이가 `MaxPayload`(16)보다 크면 잘못된 데이터입니다. `_broken`을 `true`로 만들고 `_pending`을 비운 뒤 `false`를 돌려줍니다. 그 앞에서 완성된 메시지는 `output`에 들어가 있어야 합니다. 길이가 정확히 16인 메시지는 정상입니다.\n- 한 번 `false`를 돌려준 뒤의 `Feed`는 아무것도 하지 않고 `false`를 돌려줍니다.\n- 그 밖에는 `true`를 돌려줍니다. 완성된 메시지가 하나도 없어도 `true`입니다.', {
  bridge: 't8-debug-tcp-stream-framing',
  warm: [['메시지를 꺼낸 뒤 `_pending`에 다음 메시지의 앞 3바이트가 남았습니다. 어떻게 해야 하나요?', '그대로 두고 다음 `Feed`에서 받은 조각을 그 뒤에 이어 붙인다', '메시지가 안 되니 버린다', '모자란 만큼 0을 채워 메시지로 만든다', '남은 바이트는 다음 메시지의 앞부분입니다. 버리면 그 뒤의 모든 메시지가 어긋납니다.']],
  steps: ['이미 망가진 상태면 바로 `false`', '받은 조각을 `_pending` 뒤에 붙인다', '남은 바이트가 2개 이상인 동안 길이를 읽는다', '길이가 상한을 넘으면 망가진 상태로 바꾸고 `false`, 내용이 다 오지 않았으면 반복을 멈춘다', '내용을 잘라 `output`에 넣고, 반복이 끝나면 꺼낸 만큼 `_pending` 앞에서 지운다'],
  code: `public sealed class Framer
{
    public const int MaxPayload = 16;
    private readonly List<byte> _pending = new List<byte>();
    private bool _broken;

    // 아직 메시지가 되지 못하고 남아 있는 바이트 수
    public int PendingBytes => _pending.Count;

    public bool Feed(byte[] chunk, List<byte[]> output)
    {
        //{
        if (_broken) return false;
        _pending.⟦AddRange⟧(chunk);
        int pos = 0;
        while (_pending.Count - pos >= 2)
        {
            int len = _pending[pos] | (_pending[pos + 1] << 8);
            if (len ⟦> MaxPayload⟧)
            {
                _broken = true;
                _pending.Clear();
                return false;
            }
            if (_pending.Count - pos - 2 ⟦< len⟧) break;
            output.Add(_pending.GetRange(⟦pos + 2⟧, len).ToArray());
            pos += ⟦2 + len⟧;
        }
        _pending.RemoveRange(0, ⟦pos⟧);
        return true;
        //}
    }
}`,
  extra: `static class __Fr
{
    // 조각들을 차례로 넣고 "Feed 결과들/메시지들/남은 바이트 수"를 글자로 돌려준다
    public static string Run(params byte[][] chunks)
    {
        var f = new Framer(); var o = new List<byte[]>(); string r = "";
        foreach (var c in chunks) r += f.Feed(c, o) ? "T" : "F";
        return r + "/" + string.Join(",", o.Select(m => m.Length == 0 ? "빈" : BitConverter.ToString(m))) + "/" + f.PendingBytes;
    }
}`,
  tests: [
    ['한 조각에 메시지 하나', '__Fr.Run(new byte[] { 2, 0, 0x41, 0x42 })', '"T/41-42/0"'],
    ['한 조각에 메시지 셋 (내용이 없는 것 포함)', '__Fr.Run(new byte[] { 1, 0, 7, 2, 0, 8, 9, 0, 0 })', '"T/07,08-09,빈/0"'],
    ['길이 2바이트가 두 조각에 나뉨', '__Fr.Run(new byte[] { 1, 0, 7, 2 }, new byte[] { 0, 8, 9 })', '"TT/07,08-09/0"'],
    ['한 바이트씩 오고 끝에 미완성이 남음', '__Fr.Run(new byte[] { 2 }, new byte[] { 0 }, new byte[] { 5 }, new byte[] { 6 }, new byte[] { 4 }, new byte[] { 0 }, new byte[] { 1 })', '"TTTTTTT/05-06/3"'],
    ['길이가 정확히 16인 메시지는 정상', 'var f = new Framer(); var o = new List<byte[]>(); var c = new byte[18]; c[0] = 16; bool ok = f.Feed(c, o); return Eq(ok + "/" + o.Count + "/" + (o.Count == 1 ? o[0].Length : -1) + "/" + f.PendingBytes, "True/1/16/0");'],
    ['길이가 17이면 그 뒤로는 계속 실패', '__Fr.Run(new byte[] { 1, 0, 7, 17, 0 }, new byte[] { 1, 0, 9 })', '"FF/07/0"'],
  ] }),

/* ---------- 서버의 이동 검증 ---------- */
d('b8-move-budget', 'net', 1, '움직여도 되는 거리(예산)를 채우고 쓰기', '서버는 플레이어마다 "지금 더 움직여도 되는 거리"를 **예산**으로 기억합니다. 시간이 흐르면 예산이 차고, 움직이면 줄어듭니다.\n- `Refill(budget, elapsedSec)`: 흐른 시간 `elapsedSec`(초, 0 이상)에 `Speed`(초속 6)를 곱한 만큼 예산을 늘립니다. 다만 `MaxBudget`(1.5)을 넘지 않습니다.\n- `Spend(budget, distance)`: 예산에서 움직인 거리 `distance`(0 이상)를 뺍니다. 0 아래로는 내려가지 않습니다.', {
  bridge: 't8-impl-server-move-validation',
  warm: [['예산에 상한이 없으면 어떤 일이 생기나요?', '한참 서 있던 플레이어가 쌓인 예산으로 한 번에 아주 멀리 움직여도 통과한다', '정직한 플레이어가 자꾸 제자리로 끌려간다', '아무 문제도 없다', '서 있는 동안 예산이 끝없이 쌓이면 순간이동도 "허용된 거리"가 됩니다. 그래서 잠깐 분량까지만 쌓이게 합니다.']],
  steps: ['흐른 시간에 속도를 곱해 예산에 더한다', '상한과 견주어 작은 쪽을 돌려준다', '`Spend`는 거리를 뺀 뒤 0과 견주어 큰 쪽을 돌려준다'],
  code: `public static class MoveBudget
{
    public const float Speed = 6f, MaxBudget = 1.5f;

    public static float Refill(float budget, float elapsedSec)
    {
        //{
        float filled = budget ⟦+ elapsedSec * Speed⟧;
        return MathF.⟦Min⟧(filled, ⟦MaxBudget⟧);
        //}
    }

    public static float Spend(float budget, float distance)
    {
        //{
        return MathF.⟦Max⟧(budget ⟦- distance⟧, 0f);
        //}
    }
}`,
  tests: [
    ['0.1초 동안 0.6만큼 참', 'MoveBudget.Refill(0f, 0.1f)', '0.6f'],
    ['상한을 넘지 않음', 'MoveBudget.Refill(1.2f, 0.1f)', '1.5f'],
    ['오래 쉬어도 상한까지만', 'MoveBudget.Refill(0.3f, 10f)', '1.5f'],
    ['시간이 흐르지 않으면 그대로', 'MoveBudget.Refill(0.5f, 0f)', '0.5f'],
    ['움직인 만큼 줄어듦', 'MoveBudget.Spend(1.5f, 0.4f)', '1.1f'],
    ['0 아래로 내려가지 않음', 'MoveBudget.Spend(0.3f, 0.5f)', '0f'],
  ] }),

/* ---------- 지연 보상 ---------- */
d('b8-rewind-target', 'net', 1, '쏜 사람이 보던 순간까지 몇 ms를 되감을지 구하기', '서버는 사격을 판정할 때 다른 플레이어를 "쏜 사람이 화면에서 보던 순간"의 위치로 되돌려 놓고 맞았는지 봅니다. 지금으로부터 몇 ms 전으로 되감을지 돌려주는 `RewindMs`를 만드세요. 값은 모두 ms입니다.\n- `clientInterpMs`는 클라이언트가 알려 준 보간 지연입니다. 보간 지연은 클라이언트가 다른 플레이어를 부드럽게 그리려고 일부러 늦춰 보여 주는 시간입니다. 클라이언트가 보낸 값이라 그대로 믿지 않고, 0 이상 `MaxInterpMs`(100) 이하로 자른 값 `interp`를 씁니다.\n- 되감을 양은 `rttMs + interp`입니다. `rttMs`는 서버가 직접 잰 왕복 지연이고 0 이상입니다.\n- 그 합이 `MaxRewindMs`(250)보다 크면 250을 돌려줍니다. 너무 먼 과거로는 되감지 않습니다.', {
  bridge: 't8-impl-lag-compensation-rewind',
  warm: [['클라이언트가 "내 보간 지연은 5000ms"라고 보냈습니다. 서버는 어떻게 해야 하나요?', '정해 둔 상한으로 자른 뒤 쓴다', '보낸 값 그대로 쓴다', '사격을 무조건 빗나간 것으로 처리한다', '클라이언트가 보낸 숫자는 조작될 수 있습니다. 그대로 믿으면 먼 과거의 위치를 골라 쏠 수 있게 됩니다.']],
  steps: ['보간 지연을 0~100으로 자른다', '왕복 지연에 자른 보간 지연을 더한다', '250과 견주어 작은 쪽을 돌려준다'],
  code: `public static class Rewind
{
    public const int MaxInterpMs = 100, MaxRewindMs = 250;

    public static int RewindMs(int rttMs, int clientInterpMs)
    {
        //{
        int interp = Math.⟦Clamp⟧(clientInterpMs, 0, ⟦MaxInterpMs⟧);
        int total = ⟦rttMs + interp⟧;
        return Math.⟦Min⟧(total, ⟦MaxRewindMs⟧);
        //}
    }
}`,
  tests: [
    ['왕복 60, 보간 40', 'Rewind.RewindMs(60, 40)', '100'],
    ['보간 지연을 900이라고 보내도 100까지만', 'Rewind.RewindMs(60, 900)', '160'],
    ['보간 지연이 음수면 0으로', 'Rewind.RewindMs(60, -500)', '60'],
    ['왕복 지연이 커도 250까지만', 'Rewind.RewindMs(700, 20)', '250'],
    ['합이 250일 때와 249일 때', 'Rewind.RewindMs(150, 100) * 1000 + Rewind.RewindMs(149, 100)', '250249'],
    ['지연이 없으면 되감지 않음', 'Rewind.RewindMs(0, 0)', '0'],
  ] }),

/* ---------- 델타 압축 ---------- */
d('b8-changed-mask', 'net', 1, '바뀐 필드만 비트로 표시하기', '서버는 엔티티의 상태를 매번 다 보내지 않고, 지난번과 **달라진 필드만** 보냅니다. 받는 쪽이 어떤 필드가 들어 있는지 알 수 있게 1바이트짜리 표시(마스크)를 먼저 보냅니다. `before`와 `now`를 견주어 그 마스크를 돌려주는 `ChangedMask`를 만드세요.\n- `X`가 다르면 `FieldX`(1), `Z`가 다르면 `FieldZ`(2), `Hp`가 다르면 `FieldHp`(4) 비트를 켭니다.\n- 여러 필드가 다르면 해당 비트를 모두 켭니다. 다른 것이 없으면 0입니다.', {
  bridge: 't8-impl-delta-compression',
  warm: [['`X`와 `Hp`만 바뀌었습니다. 마스크의 값은? (`FieldX` = 1, `FieldZ` = 2, `FieldHp` = 4)', '`5`', '`2`', '`3`', '1과 4 비트를 켜면 `0b101`, 곧 5입니다. 2는 바뀐 필드의 개수이고, 3은 `X`와 `Z`가 바뀌었을 때의 값입니다.']],
  steps: ['마스크를 0으로 시작한다', '필드마다 두 값을 견주어 다르면 그 필드의 비트를 `|=`로 켠다', '마스크를 돌려준다'],
  code: `public struct Ent
{
    public short X, Z;
    public byte Hp;
    public Ent(short x, short z, byte hp) { X = x; Z = z; Hp = hp; }
}

public static class Delta
{
    public const byte FieldX = 1, FieldZ = 2, FieldHp = 4;

    public static byte ChangedMask(Ent before, Ent now)
    {
        //{
        byte mask = 0;
        if (before.X != now.X) mask ⟦|=⟧ FieldX;
        if (before.Z != now.Z) mask |= ⟦FieldZ⟧;
        if (⟦before.Hp != now.Hp⟧) mask |= FieldHp;
        return ⟦mask⟧;
        //}
    }
}`,
  tests: [
    ['바뀐 것이 없음', '(int)Delta.ChangedMask(new Ent(10, 20, 100), new Ent(10, 20, 100))', '0'],
    ['X만 바뀜', '(int)Delta.ChangedMask(new Ent(10, 20, 100), new Ent(11, 20, 100))', '1'],
    ['Z만 바뀜', '(int)Delta.ChangedMask(new Ent(10, 20, 100), new Ent(10, -20, 100))', '2'],
    ['Hp만 바뀜', '(int)Delta.ChangedMask(new Ent(10, 20, 100), new Ent(10, 20, 99))', '4'],
    ['X와 Hp가 바뀜', '(int)Delta.ChangedMask(new Ent(10, 20, 100), new Ent(0, 20, 0))', '5'],
    ['셋 다 바뀜', '(int)Delta.ChangedMask(new Ent(1, 2, 3), new Ent(3, 1, 2))', '7'],
  ] }),

/* ---------- 락스텝 ---------- */
d('b8-waiting-mask', 'net', 1, '아직 입력을 보내지 않은 플레이어를 비트로 표시하기', '락스텝 방식에서는 모든 플레이어의 입력이 모여야 그 턴을 실행할 수 있습니다. `hasInput[p]`는 플레이어 `p`의 이번 턴 입력이 도착했는지입니다. 플레이어는 1명 이상 31명 이하입니다.\n- `WaitingMask(hasInput)`: 입력이 **아직 오지 않은** 플레이어의 비트를 켠 값을 돌려줍니다. 플레이어 `p`의 비트는 `1 << p`입니다. 모두 왔으면 0입니다.\n- `CanRun(hasInput)`: 모든 플레이어의 입력이 왔으면 `true`입니다.', {
  bridge: 't8-impl-lockstep-turn-manager',
  warm: [['4명 중 3명의 입력만 왔습니다. 이 턴을 실행해도 되나요?', '안 된다. 한 명이라도 빠지면 기기마다 결과가 달라진다', '된다. 과반수가 모였다', '된다. 빠진 입력은 나중에 적용하면 된다', '락스텝은 모든 기기가 같은 입력으로 같은 계산을 해야 맞습니다. 입력이 빠진 채 실행하면 그 기기만 다른 상태가 됩니다.']],
  steps: ['마스크를 0으로 시작한다', '플레이어를 하나씩 돌며 입력이 없으면 `1 << p` 비트를 켠다', '`CanRun`은 마스크가 0인지 본다'],
  code: `public static class Lockstep
{
    public static int WaitingMask(bool[] hasInput)
    {
        //{
        int mask = 0;
        for (int p = 0; p < hasInput.Length; p++)
        {
            if (⟦!hasInput[p]⟧) mask ⟦|=⟧ ⟦1 << p⟧;
        }
        return mask;
        //}
    }

    public static bool CanRun(bool[] hasInput)
    {
        //{
        return WaitingMask(hasInput) ⟦== 0⟧;
        //}
    }
}`,
  tests: [
    ['모두 도착', 'Lockstep.WaitingMask(new[] { true, true, true })', '0'],
    ['0번만 안 옴', 'Lockstep.WaitingMask(new[] { false, true, true })', '1'],
    ['1번과 2번이 안 옴', 'Lockstep.WaitingMask(new[] { true, false, false })', '6'],
    ['다섯 명 모두 안 옴', 'Lockstep.WaitingMask(new bool[5])', '31'],
    ['3번만 안 옴', 'Lockstep.WaitingMask(new[] { true, true, true, false })', '8'],
    ['실행해도 되는지', 'Lockstep.CanRun(new[] { true, true }) + "/" + Lockstep.CanRun(new[] { true, false }) + "/" + Lockstep.CanRun(new[] { true })', '"True/False/True"'],
  ] }),

/* ---------- 지터 버퍼 ---------- */
d('b8-jitter-estimate', 'net', 2, '도착 간격의 흔들림(지터)을 정수로 추정하기', '패킷이 걸린 시간(전송 시간)이 들쭉날쭉한 정도를 **지터**라고 합니다. 소수 없이 계산하려고 지터를 16배 한 정수 `j16`으로 기억합니다. `j16`은 0 이상입니다.\n- `Update(j16, lastTransit, transit)`: 새 패킷의 전송 시간 `transit`을 반영한 새 `j16`을 돌려줍니다. 먼저 직전 패킷과의 차이 `d = |transit - lastTransit|`를 구하고, `j16 + d - ((j16 + 8) >> 4)`를 돌려줍니다. `>> 4`는 16으로 나누고 소수를 버리는 것이고, 8을 먼저 더하는 것은 반올림하기 위해서입니다.\n- `TargetDelay(j16, minDelayMs, maxDelayMs)`: 지터(ms)는 `j16 >> 4`입니다. 그 3배를 `minDelayMs` 이상 `maxDelayMs` 이하로 자른 값을 돌려줍니다. `minDelayMs`는 `maxDelayMs` 이하로 들어옵니다.', {
  bridge: 't8-impl-jitter-buffer',
  warm: [['전송 시간이 100, 110, 100, 110으로 번갈아 나옵니다. 차이 `d`는 매번 얼마인가요?', '매번 `10`', '`10`, `-10`, `10`', '평균이 105이니 `5`', '빨라졌든 느려졌든 흔들린 크기만 봅니다. 그래서 절댓값을 씁니다.']],
  steps: ['두 전송 시간의 차이를 절댓값으로 구한다', '`j16`에 그 차이를 더하고, 8을 더해 16으로 나눈 값을 뺀다', '`TargetDelay`는 `j16`을 16으로 나눠 ms로 바꾼다', '3을 곱한 뒤 최소와 최대 사이로 자른다'],
  code: `public static class Jitter
{
    public static int Update(int j16, int lastTransit, int transit)
    {
        //{
        int d = Math.⟦Abs⟧(transit - lastTransit);
        return j16 + d - ((j16 ⟦+ 8⟧) ⟦>> 4⟧);
        //}
    }

    public static int TargetDelay(int j16, int minDelayMs, int maxDelayMs)
    {
        //{
        int jitterMs = ⟦j16 >> 4⟧;
        return Math.Clamp(⟦3 * jitterMs⟧, minDelayMs, maxDelayMs);
        //}
    }
}`,
  tests: [
    ['처음 흔들림', 'Jitter.Update(0, 100, 110)', '10'],
    ['빨라져도 크기만 봄', 'Jitter.Update(0, 110, 100)', '10'],
    ['흔들림이 없으면 조금씩 줄어듦', 'Jitter.Update(160, 50, 50)', '150'],
    ['반올림해서 뺌', 'Jitter.Update(8, 0, 0) * 10 + Jitter.Update(7, 0, 0)', '77'],
    ['번갈아 흔들리는 네 패킷', 'int j = 0, last = 100; foreach (int t in new[] { 110, 100, 110 }) { j = Jitter.Update(j, last, t); last = t; } return Eq(j, 28);'],
    ['목표 지연은 지터(ms)의 3배를 자른 값', 'Jitter.TargetDelay(160, 20, 100) + "/" + Jitter.TargetDelay(170, 20, 100) + "/" + Jitter.TargetDelay(16, 20, 100) + "/" + Jitter.TargetDelay(1600, 20, 100)', '"30/30/20/100"'],
  ] }),

/* ---------- 순서 보장 ---------- */
d('b8-ordered-inbox', 'cs-collection', 3, '뒤죽박죽 도착한 메시지를 번호 순서대로 넘기기', 'UDP로 보낸 메시지는 순서가 바뀌거나 두 번 도착할 수 있습니다. 메시지마다 번호가 붙어 있을 때, 번호 순서대로 빠짐없이 한 번씩만 넘겨주는 `Receive`를 만드세요. `_next`는 다음에 넘겨줄 차례인 번호이고, `_held`는 차례를 기다리는 메시지를 번호로 찾을 수 있게 담아 둔 곳입니다. 번호는 `int`이고 한 바퀴 도는 경우는 다루지 않습니다.\n\n`Receive(seq, message, delivered)`는 위에서부터 차례로 확인합니다.\n- `seq`가 `_next`보다 작으면(이미 넘겨준 번호) 아무것도 바꾸지 않고 `false`입니다.\n- `seq`가 `_next + Window`(8) 이상이면(너무 먼 번호) 아무것도 바꾸지 않고 `false`입니다.\n- `seq`가 이미 `_held`에 있으면 처음 받은 내용을 그대로 두고 `false`입니다.\n- 그 밖에는 `_held`에 담습니다. 그런 다음 `_next`번이 `_held`에 있는 동안, 그 메시지를 `delivered` 끝에 추가하고 `_held`에서 지우고 `_next`를 1 늘리기를 되풀이합니다. 마지막으로 `true`를 돌려줍니다.', {
  bridge: 't8-impl-reliable-ordered',
  warm: [['다음 차례가 5번인데 6번과 7번이 먼저 도착했습니다. 어떻게 해야 하나요?', '6번과 7번을 담아 두고, 5번이 오면 5, 6, 7을 차례로 넘긴다', '온 순서대로 6번과 7번을 바로 넘긴다', '6번과 7번을 버리고 다시 보내 주기를 기다린다', '순서를 지켜야 하므로 먼저 넘길 수 없고, 버리면 다시 받아야 해서 느려집니다. 담아 두었다가 빈 번호가 채워지면 이어서 넘깁니다.']],
  steps: ['이미 넘겨준 번호와 너무 먼 번호를 걸러 낸다', '이미 담아 둔 번호도 걸러 낸다', '`_held`에 담는다', '`_next`번이 `_held`에 있는 동안 꺼내 넘기고 `_next`를 늘린다', '`true`를 돌려준다'],
  code: `public sealed class OrderedInbox
{
    public const int Window = 8;
    private readonly Dictionary<int, string> _held = new Dictionary<int, string>();
    private int _next;

    public OrderedInbox(int firstSeq) { _next = firstSeq; }

    public int Next => _next;              // 다음에 넘겨줄 번호
    public int HeldCount => _held.Count;   // 차례를 기다리는 메시지 수

    public bool Receive(int seq, string message, List<string> delivered)
    {
        //{
        if (seq ⟦< _next⟧ || seq ⟦>= _next + Window⟧) return false;
        if (_held.⟦ContainsKey⟧(seq)) return false;
        _held[seq] = message;
        while (_held.TryGetValue(⟦_next⟧, out string m))
        {
            delivered.Add(m);
            _held.⟦Remove⟧(_next);
            _next++;
        }
        return true;
        //}
    }
}`,
  extra: `static class __Ib
{
    // 번호들을 차례로 받게 하고 "Receive 결과들/넘겨준 메시지들/다음 번호/기다리는 수"를 글자로 돌려준다
    public static string Run(int first, params int[] seqs)
    {
        var b = new OrderedInbox(first); var d = new List<string>(); string r = "";
        foreach (int s in seqs) r += b.Receive(s, "m" + s, d) ? "T" : "F";
        return r + "/" + string.Join(",", d) + "/" + b.Next + "/" + b.HeldCount;
    }
}`,
  tests: [
    ['순서대로 도착', '__Ib.Run(0, 0, 1, 2)', '"TTT/m0,m1,m2/3/0"'],
    ['앞 번호가 가장 늦게 도착', '__Ib.Run(5, 6, 7, 5)', '"TTT/m5,m6,m7/8/0"'],
    ['빈 번호 뒤의 메시지는 기다림', '__Ib.Run(0, 0, 2, 3)', '"TTT/m0/1/2"'],
    ['두 번 도착한 메시지', '__Ib.Run(0, 0, 0, 2, 2, 1, 1)', '"TFTFTF/m0,m1,m2/3/0"'],
    ['너무 먼 번호는 받지 않음', '__Ib.Run(0, 7, 8, 100)', '"TFF//0/1"'],
    ['같은 번호는 처음 받은 내용을 유지', 'var b = new OrderedInbox(0); var d = new List<string>(); b.Receive(1, "처음", d); b.Receive(1, "나중", d); b.Receive(0, "앞", d); return Eq(string.Join(",", d), "앞,처음");'],
  ] }),
];
