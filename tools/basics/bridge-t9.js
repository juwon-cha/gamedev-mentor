'use strict';
/* 중간 단계 문제: 트랙 9(그래픽스). 형식은 drills.js와 같고, bridge에 이어서 풀 실전 문제 id를 적습니다. */
const d = (id, unit, level, title, task, o) => ({ id, unit, level, title, task, ...o });

module.exports = [
/* ---------- 텍스처 읽기 ---------- */
d('b9-wrap-repeat', 'hlsl', 2, '텍셀 번호를 반복시키기', '텍셀(텍스처의 한 칸) 번호 `index`를 0 이상 `size` 미만의 번호로 바꿔, 텍스처가 끝없이 반복되는 것처럼 만드세요. `size`로 나눈 나머지를 쓰되 결과는 항상 0 이상이어야 합니다. 예를 들어 `size`가 4이면 4는 0, 5는 1, -1은 3, -4는 0입니다. `size`는 1 이상이고, 2의 거듭제곱이 아닐 수도 있습니다. 반복문은 쓰지 않습니다.', {
  bridge: 't9-impl-bilinear-sampler',
  warm: [['C#에서 `-1 % 4`의 결과는?', '`-1`', '`3`', '`1`', 'C#의 `%`는 나눠지는 수의 부호를 따릅니다. 그래서 음수가 나오면 `size`를 한 번 더해 줘야 합니다.']],
  steps: ['`size`로 나눈 나머지를 구한다', '나머지가 음수이면 `size`를 더한다', '그 값을 돌려준다'],
  code: `public static class Tex
{
    public static int Repeat(int index, int size)
    {
        //{
        int m = ⟦index % size⟧;
        if (m ⟦<⟧ ⟦0⟧) m ⟦+= size⟧;
        return m;
        //}
    }
}`,
  unity: '실수에서는 Unity의 `Mathf.Repeat(t, length)`가 같은 일을 합니다.',
  tests: [
    ['범위 안은 그대로', 'Tex.Repeat(2, 4)', '2'],
    ['끝을 한 칸 넘음', 'Tex.Repeat(4, 4)', '0'],
    ['-1은 마지막 텍셀', 'Tex.Repeat(-1, 4)', '3'],
    ['-4는 0', 'Tex.Repeat(-4, 4)', '0'],
    ['멀리 벗어난 음수', 'Tex.Repeat(-9, 4)', '3'],
    ['크기가 3', 'Tex.Repeat(7, 3) * 10 + Tex.Repeat(-1, 3)', '12'],
  ] }),

d('b9-linear-sample', 'hlsl', 3, '두 텍셀 사이를 섞어 읽기 (한 줄 텍스처)', '한 줄짜리 텍스처 `texels`(길이 1 이상)를 좌표 `u`에서 부드럽게 읽으세요. 너비 `width`는 `texels.Length`이고, `i`번 텍셀의 중심은 `u = (i + 0.5) / width`입니다. 순서: `fx = u × width − 0.5`, `x0 = fx를 내림한 정수`, `t = fx − x0`. 이웃 텍셀은 `x0`번과 `x0 + 1`번이고, 번호가 범위를 벗어나면 0과 `width − 1` 사이로 막습니다. 결과는 `x0번 값 × (1 − t) + (x0 + 1)번 값 × t`입니다. 음수에서도 내림이 되도록 `(int)` 변환 대신 `MathF.Floor`를 씁니다.', {
  bridge: 't9-impl-bilinear-sampler',
  warm: [['너비 4인 텍스처에서 0번 텍셀의 한가운데는 `u`가 얼마일 때?', '`0.125`', '`0`', '`0.25`', '0번 텍셀은 0~0.25를 차지하고 그 한가운데가 0.125입니다. 그래서 `u × width`에서 0.5를 빼야 텍셀 중심이 정수가 됩니다.']],
  steps: ['`u × width − 0.5`로 텍셀 중심 기준 좌표를 구한다', '내림해서 왼쪽 텍셀 번호를, 소수 부분으로 섞는 비율을 구한다', '왼쪽과 오른쪽 번호를 범위 안으로 막는다', '두 텍셀 값을 비율대로 섞는다'],
  code: `public static class Tex
{
    public static float SampleLinear(float[] texels, float u)
    {
        //{
        int width = texels.Length;
        float fx = u * width ⟦- 0.5f⟧;
        float floorX = MathF.⟦Floor⟧(fx);
        float t = ⟦fx - floorX⟧;
        int x0 = Math.Clamp((int)floorX, 0, width - 1);
        int x1 = Math.Clamp((int)floorX ⟦+ 1⟧, 0, ⟦width - 1⟧);
        return texels[x0] * ⟦(1f - t)⟧ + texels[x1] * t;
        //}
    }
}`,
  tests: [
    ['텍셀 중심에서는 그 텍셀 값', 'Tex.SampleLinear(new[] { 0f, 10f, 20f, 100f }, 0.125f)', '0f'],
    ['두 텍셀의 정확한 중간', 'Tex.SampleLinear(new[] { 0f, 10f, 20f, 100f }, 0.25f)', '5f'],
    ['2번과 3번 텍셀을 70:30으로 섞음', 'Tex.SampleLinear(new[] { 0f, 10f, 20f, 100f }, 0.7f)', '44f'],
    ['왼쪽 끝은 0번 텍셀 값', 'Tex.SampleLinear(new[] { 0f, 10f, 20f, 100f }, 0f)', '0f'],
    ['오른쪽 끝은 마지막 텍셀 값', 'Tex.SampleLinear(new[] { 0f, 10f, 20f, 100f }, 1f)', '100f'],
    ['텍셀이 하나뿐', 'Tex.SampleLinear(new[] { 7f }, 0.9f)', '7f'],
  ] }),

/* ---------- 라이팅 ---------- */
d('b9-diffuse-any-length', 'shader', 2, '길이가 제각각인 벡터로 Lambert 밝기 구하기', '노멀(표면에 수직인 방향) `normal`과 표면에서 빛을 향하는 방향 `toLight`로 Lambert 밝기(빛을 정면으로 받을수록 밝아지는 정도)를 구하세요. 두 벡터는 길이가 1이 아닐 수 있습니다. 두 벡터를 각각 길이 1로 만든 뒤 내적한 값(= 내적을 두 길이의 곱으로 나눈 값)을 0~1 범위로 막아 돌려줍니다. 둘 중 하나라도 길이가 0이면 0을 돌려줍니다.', {
  bridge: 't9-impl-lambert-blinn-phong',
  warm: [['길이 2인 노멀과 길이 5인 빛 방향이 같은 쪽을 가리킬 때, 정규화하지 않은 내적은?', '10', '1', '7', '내적은 두 길이의 곱 × cos입니다. 길이가 1이 아니면 밝기가 아니라 길이가 섞인 값이 나옵니다.']],
  steps: ['두 벡터의 길이를 구한다', '하나라도 0이면 0을 돌려준다', '내적을 두 길이의 곱으로 나눈다', '0~1로 막는다'],
  code: `public static class Light
{
    public static float Diffuse(Vector3 normal, Vector3 toLight)
    {
        //{
        float nLen = normal.Length();
        float lLen = toLight.⟦Length⟧();
        if (nLen ⟦== 0f⟧ || lLen == 0f) return 0f;
        float cos = Vector3.⟦Dot⟧(normal, toLight) / ⟦(nLen * lLen)⟧;
        return Math.Clamp(cos, ⟦0f⟧, 1f);
        //}
    }
}`,
  unity: '셰이더에서는 보통 `saturate(dot(normalize(N), normalize(L)))`로 씁니다.',
  tests: [
    ['정면에서 받는 빛', 'Light.Diffuse(new Vector3(0, 1, 0), new Vector3(0, 1, 0))', '1f'],
    ['길이가 긴 입력', 'Light.Diffuse(new Vector3(0, 2, 0), new Vector3(3, 4, 0))', '0.8f'],
    ['길이가 짧은 입력', 'Light.Diffuse(new Vector3(0, 0.5f, 0), new Vector3(0, 0.5f, 0))', '1f'],
    ['45도', 'Light.Diffuse(new Vector3(0, 1, 0), new Vector3(1, 1, 0))', '0.7071f'],
    ['뒤에서 오는 빛', 'Light.Diffuse(new Vector3(0, 1, 0), new Vector3(0, -3, 0))', '0f'],
    ['길이가 0인 입력', 'Light.Diffuse(Vector3.Zero, new Vector3(0, 1, 0)) + Light.Diffuse(new Vector3(0, 1, 0), Vector3.Zero)', '0f'],
  ] }),

d('b9-specular-guard', 'shader', 3, '하이라이트의 두 가지 예외 처리', '하이라이트(표면에서 반짝이는 반사광, Blinn-Phong 방식)를 구하되 두 가지 예외를 처리하세요. `normal`, `toLight`(표면에서 빛 쪽), `toView`(표면에서 카메라 쪽)는 모두 길이 1입니다. ① 빛이 표면의 앞쪽에 있지 않으면, 즉 `normal·toLight`가 0 이하이면 0을 돌려줍니다. ② `toLight + toView`가 `(0, 0, 0)`이면 정규화할 수 없으므로 0을 돌려줍니다. 그 밖에는 `toLight + toView`를 길이 1로 만든 하프 벡터 `H`를 구하고, `normal·H`를 0~1로 막아 `shininess`만큼 거듭제곱합니다.', {
  bridge: 't9-impl-lambert-blinn-phong',
  warm: [['길이가 0인 벡터를 자기 길이로 나누면 float에서는?', 'NaN(숫자가 아님)이 된다', '`(0, 0, 0)`이 된다', '예외가 나서 멈춘다', 'float의 0 ÷ 0은 예외 없이 NaN이 되고, 이후 계산이 모두 NaN으로 번집니다. 그래서 나누기 전에 걸러 냅니다. Unity의 `normalized`는 이런 경우 `(0, 0, 0)`을 돌려주지만, 직접 길이로 나누면 NaN입니다.']],
  steps: ['`normal·toLight`가 0 이하이면 0', '두 방향을 더하고, 합이 0 벡터이면 0', '합을 자기 길이로 나눠 하프 벡터를 만든다', '노멀과 내적해 0~1로 막고 거듭제곱한다'],
  code: `public static class Light
{
    public static float Specular(Vector3 normal, Vector3 toLight, Vector3 toView, float shininess)
    {
        //{
        if (Vector3.Dot(normal, toLight) ⟦<=⟧ 0f) return 0f;
        Vector3 sum = ⟦toLight + toView⟧;
        if (sum.LengthSquared() ⟦== 0f⟧) return 0f;
        Vector3 half = sum / sum.⟦Length⟧();
        float d = Math.Clamp(Vector3.Dot(normal, ⟦half⟧), 0f, 1f);
        return MathF.Pow(d, shininess);
        //}
    }
}`,
  tests: [
    ['정면 반사', 'Light.Specular(Vector3.UnitY, Vector3.UnitY, Vector3.UnitY, 32f)', '1f'],
    ['보통 값', 'Light.Specular(Vector3.UnitY, Vector3.Normalize(new Vector3(1, 1, 0)), Vector3.UnitY, 2f)', '0.8536f'],
    ['빛이 표면과 나란하면 0', 'Light.Specular(Vector3.UnitY, Vector3.UnitX, Vector3.UnitY, 2f)', '0f'],
    ['빛이 표면 뒤에 있으면 0', 'Light.Specular(Vector3.UnitY, Vector3.Normalize(new Vector3(1, -0.2f, 0)), Vector3.UnitY, 1f)', '0f'],
    ['빛과 카메라가 정반대면 0', 'var l = Vector3.Normalize(new Vector3(1, 1, 0)); return Eq(Light.Specular(Vector3.UnitY, l, -l, 4f), 0f);'],
    ['카메라가 표면 아래쪽이면 0', 'Light.Specular(Vector3.UnitY, Vector3.Normalize(new Vector3(1, 0.2f, 0)), Vector3.Normalize(new Vector3(1, -1, 0)), 2f)', '0f'],
    ['대칭 방향', 'Light.Specular(Vector3.UnitY, Vector3.Normalize(new Vector3(1, 1, 0)), Vector3.Normalize(new Vector3(-1, 1, 0)), 50f)', '1f'],
  ] }),

/* ---------- 평면과 구 ---------- */
d('b9-plane-distance', 'render', 2, '평면에서 점까지의 부호 있는 거리', '평면에서 점 `point`까지의 부호 있는 거리를 구하세요. 평면은 `System.Numerics.Plane`으로 주어지고, 평면 위의 점 `p`는 `Normal·p + D = 0`을 만족합니다. `Normal`이 가리키는 쪽에 있으면 양수, 반대쪽이면 음수, 평면 위면 0입니다. `Normal`의 길이는 1이 아닐 수 있으므로(0은 아닙니다) `Normal·point + D`를 `Normal`의 길이로 나눠야 실제 거리가 됩니다.', {
  bridge: 't9-impl-frustum-sphere-culling',
  warm: [['`Normal = (0, 1, 0)`, `D = -3`인 평면은 어떤 평면?', '`y = 3`인 수평면', '`y = -3`인 수평면', '`x = 3`인 수직면', '`Normal·p + D = y - 3 = 0`이므로 y가 3인 점들입니다.']],
  steps: ['`Normal`과 `point`를 내적하고 `D`를 더한다', '`Normal`의 길이로 나눈다'],
  code: `public static class Cull
{
    public static float SignedDistance(Plane plane, Vector3 point)
    {
        //{
        float value = Vector3.⟦Dot⟧(plane.Normal, point) ⟦+ plane.D⟧;
        return value ⟦/⟧ plane.Normal.⟦Length⟧();
        //}
    }
}`,
  unity: 'Unity의 `Plane.GetDistanceToPoint(point)`도 부호 있는 거리를 돌려줍니다.',
  tests: [
    ['바닥 평면 위쪽의 점', 'Cull.SignedDistance(new Plane(new Vector3(0, 1, 0), 0f), new Vector3(3, 5, -2))', '5f'],
    ['반대쪽은 음수', 'Cull.SignedDistance(new Plane(new Vector3(0, 1, 0), 0f), new Vector3(0, -2, 0))', '-2f'],
    ['D가 있는 평면', 'Cull.SignedDistance(new Plane(new Vector3(0, 1, 0), -3f), new Vector3(0, 10, 0))', '7f'],
    ['노멀 길이가 2여도 같은 거리', 'Cull.SignedDistance(new Plane(new Vector3(0, 2, 0), -6f), new Vector3(0, 10, 0))', '7f'],
    ['비스듬한 평면', 'Cull.SignedDistance(new Plane(new Vector3(3, 4, 0), 0f), new Vector3(3, 4, 0))', '5f'],
    ['평면 위의 점', 'Cull.SignedDistance(new Plane(new Vector3(0, 0, -1), -1f), new Vector3(5, 5, -1))', '0f'],
  ] }),

d('b9-sphere-outside-plane', 'render', 3, '구가 평면 밖으로 완전히 나갔는지 검사하기', '구(중심 `center`, 반지름 `radius`)가 평면의 바깥쪽으로 완전히 나갔으면 `true`를 돌려주세요. 평면 위의 점 `p`는 `Normal·p + D = 0`을 만족하고, `Normal`이 가리키는 쪽이 안쪽입니다. `Normal`의 길이는 1이 아닐 수 있습니다(0은 아닙니다). 중심에서 평면까지의 부호 있는 거리는 `(Normal·center + D) ÷ Normal의 길이`입니다. 이 거리가 `-radius`보다 작을 때만 `true`입니다. 평면에 걸치거나 닿기만 한 구는 `false`입니다. `radius`는 0 이상이고, 0이면 점 하나를 검사하는 것과 같습니다.', {
  bridge: 't9-impl-frustum-sphere-culling',
  warm: [['반지름 1인 구의 중심이 평면 바깥쪽으로 0.5만큼 나가 있으면(거리 -0.5)?', '완전히 나간 것이 아니다. 구의 일부가 아직 안쪽에 있다', '완전히 나갔다. 중심이 밖이다', '반지름과 상관없이 알 수 없다', '중심만 보면 안 됩니다. 중심이 반지름보다 더 멀리 나가야 구 전체가 밖입니다.']],
  steps: ['`Normal`과 중심을 내적하고 `D`를 더한다', '`Normal`의 길이로 나눠 실제 거리로 바꾼다', '거리가 `-radius`보다 작은지 돌려준다'],
  code: `public static class Cull
{
    public static bool IsOutside(Plane plane, Vector3 center, float radius)
    {
        //{
        float value = Vector3.⟦Dot⟧(plane.Normal, center) + plane.D;
        float distance = value ⟦/⟧ plane.Normal.⟦Length⟧();
        return distance ⟦<⟧ ⟦-radius⟧;
        //}
    }
}`,
  unity: 'Unity에서는 `GeometryUtility.CalculateFrustumPlanes(camera)`로 카메라의 평면 여섯 장을 얻고, `GeometryUtility.TestPlanesAABB`로 상자를 검사할 수 있습니다.',
  tests: [
    ['완전히 밖 (노멀 길이 0.5)', 'Cull.IsOutside(new Plane(new Vector3(0, 0.5f, 0), 0f), new Vector3(5, -1.5f, 0), 1f)', 'true'],
    ['평면에 걸친 구 (노멀 길이 0.5)', 'Cull.IsOutside(new Plane(new Vector3(0, 0.5f, 0), 0f), new Vector3(5, -0.75f, 0), 1f)', 'false'],
    ['닿기만 한 구', 'Cull.IsOutside(new Plane(new Vector3(0, 0.5f, 0), 0f), new Vector3(5, -1, 0), 1f)', 'false'],
    ['안쪽에 있는 구', 'Cull.IsOutside(new Plane(new Vector3(0, 0.5f, 0), 0f), new Vector3(5, 3, 0), 1f)', 'false'],
    ['D가 있는 평면의 안쪽', 'Cull.IsOutside(new Plane(new Vector3(-1, 0, 0), 10f), new Vector3(8, 0, 0), 1f)', 'false'],
    ['반지름이 0이면 점 검사', 'Cull.IsOutside(new Plane(new Vector3(0, 0.5f, 0), 0f), new Vector3(0, -0.1f, 0), 0f)', 'true'],
  ] }),

/* ---------- 밉 레벨 ---------- */
d('b9-mip-lod', 'hlsl', 2, '픽셀 하나가 덮는 텍셀 수로 밉 레벨 구하기', 'UV는 텍스처 위의 위치를 0~1로 나타낸 좌표입니다. 화면에서 가로로 한 픽셀 갈 때 UV가 변하는 양 `uvDdx`와 세로로 한 픽셀 갈 때 변하는 양 `uvDdy`가 주어집니다. 한 변이 `size` 텍셀인 정사각형 텍스처에서 밉 레벨(텍스처를 절반씩 줄여 미리 만들어 둔 단계의 번호, LOD)을 구하세요. ① 두 벡터에 `size`를 곱해 텍셀 단위로 바꿉니다. ② 두 벡터의 길이 가운데 큰 쪽을 고릅니다. 이 값이 화면 한 픽셀이 덮는 텍셀 수입니다. ③ 그 값의 `log₂`를 돌려줍니다. 한 픽셀이 1텍셀을 덮으면 0, 2텍셀이면 1, 4텍셀이면 2입니다. 0.5텍셀이면 -1처럼 음수도 그대로 돌려줍니다. 두 벡터가 모두 0인 입력은 주어지지 않습니다.', {
  bridge: 't9-impl-mip-lod-trilinear',
  warm: [['화면 한 픽셀이 텍셀 4개 폭을 덮는다면 알맞은 밉 레벨은?', '2', '4', '0', '밉 레벨이 하나 오를 때마다 텍스처의 한 변이 절반이 됩니다. 4배 줄이려면 두 단계, 즉 log₂ 4 = 2입니다.']],
  steps: ['두 벡터에 `size`를 곱해 길이를 구한다', '둘 중 큰 값을 고른다', '`MathF.Log2`를 돌려준다'],
  code: `public static class Mip
{
    public static float Lod(Vector2 uvDdx, Vector2 uvDdy, int size)
    {
        //{
        float lenX = (uvDdx * size).Length();
        float lenY = (uvDdy * size).⟦Length⟧();
        return MathF.⟦Log2⟧(MathF.⟦Max⟧(lenX, lenY));
        //}
    }
}`,
  unity: '셰이더(HLSL)에서는 `ddx(uv)`, `ddy(uv)`가 이 두 값을 줍니다.',
  tests: [
    ['픽셀 하나에 텍셀 하나', 'Mip.Lod(new Vector2(1f / 256, 0), new Vector2(0, 1f / 256), 256)', '0f'],
    ['픽셀 하나에 텍셀 둘', 'Mip.Lod(new Vector2(2f / 256, 0), new Vector2(0, 2f / 256), 256)', '1f'],
    ['두 방향 중 큰 쪽을 쓴다', 'Mip.Lod(new Vector2(1f / 256, 0), new Vector2(0, 8f / 256), 256)', '3f'],
    ['비스듬한 방향은 길이로 잰다', 'Mip.Lod(new Vector2(3f / 256, 4f / 256), new Vector2(0, 1f / 256), 256)', '2.3219f'],
    ['확대하면 음수', 'Mip.Lod(new Vector2(0.5f / 256, 0), new Vector2(0, 0.5f / 256), 256)', '-1f'],
    ['텍스처가 크면 레벨도 오른다', 'Mip.Lod(new Vector2(1f / 256, 0), new Vector2(0, 1f / 256), 1024)', '2f'],
  ] }),

d('b9-trilinear-blend', 'hlsl', 3, '두 밉 레벨을 섞기 (트라이리니어의 마지막 단계)', '`levels`에는 밉 레벨마다 밝기 값이 하나씩 들어 있습니다(0번이 가장 선명한 레벨, 길이 1 이상). LOD 값 `lod`에 맞춰 이웃한 두 레벨을 섞은 밝기를 구하세요. ① `lod`를 0과 마지막 번호(`levels.Length - 1`) 사이로 막은 값을 `d`라 합니다. ② 선명한 쪽 레벨은 `d`를 내림한 번호이고, 흐린 쪽 레벨은 그다음 번호입니다. 다만 마지막 번호를 넘으면 마지막 번호를 씁니다. ③ `d`의 소수 부분을 `w`라 하면 결과는 `선명한 쪽 값 × (1 − w) + 흐린 쪽 값 × w`입니다.', {
  bridge: 't9-impl-mip-lod-trilinear',
  warm: [['`lod`가 2.25이면 어느 두 레벨을 어떤 비율로 섞을까?', '2번 75%, 3번 25%', '2번 25%, 3번 75%', '2번만 100%', '소수 부분 0.25가 흐린 쪽(3번)의 비율입니다. 2에 더 가까우니 2번이 더 많이 섞입니다.']],
  steps: ['`lod`를 0과 마지막 번호 사이로 막는다', '내림해서 선명한 쪽 번호를 구한다', '그다음 번호를 구하되 마지막 번호를 넘지 않게 한다', '소수 부분을 비율로 두 값을 섞는다'],
  code: `public static class Mip
{
    public static float Trilinear(float lod, float[] levels)
    {
        //{
        int last = levels.Length - 1;
        float d = Math.Clamp(lod, ⟦0f⟧, last);
        int fine = (int)MathF.⟦Floor⟧(d);
        int coarse = Math.⟦Min⟧(fine + 1, last);
        float w = ⟦d - fine⟧;
        return levels[fine] * (1f - w) + levels[⟦coarse⟧] * w;
        //}
    }
}`,
  tests: [
    ['정수 LOD는 그 레벨 값', 'Mip.Trilinear(0f, new[] { 10f, 20f, 40f, 80f })', '10f'],
    ['두 레벨의 중간', 'Mip.Trilinear(1.5f, new[] { 10f, 20f, 40f, 80f })', '30f'],
    ['2.25는 2번에 더 가깝다', 'Mip.Trilinear(2.25f, new[] { 10f, 20f, 40f, 80f })', '50f'],
    ['음수 LOD는 0번 레벨', 'Mip.Trilinear(-1.5f, new[] { 10f, 20f, 40f, 80f })', '10f'],
    ['마지막 레벨', 'Mip.Trilinear(3f, new[] { 10f, 20f, 40f, 80f })', '80f'],
    ['마지막을 넘는 LOD', 'Mip.Trilinear(7.5f, new[] { 10f, 20f, 40f, 80f })', '80f'],
    ['레벨이 하나뿐', 'Mip.Trilinear(2.5f, new[] { 7f })', '7f'],
  ] }),

/* ---------- 부호 있는 거리 ---------- */
d('b9-sdf-interval', 'shader', 2, '구간까지의 부호 있는 거리 (상자의 한 축)', '수직선 위에서 중심이 `center`이고 반 길이가 `half`(중심에서 양 끝까지의 거리, 양수)인 구간까지의 부호 있는 거리를 구하세요. 바깥에서는 양수(가까운 끝까지의 거리), 끝점에서는 0, 안쪽에서는 음수(가까운 끝까지의 거리에 음수 부호)입니다. 식은 `abs(x − center) − half`입니다. 절댓값을 취하면 왼쪽과 오른쪽을 한 번에 처리할 수 있습니다. 상자의 부호 있는 거리는 이 계산을 x와 y에 한 번씩 하는 데서 시작합니다.', {
  bridge: 't9-impl-sdf-2d-smooth-union',
  warm: [['원점 중심, 반지름 2인 원까지의 부호 있는 거리 `length(p) − 2`는 원의 중심에서 얼마?', '-2', '0', '2', '안쪽은 음수이고, 중심에서 경계까지 2만큼 떨어져 있으므로 -2입니다.']],
  steps: ['점을 구간의 중심 기준으로 옮긴다', '절댓값을 취해 중심에서 떨어진 거리로 바꾼다', '반 길이를 뺀다'],
  code: `public static class Sdf
{
    public static float Interval(float x, float center, float half)
    {
        //{
        float offset = MathF.⟦Abs⟧(x ⟦- center⟧);
        return offset ⟦- half⟧;
        //}
    }
}`,
  tests: [
    ['오른쪽 밖', 'Sdf.Interval(5f, 0f, 2f)', '3f'],
    ['왼쪽 밖도 같다', 'Sdf.Interval(-5f, 0f, 2f)', '3f'],
    ['끝점은 0', 'Sdf.Interval(2f, 0f, 2f)', '0f'],
    ['안쪽은 가까운 끝까지', 'Sdf.Interval(1.5f, 0f, 2f)', '-0.5f'],
    ['중심을 옮긴 구간의 한가운데', 'Sdf.Interval(10f, 10f, 2f)', '-2f'],
    ['중심을 옮긴 구간의 왼쪽 밖', 'Sdf.Interval(7f, 10f, 2f)', '1f'],
  ] }),

d('b9-smooth-union', 'shader', 3, '두 도형을 둥글게 이어 붙이기 (smooth union)', '두 도형까지의 거리 `a`, `b`를 부드럽게 합치세요. 보통의 합집합은 `min(a, b)`입니다. 두 값이 비슷한 곳에서 그보다 조금 작은 값을 돌려주면 이음매가 둥글어집니다. `k`(0 이상)는 둥글게 만드는 두께입니다. 식: `k4 = 4 × k`, `h = max(k4 − |a − b|, 0) ÷ k4`, 결과는 `min(a, b) − h × h × k4 ÷ 4`입니다. `k`가 0이면 0으로 나누지 않도록 `min(a, b)`를 그대로 돌려줍니다.', {
  bridge: 't9-impl-sdf-2d-smooth-union',
  warm: [['부호 있는 거리 두 개 중 작은 값을 고르면(`min`) 어떤 도형이 될까?', '두 도형을 합친 모양(합집합)', '두 도형이 겹친 부분만(교집합)', '첫 도형에서 둘째를 뺀 모양', '어느 한 도형 안에만 있어도 작은 값이 음수가 되어 "안쪽"이 됩니다.']],
  steps: ['`k`가 0 이하이면 `min(a, b)`를 돌려준다', '`k4 = 4 × k`를 구한다', '`h`를 구한다: 두 값의 차이가 `k4`보다 작을 때만 0보다 크다', '`min(a, b)`에서 `h × h × k4 ÷ 4`를 뺀다'],
  code: `public static class Sdf
{
    public static float SmoothUnion(float a, float b, float k)
    {
        //{
        if (k ⟦<=⟧ 0f) return MathF.Min(a, b);
        float k4 = k * ⟦4f⟧;
        float h = MathF.Max(k4 - MathF.⟦Abs⟧(a - b), 0f) ⟦/ k4⟧;
        return MathF.⟦Min⟧(a, b) - h * h * k4 * 0.25f;
        //}
    }
}`,
  tests: [
    ['k가 0이면 min', 'Sdf.SmoothUnion(3f, 5f, 0f)', '3f'],
    ['값이 많이 다르면 min 그대로', 'Sdf.SmoothUnion(1f, 10f, 0.5f)', '1f'],
    ['두 값이 같으면 k만큼 작아진다', 'Sdf.SmoothUnion(1f, 1f, 0.5f)', '0.5f'],
    ['차이가 조금 날 때', 'Sdf.SmoothUnion(0f, 1f, 0.5f)', '-0.125f'],
    ['순서를 바꿔도 같다', 'Sdf.SmoothUnion(1f, 0f, 0.5f)', '-0.125f'],
    ['음수 거리끼리', 'Sdf.SmoothUnion(-1f, -1f, 1f)', '-2f'],
  ] }),
];
