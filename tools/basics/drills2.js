'use strict';
/* 단계별 코딩 원본 2. 형식은 drills.js와 같고, lang: 'cpp'이면 C++17로 채점합니다. */
const d = (id, unit, level, title, task, o) => ({ id, unit, level, title, task, ...o });
module.exports = [
/* ---------- 입력과 시간 ---------- */
d('deadzone', 'input', 2, '스틱 데드존 만들기', '스틱 값의 크기 `x`(0~1)가 `dead` 이하면 0입니다. 넘으면 `dead`~1을 0~1로 다시 펴세요. `dead`는 0 이상 1 미만입니다.', {
  warm: [['데드존이 0.2일 때 값 0.6은 얼마가 되나요?', '`0.5`', '`0.6`', '`0.4`', '(0.6 - 0.2) ÷ (1 - 0.2) = 0.5입니다.']],
  steps: ['데드존 이하면 0', '데드존을 빼고 남은 범위로 나눈다', '1을 넘지 않게 막는다'],
  code: `public static class Stick
{
    public static float ApplyDeadzone(float x, float dead)
    {
        //{
        if (x ⟦<= dead⟧) return 0f;
        float v = (x ⟦- dead⟧) / ⟦(1f - dead)⟧;
        return MathF.Min(v, ⟦1f⟧);
        //}
    }
}`,
  tests: [['데드존 안', 'Stick.ApplyDeadzone(0.1f, 0.2f)', '0f'], ['중간', 'Stick.ApplyDeadzone(0.6f, 0.2f)', '0.5f'], ['끝까지', 'Stick.ApplyDeadzone(1f, 0.2f)', '1f'], ['막 넘었을 때 부드럽게', 'Stick.ApplyDeadzone(0.21f, 0.2f)', '0.0125f']] }),

d('input-buffer', 'input', 2, '조금 일찍 누른 점프 기억하기', '`Press`를 부르면 `window`초 동안 입력을 기억합니다. `Tick`은 남은 시간을 줄입니다. `TryConsume`은 기억한 입력이 있으면 지우고 `true`, 없으면 `false`를 돌려줍니다.', {
  warm: [['한 번 누른 입력으로 점프한 뒤 기억을 지우지 않으면?', '한 번 눌렀는데 두 번 점프할 수 있다', '점프하지 않는다', '항상 정확히 한 번만 점프한다', '쓴 입력은 바로 지워야 합니다.']],
  steps: ['`Press`: 남은 시간을 채운다', '`Tick`: 시간을 줄인다', '`TryConsume`: 남은 시간이 0 이하면 `false`', '있으면 0으로 만들고 `true`'],
  code: `public class InputBuffer
{
    private readonly float window;
    private float left;
    public InputBuffer(float window) { this.window = window; }

    public void Press()
    {
        //{
        left = ⟦window⟧;
        //}
    }

    public void Tick(float dt)
    {
        //{
        left ⟦-= dt⟧;
        //}
    }

    public bool TryConsume()
    {
        //{
        if (left ⟦<= 0f⟧) return false;
        left = ⟦0f⟧;
        return true;
        //}
    }
}`,
  tests: [['바로 쓰기', 'var b = new InputBuffer(0.1f); b.Press(); return Eq(b.TryConsume(), true);'], ['조금 뒤에도 가능', 'var b = new InputBuffer(0.1f); b.Press(); b.Tick(0.05f); return Eq(b.TryConsume(), true);'], ['늦으면 사라짐', 'var b = new InputBuffer(0.1f); b.Press(); b.Tick(0.2f); return Eq(b.TryConsume(), false);'], ['한 번만', 'var b = new InputBuffer(0.1f); b.Press(); b.TryConsume(); return Eq(b.TryConsume(), false);'], ['누른 적 없음', 'return Eq(new InputBuffer(0.1f).TryConsume(), false);']] }),

d('repeat-timer', 'unity-loop', 2, '일정한 간격으로 정확히 실행하기', '`Tick`은 지난 시간을 모아 `interval`마다 한 번씩, 이번에 몇 번 실행해야 하는지 돌려줍니다. 남은 시간은 다음으로 넘깁니다. `interval`은 0보다 큽니다.', {
  warm: [['간격 0.5초, 이번에 1.2초가 지났다면 몇 번 실행하고 얼마가 남나요?', '2번, 0.2초', '1번, 0.7초', '2번, 0초', '남은 0.2초를 버리면 실행이 점점 늦어집니다.']],
  steps: ['지난 시간을 더한다', '모인 시간이 간격 이상인 동안 간격을 빼고 횟수를 늘린다', '횟수를 돌려준다'],
  code: `public class RepeatTimer
{
    private readonly float interval;
    private float stored;
    public RepeatTimer(float interval) { this.interval = interval; }

    public int Tick(float dt)
    {
        //{
        stored ⟦+= dt⟧;
        int count = 0;
        ⟦while⟧ (stored >= interval)
        {
            stored ⟦-= interval⟧;
            count++;
        }
        return ⟦count⟧;
        //}
    }
}`,
  unity: '`FixedUpdate`가 한 프레임에 여러 번 불리는 원리와 같습니다.',
  tests: [['아직', 'return Eq(new RepeatTimer(0.5f).Tick(0.25f), 0);'], ['모아서 한 번', 'var t = new RepeatTimer(0.5f); t.Tick(0.25f); return Eq(t.Tick(0.25f), 1);'], ['한꺼번에 여러 번', 'return Eq(new RepeatTimer(0.5f).Tick(1.25f), 2);'], ['남은 시간을 넘긴다', 'var t = new RepeatTimer(0.5f); t.Tick(1.25f); return Eq(t.Tick(0.25f), 1);']] }),

d('hold-charge', 'input', 1, '누르고 있으면 차오르는 힘', '누른 시간 `held`가 `full`초일 때 1이 되는 충전량(0~1)을 구하세요. `full`은 0보다 큽니다.', {
  warm: [['2초에 가득 찰 때 0.5초를 누르면?', '`0.25`', '`0.5`', '`4`', '0.5 ÷ 2입니다.']],
  steps: ['누른 시간을 전체 시간으로 나눈다', '0~1로 제한한다'],
  code: `public static class Charge
{
    public static float Ratio(float held, float full)
    {
        //{
        return Math.⟦Clamp⟧(⟦held / full⟧, 0f, ⟦1f⟧);
        //}
    }
}`,
  tests: [['조금', 'Charge.Ratio(0.5f, 2f)', '0.25f'], ['가득', 'Charge.Ratio(2f, 2f)', '1f'], ['넘침', 'Charge.Ratio(9f, 2f)', '1f'], ['안 누름', 'Charge.Ratio(0f, 2f)', '0f']] }),

/* ---------- 저장과 테스트 ---------- */
d('parse-line', 'save', 2, '저장 파일 한 줄을 안전하게 읽기', '`"hp=30"` 같은 줄에서 이름과 숫자를 꺼내세요. `=`이 없거나 숫자가 아니면 `false`를 돌려줍니다. 이름은 첫 `=` 앞부분입니다.', {
  warm: [['깨질 수 있는 숫자를 읽을 때 쓰는 것은?', '`int.TryParse`', '`int.Parse`', '`(int)문자열`', '예외 대신 성공 여부를 돌려줍니다.']],
  steps: ['`=`의 위치를 찾는다', '없으면 실패', '앞부분을 이름으로 자른다', '뒷부분을 `TryParse`로 읽어 결과를 돌려준다'],
  code: `public static class SaveLine
{
    public static bool TryRead(string line, out string name, out int value)
    {
        name = "";
        value = 0;
        //{
        int at = line.⟦IndexOf⟧('=');
        if (at ⟦< 0⟧) return false;
        name = line.Substring(0, ⟦at⟧);
        return int.⟦TryParse⟧(line.Substring(at ⟦+ 1⟧), out value);
        //}
    }
}`,
  tests: [['숫자', 'SaveLine.TryRead("hp=30", out _, out int v); return Eq(v, 30);'], ['이름', 'SaveLine.TryRead("hp=30", out string n, out _); return Eq(n, "hp");'], ['= 없음', 'return Eq(SaveLine.TryRead("hp30", out _, out _), false);'], ['숫자가 아님', 'return Eq(SaveLine.TryRead("hp=abc", out _, out _), false);'], ['음수', 'SaveLine.TryRead("x=-5", out _, out int v); return Eq(v, -5);']] }),

d('migrate', 'save', 3, '옛 저장 파일을 새 형식으로 올리기', '저장 데이터를 한 버전씩 올려 버전 3으로 만드세요. 1→2에서는 골드 단위가 바뀌어 `Gold`에 100을 곱하고, 2→3에서는 새로 생긴 `Stamina`를 50으로 채웁니다. 이미 버전 3인 데이터는 아무것도 바꾸지 않습니다.', {
  warm: [['버전 1 파일을 읽으면 어떤 단계를 거치나요?', '1→2 다음 2→3', '1→3만', '2→3만', '단계를 하나씩 두면 새 버전이 생겨도 한 단계만 추가합니다.']],
  steps: ['버전이 1이면 1→2 변환을 하고 버전을 2로 바꾼다', '버전이 2면 2→3 변환을 하고 버전을 3으로 바꾼다', '`else`를 쓰지 않아야 이어서 실행된다'],
  code: `public class SaveData { public int Version; public int Gold; public int Stamina; }

public static class Migration
{
    public static void Upgrade(SaveData s)
    {
        //{
        if (s.Version == 1)
        {
            s.Gold ⟦*= 100⟧;
            s.Version = ⟦2⟧;
        }
        ⟦if⟧ (s.Version == 2)
        {
            s.Stamina = ⟦50⟧;
            s.Version = 3;
        }
        //}
    }
}`,
  tests: [['1에서 골드', 'var s = new SaveData { Version = 1, Gold = 7 }; Migration.Upgrade(s); return Eq(s.Gold, 700);'], ['1에서 스태미나도', 'var s = new SaveData { Version = 1, Gold = 7 }; Migration.Upgrade(s); return Eq(s.Stamina, 50);'], ['2는 골드를 건드리지 않음', 'var s = new SaveData { Version = 2, Gold = 7 }; Migration.Upgrade(s); return Eq(s.Gold, 7);'], ['3은 그대로', 'var s = new SaveData { Version = 3, Stamina = 12 }; Migration.Upgrade(s); return Eq(s.Stamina, 12);'], ['최종 버전', 'var s = new SaveData { Version = 1 }; Migration.Upgrade(s); return Eq(s.Version, 3);']] }),

d('daily-reward', 'test', 2, '테스트할 수 있는 일일 보상', '마지막으로 받은 날 `last`와 지금 `now`를 받아, 날짜가 바뀌었으면 `true`를 돌려주세요. 시각은 보지 않고, 시계를 과거로 돌린 경우는 `false`입니다. 안에서 `DateTime.Now`를 읽지 않습니다.', {
  warm: [['23시 59분에 받고 0시 1분에 다시 오면?', '받을 수 있다', '24시간이 안 돼 못 받는다', '예외가 난다', '이 규칙은 지난 시간이 아니라 날짜로 정합니다.']],
  steps: ['두 값에서 날짜 부분만 꺼낸다', '지금 날짜가 더 뒤인지 비교한다'],
  code: `public static class Daily
{
    public static bool CanClaim(DateTime last, DateTime now)
    {
        //{
        return ⟦now⟧.Date ⟦>⟧ last.⟦Date⟧;
        //}
    }
}`,
  unity: '실제 게임에서는 기기 시계를 바꿀 수 있으므로 서버 시각을 넣습니다.',
  tests: [['같은 날', 'Daily.CanClaim(new DateTime(2026, 1, 1, 9, 0, 0), new DateTime(2026, 1, 1, 23, 0, 0))', 'false'], ['자정을 넘김', 'Daily.CanClaim(new DateTime(2026, 1, 1, 23, 59, 0), new DateTime(2026, 1, 2, 0, 1, 0))', 'true'], ['해가 바뀜', 'Daily.CanClaim(new DateTime(2025, 12, 31), new DateTime(2026, 1, 1))', 'true'], ['시계를 되돌림', 'Daily.CanClaim(new DateTime(2026, 1, 5), new DateTime(2026, 1, 4))', 'false']] }),

d('latest-only', 'async', 2, '늦게 온 응답 버리기', '요청할 때마다 `Begin`이 새 번호를 줍니다. 응답이 왔을 때 `IsLatest(번호)`는 가장 최근 요청의 번호일 때만 `true`입니다.', {
  warm: [['A를 고른 뒤 B를 골랐는데 A의 그림이 나중에 도착했습니다. 어떻게 해야 하나요?', 'A의 응답을 버린다', 'A의 그림을 보여 준다', '둘을 섞는다', '지금 선택된 것은 B입니다.']],
  steps: ['`Begin`: 번호를 1 늘리고 돌려준다', '`IsLatest`: 받은 번호가 지금 번호와 같은지 본다'],
  code: `public class LatestRequest
{
    private int current;

    public int Begin()
    {
        //{
        ⟦current++⟧;
        return ⟦current⟧;
        //}
    }

    public bool IsLatest(int id)
    {
        //{
        return id ⟦== current⟧;
        //}
    }
}`,
  unity: '`int id = req.Begin(); var img = await Load(); if (!req.IsLatest(id)) return;`',
  tests: [['하나면 최신', 'var r = new LatestRequest(); int a = r.Begin(); return Eq(r.IsLatest(a), true);'], ['옛 요청은 버림', 'var r = new LatestRequest(); int a = r.Begin(); r.Begin(); return Eq(r.IsLatest(a), false);'], ['새 요청은 유효', 'var r = new LatestRequest(); r.Begin(); int b = r.Begin(); return Eq(r.IsLatest(b), true);']] }),

/* ---------- 렌더링 파이프라인 ---------- */
d('perspective-divide', 'pipeline', 1, '원근 나누기: 멀수록 작게', '클립 공간 좌표 `clip`(x, y, z, w)을 NDC로 바꾸세요. x, y, z를 각각 w로 나눕니다. w는 0이 아닙니다.', {
  warm: [['x가 같을 때 w가 2배가 되면 화면에서 어떻게 되나요?', '화면 중심까지의 거리가 절반이 된다', '2배 멀어진다', '그대로다', '원근 투영에서 w는 카메라에서의 거리(깊이)를 담습니다.']],
  steps: ['세 성분을 모두 w로 나눈다'],
  code: `public static class Pipe
{
    public static Vector3 ToNdc(Vector4 clip)
    {
        //{
        return new Vector3(clip.X ⟦/⟧ clip.W, ⟦clip.Y / clip.W⟧, ⟦clip.Z / clip.W⟧);
        //}
    }
}`,
  unity: 'GPU가 정점 셰이더 다음에 자동으로 해 줍니다.',
  tests: [['w가 1', 'Pipe.ToNdc(new Vector4(0.5f, -0.5f, 0.2f, 1))', 'new Vector3(0.5f, -0.5f, 0.2f)'], ['멀리', 'Pipe.ToNdc(new Vector4(2, 1, 3, 4))', 'new Vector3(0.5f, 0.25f, 0.75f)'], ['화면 중심', 'Pipe.ToNdc(new Vector4(0, 0, 5, 10))', 'new Vector3(0, 0, 0.5f)']] }),

d('ndc-to-pixel', 'pipeline', 2, 'NDC를 픽셀 좌표로 바꾸기', 'NDC의 x, y(각각 -1~1, 위가 +1)를 픽셀 좌표로 바꾸세요. 화면은 왼쪽 위가 `(0, 0)`이고 아래로 갈수록 y가 커집니다.', {
  warm: [['NDC `(-1, 1)`은 화면의 어디?', '왼쪽 위', '오른쪽 아래', '가운데', 'x -1은 왼쪽, y +1은 위쪽입니다.']],
  steps: ['x를 -1~1에서 0~1로 바꿔 너비를 곱한다', 'y는 0~1로 바꾼 뒤 1에서 빼 뒤집고 높이를 곱한다'],
  code: `public static class Pipe
{
    public static Vector2 ToPixel(Vector2 ndc, int width, int height)
    {
        //{
        float x = (ndc.X * 0.5f ⟦+ 0.5f⟧) * ⟦width⟧;
        float y = (⟦1f⟧ - (ndc.Y * 0.5f + 0.5f)) * ⟦height⟧;
        return new Vector2(x, y);
        //}
    }
}`,
  tests: [['가운데', 'Pipe.ToPixel(Vector2.Zero, 800, 600)', 'new Vector2(400, 300)'], ['왼쪽 위', 'Pipe.ToPixel(new Vector2(-1, 1), 800, 600)', 'new Vector2(0, 0)'], ['오른쪽 아래', 'Pipe.ToPixel(new Vector2(1, -1), 800, 600)', 'new Vector2(800, 600)'], ['위쪽 절반', 'Pipe.ToPixel(new Vector2(0, 0.5f), 800, 600)', 'new Vector2(400, 150)']] }),

d('edge-function', 'pipeline', 2, '점이 선의 어느 쪽에 있나', '선 a→b를 기준으로 점 p의 위치를 나타내는 값 `(b.x - a.x) × (p.y - a.y) - (b.y - a.y) × (p.x - a.x)`를 구하세요. y가 위로 향하는 좌표에서 왼쪽이면 양수입니다.', {
  warm: [['삼각형의 세 변을 a→b, b→c, c→a처럼 한 방향으로 돌 때, 안쪽 점에서 이 값의 부호는?', '모두 같다', '모두 다르다', '항상 0이다', '그래서 래스터화에서 픽셀이 안에 있는지 검사하는 데 씁니다.']],
  steps: ['a에서 b로 가는 차이를 구한다', 'a에서 p로 가는 차이를 구한다', '엇갈려 곱해 뺀다'],
  code: `public static class Raster
{
    public static float Edge(Vector2 a, Vector2 b, Vector2 p)
    {
        //{
        Vector2 ab = ⟦b - a⟧;
        Vector2 ap = ⟦p - a⟧;
        return ab.X * ap.Y - ⟦ab.Y * ap.X⟧;
        //}
    }
}`,
  tests: [['왼쪽', 'Raster.Edge(Vector2.Zero, new Vector2(4, 0), new Vector2(1, 2))', '8f'], ['오른쪽', 'Raster.Edge(Vector2.Zero, new Vector2(4, 0), new Vector2(1, -2))', '-8f'], ['선 위', 'Raster.Edge(new Vector2(1, 1), new Vector2(3, 3), new Vector2(2, 2))', '0f'], ['원점이 아닌 선', 'Raster.Edge(new Vector2(1, 1), new Vector2(1, 3), new Vector2(0, 1))', '2f']] }),

d('raster-count', 'pipeline', 3, '삼각형이 덮는 픽셀 세기', '가로 `width`, 세로 `height` 픽셀인 화면에서 삼각형 a, b, c가 덮는 픽셀 수를 구하세요. x는 `0`~`width - 1`, y는 `0`~`height - 1`인 픽셀만 셉니다. 꼭짓점은 y가 위로 향하는 좌표에서 반시계 방향입니다. 픽셀 `(x, y)`의 중심은 `(x + 0.5, y + 0.5)`이고, 세 변의 값이 모두 0 이상이면(변 위 포함) 덮은 것입니다.', {
  warm: [['픽셀이 덮였는지는 픽셀의 어디를 기준으로 보나요? (기본 설정)', '중심', '왼쪽 위 모서리', '아무 모서리나', '중심이 삼각형 안에 있어야 합니다.']],
  steps: ['모든 픽셀을 두 번의 반복문으로 돈다', '픽셀 중심을 구한다', '세 변의 값을 확인해 모두 0 이상이면 센다'],
  code: `public static class Raster
{
    static float Edge(Vector2 a, Vector2 b, Vector2 p) => (b.X - a.X) * (p.Y - a.Y) - (b.Y - a.Y) * (p.X - a.X);

    public static int Count(Vector2 a, Vector2 b, Vector2 c, int width, int height)
    {
        //{
        int count = 0;
        for (int y = 0; y < ⟦height⟧; y++)
        for (int x = 0; x < width; x++)
        {
            var p = new Vector2(x ⟦+ 0.5f⟧, y + 0.5f);
            if (Edge(a, b, p) >= 0 && Edge(⟦b, c⟧, p) >= 0 && Edge(⟦c, a⟧, p) >= 0)
                count++;
        }
        return count;
        //}
    }
}`,
  unity: '실제 GPU는 맞닿은 두 삼각형이 같은 픽셀을 두 번 칠하지 않도록 변 위의 점에 규칙(top-left rule)을 더합니다.',
  tests: [['직각삼각형', 'Raster.Count(Vector2.Zero, new Vector2(4, 0), new Vector2(0, 4), 4, 4)', '10'], ['화면을 다 덮음', 'Raster.Count(new Vector2(-10, -10), new Vector2(30, -10), new Vector2(-10, 30), 4, 4)', '16'], ['화면 밖', 'Raster.Count(new Vector2(10, 10), new Vector2(12, 10), new Vector2(10, 12), 4, 4)', '0']] }),

d('depth-test', 'pipeline', 2, '깊이 비교: 가까운 것만 남기기', '픽셀 하나에 색을 쓰려고 합니다. 새 깊이가 저장된 깊이보다 **작을 때만** 색과 깊이를 바꾸고 `true`를 돌려주세요. 아니면 그대로 두고 `false`입니다.', {
  warm: [['깊이 비교를 통과했는데 깊이를 저장하지 않으면?', '나중에 그린 뒤쪽 물체가 앞을 덮을 수 있다', '아무 문제 없다', '화면이 멈춘다', '불투명한 물체는 색과 깊이를 함께 써야 합니다.']],
  steps: ['저장된 깊이와 비교한다', '작지 않으면 `false`', '깊이와 색을 모두 바꾸고 `true`'],
  code: `public class Framebuffer
{
    public readonly float[] Depth;
    public readonly int[] Color;

    public Framebuffer(int pixels)
    {
        Depth = new float[pixels];
        Color = new int[pixels];
        Array.Fill(Depth, 1f);
    }

    public bool Write(int i, float depth, int color)
    {
        //{
        if (depth ⟦>=⟧ Depth[i]) return ⟦false⟧;
        ⟦Depth[i]⟧ = depth;
        Color[i] = ⟦color⟧;
        return true;
        //}
    }
}`,
  unity: '여기서는 0이 가깝고 1이 멉니다. 최신 플랫폼의 Unity는 정밀도를 위해 반대로(가까운 쪽이 1) 저장하기도 합니다.',
  tests: [['처음 쓰기', 'var f = new Framebuffer(1); f.Write(0, 0.5f, 7); return Eq(f.Color[0], 7);'], ['뒤쪽은 버림', 'var f = new Framebuffer(1); f.Write(0, 0.5f, 7); f.Write(0, 0.8f, 9); return Eq(f.Color[0], 7);'], ['앞쪽이 덮음', 'var f = new Framebuffer(1); f.Write(0, 0.5f, 7); f.Write(0, 0.2f, 9); return Eq(f.Color[0], 9);'], ['깊이도 저장', 'var f = new Framebuffer(1); f.Write(0, 0.2f, 1); return Eq(f.Write(0, 0.3f, 2), false);'], ['같은 깊이는 버림', 'var f = new Framebuffer(1); f.Write(0, 0.5f, 7); return Eq(f.Write(0, 0.5f, 9), false);']] }),

d('alpha-blend', 'pipeline', 1, '반투명 섞기', '뒤의 색 `dst` 위에 불투명도 `alpha`인 색 `src`를 올린 결과를 구하세요: `src × alpha + dst × (1 - alpha)`', {
  warm: [['반투명 물체를 뒤에서 앞 순서로 그리는 이유는?', '섞는 순서에 따라 결과가 달라지기 때문', '앞이 더 빨라서', '깊이를 저장하려고', '빨간 유리 뒤의 파란 유리와 그 반대는 색이 다릅니다.']],
  steps: ['앞 색에 불투명도를 곱한다', '뒤 색에 나머지를 곱한다', '더한다'],
  code: `public static class Blend
{
    public static Vector3 Over(Vector3 src, float alpha, Vector3 dst)
    {
        //{
        return src * ⟦alpha⟧ + dst * ⟦(1f - alpha)⟧;
        //}
    }
}`,
  unity: 'ShaderLab의 `Blend SrcAlpha OneMinusSrcAlpha`와 같습니다.',
  tests: [['불투명', 'Blend.Over(Vector3.UnitX, 1, Vector3.UnitY)', 'Vector3.UnitX'], ['투명', 'Blend.Over(Vector3.UnitX, 0, Vector3.UnitY)', 'Vector3.UnitY'], ['4분의 1', 'Blend.Over(Vector3.UnitX, 0.25f, Vector3.UnitY)', 'new Vector3(0.25f, 0.75f, 0)'], ['순서가 중요', 'var ab = Blend.Over(Vector3.UnitY, 0.5f, Blend.Over(Vector3.UnitX, 0.5f, Vector3.Zero)); return Eq(ab, new Vector3(0.25f, 0.5f, 0));']] }),

d('dispatch-groups', 'pipeline', 1, '컴퓨트 셰이더 그룹 수 구하기', '`size`개의 픽셀을 그룹당 `group`개씩 처리할 때 필요한 그룹 수를 구하세요. 나누어떨어지지 않으면 올림합니다. 정수 계산만 씁니다.', {
  warm: [['1080을 16씩 나누면 그룹은?', '`68`', '`67`', '`67.5`', '67개로는 마지막 8줄이 처리되지 않습니다.']],
  steps: ['`size`에 `group - 1`을 더한다', '`group`으로 나눈다(소수는 버려짐)'],
  code: `public static class Compute
{
    public static int Groups(int size, int group)
    {
        //{
        return (size ⟦+ group - 1⟧) ⟦/⟧ ⟦group⟧;
        //}
    }
}`,
  tests: [['나누어떨어짐', 'Compute.Groups(1920, 8)', '240'], ['올림', 'Compute.Groups(1080, 16)', '68'], ['1개', 'Compute.Groups(1, 64)', '1'], ['0개', 'Compute.Groups(0, 8)', '0']] }),

/* ---------- 셰이더 계산 심화 ---------- */
d('texel', 'hlsl', 1, 'UV로 텍셀 고르기 (가장 가까운 점)', '`u`(0~1)가 너비 `width`인 텍스처의 몇 번째 텍셀인지 구하세요. 범위를 벗어나면 끝 텍셀로 막습니다.', {
  warm: [['너비 4인 텍스처에서 `u = 0.5`는 몇 번 텍셀?', '`2`', '`1`', '`0.5`', '0.5 × 4 = 2입니다.']],
  steps: ['`u × width`의 소수를 `Floor`로 버린다', '0과 `width - 1` 사이로 막는다'],
  code: `public static class Tex
{
    public static int Nearest(float u, int width)
    {
        //{
        int i = (int)MathF.⟦Floor⟧(u * ⟦width⟧);
        return Math.Clamp(i, ⟦0⟧, ⟦width - 1⟧);
        //}
    }
}`,
  tests: [['처음', 'Tex.Nearest(0f, 4)', '0'], ['가운데', 'Tex.Nearest(0.5f, 4)', '2'], ['끝', 'Tex.Nearest(1f, 4)', '3'], ['벗어남', 'Tex.Nearest(-0.3f, 4)', '0']] }),

d('uv-repeat', 'hlsl', 1, 'UV를 반복시키기 (frac)', 'HLSL의 `frac`처럼 `x`의 소수 부분을 0 이상 1 미만으로 구하세요. 음수도 이어서 반복돼야 합니다: -0.25 → 0.75', {
  warm: [['HLSL `frac(2.3)`은?', '`0.3`', '`2`', '`0.7`', '정수 부분을 뺀 나머지입니다.']],
  steps: ['`Floor`로 아래쪽 정수를 구한다', '원래 값에서 뺀다'],
  code: `public static class Tex
{
    public static float Frac(float x)
    {
        //{
        return ⟦x⟧ - MathF.⟦Floor⟧(⟦x⟧);
        //}
    }
}`,
  tests: [['양수', 'Tex.Frac(2.25f)', '0.25f'], ['정수', 'Tex.Frac(3f)', '0f'], ['음수', 'Tex.Frac(-0.25f)', '0.75f'], ['0', 'Tex.Frac(0f)', '0f']] }),

d('checker', 'hlsl', 2, '셰이더로 체크무늬 그리기', '`uv`를 가로세로 `n`칸으로 나눠 체크무늬를 만드세요. 칸의 가로 번호와 세로 번호의 합이 짝수면 0, 홀수면 1입니다. `uv`는 0 이상입니다.', {
  warm: [['가로 1번, 세로 2번 칸의 값은?', '`1`', '`0`', '`3`', '1 + 2 = 3은 홀수입니다.']],
  steps: ['가로와 세로 칸 번호를 `Floor`로 구한다', '더한 값을 2로 나눈 나머지를 돌려준다'],
  code: `public static class Pattern
{
    public static float Checker(Vector2 uv, float n)
    {
        //{
        float cx = MathF.⟦Floor⟧(uv.X * n);
        float cy = MathF.Floor(⟦uv.Y * n⟧);
        return (⟦cx + cy⟧) % ⟦2f⟧;
        //}
    }
}`,
  unity: 'HLSL: `float2 c = floor(uv * n); return fmod(c.x + c.y, 2);`',
  tests: [['첫 칸', 'Pattern.Checker(new Vector2(0.1f, 0.1f), 4)', '0f'], ['오른쪽 칸', 'Pattern.Checker(new Vector2(0.3f, 0.1f), 4)', '1f'], ['대각선 칸', 'Pattern.Checker(new Vector2(0.3f, 0.3f), 4)', '0f'], ['두 줄 위', 'Pattern.Checker(new Vector2(0.3f, 0.6f), 4)', '1f']] }),

d('dissolve', 'hlsl', 2, '사라지는 효과(디졸브)', '노이즈 값 `noise`가 `amount`보다 작으면 사라집니다. 상태를 돌려주세요: 사라짐 0, 타는 테두리 2, 남음 1. `noise - amount`가 0 이상 `edge` 미만이면 테두리입니다.', {
  warm: [['`amount`를 0에서 1로 올리면?', '점점 더 많이 사라진다', '점점 나타난다', '색만 바뀐다', '기준이 올라가 더 많은 픽셀이 버려집니다.']],
  steps: ['노이즈에서 진행도를 뺀다', '0보다 작으면 사라짐', '`edge`보다 작으면 테두리', '나머지는 남음'],
  code: `public static class Effect
{
    public static int Dissolve(float noise, float amount, float edge)
    {
        //{
        float d = ⟦noise - amount⟧;
        if (d ⟦< 0f⟧) return 0;
        if (d < ⟦edge⟧) return ⟦2⟧;
        return 1;
        //}
    }
}`,
  unity: 'HLSL에서는 `clip(noise - amount);`로 픽셀을 버리고, 테두리 부분에 밝은 색을 더합니다.',
  tests: [['사라짐', 'Effect.Dissolve(0.2f, 0.5f, 0.1f)', '0'], ['테두리', 'Effect.Dissolve(0.55f, 0.5f, 0.1f)', '2'], ['남음', 'Effect.Dissolve(0.9f, 0.5f, 0.1f)', '1'], ['정확히 경계', 'Effect.Dissolve(0.5f, 0.5f, 0.1f)', '2']] }),

d('blinn-specular', 'shader', 3, '반짝이는 하이라이트 (Blinn-Phong)', '표면에서 빛 방향 `toLight`와 카메라 방향 `toCamera`(길이 1)의 가운데 방향을 구해, 노멀과 내적한 값(0 이상)을 `shininess`만큼 거듭제곱하세요. `normal`도 길이가 1이고, 두 방향은 정반대가 아닙니다.', {
  warm: [['`shininess`를 키우면 하이라이트는?', '작고 또렷해진다', '넓고 흐려진다', '사라지지 않고 그대로다', '1보다 작은 값은 거듭제곱할수록 빠르게 작아집니다.']],
  steps: ['두 방향을 더해 정규화한다(하프 벡터)', '노멀과 내적하고 음수는 0으로 막는다', '`shininess`만큼 거듭제곱한다'],
  code: `public static class Shade
{
    public static float Specular(Vector3 normal, Vector3 toLight, Vector3 toCamera, float shininess)
    {
        //{
        Vector3 half = Vector3.Normalize(⟦toLight + toCamera⟧);
        float d = MathF.Max(0f, Vector3.Dot(⟦normal⟧, ⟦half⟧));
        return MathF.⟦Pow⟧(d, ⟦shininess⟧);
        //}
    }
}`,
  tests: [['정면 반사', 'Shade.Specular(Vector3.UnitY, Vector3.UnitY, Vector3.UnitY, 32)', '1f'], ['대칭 방향', 'Shade.Specular(Vector3.UnitY, Vector3.Normalize(new Vector3(1, 1, 0)), Vector3.Normalize(new Vector3(-1, 1, 0)), 50)', '1f'], ['비스듬함', 'Shade.Specular(Vector3.UnitY, Vector3.UnitX, Vector3.UnitY, 2)', '0.5f'], ['뒷면', 'Shade.Specular(-Vector3.UnitY, Vector3.UnitY, Vector3.UnitY, 4)', '0f']] }),

d('fresnel', 'shader', 3, '프레넬: 비스듬할수록 더 반사', 'Schlick 근사식 `f0 + (1 - f0) × (1 - cos)⁵`를 구하세요. `cos`는 노멀과 카메라 방향을 내적한 값이고, 0~1로 제한합니다.', {
  warm: [['표면을 정면에서 볼 때(cos = 1) 결과는?', '`f0`', '`1`', '`0`', '(1 - 1)⁵ = 0이라 f0만 남습니다.']],
  steps: ['`cos`를 제한한다', '`1 - cos`의 5제곱을 구한다', '식에 넣는다'],
  code: `public static class Shade
{
    public static float Fresnel(float cos, float f0)
    {
        //{
        cos = Math.Clamp(cos, 0f, 1f);
        float p = MathF.Pow(⟦1f - cos⟧, ⟦5f⟧);
        return ⟦f0⟧ + (⟦1f - f0⟧) * p;
        //}
    }
}`,
  unity: '물, 유리, 젖은 바닥의 가장자리가 더 밝게 반사되는 이유입니다. PBR 셰이더 안에서도 씁니다.',
  tests: [['정면', 'Shade.Fresnel(1f, 0.04f)', '0.04f'], ['스칠 때', 'Shade.Fresnel(0f, 0.04f)', '1f'], ['중간', 'Shade.Fresnel(0.5f, 0.04f)', '0.07f'], ['넘친 값', 'Shade.Fresnel(1.5f, 0.04f)', '0.04f']] }),

d('tonemap', 'shader', 2, '톤매핑: 너무 밝은 값을 화면에 담기', 'Reinhard 톤매핑 `x / (1 + x)`를 구하세요. `exposure`를 먼저 곱하고, 음수는 0으로 봅니다.', {
  warm: [['밝기가 아주 커지면 결과는?', '1에 가까워진다', '무한히 커진다', '0이 된다', '아무리 밝아도 1을 넘지 않습니다.']],
  steps: ['노출을 곱하고 0보다 작지 않게 막는다', '`x / (1 + x)`를 계산한다'],
  code: `public static class Tone
{
    public static float Reinhard(float x, float exposure)
    {
        //{
        x = MathF.Max(⟦0f⟧, x ⟦* exposure⟧);
        return x / (⟦1f + x⟧);
        //}
    }
}`,
  tests: [['밝기 1', 'Tone.Reinhard(1, 1)', '0.5f'], ['노출 3배', 'Tone.Reinhard(1, 3)', '0.75f'], ['아주 밝음', 'Tone.Reinhard(9999, 1)', '0.9999f'], ['검정', 'Tone.Reinhard(0, 1)', '0f'], ['음수', 'Tone.Reinhard(-2, 1)', '0f']] }),

/* ---------- 네트워크 ---------- */
d('quantize', 'net', 2, '위치를 2바이트로 줄이기', '`min`~`max` 범위의 `value`를 0~65535의 `ushort`로 바꾸는 `Pack`과 되돌리는 `Unpack`을 만드세요. 범위를 벗어난 값은 끝값으로 막고, 반올림합니다.', {
  warm: [['0~100m를 65535칸으로 나누면 한 칸은 약?', '1.5mm', '1.5m', '15cm', '100 ÷ 65535 ≈ 0.0015m입니다.']],
  steps: ['`Pack`: 값을 0~1로 바꾸고 막는다', '65535를 곱해 반올림한다', '`Unpack`: 65535로 나눠 0~1로 되돌린다', '범위에 맞춰 편다'],
  code: `public static class Net
{
    public static ushort Pack(float value, float min, float max)
    {
        //{
        float t = Math.Clamp((value - min) / ⟦(max - min)⟧, 0f, 1f);
        return (ushort)MathF.⟦Round⟧(t * ⟦65535f⟧);
        //}
    }

    public static float Unpack(ushort packed, float min, float max)
    {
        //{
        float t = packed / ⟦65535f⟧;
        return min + ⟦(max - min)⟧ * t;
        //}
    }
}`,
  tests: [['최솟값', '(int)Net.Pack(-50, -50, 50)', '0'], ['최댓값', '(int)Net.Pack(50, -50, 50)', '65535'], ['되돌리기', 'Net.Unpack(Net.Pack(12.34f, -50, 50), -50, 50)', '12.34f'], ['벗어남', 'Net.Unpack(Net.Pack(999, -50, 50), -50, 50)', '50f']] }),

d('snapshot-lerp', 'net', 3, '남의 캐릭터를 부드럽게: 스냅샷 보간', '시각 `t0`에 `p0`, `t1`에 `p1`이었던 캐릭터의 시각 `now` 위치를 구하세요. `now`가 범위를 벗어나면 가까운 끝 위치입니다. `t0 < t1`입니다.', {
  warm: [['1.0초에 0m, 1.1초에 1m였다면 1.05초의 위치는?', '`0.5m`', '`1m`', '`0m`', '딱 가운데 시각입니다.']],
  steps: ['`now`가 두 시각 사이의 어디쯤인지 0~1로 구한다', '0~1로 막는다', '두 위치를 보간한다'],
  code: `public static class Net
{
    public static Vector3 Interpolate(float t0, Vector3 p0, float t1, Vector3 p1, float now)
    {
        //{
        float t = (⟦now - t0⟧) / (⟦t1 - t0⟧);
        t = Math.⟦Clamp⟧(t, 0f, 1f);
        return Vector3.⟦Lerp⟧(p0, p1, t);
        //}
    }
}`,
  tests: [['가운데', 'Net.Interpolate(1f, Vector3.Zero, 2f, new Vector3(4, 0, 0), 1.5f)', 'new Vector3(2, 0, 0)'], ['4분의 1', 'Net.Interpolate(0f, Vector3.Zero, 2f, new Vector3(4, 0, 0), 0.5f)', 'new Vector3(1, 0, 0)'], ['너무 늦음', 'Net.Interpolate(1f, Vector3.Zero, 2f, new Vector3(4, 0, 0), 9f)', 'new Vector3(4, 0, 0)'], ['너무 이름', 'Net.Interpolate(1f, new Vector3(1, 1, 1), 2f, Vector3.Zero, 0f)', 'new Vector3(1, 1, 1)']] }),

/* ---------- C++ ---------- */
d('cpp-ref', 'cpp', 1, 'C++: 참조로 체력 줄이기', '넘겨받은 `hp`를 **직접** `damage`만큼 줄이세요. 0 아래로 내려가지 않습니다.', { lang: 'cpp',
  warm: [['`int hp`로 받으면 부른 쪽의 체력은?', '바뀌지 않는다', '바뀐다', '`nullptr`이 된다', '복사본을 고치기 때문입니다.']],
  steps: ['매개변수가 참조인지 확인한다', '피해만큼 뺀다', '0보다 작으면 0으로 만든다'],
  code: `void ApplyDamage(int⟦&⟧ hp, int damage)
{
    //{
    hp ⟦-= damage⟧;
    if (hp < 0) hp = ⟦0⟧;
    //}
}`,
  tests: [['줄어든다', 'int hp = 100; ApplyDamage(hp, 30); return Eq(hp, 70);'], ['0에서 멈춘다', 'int hp = 5; ApplyDamage(hp, 30); return Eq(hp, 0);'], ['피해 0', 'int hp = 5; ApplyDamage(hp, 0); return Eq(hp, 5);']] }),

d('cpp-pointer', 'cpp', 1, 'C++: 없을 수도 있는 대상 읽기', '`target`이 `nullptr`이면 0, 아니면 그 적의 `hp`를 돌려주세요.', { lang: 'cpp',
  warm: [['`nullptr`을 통해 멤버를 읽으면?', '미정의 동작이다', '항상 0이 나온다', 'C#처럼 반드시 예외가 난다', '대개 프로그램이 멈추지만 보장된 것은 아닙니다.']],
  steps: ['`nullptr`인지 먼저 확인한다', '`->`로 체력을 읽는다'],
  code: `struct Enemy { int hp = 10; };

int HpOf(const Enemy* target)
{
    //{
    if (target == ⟦nullptr⟧) return ⟦0⟧;
    return target⟦->⟧hp;
    //}
}`,
  tests: [['있을 때', 'Enemy e; e.hp = 42; return Eq(HpOf(&e), 42);'], ['없을 때', 'return Eq(HpOf(nullptr), 0);'], ['기본값', 'Enemy e; return Eq(HpOf(&e), 10);']] }),

d('cpp-sum', 'cpp', 1, 'C++: 복사하지 않고 합 구하기', '`values`의 합을 돌려주세요. 목록을 복사하지 말고, 고치지 않는다는 것도 드러내세요.', { lang: 'cpp',
  warm: [['읽기만 할 큰 목록의 매개변수 형태는?', '`const std::vector<int>&`', '`std::vector<int>`', '`int`', '복사를 피하고 실수로 고치는 것도 막습니다.']],
  steps: ['합을 0으로 시작한다', '범위 기반 `for`로 더한다'],
  code: `int Sum(⟦const⟧ std::vector<int>⟦&⟧ values)
{
    //{
    int total = ⟦0⟧;
    for (int v ⟦:⟧ values) total += v;
    return total;
    //}
}`,
  tests: [['세 개', 'return Eq(Sum({ 1, 2, 3 }), 6);'], ['빈 목록', 'return Eq(Sum({}), 0);'], ['음수', 'const std::vector<int> v{ 5, -8 }; return Eq(Sum(v), -3);']] }),

d('cpp-vec3', 'cpp', 2, 'C++: 벡터 연산자 만들기', '`Vec3`의 뺄셈, 숫자 곱셈, 내적을 만드세요.', { lang: 'cpp',
  warm: [['`a - b`가 `a`를 바꾸면 안 되는 이유는?', '수식처럼 읽히는데 원본이 바뀌면 놀라운 버그가 되므로', '컴파일되지 않아서', '더 느려서', '새 값을 만들어 돌려줍니다.']],
  steps: ['성분끼리 빼 새 `Vec3`를 만든다', '성분마다 숫자를 곱한다', '같은 자리끼리 곱해 더한다'],
  code: `struct Vec3 { float x, y, z; };

Vec3 operator-(const Vec3& a, const Vec3& b)
{
    //{
    return { a.x - b.x, ⟦a.y - b.y⟧, ⟦a.z - b.z⟧ };
    //}
}

Vec3 operator*(const Vec3& v, float s)
{
    //{
    return { v.x ⟦* s⟧, v.y * s, v.z * s };
    //}
}

float Dot(const Vec3& a, const Vec3& b)
{
    //{
    return a.x * b.x ⟦+⟧ a.y * b.y + ⟦a.z * b.z⟧;
    //}
}`,
  tests: [['뺄셈', 'Vec3 r = Vec3{5, 7, 9} - Vec3{1, 2, 3}; return Eq(r.x * 100 + r.y * 10 + r.z, 456.0f);'], ['곱셈', 'Vec3 r = Vec3{1, 2, 3} * 2.0f; return Eq(r.x * 100 + r.y * 10 + r.z, 246.0f);'], ['내적', 'return Eq(Dot(Vec3{1, 2, 3}, Vec3{4, 5, 6}), 32.0f);']] }),

d('cpp-erase', 'cpp', 2, 'C++: 죽은 적 지우기', '`hps`에서 0 이하인 값을 모두 지우고 순서는 유지하세요. `std::remove_if`와 `erase`를 함께 씁니다.', { lang: 'cpp',
  warm: [['`std::remove_if`만 부르면 `vector`의 크기는?', '그대로다', '줄어든다', '0이 된다', '남길 것을 앞으로 모으고 새 끝 위치를 알려 줄 뿐입니다. 지우는 것은 `erase`입니다.']],
  steps: ['`remove_if`로 남길 원소를 앞으로 모은다', '돌려받은 위치부터 끝까지 `erase`한다'],
  code: `void RemoveDead(std::vector<int>& hps)
{
    //{
    auto newEnd = std::⟦remove_if⟧(hps.begin(), hps.⟦end⟧(), [](int hp) { return hp ⟦<= 0⟧; });
    hps.⟦erase⟧(newEnd, hps.end());
    //}
}`,
  unity: 'C++20에는 한 줄로 끝나는 `std::erase_if`가 있습니다.',
  tests: [['이어진 0', 'std::vector<int> v{0, 0, 5}; RemoveDead(v); return Eq(v == std::vector<int>{5}, true);'], ['순서 유지', 'std::vector<int> v{3, -1, 1, 0, 2}; RemoveDead(v); return Eq(v == std::vector<int>{3, 1, 2}, true);'], ['모두 살아 있음', 'std::vector<int> v{1, 2}; RemoveDead(v); return Eq((int)v.size(), 2);'], ['빈 목록', 'std::vector<int> v; RemoveDead(v); return Eq((int)v.size(), 0);']] }),

d('cpp-raii', 'cpp-memory', 2, 'C++: 끝나면 저절로 되돌리기 (RAII)', '만들어질 때 `count`를 1 늘리고, 사라질 때 1 줄이는 `ScopedPause`를 만드세요. 지금 게임을 멈춰 두고 있는 곳이 몇 군데인지 세는 데 씁니다. 0이면 아무도 멈추지 않은 상태입니다.', { lang: 'cpp',
  warm: [['함수 중간에 `return`해도 소멸자는?', '불린다', '불리지 않는다', '프로그램 끝에 불린다', '지역 객체는 범위를 벗어나면 항상 정리됩니다.']],
  steps: ['생성자에서 참조를 저장하고 늘린다', '소멸자에서 줄인다'],
  code: `class ScopedPause
{
public:
    explicit ScopedPause(int& count) : count_(⟦count⟧)
    {
        //{
        ⟦++count_⟧;
        //}
    }
    ⟦~⟧ScopedPause()
    {
        //{
        ⟦--count_⟧;
        //}
    }
    ScopedPause(const ScopedPause&) = delete;
    ScopedPause& operator=(const ScopedPause&) = delete;
private:
    int& count_;
};`,
  noThrow: true,
  tests: [['살아 있는 동안', 'int n = 0; ScopedPause p(n); return Eq(n, 1);'], ['범위가 끝나면', 'int n = 0; { ScopedPause p(n); } return Eq(n, 0);'], ['겹쳐도 맞다', 'int n = 0; { ScopedPause a(n); { ScopedPause b(n); } if (n != 1) return Eq(n, 1); } return Eq(n, 0);'], ['예외가 나도', 'int n = 0; try { ScopedPause p(n); throw 1; } catch (int) {} return Eq(n, 0);']] }),

d('cpp-unique', 'cpp-memory', 2, 'C++: 소유권 넘기기', '`MakeEnemy`는 체력이 `hp`인 적을 만들어 돌려주고, `Equip`은 받은 무기를 적에게 넘겨 적이 주인이 되게 하세요.', { lang: 'cpp',
  warm: [['`std::move`한 뒤 원래 `unique_ptr`은?', '비어 있다', '같은 객체를 함께 가리킨다', '객체를 지운다', '주인은 항상 하나입니다.']],
  steps: ['`std::make_unique`로 적을 만든다', '체력을 넣고 돌려준다', '무기를 `std::move`로 적의 멤버에 옮긴다'],
  code: `struct Weapon { int power = 0; };
struct Enemy { int hp = 0; std::unique_ptr<Weapon> weapon; };

std::unique_ptr<Enemy> MakeEnemy(int hp)
{
    //{
    auto e = std::⟦make_unique⟧<Enemy>();
    e->hp = ⟦hp⟧;
    return ⟦e⟧;
    //}
}

void Equip(Enemy& enemy, std::unique_ptr<Weapon> weapon)
{
    //{
    enemy.weapon = std::⟦move⟧(⟦weapon⟧);
    //}
}`,
  tests: [['만들기', 'auto e = MakeEnemy(30); return Eq(e ? e->hp : -1, 30);'], ['무기 넘기기', 'Enemy e; auto w = std::make_unique<Weapon>(); w->power = 9; Equip(e, std::move(w)); return Eq(e.weapon ? e.weapon->power : -1, 9);'], ['원래 쪽은 비어 있음', 'Enemy e; auto w = std::make_unique<Weapon>(); Equip(e, std::move(w)); return Eq(w == nullptr && e.weapon != nullptr, true);']] }),

d('cpp-virtual', 'cpp-memory', 2, 'C++: 기반 클래스로 안전하게 지우기', '`Skill`을 물려받은 `Fireball`을 완성하세요. `Damage()`는 50을 돌려주고, `Skill` 포인터로 지워도 `Fireball`의 소멸자가 불려야 합니다.', { lang: 'cpp',
  warm: [['`override`를 붙이는 이유는?', '함수 모양이 기반 클래스와 다르면 컴파일 오류로 알려 준다', '실행이 빨라진다', '붙이지 않으면 재정의가 안 된다', '`const`를 빠뜨려 새 함수를 만드는 실수를 막아 줍니다.']],
  steps: ['기반 클래스의 소멸자를 가상으로 만든다', '`Damage`를 재정의하고 `override`를 붙인다'],
  code: `struct Skill
{
    ⟦virtual⟧ ~Skill() = default;
    virtual int Damage() const { return 0; }
};

struct Fireball : ⟦public⟧ Skill
{
    static inline int destroyed = 0;
    ~Fireball() { ++destroyed; }
    int Damage() const ⟦override⟧
    {
        //{
        return ⟦50⟧;
        //}
    }
};`,
  tests: [['재정의', 'std::unique_ptr<Skill> s = std::make_unique<Fireball>(); return Eq(s->Damage(), 50);'], ['파생 소멸자', 'int before = Fireball::destroyed; { std::unique_ptr<Skill> s = std::make_unique<Fireball>(); } return Eq(Fireball::destroyed - before, 1);'], ['가상 소멸자', 'return Eq(std::has_virtual_destructor<Skill>::value, true);']] }),
];
