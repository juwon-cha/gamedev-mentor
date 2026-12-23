'use strict';
/* 중간 단계 문제 2차: 트랙 6(게임 수학). 쉬운 첫 단계 7개와 보통 1개, 어려운 것 2개. 형식은 drills.js와 같고, bridge에 이어서 풀 실전 문제 id를 적습니다. */
const d = (id, unit, level, title, task, o) => ({ id, unit, level, title, task, ...o });

module.exports = [
/* ---------- 지나치지 않고 다가가기 ---------- */
d('b6-move-towards-1d', 'interp', 1, '목표를 지나치지 않고 다가가기', '`current`를 `target` 쪽으로 최대 `maxStep`만큼 옮긴 값을 돌려주세요. 남은 거리(두 값의 차의 절댓값)가 `maxStep` 이하이면 `target`을 그대로 돌려줍니다. `target`이 더 작으면 줄어드는 쪽으로 움직입니다. `maxStep`은 0 이상입니다.', {
  bridge: 't6-impl-move-rotate-towards-max-step',
  warm: [['현재 값 9, 목표 10, 한 번에 3까지 움직일 수 있습니다. 결과는?', '`10`', '`12`', '`9`', '남은 거리 1이 3보다 작으므로 목표에 멈춥니다. 12까지 가면 목표를 지나쳐 다음 프레임에 되돌아오며 떨립니다.']],
  steps: ['목표까지의 차이를 구한다', '차이의 절댓값이 `maxStep` 이하이면 `target`을 돌려준다', '아니면 차이의 부호 쪽으로 `maxStep`만큼 옮긴다'],
  code: `public static class Step
{
    public static float MoveTowards(float current, float target, float maxStep)
    {
        //{
        float diff = ⟦target - current⟧;
        if (MathF.Abs(diff) ⟦<=⟧ maxStep) return ⟦target⟧;
        return current + MathF.Sign(diff) * ⟦maxStep⟧;
        //}
    }
}`,
  unity: 'Unity에서는 `Mathf.MoveTowards(current, target, maxDelta)`가 같은 일을 합니다.',
  tests: [
    ['목표 쪽으로 한 걸음', 'Step.MoveTowards(0f, 10f, 3f)', '3f'],
    ['지나치지 않고 목표에 멈춤', 'Step.MoveTowards(9f, 10f, 3f)', '10f'],
    ['남은 거리가 걸음과 같으면 목표', 'Step.MoveTowards(7f, 10f, 3f)', '10f'],
    ['목표가 더 작으면 줄어든다', 'Step.MoveTowards(5f, -5f, 2f)', '3f'],
    ['줄어드는 쪽에서도 지나치지 않음', 'Step.MoveTowards(-1f, -2f, 5f)', '-2f'],
    ['이미 목표에 있고 걸음이 0', 'Step.MoveTowards(4f, 4f, 0f)', '4f'],
  ] }),

d('b6-wrap-360', 'rotation', 1, '각도를 0 이상 360 미만으로 바꾸기', '각도 `degrees`(도)를 같은 방향을 나타내는 0 이상 360 미만의 값으로 바꾸세요. 예: 370 → 10, -90 → 270, 360 → 0. C#의 `%`(나머지)는 왼쪽 값이 음수이면 결과도 0 이하로 나옵니다(`-90 % 360`은 `-90`). 그래서 나머지가 0보다 작으면 360을 더합니다. 반복문은 쓰지 않습니다.', {
  bridge: 't6-impl-move-rotate-towards-max-step',
  warm: [['C#에서 `-90f % 360f`의 값은?', '`-90`', '`270`', '`90`', 'C#의 나머지는 왼쪽 값의 부호를 따릅니다. 그래서 음수일 때는 360을 한 번 더해야 합니다.']],
  steps: ['360으로 나눈 나머지를 구한다', '나머지가 0보다 작으면 360을 더한다', '그 값을 돌려준다'],
  code: `public static class Angle
{
    public static float Wrap360(float degrees)
    {
        //{
        float r = ⟦degrees % 360f⟧;
        if (r ⟦<⟧ 0f) r ⟦+=⟧ 360f;
        return ⟦r⟧;
        //}
    }
}`,
  unity: 'Unity에서는 `Mathf.Repeat(degrees, 360f)`가 같은 일을 합니다.',
  tests: [
    ['범위 안의 값은 그대로', 'Angle.Wrap360(45f)', '45f'],
    ['한 바퀴를 넘은 값', 'Angle.Wrap360(370f)', '10f'],
    ['음수 각도', 'Angle.Wrap360(-90f)', '270f'],
    ['정확히 360은 0', 'Angle.Wrap360(360f)', '0f'],
    ['음수로 한 바퀴 넘게', 'Angle.Wrap360(-370f)', '350f'],
    ['두 바퀴', 'Angle.Wrap360(765f)', '45f'],
  ] }),

d('b6-move-towards-angle', 'rotation', 3, '가까운 쪽으로 돌되 지나치지 않기', '각도는 모두 도 단위이고 반시계 방향이 양수입니다. 함수 두 개를 만드세요.\n\n`Wrap180(degrees)`: 각도를 같은 방향을 나타내는 -180 초과 180 이하의 값으로 바꿉니다. 360으로 나눈 나머지를 구한 뒤, 180보다 크면 360을 빼고, -180 이하이면 360을 더합니다. 그래서 -180은 180이 됩니다.\n\n`MoveTowardsAngle(current, target, maxStep)`: `current`를 `target` 쪽으로 가까운 방향을 따라 최대 `maxStep`도 돌린 각도를 돌려줍니다. ① `delta = Wrap180(target - current)`가 돌아야 할 각도입니다. ② `delta`의 절댓값이 `maxStep` 이하이면 `Wrap180(target)`을 돌려줍니다. ③ 아니면 `delta`가 양수일 때 `current + maxStep`, 음수일 때 `current - maxStep`을 `Wrap180`에 넣어 돌려줍니다. 정확히 반대 방향이면 `delta`가 +180이므로 반시계(+)로 돕니다. `maxStep`은 0 이상입니다.', {
  bridge: 't6-impl-move-rotate-towards-max-step',
  warm: [['포탑이 170도를 보고 있고 목표가 -170도입니다. 가까운 쪽으로 돌면 몇 도를 돌까요?', '반시계로 20도', '시계로 340도', '시계로 20도', '170도와 -170도(= 190도)는 20도 차이입니다. 그냥 빼면 -340이 나와 먼 길로 돌게 됩니다.']],
  steps: ['`Wrap180`: 360으로 나눈 나머지를 구하고, 180보다 크면 360을 빼고, -180 이하이면 360을 더한다', '`MoveTowardsAngle`: 차이를 `Wrap180`에 넣어 돌아야 할 각도를 구한다', '그 절댓값이 `maxStep` 이하이면 `Wrap180(target)`을 돌려준다', '아니면 부호에 맞춰 `maxStep`을 더하거나 빼고 `Wrap180`에 넣어 돌려준다'],
  code: `public static class Aim
{
    public static float Wrap180(float degrees)
    {
        //{
        float r = degrees % 360f;
        if (r > 180f) r ⟦-=⟧ 360f;
        if (r ⟦<=⟧ -180f) r += 360f;
        return r;
        //}
    }

    public static float MoveTowardsAngle(float current, float target, float maxStep)
    {
        //{
        float delta = Wrap180(⟦target - current⟧);
        if (MathF.Abs(delta) <= maxStep)
        {
            return Wrap180(⟦target⟧);
        }
        float step;
        if (delta > 0f)
        {
            step = maxStep;
        }
        else
        {
            step = ⟦-maxStep⟧;
        }
        return Wrap180(current ⟦+ step⟧);
        //}
    }
}`,
  unity: 'Unity의 `Mathf.DeltaAngle(current, target)`이 ①의 `delta`와 같은 값을 돌려줍니다. `Mathf.MoveTowardsAngle(current, target, maxDelta)`도 가까운 쪽으로 돌지만, 돌려주는 각도를 -180~180 범위로 다시 맞춰 주지는 않습니다.',
  tests: [
    ['Wrap180: 190은 -170, -180은 180', 'return Eq(Aim.Wrap180(190f), -170f) ?? Eq(Aim.Wrap180(-180f), 180f);'],
    ['Wrap180: 한 바퀴를 넘는 각도', 'return Eq(Aim.Wrap180(730f), 10f) ?? Eq(Aim.Wrap180(-540f), 180f);'],
    ['170에서 -170으로는 반시계로', 'Aim.MoveTowardsAngle(170f, -170f, 5f)', '175f'],
    ['-170에서 170으로는 시계로', 'Aim.MoveTowardsAngle(-170f, 170f, 5f)', '-175f'],
    ['180도 경계를 넘으면 범위를 다시 맞춘다', 'Aim.MoveTowardsAngle(175f, -170f, 10f)', '-175f'],
    ['남은 각도가 걸음과 같으면 목표', 'Aim.MoveTowardsAngle(0f, 90f, 90f)', '90f'],
    ['정반대는 반시계로 돈다', 'Aim.MoveTowardsAngle(0f, -180f, 30f)', '30f'],
    ['시계 방향으로 경계를 넘을 때도 범위를 맞춘다', 'Aim.MoveTowardsAngle(-175f, 170f, 10f)', '175f'],
    ['도착하면 목표도 범위를 맞춰 돌려준다', 'Aim.MoveTowardsAngle(170f, 190f, 30f)', '-170f'],
  ] }),

/* ---------- 왼쪽인가 오른쪽인가 ---------- */
d('b6-turn-side', 'dot-cross', 1, '목표가 왼쪽인지 오른쪽인지 알아내기', '포탑이 `forward` 방향을 보고 있습니다. 포탑에서 목표로 가는 벡터 `toTarget`이 왼쪽(반시계 방향)에 있으면 1, 오른쪽(시계 방향)에 있으면 -1을 돌려주세요. +X가 오른쪽, +Y가 위쪽인 2D 평면입니다. 2D 외적 `forward.X × toTarget.Y − forward.Y × toTarget.X`가 양수이면 왼쪽, 음수이면 오른쪽입니다. 외적이 0이면(정면이나 정반대처럼 같은 직선 위) 0을 돌려줍니다. 두 벡터의 길이는 1이 아닐 수 있습니다. 이어지는 실전 문제는 규칙이 하나 다릅니다. 거기서는 목표가 정확히 뒤에 있을 때 0이 아니라 1(왼쪽으로 돈다)을 돌려줍니다.', {
  bridge: 't6-impl-turret-cross-signed-angle',
  warm: [['내적만으로 목표가 왼쪽인지 오른쪽인지 알 수 있을까요?', '알 수 없다. 왼쪽 30도와 오른쪽 30도는 내적이 같다', '알 수 있다. 내적이 양수이면 왼쪽이다', '알 수 있다. 내적이 0이면 왼쪽이다', '내적은 앞뒤(각도의 크기)만 알려 줍니다. 좌우는 외적의 부호로 가릅니다.']],
  steps: ['2D 외적을 구한다', '양수이면 1', '음수이면 -1', '0이면 0'],
  code: `public static class Turret
{
    public static int TurnSide(Vector2 forward, Vector2 toTarget)
    {
        //{
        float cross = forward.X * ⟦toTarget.Y⟧ - forward.Y * ⟦toTarget.X⟧;
        if (cross ⟦>⟧ 0f) return 1;
        if (cross < 0f) return ⟦-1⟧;
        return 0;
        //}
    }
}`,
  tests: [
    ['오른쪽을 볼 때 위쪽은 왼쪽', 'Turret.TurnSide(new Vector2(1, 0), new Vector2(0, 1))', '1'],
    ['오른쪽을 볼 때 아래쪽은 오른쪽', 'Turret.TurnSide(new Vector2(1, 0), new Vector2(0, -1))', '-1'],
    ['정면은 0', 'Turret.TurnSide(new Vector2(1, 0), new Vector2(5, 0))', '0'],
    ['정반대도 0', 'Turret.TurnSide(new Vector2(0, 1), new Vector2(0, -3))', '0'],
    ['위를 볼 때 -X 쪽이 왼쪽', 'Turret.TurnSide(new Vector2(0, 1), new Vector2(-2, 1))', '1'],
    ['길이가 1이 아닌 벡터', 'Turret.TurnSide(new Vector2(2, 2), new Vector2(3, 1))', '-1'],
  ] }),

/* ---------- 선분에서 가장 가까운 점 ---------- */
d('b6-closest-on-segment', 'dot-cross', 1, '선분 위에서 가장 가까운 점 찾기', '선분 `a`–`b` 위의 점 가운데 `p`에 가장 가까운 점을 돌려주세요. 순서: `ab = b − a`로 두고 `t = (p − a)·ab ÷ (ab·ab)`를 구합니다(`·`는 내적). `t`는 가까운 점이 선분의 어디쯤인지를 나타내며, 0이면 `a`, 1이면 `b`입니다. `t`를 0과 1 사이로 막은 뒤 `a + ab × t`를 돌려줍니다. 막지 않으면 선분을 벗어난 점이 나옵니다. `a`와 `b`는 서로 다른 점입니다.', {
  bridge: 't6-impl-closest-point-segment-sweep',
  warm: [['`t`를 0과 1 사이로 막지 않으면 무엇을 구하게 될까요?', '선분이 아니라 끝없이 이어지는 직선 위의 가장 가까운 점', '항상 선분의 가운데 점', '항상 `a`', '검이 닿지 않는 먼 곳의 적까지 맞는 버그가 이렇게 생깁니다.']],
  steps: ['`ab`를 구한다', '`(p - a)`와 `ab`의 내적을 `ab`끼리의 내적으로 나눠 `t`를 구한다', '`t`를 0과 1 사이로 막는다', '`a + ab * t`를 돌려준다'],
  code: `public static class Segment
{
    public static Vector2 ClosestPoint(Vector2 a, Vector2 b, Vector2 p)
    {
        //{
        Vector2 ab = ⟦b - a⟧;
        float t = Vector2.Dot(⟦p - a⟧, ab) / Vector2.Dot(ab, ⟦ab⟧);
        t = Math.Clamp(t, ⟦0f⟧, ⟦1f⟧);
        return a + ab * t;
        //}
    }
}`,
  tests: [
    ['선분 가운데 쪽', 'Segment.ClosestPoint(new Vector2(0, 0), new Vector2(4, 0), new Vector2(1, 3))', 'new Vector2(1, 0)'],
    ['a보다 앞이면 a', 'Segment.ClosestPoint(new Vector2(0, 0), new Vector2(4, 0), new Vector2(-2, 1))', 'new Vector2(0, 0)'],
    ['b보다 뒤이면 b', 'Segment.ClosestPoint(new Vector2(0, 0), new Vector2(4, 0), new Vector2(9, -1))', 'new Vector2(4, 0)'],
    ['비스듬한 선분', 'Segment.ClosestPoint(new Vector2(0, 0), new Vector2(4, 4), new Vector2(4, 0))', 'new Vector2(2, 2)'],
    ['원점에서 떨어진 선분', 'Segment.ClosestPoint(new Vector2(1, 1), new Vector2(1, 5), new Vector2(3, 4))', 'new Vector2(1, 4)'],
  ] }),

/* ---------- 속력 제한 ---------- */
d('b6-truncate', 'vector', 1, '벡터의 길이를 최댓값으로 막기', '벡터 `v`의 길이가 `max`보다 크면 방향은 그대로 두고 길이를 `max`로 줄여 돌려주세요. 길이가 `max` 이하이면 `v`를 그대로 돌려줍니다. `max`는 0 이상입니다. 길이가 0인 벡터를 정규화하면 0으로 나누게 되므로, 길이를 먼저 비교하세요.', {
  bridge: 't6-impl-steering-seek-arrive-limits',
  warm: [['`(6, 8)`의 길이를 5로 막으면?', '`(3, 4)`', '`(5, 5)`', '`(5, 8)`', '길이가 10이므로 전체에 5 ÷ 10을 곱합니다. 성분을 따로 막으면 방향이 달라집니다.']],
  steps: ['길이를 구한다', '`max` 이하이면 그대로 돌려준다', '아니면 `max ÷ 길이`를 곱해 돌려준다'],
  code: `public static class Limit
{
    public static Vector2 Truncate(Vector2 v, float max)
    {
        //{
        float len = v.⟦Length⟧();
        if (len ⟦<=⟧ max) return ⟦v⟧;
        return v * (⟦max / len⟧);
        //}
    }
}`,
  unity: 'Unity에서는 `Vector2.ClampMagnitude(v, max)`가 같은 일을 합니다.',
  tests: [
    ['긴 벡터는 줄인다', 'Limit.Truncate(new Vector2(6, 8), 5f)', 'new Vector2(3, 4)'],
    ['짧은 벡터는 그대로', 'Limit.Truncate(new Vector2(1, 1), 5f)', 'new Vector2(1, 1)'],
    ['길이가 max와 같으면 그대로', 'Limit.Truncate(new Vector2(3, 4), 5f)', 'new Vector2(3, 4)'],
    ['길이가 0인 벡터', 'Limit.Truncate(Vector2.Zero, 5f)', 'Vector2.Zero'],
    ['max가 0이면 영벡터', 'Limit.Truncate(new Vector2(2, 0), 0f)', 'Vector2.Zero'],
    ['음수 성분', 'Limit.Truncate(new Vector2(0, -10), 2f)', 'new Vector2(0, -2)'],
  ] }),

/* ---------- 빠른 탄과 구 ---------- */
d('b6-approaching', 'physics', 1, '두 물체가 가까워지는 중인지 알아내기', '움직이는 두 원 A, B가 지금 서로 가까워지고 있는지 알아보세요. A의 위치와 속도는 `a0`, `va`이고 B는 `b0`, `vb`입니다. A에서 본 B의 상대 위치는 `b0 − a0`, 상대 속도는 `vb − va`입니다. 두 벡터의 내적이 0보다 작으면 가까워지는 중이므로 `true`, 0 이상이면 `false`를 돌려주세요.', {
  bridge: 't6-impl-swept-circles-time-of-impact',
  warm: [['A와 B가 같은 속도로 나란히 움직이면 상대 속도는?', '`(0, 0)`. 둘 사이의 거리가 변하지 않는다', '두 속도를 더한 값', 'B의 속도와 같다', '상대 속도는 `vb − va`입니다. 같으면 0이므로 아무리 빨라도 만나지 않습니다.']],
  steps: ['상대 위치 `b0 - a0`을 구한다', '상대 속도 `vb - va`를 구한다', '내적이 0보다 작은지 돌려준다'],
  code: `public static class Sweep
{
    public static bool Approaching(Vector2 a0, Vector2 va, Vector2 b0, Vector2 vb)
    {
        //{
        Vector2 relPos = ⟦b0 - a0⟧;
        Vector2 relVel = ⟦vb - va⟧;
        return Vector2.⟦Dot⟧(relPos, relVel) ⟦<⟧ 0f;
        //}
    }
}`,
  tests: [
    ['마주 보고 달려온다', 'Sweep.Approaching(new Vector2(0, 0), new Vector2(1, 0), new Vector2(10, 0), new Vector2(-1, 0))', 'true'],
    ['서로 멀어진다', 'Sweep.Approaching(new Vector2(0, 0), new Vector2(-1, 0), new Vector2(10, 0), new Vector2(1, 0))', 'false'],
    ['같은 속도로 나란히 간다', 'Sweep.Approaching(new Vector2(0, 0), new Vector2(3, 1), new Vector2(10, 0), new Vector2(3, 1))', 'false'],
    ['뒤에서 더 빠르게 쫓아간다', 'Sweep.Approaching(new Vector2(0, 0), new Vector2(5, 0), new Vector2(10, 0), new Vector2(2, 0))', 'true'],
    ['B가 다가와도 A가 더 빨리 달아난다', 'Sweep.Approaching(new Vector2(0, 0), new Vector2(-5, 0), new Vector2(10, 0), new Vector2(-2, 0))', 'false'],
    ['옆으로 지나가는 순간(내적 0)', 'Sweep.Approaching(new Vector2(0, 0), new Vector2(0, 0), new Vector2(0, 5), new Vector2(3, 0))', 'false'],
  ] }),

d('b6-smallest-root', 'physics', 2, '처음 닿는 순간: 이차방정식의 작은 근', '`a·t² + b·t + c = 0`을 만족하는 `t` 가운데 작은 쪽을 구하세요. `a`는 0보다 큽니다. 판별식 `D = b² − 4ac`가 0보다 작으면 근이 없으므로 `t`에 0을 넣고 `false`를 돌려줍니다. 그렇지 않으면 `t`에 `(−b − √D) ÷ (2a)`를 넣고 `true`를 돌려줍니다. `D`가 정확히 0이면 근이 하나이고 `true`입니다. 근이 음수여도 그대로 넣습니다.', {
  bridge: 't6-impl-ray-sphere-hitscan',
  warm: [['직선과 구가 만나는 `t`를 구하는 이차방정식에서 판별식이 음수라면?', '직선이 구를 만나지 않는다', '직선이 구에 두 번 닿는다', '직선이 구를 스친다', '판별식이 양수이면 두 번(들어갈 때와 나올 때), 0이면 스치고, 음수이면 만나지 않습니다.']],
  steps: ['`t`를 0으로 둔다', '판별식을 구한다', '0보다 작으면 `false`', '`(-b - 제곱근) / (2a)`를 `t`에 넣고 `true`'],
  code: `public static class Quadratic
{
    public static bool SmallestRoot(float a, float b, float c, out float t)
    {
        //{
        t = 0f;
        float disc = b * b - ⟦4f * a * c⟧;
        if (disc ⟦<⟧ 0f) return ⟦false⟧;
        t = (⟦-b - MathF.Sqrt(disc)⟧) / (⟦2f * a⟧);
        return true;
        //}
    }
}`,
  tests: [
    ['근이 둘이면 작은 쪽', 'bool ok = Quadratic.SmallestRoot(1f, -5f, 6f, out float t); return Eq(ok, true) ?? Eq(t, 2f);'],
    ['근이 없으면 false와 0', 'bool ok = Quadratic.SmallestRoot(1f, 0f, 1f, out float t); return Eq(ok, false) ?? Eq(t, 0f);'],
    ['판별식이 0이면 근 하나', 'bool ok = Quadratic.SmallestRoot(1f, -4f, 4f, out float t); return Eq(ok, true) ?? Eq(t, 2f);'],
    ['a가 1이 아닐 때', 'bool ok = Quadratic.SmallestRoot(2f, -8f, 6f, out float t); return Eq(ok, true) ?? Eq(t, 1f);'],
    ['음수인 근도 그대로', 'bool ok = Quadratic.SmallestRoot(1f, 3f, 2f, out float t); return Eq(ok, true) ?? Eq(t, -2f);'],
  ] }),

/* ---------- 선분과 선분 ---------- */
d('b6-opposite-sides', 'dot-cross', 1, '두 점이 직선의 서로 반대쪽에 있는지 검사하기', '점 `c`와 `d`가 `a`와 `b`를 지나는 직선의 서로 반대쪽에 있으면 `true`를 돌려주세요. 2D 외적 `Cross(u, v) = u.X × v.Y − u.Y × v.X`(코드에 주어져 있습니다)로 `s1 = Cross(b − a, c − a)`와 `s2 = Cross(b − a, d − a)`를 구합니다. 한쪽이 양수이고 다른 쪽이 음수이면 반대쪽입니다. 둘 중 하나라도 0이면(그 점이 직선 위에 있으면) `false`입니다. `a`와 `b`는 서로 다른 점입니다.', {
  bridge: 't6-impl-segment-segment-2d-laser',
  warm: [['`Cross(b − a, c − a)`가 0이라면 점 `c`는 어디에 있을까요?', '`a`와 `b`를 지나는 직선 위', '직선의 왼쪽', '`a`와 `b`의 한가운데', '외적이 0이면 두 벡터가 나란합니다. 선분 밖이어도 직선 위에만 있으면 0입니다.']],
  steps: ['`ab`를 구한다', '`c`와 `d`가 어느 쪽인지 외적으로 구한다', '한쪽이 양수이고 다른 쪽이 음수인지 돌려준다'],
  code: `public static class Laser
{
    static float Cross(Vector2 u, Vector2 v) => u.X * v.Y - u.Y * v.X;

    public static bool OppositeSides(Vector2 a, Vector2 b, Vector2 c, Vector2 d)
    {
        //{
        Vector2 ab = ⟦b - a⟧;
        float s1 = Cross(ab, ⟦c - a⟧);
        float s2 = Cross(ab, ⟦d - a⟧);
        return (s1 > 0f && s2 ⟦<⟧ 0f) || (s1 < 0f && s2 ⟦>⟧ 0f);
        //}
    }
}`,
  tests: [
    ['위와 아래', 'Laser.OppositeSides(new Vector2(0, 0), new Vector2(4, 0), new Vector2(1, 2), new Vector2(3, -2))', 'true'],
    ['아래와 위', 'Laser.OppositeSides(new Vector2(0, 0), new Vector2(4, 0), new Vector2(1, -2), new Vector2(3, 2))', 'true'],
    ['둘 다 같은 쪽', 'Laser.OppositeSides(new Vector2(0, 0), new Vector2(4, 0), new Vector2(1, 2), new Vector2(3, 5))', 'false'],
    ['한 점이 직선 위', 'Laser.OppositeSides(new Vector2(0, 0), new Vector2(4, 0), new Vector2(2, 0), new Vector2(1, -1))', 'false'],
    ['선분에서 멀어도 직선이 기준', 'Laser.OppositeSides(new Vector2(0, 0), new Vector2(1, 0), new Vector2(10, 1), new Vector2(20, -1))', 'true'],
    ['비스듬한 직선', 'Laser.OppositeSides(new Vector2(1, 1), new Vector2(3, 3), new Vector2(0, 2), new Vector2(2, 0))', 'true'],
  ] }),

d('b6-segment-cross-point', 'dot-cross', 3, '두 선분이 만나는 점 구하기', '선분 `a`–`b`와 선분 `c`–`d`가 만나면 `true`를 돌려주고 `point`에 만나는 점을 넣으세요. 끝점도 선분에 포함됩니다. 2D 외적 `Cross(u, v) = u.X × v.Y − u.Y × v.X`(코드에 주어져 있습니다)를 씁니다.\n\n① `r = b − a`, `s = d − c`, `denom = Cross(r, s)`. `denom`이 0이면 두 선분이 나란합니다. 이 문제에서는 나란하면 포개져 있어도 `false`입니다(이어지는 실전 문제는 다릅니다. 거기서는 포개진 경우를 따로 가려냅니다).\n② `t = Cross(c − a, s) ÷ denom`, `u = Cross(c − a, r) ÷ denom`. `t`는 만나는 점이 `a`–`b`의 어디인지(0이면 `a`, 1이면 `b`), `u`는 `c`–`d`의 어디인지(0이면 `c`, 1이면 `d`)를 나타냅니다.\n③ `t`와 `u`가 둘 다 0 이상 1 이하이면 `point = a + r × t`이고 `true`입니다. 하나라도 벗어나면 `false`입니다.\n\n`false`일 때 `point`는 `(0, 0)`입니다. 두 선분의 길이는 0이 아닙니다.', {
  bridge: 't6-impl-segment-segment-2d-laser',
  warm: [['`t`는 0.5인데 `u`가 -0.5라면?', '직선끼리는 만나지만 만나는 점이 선분 `c`–`d`의 밖이다', '두 선분이 가운데에서 만난다', '두 선분이 나란하다', '`t`와 `u`를 둘 다 검사해야 합니다. 한쪽만 보면 닿지 않는 벽에 레이저가 막힙니다.']],
  steps: ['`point`를 `(0, 0)`으로 둔다', '`r`, `s`, `denom`을 구하고 `denom`이 0이면 `false`', '`t`와 `u`를 구한다', '둘 중 하나라도 0~1을 벗어나면 `false`', '`point`에 `a + r * t`를 넣고 `true`'],
  code: `public static class Laser
{
    static float Cross(Vector2 u, Vector2 v) => u.X * v.Y - u.Y * v.X;

    public static bool Intersect(Vector2 a, Vector2 b, Vector2 c, Vector2 d, out Vector2 point)
    {
        //{
        point = Vector2.Zero;
        Vector2 r = b - a;
        Vector2 s = d - c;
        float denom = Cross(⟦r, s⟧);
        if (denom ⟦==⟧ 0f) return false;

        Vector2 ac = c - a;
        float t = Cross(ac, ⟦s⟧) / denom;
        float u = Cross(ac, ⟦r⟧) / denom;
        if (t < 0f || t > 1f) return false;
        if (u ⟦<⟧ 0f || u > 1f) return false;

        point = ⟦a + r * t⟧;
        return true;
        //}
    }
}`,
  tests: [
    ['십자로 만난다', 'bool ok = Laser.Intersect(new Vector2(0, 0), new Vector2(4, 4), new Vector2(0, 4), new Vector2(4, 0), out Vector2 p); return Eq(ok, true) ?? Eq(p, new Vector2(2, 2));'],
    ['a–b가 짧아서 닿지 않는다', 'bool ok = Laser.Intersect(new Vector2(0, 0), new Vector2(1, 1), new Vector2(0, 4), new Vector2(4, 0), out Vector2 p); return Eq(ok, false) ?? Eq(p, Vector2.Zero);'],
    ['c–d가 짧아서 닿지 않는다', 'bool ok = Laser.Intersect(new Vector2(0, 0), new Vector2(4, 0), new Vector2(2, 1), new Vector2(2, 3), out Vector2 p); return Eq(ok, false) ?? Eq(p, Vector2.Zero);'],
    ['끝점이 닿아도 만난 것', 'bool ok = Laser.Intersect(new Vector2(0, 0), new Vector2(4, 0), new Vector2(2, 0), new Vector2(2, 3), out Vector2 p); return Eq(ok, true) ?? Eq(p, new Vector2(2, 0));'],
    ['나란하면 false', 'bool ok = Laser.Intersect(new Vector2(0, 0), new Vector2(4, 0), new Vector2(0, 1), new Vector2(4, 1), out Vector2 p); return Eq(ok, false) ?? Eq(p, Vector2.Zero);'],
    ['한 직선 위에서 포개져도 false', 'bool ok = Laser.Intersect(new Vector2(0, 0), new Vector2(4, 0), new Vector2(2, 0), new Vector2(6, 0), out Vector2 p); return Eq(ok, false) ?? Eq(p, Vector2.Zero);'],
    ['a–b가 반대쪽으로 뻗어 닿지 않는다', 'bool ok = Laser.Intersect(new Vector2(1, 1), new Vector2(0, 0), new Vector2(0, 4), new Vector2(4, 0), out Vector2 p); return Eq(ok, false) ?? Eq(p, Vector2.Zero);'],
    ['c–d가 a–b에 못 미쳐 끝난다', 'bool ok = Laser.Intersect(new Vector2(0, 0), new Vector2(4, 0), new Vector2(2, 3), new Vector2(2, 1), out Vector2 p); return Eq(ok, false) ?? Eq(p, Vector2.Zero);'],
    ['끝점 b나 d에서 닿아도 만난 것', 'bool ok1 = Laser.Intersect(new Vector2(0, 0), new Vector2(2, 0), new Vector2(2, -1), new Vector2(2, 3), out Vector2 p1); bool ok2 = Laser.Intersect(new Vector2(0, 0), new Vector2(4, 0), new Vector2(2, 3), new Vector2(2, 0), out Vector2 p2); return Eq(ok1, true) ?? Eq(p1, new Vector2(2, 0)) ?? Eq(ok2, true) ?? Eq(p2, new Vector2(2, 0));'],
    ['a가 c–d 위에서 출발해도 만난 것', 'bool ok = Laser.Intersect(new Vector2(2, 0), new Vector2(2, 3), new Vector2(0, 0), new Vector2(8, 0), out Vector2 p); return Eq(ok, true) ?? Eq(p, new Vector2(2, 0));'],
  ] }),
];
