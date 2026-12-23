'use strict';
/* 중간 단계 문제: 트랙 6(게임 수학). 형식은 drills.js와 같고, bridge에 이어서 풀 실전 문제 id를 적습니다. */
const d = (id, unit, level, title, task, o) => ({ id, unit, level, title, task, ...o });

const BOX = `public struct Box
{
    public Vector2 Min, Max;
    public Box(float minX, float minY, float maxX, float maxY)
    {
        Min = new Vector2(minX, minY);
        Max = new Vector2(maxX, maxY);
    }
}

`;

module.exports = [
/* ---------- 사거리 안의 가장 가까운 적 ---------- */
d('b6-nearest-in-range', 'vector', 2, '사거리 안에서 가장 가까운 적 찾기', '`player`에서 사거리 `maxRange` 안에 있는 적 가운데 가장 가까운 적의 번호를 돌려주세요. 거리가 정확히 `maxRange`인 적도 사거리 안입니다. 사거리 안에 적이 없으면 -1, 거리가 같으면 앞의 번호입니다. `maxRange`는 0 이상입니다. 제곱근을 쓰지 말고, 제곱 거리를 `maxRange`의 제곱과 비교하세요.', {
  bridge: 't6-tutor-vector-basics-nearest-enemy',
  warm: [['사거리가 5일 때, 제곱 거리 16인 적은 사거리 안일까?', '안이다. 16은 5의 제곱인 25보다 작다', '밖이다. 16은 5보다 크다', '제곱근을 구하기 전에는 알 수 없다', '제곱 거리는 사거리의 제곱과 비교해야 합니다. 한쪽만 제곱하면 틀립니다.']],
  steps: ['사거리를 제곱해 둔다', '적마다 제곱 거리를 구한다', '사거리 제곱보다 크면 건너뛴다', '처음 찾았거나 더 가까우면 번호와 제곱 거리를 바꾼다'],
  code: `public static class Targeting
{
    public static int NearestInRange(Vector2 player, Vector2[] enemies, float maxRange)
    {
        //{
        float rangeSq = ⟦maxRange * maxRange⟧;
        int best = -1;
        float bestSq = 0f;
        for (int i = 0; i < enemies.Length; i++)
        {
            float sq = (enemies[i] - player).⟦LengthSquared⟧();
            if (sq ⟦>⟧ rangeSq) continue;
            if (best == ⟦-1⟧ || sq ⟦<⟧ bestSq) { best = i; bestSq = sq; }
        }
        return best;
        //}
    }
}`,
  unity: 'Unity에서는 제곱 거리를 `(b - a).sqrMagnitude`로 구합니다.',
  tests: [
    ['사거리 안의 적 하나', 'Targeting.NearestInRange(Vector2.Zero, new[] { new Vector2(4, 0) }, 5f)', '0'],
    ['모두 사거리 밖', 'Targeting.NearestInRange(Vector2.Zero, new[] { new Vector2(6, 0), new Vector2(0, 7) }, 5f)', '-1'],
    ['경계는 사거리 안', 'Targeting.NearestInRange(Vector2.Zero, new[] { new Vector2(3, 4) }, 5f)', '0'],
    ['같은 거리면 앞의 번호', 'Targeting.NearestInRange(Vector2.Zero, new[] { new Vector2(0, 3), new Vector2(3, 0) }, 5f)', '0'],
    ['내 위치 기준으로 뒤쪽 적이 더 가깝다', 'Targeting.NearestInRange(new Vector2(10, 0), new[] { Vector2.Zero, new Vector2(12, 0), new Vector2(10, 1) }, 3f)', '2'],
    ['1보다 짧은 사거리', 'Targeting.NearestInRange(Vector2.Zero, new[] { new Vector2(0.6f, 0) }, 0.5f)', '-1'],
    ['적이 없음', 'Targeting.NearestInRange(Vector2.Zero, new Vector2[0], 5f)', '-1'],
  ] }),

/* ---------- 투영과 반사 ---------- */
d('b6-project', 'dot-cross', 2, '벡터를 한 방향 위로 투영하기', '`v`를 `onto` 방향의 직선 위로 투영한 벡터를 돌려주세요. 투영은 `v` 안에 들어 있는 `onto` 방향 성분만 남긴 벡터입니다. 식은 `onto × (v·onto) / (onto·onto)`입니다. `onto`는 길이가 1이 아닐 수 있고, `onto`의 길이가 달라지거나 방향이 반대가 되어도 결과는 같아야 합니다. `onto`가 `(0, 0)`이면 `(0, 0)`을 돌려줍니다.', {
  bridge: 't6-impl-project-reflect-bounce',
  warm: [['`(3, 4)`를 `(2, 0)` 방향 위로 투영하면?', '`(3, 0)`', '`(6, 0)`', '`(12, 0)`', 'x 방향 성분은 3입니다. `onto·onto`로 나누면 `onto`의 길이가 결과에 영향을 주지 않습니다.']],
  steps: ['`onto`를 자기 자신과 내적해 길이의 제곱을 구한다', '0이면 `(0, 0)`을 돌려준다', '`v`와 `onto`의 내적을 길이의 제곱으로 나눈다', '그 값을 `onto`에 곱한다'],
  code: `public static class Bounce
{
    public static Vector2 Project(Vector2 v, Vector2 onto)
    {
        //{
        float lengthSq = Vector2.Dot(⟦onto⟧, onto);
        if (lengthSq ⟦== 0f⟧) return Vector2.Zero;
        float scale = Vector2.⟦Dot⟧(v, onto) ⟦/ lengthSq⟧;
        return ⟦onto⟧ * scale;
        //}
    }
}`,
  unity: 'Unity에는 3D용 `Vector3.Project(vector, onNormal)`이 있습니다.',
  tests: [
    ['x축 위로', 'Bounce.Project(new Vector2(3, 4), new Vector2(1, 0))', 'new Vector2(3, 0)'],
    ['길이가 2인 방향', 'Bounce.Project(new Vector2(3, 4), new Vector2(2, 0))', 'new Vector2(3, 0)'],
    ['반대 방향을 줘도 같다', 'Bounce.Project(new Vector2(3, 4), new Vector2(-5, 0))', 'new Vector2(3, 0)'],
    ['대각선 방향', 'Bounce.Project(new Vector2(2, 0), new Vector2(1, 1))', 'new Vector2(1, 1)'],
    ['수직이면 0', 'Bounce.Project(new Vector2(0, 5), new Vector2(3, 0))', 'Vector2.Zero'],
    ['방향이 0이면 0', 'Bounce.Project(new Vector2(3, 4), Vector2.Zero)', 'Vector2.Zero'],
  ] }),

d('b6-reflect', 'dot-cross', 2, '벽에서 튕기기: 반사 벡터', '벽에 맞은 탄환의 속도 `velocity`를 거울처럼 반사하세요. `normal`은 벽 면에 수직인 길이 1의 벡터(법선)입니다. 속도에서 법선 방향 성분만 부호를 뒤집습니다. 식은 `velocity - 2 × (velocity·normal) × normal`입니다. 속도가 벽을 향하든 벽에서 멀어지든 같은 식을 씁니다.', {
  bridge: 't6-impl-project-reflect-bounce',
  warm: [['바닥(법선 `(0, 1)`)에 속도 `(3, -4)`로 떨어진 공이 튕긴 뒤의 속도는?', '`(3, 4)`', '`(-3, 4)`', '`(3, 0)`', '법선 방향인 y 성분만 뒤집힙니다. `(3, 0)`은 튕김이 아니라 벽을 따라 미끄러질 때의 속도입니다.']],
  steps: ['속도와 법선을 내적해 법선 방향 성분의 크기를 구한다', '그 성분을 두 번 뺀다(한 번 빼면 없어지고, 한 번 더 빼면 뒤집힌다)'],
  code: `public static class Bounce
{
    public static Vector2 Reflect(Vector2 velocity, Vector2 normal)
    {
        //{
        float along = Vector2.⟦Dot⟧(velocity, normal);
        return velocity ⟦-⟧ ⟦2f⟧ * ⟦along⟧ * normal;
        //}
    }
}`,
  unity: 'Unity에는 `Vector2.Reflect(inDirection, inNormal)`과 `Vector3.Reflect`가 있습니다.',
  tests: [
    ['바닥에서 튕김', 'Bounce.Reflect(new Vector2(3, -4), new Vector2(0, 1))', 'new Vector2(3, 4)'],
    ['오른쪽 벽에서 튕김', 'Bounce.Reflect(new Vector2(5, 2), new Vector2(-1, 0))', 'new Vector2(-5, 2)'],
    ['법선을 반대로 줘도 같다', 'Bounce.Reflect(new Vector2(3, -4), new Vector2(0, -1))', 'new Vector2(3, 4)'],
    ['벽과 나란하면 그대로', 'Bounce.Reflect(new Vector2(3, 0), new Vector2(0, 1))', 'new Vector2(3, 0)'],
    ['비스듬한 벽', 'Bounce.Reflect(new Vector2(1, 0), Vector2.Normalize(new Vector2(1, 1)))', 'new Vector2(0, -1)'],
    ['속력은 그대로', 'Bounce.Reflect(new Vector2(3, -4), Vector2.Normalize(new Vector2(1, 2))).Length()', '5f'],
  ] }),

/* ---------- 프레임 수와 상관없는 이동 ---------- */
d('b6-position-at', 'unity-loop', 2, '등가속도 운동: t초 뒤의 위치 바로 구하기', '가속도가 일정할 때 `t`초 뒤의 위치를 돌려주세요. `p0`는 처음 위치, `v0`는 처음 속도입니다. 식은 `p0 + v0 × t + acceleration × t × t / 2`입니다. `t`는 0 이상입니다. 같은 시간을 프레임 몇 개로 나눠 계산하든 마지막 위치는 이 값과 같아야 합니다. 그래서 프레임마다 위치를 갱신하는 코드가 맞는지 확인하는 기준으로 씁니다.', {
  bridge: 't6-debug-framerate-smoothing-integration',
  warm: [['매 프레임 위치에 `velocity × dt`만 더하면(가속도 항 없이) 30fps와 60fps의 점프 높이는?', '서로 다르다', '항상 같다', '60fps에서만 틀린다', '한 프레임 안에서 속도가 변한 만큼을 빼먹는데, 빼먹는 양이 프레임 길이에 따라 달라집니다.']],
  steps: ['처음 속도로 움직인 양 `v0 × t`를 구한다', '가속도 때문에 더 움직인 양 `acceleration × t × t ÷ 2`를 구한다', '처음 위치에 둘을 더한다'],
  code: `public static class Motion
{
    public static Vector2 PositionAt(Vector2 p0, Vector2 v0, Vector2 acceleration, float t)
    {
        //{
        Vector2 byVelocity = ⟦v0 * t⟧;
        Vector2 byAcceleration = acceleration * (⟦0.5f⟧ * ⟦t * t⟧);
        return ⟦p0⟧ + byVelocity + byAcceleration;
        //}
    }
}`,
  tests: [
    ['가속도가 없으면 등속', 'Motion.PositionAt(new Vector2(1, 2), new Vector2(3, 0), Vector2.Zero, 0.5f)', 'new Vector2(2.5f, 2)'],
    ['1초 동안 떨어진 위치', 'Motion.PositionAt(new Vector2(0, 10), new Vector2(2, 0), new Vector2(0, -10), 1f)', 'new Vector2(2, 5)'],
    ['점프 꼭대기 (0.5초)', 'Motion.PositionAt(Vector2.Zero, new Vector2(4, 10), new Vector2(0, -20), 0.5f)', 'new Vector2(2, 2.5f)'],
    ['점프해서 땅으로 돌아옴 (1초)', 'Motion.PositionAt(Vector2.Zero, new Vector2(4, 10), new Vector2(0, -20), 1f)', 'new Vector2(4, 0)'],
    ['2초 동안 가속', 'Motion.PositionAt(Vector2.Zero, Vector2.Zero, new Vector2(0, -10), 2f)', 'new Vector2(0, -20)'],
    ['0초면 처음 위치', 'Motion.PositionAt(new Vector2(7, 8), new Vector2(3, 3), new Vector2(0, -10), 0f)', 'new Vector2(7, 8)'],
  ] }),

/* ---------- 상자와 원의 겹침 ---------- */
d('b6-range-overlap', 'physics', 2, '두 구간이 겹치는지 검사하기 (상자의 한 축)', '수직선 위의 두 구간 `aMin`~`aMax`와 `bMin`~`bMax`가 겹치는지 돌려주세요. 각 구간에서 `Min`은 `Max`보다 작습니다. 끝점만 맞닿은 것은 겹친 것이 아닙니다(`false`). 어느 구간을 먼저 넘겨도 결과는 같아야 합니다. 두 상자의 겹침 검사는 이 검사를 x축과 y축에 한 번씩 하는 것입니다.', {
  bridge: 't6-impl-aabb-circle-overlap',
  warm: [['구간 0~1과 1~2는 이 문제의 약속에서 겹칠까?', '겹치지 않는다. 끝점만 맞닿았다', '겹친다. 1을 함께 가진다', '구간의 길이에 따라 다르다', '맞닿기만 한 것은 겹침으로 보지 않기로 했습니다. 그래서 비교에 `<=`가 아니라 `<`를 씁니다.']],
  steps: ['`a`의 시작이 `b`의 끝보다 앞인지 본다', '`b`의 시작이 `a`의 끝보다 앞인지 본다', '둘 다 참일 때만 `true`. 맞닿음을 빼려고 `<=`가 아니라 `<`를 쓴다'],
  code: `public static class Collide
{
    public static bool RangesOverlap(float aMin, float aMax, float bMin, float bMax)
    {
        //{
        return aMin ⟦<⟧ ⟦bMax⟧ ⟦&&⟧ ⟦bMin⟧ < aMax;
        //}
    }
}`,
  tests: [
    ['일부가 겹침', 'Collide.RangesOverlap(0, 2, 1, 3)', 'true'],
    ['끝점만 맞닿음', 'Collide.RangesOverlap(0, 1, 1, 2)', 'false'],
    ['떨어져 있음', 'Collide.RangesOverlap(0, 1, 5, 6)', 'false'],
    ['순서를 바꿔도 떨어져 있음', 'Collide.RangesOverlap(5, 6, 0, 1)', 'false'],
    ['한 구간이 다른 구간 안에 있음', 'Collide.RangesOverlap(0, 10, 4, 5)', 'true'],
    ['순서를 바꿔도 겹침', 'Collide.RangesOverlap(5, 7, 0, 6)', 'true'],
  ] }),

d('b6-closest-point-box', 'physics', 2, '상자에서 가장 가까운 점 찾기', '상자 `box`(안쪽과 경계 포함) 위에서 점 `p`에 가장 가까운 점을 돌려주세요. `p`가 상자 안이나 경계 위에 있으면 `p` 자신입니다. x와 y를 따로따로 `Min`~`Max` 범위로 막으면(클램프) 됩니다.', {
  bridge: 't6-impl-aabb-circle-overlap',
  warm: [['상자가 x 0~4, y 0~2일 때 점 `(7, 1)`에 가장 가까운 상자 위의 점은?', '`(4, 1)`', '`(4, 2)`', '`(2, 1)`', 'x만 범위를 벗어났으므로 x만 4로 막습니다. 가장 가까운 점이 꼭 꼭짓점인 것은 아닙니다.']],
  steps: ['x를 `box.Min.X`와 `box.Max.X` 사이로 막는다', 'y를 `box.Min.Y`와 `box.Max.Y` 사이로 막는다', '두 값으로 새 벡터를 만든다'],
  code: BOX + `public static class Collide
{
    public static Vector2 ClosestPoint(Box box, Vector2 p)
    {
        //{
        float x = Math.⟦Clamp⟧(p.X, ⟦box.Min.X⟧, box.Max.X);
        float y = Math.Clamp(⟦p.Y⟧, box.Min.Y, ⟦box.Max.Y⟧);
        return new Vector2(x, y);
        //}
    }
}`,
  unity: 'Unity의 `Bounds.ClosestPoint(point)`가 3D 상자에서 같은 일을 합니다.',
  tests: [
    ['오른쪽 밖', 'Collide.ClosestPoint(new Box(0, 0, 4, 2), new Vector2(7, 1))', 'new Vector2(4, 1)'],
    ['왼쪽 위 대각선 밖', 'Collide.ClosestPoint(new Box(0, 0, 4, 2), new Vector2(-3, 5))', 'new Vector2(0, 2)'],
    ['아래쪽 밖', 'Collide.ClosestPoint(new Box(0, 0, 4, 2), new Vector2(2, -9))', 'new Vector2(2, 0)'],
    ['상자 안이면 자기 자신', 'Collide.ClosestPoint(new Box(0, 0, 4, 2), new Vector2(1, 1.5f))', 'new Vector2(1, 1.5f)'],
    ['경계 위면 자기 자신', 'Collide.ClosestPoint(new Box(0, 0, 4, 2), new Vector2(4, 2))', 'new Vector2(4, 2)'],
  ] }),

d('b6-circle-circle', 'physics', 2, '두 원이 겹치는지 검사하기', '원 두 개(중심 `c1`·반지름 `r1`, 중심 `c2`·반지름 `r2`)가 겹치는지 돌려주세요. 두 중심 사이의 거리가 두 반지름의 합보다 작을 때만 `true`입니다. 거리가 반지름의 합과 같으면(맞닿음) `false`입니다. 두 반지름은 0보다 큽니다. 제곱근을 쓰지 말고, 제곱 거리를 반지름 합의 제곱과 비교하세요. 원과 상자의 검사도 같은 모양입니다. 상자에서 원의 중심에 가장 가까운 점을 구한 뒤, 그 점까지의 거리를 반지름과 비교합니다.', {
  bridge: 't6-impl-aabb-circle-overlap',
  warm: [['반지름이 2와 3인 두 원의 중심이 4만큼 떨어져 있으면?', '겹친다. 4는 반지름의 합 5보다 작다', '겹치지 않는다. 4는 두 반지름보다 각각 크다', '맞닿기만 한다', '두 원은 중심 사이의 거리가 반지름의 합보다 작으면 겹칩니다. 거리가 정확히 5일 때가 맞닿는 경우입니다.']],
  steps: ['두 반지름의 합을 구한다', '한 중심에서 다른 중심까지의 벡터를 구한다', '그 벡터의 제곱 길이가 반지름 합의 제곱보다 작은지 돌려준다'],
  code: `public static class Collide
{
    public static bool CircleOverlap(Vector2 c1, float r1, Vector2 c2, float r2)
    {
        //{
        float sum = ⟦r1 + r2⟧;
        Vector2 diff = ⟦c2 - c1⟧;
        return diff.⟦LengthSquared⟧() ⟦<⟧ ⟦sum * sum⟧;
        //}
    }
}`,
  tests: [
    ['옆으로 겹침', 'Collide.CircleOverlap(Vector2.Zero, 2f, new Vector2(3, 0), 2f)', 'true'],
    ['옆에서 맞닿기만 함', 'Collide.CircleOverlap(Vector2.Zero, 2f, new Vector2(4, 0), 2f)', 'false'],
    ['대각선으로 맞닿기만 함', 'Collide.CircleOverlap(Vector2.Zero, 1f, new Vector2(3, 4), 4f)', 'false'],
    ['대각선으로 겹침', 'Collide.CircleOverlap(Vector2.Zero, 1f, new Vector2(3, 4), 4.5f)', 'true'],
    ['중심이 같음', 'Collide.CircleOverlap(new Vector2(1, 1), 0.5f, new Vector2(1, 1), 0.5f)', 'true'],
    ['멀리 떨어져 있음', 'Collide.CircleOverlap(new Vector2(-5, 0), 1f, new Vector2(5, 0), 2f)', 'false'],
  ] }),

/* ---------- 2D 회전 ---------- */
d('b6-rotate2d', 'rotation', 2, '2D 벡터를 각도만큼 돌리기', '2D 벡터 `v`를 원점 둘레로 `degrees`도 돌린 벡터를 돌려주세요. +x가 오른쪽, +y가 위이고, 양수 각도는 반시계 방향입니다. 식은 `x′ = x × cos − y × sin`, `y′ = x × sin + y × cos`입니다. `MathF.Cos`와 `MathF.Sin`은 라디안을 받으므로 도에 π/180을 곱해 바꿉니다.', {
  bridge: 't6-impl-rotation2d-pivot-orbit',
  warm: [['`(1, 0)`을 반시계로 90도 돌리면? (+x 오른쪽, +y 위)', '`(0, 1)`', '`(0, -1)`', '`(-1, 0)`', '오른쪽을 가리키던 화살표가 반시계로 90도 돌면 위를 가리킵니다.']],
  steps: ['도를 라디안으로 바꾼다', 'cos과 sin을 한 번씩 구한다', '새 x와 새 y를 모두 원래의 x, y로 계산한다'],
  code: `public static class Rot2D
{
    public static Vector2 Rotate(Vector2 v, float degrees)
    {
        //{
        float rad = degrees * ⟦MathF.PI / 180f⟧;
        float cos = MathF.Cos(rad);
        float sin = MathF.⟦Sin⟧(rad);
        return new Vector2(v.X * cos ⟦-⟧ v.Y * sin, v.X * ⟦sin⟧ + v.Y * ⟦cos⟧);
        //}
    }
}`,
  tests: [
    ['90도', 'Rot2D.Rotate(new Vector2(1, 0), 90f)', 'new Vector2(0, 1)'],
    ['위쪽을 90도', 'Rot2D.Rotate(new Vector2(0, 1), 90f)', 'new Vector2(-1, 0)'],
    ['음수는 시계 방향', 'Rot2D.Rotate(new Vector2(1, 0), -90f)', 'new Vector2(0, -1)'],
    ['45도', 'Rot2D.Rotate(new Vector2(1, 0), 45f)', 'new Vector2(0.7071f, 0.7071f)'],
    ['180도', 'Rot2D.Rotate(new Vector2(2, 3), 180f)', 'new Vector2(-2, -3)'],
    ['450도는 90도와 같다', 'Rot2D.Rotate(new Vector2(1, 0), 450f)', 'new Vector2(0, 1)'],
  ] }),

d('b6-rotate-pivot', 'rotation', 3, '기준점을 중심으로 돌리기', '`point`를 `pivot`(기준점)을 중심으로 `degrees`도 돌린 위치를 돌려주세요. +x가 오른쪽, +y가 위이고, 양수 각도는 반시계 방향입니다. 세 단계로 합니다: `pivot`을 빼서 기준점을 원점으로 옮기고, 원점 둘레로 돌리고(`x′ = x × cos − y × sin`, `y′ = x × sin + y × cos`), `pivot`을 다시 더합니다. `point`가 `pivot`과 같으면 결과도 `pivot`입니다.', {
  bridge: 't6-impl-rotation2d-pivot-orbit',
  warm: [['`pivot`을 빼지 않고 `point`를 그대로 돌리면 무엇을 중심으로 돌까?', '월드 원점 `(0, 0)`', '`pivot`', '`point` 자신', '회전 식은 원점을 중심으로 돕니다. 그래서 먼저 기준점이 원점에 오도록 옮깁니다.']],
  steps: ['도를 라디안으로 바꾸고 cos, sin을 구한다', '`point`에서 `pivot`을 뺀다', '뺀 벡터를 원점 둘레로 돌린다', '`pivot`을 다시 더한다'],
  code: `public static class Rot2D
{
    public static Vector2 RotateAround(Vector2 point, Vector2 pivot, float degrees)
    {
        //{
        float rad = degrees * MathF.PI / 180f;
        float cos = MathF.Cos(rad), sin = MathF.Sin(rad);
        Vector2 local = ⟦point - pivot⟧;
        Vector2 turned = new Vector2(local.X * cos ⟦-⟧ local.Y * sin, local.X * ⟦sin⟧ + local.Y * cos);
        return ⟦pivot + turned⟧;
        //}
    }
}`,
  unity: 'Unity의 `Transform.RotateAround(point, axis, angle)`은 3D에서 한 점을 지나는 축 둘레로 오브젝트의 위치와 방향을 함께 돌립니다.',
  tests: [
    ['기준점의 오른쪽 점을 90도', 'Rot2D.RotateAround(new Vector2(6, 5), new Vector2(5, 5), 90f)', 'new Vector2(5, 6)'],
    ['반 바퀴', 'Rot2D.RotateAround(new Vector2(6, 5), new Vector2(5, 5), 180f)', 'new Vector2(4, 5)'],
    ['시계 방향 90도', 'Rot2D.RotateAround(new Vector2(5, 7), new Vector2(5, 5), -90f)', 'new Vector2(7, 5)'],
    ['기준점이 원점', 'Rot2D.RotateAround(new Vector2(0, 2), Vector2.Zero, 90f)', 'new Vector2(-2, 0)'],
    ['기준점과 같은 점', 'Rot2D.RotateAround(new Vector2(3, 4), new Vector2(3, 4), 77f)', 'new Vector2(3, 4)'],
    ['기준점까지의 거리는 그대로', '(Rot2D.RotateAround(new Vector2(8, 9), new Vector2(5, 5), 33f) - new Vector2(5, 5)).Length()', '5f'],
  ] }),

d('b6-orbit', 'rotation', 2, '중심 둘레를 도는 구슬의 위치', '`center` 둘레를 도는 구슬의 `time`초 뒤 위치를 돌려주세요. 0초일 때 구슬은 `center`에서 `startDegrees`도 방향으로 `radius`만큼 떨어져 있습니다. 0도는 +x 쪽이고 양수 각도는 반시계 방향입니다(+y가 위). 구슬은 1초에 `degreesPerSecond`도씩 돌고, 이 값이 음수면 시계 방향으로 돕니다. 지금 각도는 `startDegrees + degreesPerSecond × time`이고, 위치는 `center + radius × (cos, sin)`입니다. `radius`는 0 이상, `time`은 0 이상입니다.', {
  bridge: 't6-impl-rotation2d-pivot-orbit',
  warm: [['매 프레임 "이전 위치를 조금 돌리기"를 되풀이하는 것보다 시간으로 각도를 바로 계산하면 좋은 점은?', '작은 계산 오차가 프레임마다 쌓이지 않는다', '삼각함수를 쓰지 않아도 된다', '구슬이 더 빨리 돈다', '이전 결과에 계속 덧붙이면 오차도 함께 쌓입니다. 시간에서 바로 구하면 매번 새로 계산합니다.']],
  steps: ['지금 각도를 구한다: 시작 각도 + 초당 각도 × 시간', '도를 라디안으로 바꾼다', '중심에 반지름 × (cos, sin)을 더한다'],
  code: `public static class Rot2D
{
    public static Vector2 OrbitPosition(Vector2 center, float radius, float startDegrees, float degreesPerSecond, float time)
    {
        //{
        float degrees = startDegrees + ⟦degreesPerSecond * time⟧;
        float rad = degrees * ⟦MathF.PI / 180f⟧;
        return ⟦center⟧ + ⟦radius⟧ * new Vector2(MathF.⟦Cos⟧(rad), MathF.Sin(rad));
        //}
    }
}`,
  tests: [
    ['0초에는 시작 위치', 'Rot2D.OrbitPosition(new Vector2(10, 0), 2f, 0f, 90f, 0f)', 'new Vector2(12, 0)'],
    ['1초 뒤 90도', 'Rot2D.OrbitPosition(new Vector2(10, 0), 2f, 0f, 90f, 1f)', 'new Vector2(10, 2)'],
    ['시작 각도가 90도', 'Rot2D.OrbitPosition(new Vector2(10, 0), 2f, 90f, 90f, 1f)', 'new Vector2(8, 0)'],
    ['음수 속도는 시계 방향', 'Rot2D.OrbitPosition(new Vector2(10, 0), 2f, 0f, -90f, 1f)', 'new Vector2(10, -2)'],
    ['0.5초 뒤 45도', 'Rot2D.OrbitPosition(new Vector2(10, 0), 2f, 0f, 90f, 0.5f)', 'new Vector2(11.4142f, 1.4142f)'],
    ['반지름이 0이면 중심', 'Rot2D.OrbitPosition(new Vector2(10, 3), 0f, 30f, 90f, 2f)', 'new Vector2(10, 3)'],
  ] }),
];
