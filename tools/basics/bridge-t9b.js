'use strict';
/* 중간 단계 문제 2차: 트랙 9(그래픽스). 쉬운 첫 단계 7개와 보통 1개, 어려운 것 2개. 형식은 drills.js와 같고, bridge에 이어서 풀 실전 문제 id를 적습니다. */
const d = (id, unit, level, title, task, o) => ({ id, unit, level, title, task, ...o });

/* 테스트용: 살아 있는 파티클 번호를 정렬해 보거나, 번호로 나이를 찾는다 */
const PARTICLE_TEST = `static class ParticleTest
{
    public static List<int> Alive(int[] ids, int count)
    {
        var list = ids.Take(count).ToList();
        list.Sort();
        return list;
    }

    public static float AgeOf(int[] ids, float[] ages, int count, int id)
    {
        for (int i = 0; i < count; i++)
            if (ids[i] == id) return ages[i];
        return -1f;
    }
}`;

module.exports = [
/* ---------- 텍스처 메모리 ---------- */
d('b9-mip-count', 'render', 1, '밉 레벨이 몇 개인지 세기', '가로 `width`, 세로 `height`(둘 다 1 이상)인 텍스처의 밉 레벨이 모두 몇 개인지 세세요. 밉 레벨은 원본을 절반씩 줄여 미리 만들어 둔 작은 텍스처들입니다. 원본이 첫 번째 레벨이고, 다음 레벨은 가로와 세로를 각각 2로 나눈 크기입니다(정수 나눗셈이라 소수는 버립니다). 나눈 값이 1보다 작아지면 1로 둡니다. 1×1이 마지막 레벨입니다. 예: 5×3 → 2×1 → 1×1이므로 3개입니다.', {
  bridge: 't9-impl-texture-memory-estimator',
  warm: [['8×1 텍스처의 밉 레벨은 몇 개일까요?', '4개 (8×1, 4×1, 2×1, 1×1)', '1개 (세로가 이미 1이라 더 줄일 수 없다)', '8개', '가로와 세로 가운데 하나라도 1보다 크면 계속 줄입니다. 이미 1인 쪽은 1로 남습니다.']],
  steps: ['개수를 1로 시작한다(원본)', '가로나 세로가 1보다 큰 동안 반복한다', '가로와 세로를 각각 절반으로 줄이되 1보다 작아지지 않게 한다', '개수를 1 늘린다'],
  code: `public static class Mip
{
    public static int Count(int width, int height)
    {
        //{
        int count = ⟦1⟧;
        while (width > 1 ⟦||⟧ height > 1)
        {
            width = Math.Max(⟦1⟧, width / 2);
            height = Math.Max(1, ⟦height / 2⟧);
            ⟦count++⟧;
        }
        return count;
        //}
    }
}`,
  tests: [
    ['1×1은 한 개', 'Mip.Count(1, 1)', '1'],
    ['2×2는 두 개', 'Mip.Count(2, 2)', '2'],
    ['256×256', 'Mip.Count(256, 256)', '9'],
    ['2의 거듭제곱이 아닌 5×3', 'Mip.Count(5, 3)', '3'],
    ['길쭉한 8×1', 'Mip.Count(8, 1)', '4'],
    ['세로가 더 긴 1×8', 'Mip.Count(1, 8)', '4'],
    ['1920×1080', 'Mip.Count(1920, 1080)', '11'],
  ] }),

d('b9-mip-chain-bytes', 'render', 2, '밉맵까지 더한 텍스처 크기 구하기', '압축하지 않은 텍스처가 밉 레벨을 모두 합쳐 몇 바이트인지 구하세요. 픽셀 하나는 `bytesPerPixel`바이트입니다. 레벨마다 `가로 × 세로 × bytesPerPixel`을 구해 모두 더합니다. 다음 레벨은 가로와 세로를 각각 2로 나눈 크기이고(정수 나눗셈), 나눈 값이 1보다 작아지면 1로 둡니다. 1×1 레벨까지 더하면 끝입니다. `width`와 `height`는 1 이상입니다. 큰 텍스처에서는 `int`의 범위(약 21억)를 넘으므로 곱셈과 합계를 `long`으로 계산합니다.', {
  bridge: 't9-impl-texture-memory-estimator',
  warm: [['`int`인 `width`, `height`, `bytesPerPixel`을 그냥 곱해 `long` 변수에 더하면?', '곱셈이 `int`로 먼저 계산되어 큰 텍스처에서 값이 넘친다', '`long` 변수에 더하므로 항상 안전하다', '컴파일되지 않는다', '`int × int`의 결과는 `int`입니다. 곱하기 전에 하나를 `long`으로 바꿔야 합니다.']],
  steps: ['합계를 `long` 0으로 시작한다', '지금 레벨의 바이트 수를 `long`으로 계산해 더한다', '1×1이면 반복을 끝낸다', '가로와 세로를 절반으로 줄이되 1보다 작아지지 않게 한다'],
  code: `public static class Mip
{
    public static long ChainBytes(int width, int height, int bytesPerPixel)
    {
        //{
        long total = 0;
        while (true)
        {
            total += ⟦(long)width⟧ * height * bytesPerPixel;
            if (width == 1 ⟦&&⟧ height == 1) ⟦break⟧;
            width = Math.Max(1, ⟦width / 2⟧);
            height = Math.Max(1, height / 2);
        }
        return total;
        //}
    }
}`,
  tests: [
    ['1×1은 한 픽셀', 'Mip.ChainBytes(1, 1, 4)', '4L'],
    ['4×4: 16 + 4 + 1 픽셀', 'Mip.ChainBytes(4, 4, 4)', '84L'],
    ['5×3: 15 + 2 + 1 픽셀', 'Mip.ChainBytes(5, 3, 4)', '72L'],
    ['길쭉한 8×1, 픽셀당 1바이트', 'Mip.ChainBytes(8, 1, 1)', '15L'],
    ['세로가 더 긴 2×16: 32 + 8 + 4 + 2 + 1 픽셀', 'Mip.ChainBytes(2, 16, 2)', '94L'],
    ['int 범위를 넘는 32768×32768', 'Mip.ChainBytes(32768, 32768, 4)', '5726623060L'],
  ] }),

/* ---------- 알파 ---------- */
d('b9-premultiply', 'shader', 1, '색에 알파를 미리 곱하기', '색 `c`(X = R, Y = G, Z = B, W = 알파)를 "알파를 미리 곱한" 색으로 바꾸세요. R, G, B에 알파를 곱하고, 알파는 그대로 둡니다. 예: 반투명 초록 `(0, 1, 0, 0.5)` → `(0, 0.5, 0, 0.5)`.', {
  bridge: 't9-impl-alpha-over-blend',
  warm: [['알파를 미리 곱한 색에서 알파가 0이면 R, G, B는?', '모두 0', '원래 색 그대로', '모두 1', 'R, G, B에 0을 곱했으므로 모두 0입니다. 그래서 완전히 투명한 픽셀의 색이 가장자리로 번지지 않습니다.']],
  steps: ['R, G, B에 각각 알파를 곱한다', '알파는 그대로 넣는다'],
  code: `public static class Alpha
{
    public static Vector4 Premultiply(Vector4 c)
    {
        //{
        return new Vector4(c.X * ⟦c.W⟧, ⟦c.Y * c.W⟧, ⟦c.Z * c.W⟧, ⟦c.W⟧);
        //}
    }
}`,
  unity: 'ShaderLab의 `Blend One OneMinusSrcAlpha`가 알파를 미리 곱한 색을 섞을 때 쓰는 설정입니다.',
  tests: [
    ['반투명 초록', 'Alpha.Premultiply(new Vector4(0f, 1f, 0f, 0.5f))', 'new Vector4(0f, 0.5f, 0f, 0.5f)'],
    ['불투명한 색은 그대로', 'Alpha.Premultiply(new Vector4(0.25f, 0.5f, 0.75f, 1f))', 'new Vector4(0.25f, 0.5f, 0.75f, 1f)'],
    ['알파가 0이면 색도 0', 'Alpha.Premultiply(new Vector4(1f, 1f, 1f, 0f))', 'new Vector4(0f, 0f, 0f, 0f)'],
    ['알파에는 알파를 곱하지 않는다', 'Alpha.Premultiply(new Vector4(1f, 0.5f, 0.25f, 0.5f))', 'new Vector4(0.5f, 0.25f, 0.125f, 0.5f)'],
  ] }),

/* ---------- 클립 공간 ---------- */
d('b9-inside-clip', 'pipeline', 1, '클립 좌표가 화면 안인지 검사하기', '클립 공간 좌표 `clip`(x, y, z, w)이 보이는 범위 안이면 `true`를 돌려주세요. 조건은 네 가지를 모두 만족하는 것입니다: `w > 0`, `−w ≤ x ≤ w`, `−w ≤ y ≤ w`, `0 ≤ z ≤ w`. 경계는 안으로 봅니다. 이 문제는 깊이(z)가 0에서 `w`까지인 규약을 씁니다. `w`가 0 이하이면 다른 값과 상관없이 `false`입니다.', {
  bridge: 't9-impl-mvp-clip-ndc-screen',
  warm: [['`w`로 나누기 전에, 클립 좌표에서 범위를 검사하는 까닭은?', '카메라 뒤의 점은 `w`가 0 이하라서, 나누면 부호가 뒤집혀 화면 안의 점처럼 보일 수 있다', '나눗셈이 느려서', '나눈 뒤에는 x와 y를 알 수 없어서', '등 뒤 몬스터의 이름표가 화면 가운데에 뜨는 버그가 이렇게 생깁니다.']],
  steps: ['`w`가 0 이하이면 `false`', 'x가 `-w`보다 작거나 `w`보다 크면 `false`', 'y도 같은 방법으로 검사한다', 'z가 0 이상 `w` 이하인지 돌려준다'],
  code: `public static class Clip
{
    public static bool IsInside(Vector4 clip)
    {
        //{
        float w = clip.W;
        if (w ⟦<=⟧ 0f) return false;
        if (clip.X < ⟦-w⟧ || clip.X > w) return false;
        if (clip.Y < -w || clip.Y > ⟦w⟧) return false;
        return clip.Z >= ⟦0f⟧ && clip.Z <= w;
        //}
    }
}`,
  tests: [
    ['범위 안의 점', 'Clip.IsInside(new Vector4(1f, 1f, 1f, 2f))', 'true'],
    ['오른쪽으로 벗어남', 'Clip.IsInside(new Vector4(3f, 0f, 1f, 2f))', 'false'],
    ['왼쪽으로 벗어남', 'Clip.IsInside(new Vector4(-3f, 0f, 1f, 2f))', 'false'],
    ['위로 벗어남', 'Clip.IsInside(new Vector4(0f, 3f, 1f, 2f))', 'false'],
    ['아래로 벗어남', 'Clip.IsInside(new Vector4(0f, -3f, 1f, 2f))', 'false'],
    ['z가 w보다 크면 밖', 'Clip.IsInside(new Vector4(0f, 0f, 3f, 2f))', 'false'],
    ['경계는 안', 'Clip.IsInside(new Vector4(2f, -2f, 2f, 2f))', 'true'],
    ['z가 음수이면 밖', 'Clip.IsInside(new Vector4(0f, 0f, -0.5f, 2f))', 'false'],
    ['w가 0이면 밖', 'Clip.IsInside(new Vector4(0f, 0f, 0f, 0f))', 'false'],
    ['카메라 뒤(w가 음수)', 'Clip.IsInside(new Vector4(0.5f, 1f, -6f, -5f))', 'false'],
  ] }),

/* ---------- 삼각형 래스터화 ---------- */
d('b9-top-left-edge', 'pipeline', 1, '위쪽 변과 왼쪽 변 가려내기 (top-left 규칙)', '삼각형의 변 `a`→`b`가 "위쪽 변"이나 "왼쪽 변"이면 `true`를 돌려주세요. 화면 좌표는 y가 아래로 갈수록 커지고, 삼각형의 꼭짓점은 화면에서 시계 방향으로 돕니다. `dx = b.X − a.X`, `dy = b.Y − a.Y`로 두면 이렇게 가릅니다. 위쪽 변: `dy`가 0이고 `dx`가 0보다 크다(오른쪽으로 가는 수평한 변). 왼쪽 변: `dy`가 0보다 작다(화면에서 위로 올라가는 변). 그 밖의 변(아래쪽 변, 오른쪽 변)은 `false`입니다.', {
  bridge: 't9-impl-triangle-raster-top-left',
  warm: [['두 삼각형이 변 하나를 함께 쓸 때, 그 변 위에 중심이 놓인 픽셀은 몇 번 그려져야 할까요?', '한 번', '두 번', '그리지 않는다', '두 번 그리면 반투명에서 겹친 줄이 보이고, 그리지 않으면 틈이 생깁니다. 그래서 위쪽·왼쪽 변을 가진 삼각형만 그리도록 약속합니다.']],
  steps: ['`dx`와 `dy`를 구한다', '수평이면서 오른쪽으로 가면 위쪽 변', '위로 올라가면 왼쪽 변', '둘 중 하나이면 `true`'],
  code: `public static class Raster
{
    public static bool IsTopLeft(Vector2 a, Vector2 b)
    {
        //{
        float dx = ⟦b.X - a.X⟧;
        float dy = b.Y - a.Y;
        bool top = dy ⟦==⟧ 0f && dx ⟦>⟧ 0f;
        bool left = dy ⟦<⟧ 0f;
        return top ⟦||⟧ left;
        //}
    }
}`,
  tests: [
    ['오른쪽으로 가는 수평한 변은 위쪽 변', 'Raster.IsTopLeft(new Vector2(0, 0), new Vector2(8, 0))', 'true'],
    ['왼쪽으로 가는 수평한 변은 아래쪽 변', 'Raster.IsTopLeft(new Vector2(8, 8), new Vector2(0, 8))', 'false'],
    ['곧게 올라가는 변은 왼쪽 변', 'Raster.IsTopLeft(new Vector2(0, 8), new Vector2(0, 0))', 'true'],
    ['곧게 내려가는 변은 오른쪽 변', 'Raster.IsTopLeft(new Vector2(8, 0), new Vector2(8, 8))', 'false'],
    ['비스듬히 올라가는 변도 왼쪽 변', 'Raster.IsTopLeft(new Vector2(8, 8), new Vector2(0, 0))', 'true'],
    ['비스듬히 내려가는 변', 'Raster.IsTopLeft(new Vector2(0, 0), new Vector2(8, 8))', 'false'],
  ] }),

d('b9-bary-depth', 'pipeline', 3, '삼각형 안의 한 점에서 깊이 구하기', '삼각형 `v0`, `v1`, `v2`의 꼭짓점 깊이가 `z0`, `z1`, `z2`일 때 점 `p`에서의 깊이를 구하세요. 에지 함수 `Edge(a, b, p) = (b.X − a.X) × (p.Y − a.Y) − (b.Y − a.Y) × (p.X − a.X)`(코드에 주어져 있습니다)를 씁니다.\n\n① `area = Edge(v0, v1, v2)`. 0이면 넓이가 없는 삼각형이므로 `false`입니다.\n② 가중치 세 개를 구합니다: `w0 = Edge(v1, v2, p) ÷ area`, `w1 = Edge(v2, v0, p) ÷ area`, `w2 = Edge(v0, v1, p) ÷ area`. 꼭짓점의 가중치는 그 꼭짓점과 마주 보는 변으로 구한다는 점에 주의하세요.\n③ 가중치가 하나라도 0보다 작으면 `p`가 삼각형 밖이므로 `false`입니다. 가중치가 0이면(변 위) 안으로 봅니다.\n④ 안이면 `z = w0 × z0 + w1 × z1 + w2 × z2`를 넣고 `true`를 돌려줍니다.\n\n`false`일 때 `z`는 0입니다. 꼭짓점이 도는 방향은 어느 쪽이든 될 수 있습니다. `area`로 나누기 때문에 같은 식이 두 방향 모두에서 통합니다.', {
  bridge: 't9-impl-triangle-raster-top-left',
  warm: [['점 `p`가 꼭짓점 `v1`과 같은 자리에 있으면 가중치 `(w0, w1, w2)`는?', '`(0, 1, 0)`', '`(1, 0, 0)`', '`(1/3, 1/3, 1/3)`', '꼭짓점 위에서는 그 꼭짓점의 가중치만 1입니다. 그래서 결과가 그 꼭짓점의 깊이 `z1`이 됩니다. 세 가중치의 합은 항상 1입니다.']],
  steps: ['`z`를 0으로 두고 `area`를 구한다. 0이면 `false`', '마주 보는 변의 에지 함수를 `area`로 나눠 가중치 세 개를 구한다', '하나라도 0보다 작으면 `false`', '가중치로 깊이를 섞어 `z`에 넣고 `true`'],
  code: `public static class Raster
{
    static float Edge(Vector2 a, Vector2 b, Vector2 p) => (b.X - a.X) * (p.Y - a.Y) - (b.Y - a.Y) * (p.X - a.X);

    public static bool TryDepth(Vector2 v0, Vector2 v1, Vector2 v2, float z0, float z1, float z2, Vector2 p, out float z)
    {
        //{
        z = 0f;
        float area = Edge(v0, v1, ⟦v2⟧);
        if (area == 0f) return false;

        float w0 = Edge(⟦v1, v2⟧, p) / area;
        float w1 = Edge(⟦v2, v0⟧, p) / area;
        float w2 = Edge(v0, v1, p) / ⟦area⟧;
        if (w0 ⟦<⟧ 0f || w1 < 0f || w2 < 0f) return false;

        z = w0 * z0 + w1 * z1 + w2 * z2;
        return true;
        //}
    }
}`,
  tests: [
    ['안쪽 점', 'bool ok = Raster.TryDepth(new Vector2(0, 0), new Vector2(8, 0), new Vector2(0, 8), 0f, 1f, 2f, new Vector2(2, 2), out float z); return Eq(ok, true) ?? Eq(z, 0.75f);'],
    ['꼭짓점에서는 그 꼭짓점의 깊이', 'bool ok = Raster.TryDepth(new Vector2(0, 0), new Vector2(8, 0), new Vector2(0, 8), 0f, 1f, 2f, new Vector2(8, 0), out float z); return Eq(ok, true) ?? Eq(z, 1f);'],
    ['변 위의 점은 안', 'bool ok = Raster.TryDepth(new Vector2(0, 0), new Vector2(8, 0), new Vector2(0, 8), 0f, 1f, 2f, new Vector2(4, 4), out float z); return Eq(ok, true) ?? Eq(z, 1.5f);'],
    ['밖의 점은 false와 0', 'bool ok = Raster.TryDepth(new Vector2(0, 0), new Vector2(8, 0), new Vector2(0, 8), 0f, 1f, 2f, new Vector2(6, 6), out float z); return Eq(ok, false) ?? Eq(z, 0f);'],
    ['v0 맞은편 말고 다른 변 밖의 점도 false', 'bool ok1 = Raster.TryDepth(new Vector2(0, 0), new Vector2(8, 0), new Vector2(0, 8), 0f, 1f, 2f, new Vector2(-1, 2), out float za); bool ok2 = Raster.TryDepth(new Vector2(0, 0), new Vector2(8, 0), new Vector2(0, 8), 0f, 1f, 2f, new Vector2(2, -1), out float zb); return Eq(ok1, false) ?? Eq(za, 0f) ?? Eq(ok2, false) ?? Eq(zb, 0f);'],
    ['반대 방향으로 도는 삼각형도 같은 값', 'bool ok = Raster.TryDepth(new Vector2(0, 0), new Vector2(0, 8), new Vector2(8, 0), 0f, 2f, 1f, new Vector2(2, 2), out float z); return Eq(ok, true) ?? Eq(z, 0.75f);'],
    ['넓이가 0인 삼각형', 'bool ok = Raster.TryDepth(new Vector2(0, 0), new Vector2(4, 4), new Vector2(8, 8), 0f, 1f, 2f, new Vector2(4, 4), out float z); return Eq(ok, false) ?? Eq(z, 0f);'],
  ] }),

/* ---------- 파티클 ---------- */
d('b9-swap-remove', 'cs-collection', 1, '마지막 값을 옮겨 와서 지우기 (swap-remove)', '배열 `items`의 앞쪽 `count`개만 살아 있는 값입니다. `index`번 값을 지우세요. 뒤의 값들을 한 칸씩 당기지 말고, 살아 있는 마지막 값(`count − 1`번)을 `index`번 칸에 넣은 뒤 줄어든 개수 `count − 1`을 돌려줍니다. 남은 값의 순서는 바뀌어도 됩니다. `index`는 0 이상 `count` 미만입니다.', {
  bridge: 't9-impl-particle-update-swap-remove',
  warm: [['값 1,000개 가운데 맨 앞 하나를 지울 때, 이 방법으로는 값을 몇 개 옮길까요?', '1개', '999개', '1,000개', '마지막 값 하나만 빈칸으로 옮깁니다. 한 칸씩 당기면 999개를 옮겨야 합니다. 대신 순서가 바뀝니다.']],
  steps: ['살아 있는 마지막 칸의 번호를 구한다', '그 값을 `index`번 칸에 넣는다', '줄어든 개수를 돌려준다'],
  code: `public static class Particles
{
    public static int RemoveAt(int[] items, int index, int count)
    {
        //{
        int last = ⟦count - 1⟧;
        items[⟦index⟧] = items[⟦last⟧];
        return ⟦last⟧;
        //}
    }
}`,
  tests: [
    ['가운데를 지우면 마지막 값이 그 칸에 온다', 'var a = new[] { 10, 20, 30, 40 }; int n = Particles.RemoveAt(a, 1, 4); return Eq(n, 3) ?? Eq(a.Take(n).ToList(), new List<int> { 10, 40, 30 });'],
    ['첫 번째를 지운다', 'var a = new[] { 5, 6, 7, 8 }; int n = Particles.RemoveAt(a, 0, 4); return Eq(n, 3) ?? Eq(a.Take(n).ToList(), new List<int> { 8, 6, 7 });'],
    ['마지막을 지우면 개수만 준다', 'var a = new[] { 10, 20, 30 }; int n = Particles.RemoveAt(a, 2, 3); return Eq(n, 2) ?? Eq(a.Take(n).ToList(), new List<int> { 10, 20 });'],
    ['하나뿐일 때', 'var a = new[] { 7 }; return Eq(Particles.RemoveAt(a, 0, 1), 0);'],
    ['배열에 빈칸이 남아 있을 때', 'var a = new[] { 1, 2, 3, 99, 99 }; int n = Particles.RemoveAt(a, 0, 3); return Eq(n, 2) ?? Eq(a.Take(n).ToList(), new List<int> { 3, 2 });'],
  ] }),

d('b9-age-and-remove', 'cs-collection', 3, '파티클 나이 먹이기와 수명이 다한 것 지우기', '파티클의 번호 `ids`와 나이 `ages`가 두 배열에 따로 들어 있습니다. 같은 칸의 번호와 나이가 한 파티클이고, 앞쪽 `count`개만 살아 있습니다. 한 프레임을 처리하고 남은 개수를 돌려주세요.\n\n① 살아 있는 파티클마다 나이에 `dt`를 더합니다.\n② 더한 뒤의 나이가 `lifetime` 이상이면 그 파티클을 지웁니다. 지울 때는 살아 있는 마지막 파티클을 그 칸으로 옮기고(번호와 나이 둘 다) 개수를 1 줄입니다.\n③ 옮겨 온 파티클은 이번 프레임에 아직 처리하지 않았습니다. 그래서 지운 뒤에는 다음 칸으로 넘어가지 말고 같은 칸을 다시 처리합니다.\n\n모든 파티클은 한 프레임에 정확히 한 번만 나이를 먹어야 합니다. 남은 파티클의 순서는 바뀌어도 됩니다.', {
  bridge: 't9-impl-particle-update-swap-remove',
  warm: [['`for (i = 0; i < count; i++)`로 돌면서 `i`번을 지우고 마지막 파티클을 그 칸에 옮기면?', '옮겨 온 파티클을 건너뛰어, 그 파티클은 이번 프레임에 처리되지 않는다', '모든 파티클이 정상으로 처리된다', '옮겨 온 파티클이 두 번 처리된다', '지운 뒤 `i`가 1 늘면 방금 옮겨 온 파티클을 보지 않고 지나갑니다. 지웠을 때는 `i`를 늘리지 않아야 합니다.']],
  steps: ['`i`를 0으로 두고 `i < count`인 동안 반복한다', '`i`번의 나이에 `dt`를 더한다', '수명 이상이면 마지막 파티클의 번호와 나이를 `i`번 칸에 넣고 개수를 줄인다. `i`는 그대로 둔다', '살아남았으면 `i`를 1 늘린다', '남은 개수를 돌려준다'],
  code: `public static class Particles
{
    public static int Step(int[] ids, float[] ages, int count, float dt, float lifetime)
    {
        //{
        int i = 0;
        while (i < ⟦count⟧)
        {
            ages[i] += dt;
            if (ages[i] ⟦>=⟧ lifetime)
            {
                int last = count - 1;
                ids[i] = ids[last];
                ages[i] = ⟦ages[last]⟧;
                count = ⟦last⟧;
            }
            else
            {
                ⟦i++⟧;
            }
        }
        return count;
        //}
    }
}`,
  extra: PARTICLE_TEST,
  tests: [
    ['아무도 죽지 않으면 나이만 늘어난다', 'var ids = new[] { 1, 2, 3 }; var ages = new[] { 0f, 0.5f, 1f }; int n = Particles.Step(ids, ages, 3, 0.25f, 2f); return Eq(n, 3) ?? Eq(ParticleTest.AgeOf(ids, ages, n, 2), 0.75f);'],
    ['가운데가 죽으면 나머지 둘이 남는다', 'var ids = new[] { 1, 2, 3 }; var ages = new[] { 0f, 1.75f, 0.5f }; int n = Particles.Step(ids, ages, 3, 0.25f, 2f); return Eq(ParticleTest.Alive(ids, n), new List<int> { 1, 3 });'],
    ['옮겨 온 파티클도 나이를 먹는다', 'var ids = new[] { 1, 2, 3 }; var ages = new[] { 0f, 1.75f, 0.5f }; int n = Particles.Step(ids, ages, 3, 0.25f, 2f); return Eq(ParticleTest.AgeOf(ids, ages, n, 3), 0.75f);'],
    ['옮겨 온 파티클도 죽을 수 있다', 'var ids = new[] { 1, 2, 3 }; var ages = new[] { 1.75f, 0f, 1.75f }; int n = Particles.Step(ids, ages, 3, 0.25f, 2f); return Eq(ParticleTest.Alive(ids, n), new List<int> { 2 }) ?? Eq(ParticleTest.AgeOf(ids, ages, n, 2), 0.25f);'],
    ['나이가 수명과 같아지면 죽는다', 'var ids = new[] { 5 }; var ages = new[] { 1.5f }; return Eq(Particles.Step(ids, ages, 1, 0.5f, 2f), 0);'],
    ['한 프레임에 한 번만 나이를 먹는다', 'var ids = new[] { 1, 2, 3, 4 }; var ages = new[] { 1.75f, 0f, 0f, 0f }; int n = Particles.Step(ids, ages, 4, 0.25f, 2f); return Eq(ParticleTest.Alive(ids, n), new List<int> { 2, 3, 4 }) ?? Eq(ParticleTest.AgeOf(ids, ages, n, 2), 0.25f) ?? Eq(ParticleTest.AgeOf(ids, ages, n, 4), 0.25f);'],
  ] }),

/* ---------- 프레임 시간 ---------- */
d('b9-average-fps', 'perf', 1, '평균 FPS를 바르게 구하기', '프레임마다 걸린 시간(밀리초) 목록 `frameMs`로 평균 FPS를 구하세요. 평균 FPS는 "프레임 수 ÷ 걸린 전체 시간(초)"입니다. 밀리초로 쓰면 `1000 × 프레임 수 ÷ 시간의 합`입니다. 프레임마다 FPS(`1000 ÷ 시간`)를 구해 평균을 내면 다른 값이 나오므로 그렇게 하지 않습니다. 목록은 비어 있지 않고 모든 값은 0보다 큽니다.', {
  bridge: 't9-debug-frame-pacing-percentiles',
  warm: [['10ms 프레임 3개와 70ms 프레임 1개, 모두 4프레임에 100ms가 걸렸습니다. 평균 FPS는?', '`40`', '약 `78.6`', '`100`', '1초(1000ms)라면 40프레임이 나옵니다. 프레임마다 FPS를 구해 평균 내면 (100 + 100 + 100 + 14.3) ÷ 4 ≈ 78.6으로, 실제보다 훨씬 좋아 보입니다.']],
  steps: ['시간을 모두 더한다', '`1000 × 프레임 수`를 합으로 나눈다'],
  code: `public static class Pacing
{
    public static double AverageFps(double[] frameMs)
    {
        //{
        double sum = ⟦0⟧;
        foreach (double ms in frameMs) sum ⟦+=⟧ ms;
        return ⟦1000.0⟧ * frameMs.⟦Length⟧ / sum;
        //}
    }
}`,
  tests: [
    ['모든 프레임이 20ms', '(float)Pacing.AverageFps(new[] { 20.0, 20.0, 20.0, 20.0 })', '50f'],
    ['프레임 하나', '(float)Pacing.AverageFps(new[] { 10.0 })', '100f'],
    ['느린 프레임 하나가 섞임', '(float)Pacing.AverageFps(new[] { 10.0, 10.0, 10.0, 70.0 })', '40f'],
    ['16ms와 24ms', '(float)Pacing.AverageFps(new[] { 16.0, 24.0 })', '50f'],
    ['긴 멈춤이 한 번', '(float)Pacing.AverageFps(new[] { 5.0, 5.0, 990.0 })', '3f'],
  ] }),

/* ---------- 8비트로 바꾸기 ---------- */
d('b9-to-byte', 'shader', 1, '0~1 밝기를 0~255 정수로 바꾸기', '0~1 범위의 밝기 `v`를 0~255의 정수로 바꾸세요. 먼저 `v`를 0과 1 사이로 막습니다. 그다음 255를 곱하고 0.5를 더한 뒤 `(int)`로 바꿔 소수 부분을 버립니다. 0.5를 더하면 가장 가까운 정수가 됩니다. 더하지 않으면 항상 아래쪽 정수가 되어 전체가 조금씩 어두워집니다.', {
  bridge: 't9-debug-banding-quantize-double-gamma',
  warm: [['`(int)(0.999f * 255f)`의 값은?', '`254`', '`255`', '`256`', '254.745에서 소수를 버리면 254입니다. 거의 흰색인데 255가 되지 않습니다. 0.5를 더한 뒤 버리면 255가 됩니다.']],
  steps: ['`v`를 0과 1 사이로 막는다', '255를 곱하고 0.5를 더한다', '`(int)`로 소수 부분을 버린다'],
  code: `public static class Pixel
{
    public static int ToByte(float v)
    {
        //{
        float c = Math.Clamp(v, ⟦0f⟧, ⟦1f⟧);
        return (int)(c * ⟦255f⟧ ⟦+ 0.5f⟧);
        //}
    }
}`,
  tests: [
    ['0은 0', 'Pixel.ToByte(0f)', '0'],
    ['1은 255', 'Pixel.ToByte(1f)', '255'],
    ['0.5는 128 (127.5에서 올림)', 'Pixel.ToByte(0.5f)', '128'],
    ['0.999는 255', 'Pixel.ToByte(0.999f)', '255'],
    ['1보다 큰 값은 255', 'Pixel.ToByte(1.7f)', '255'],
    ['음수는 0', 'Pixel.ToByte(-0.2f)', '0'],
  ] }),
];
