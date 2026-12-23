'use strict';
/* 중간 단계 문제: 트랙 3(알고리즘) 실전 문제로 가는 다리. 형식은 drills.js와 같고, bridge에 이어질 실전 문제 id를 적습니다. */
const d = (id, unit, level, title, task, o) => ({ id, unit, level, title, task, ...o });
const J = 'static class __T { public static string J(IEnumerable<int> a) => string.Join(",", a); }';

module.exports = [
/* ---------- 광역 스킬 판정 (균일 격자) ---------- */
d('b3-circle-cells', 'perf', 2, '원이 걸치는 칸이 몇 개인지 세기', '맵을 한 변이 `cellSize`인 정사각형 칸으로 나눴습니다. 좌표 `x`가 속한 칸 번호는 `Floor(x / cellSize)`입니다(세로도 같습니다). 중심 `(cx, cy)`, 반지름 `radius`인 원을 딱 맞게 감싸는 정사각형은 가로 `cx - radius`부터 `cx + radius`까지, 세로 `cy - radius`부터 `cy + radius`까지입니다. 이 정사각형이 걸치는 칸의 수를 돌려주세요. 정사각형의 끝이 칸의 경계에 정확히 놓이면 `Floor`로 나온 칸 번호를 그대로 씁니다. `radius`는 0 이상, `cellSize`는 0보다 큽니다.', {
  bridge: 't3-impl-aoe-uniform-grid',
  warm: [['칸 번호가 2번부터 5번까지면 모두 몇 칸?', '`4`', '`3`', '`5`', '끝 번호에서 처음 번호를 빼고 1을 더합니다. 5 - 2 + 1 = 4.']],
  steps: ['가로의 처음 칸과 끝 칸 번호를 `Floor`로 구한다', '세로도 같은 방법으로 구한다', '가로 칸 수 × 세로 칸 수를 돌려준다 (끝 - 처음 + 1)'],
  code: `public static class GridRange
{
    public static int CountCells(float cx, float cy, float radius, float cellSize)
    {
        //{
        int minX = (int)MathF.Floor(⟦(cx - radius)⟧ / cellSize);
        int maxX = (int)MathF.Floor((cx + radius) / cellSize);
        int minY = (int)⟦MathF.Floor⟧((cy - radius) / cellSize);
        int maxY = (int)MathF.Floor(⟦(cy + radius)⟧ / cellSize);
        return (maxX - minX ⟦+ 1⟧) * (maxY - minY + 1);
        //}
    }
}`,
  tests: [['한 칸 안에 들어감', 'GridRange.CountCells(2f, 2f, 1f, 4f)', '1'], ['옆 칸에 걸침', 'GridRange.CountCells(3.5f, 2f, 1f, 4f)', '2'], ['원점을 덮는 큰 원', 'GridRange.CountCells(0f, 0f, 6f, 4f)', '16'], ['0을 사이에 둔 작은 원', 'GridRange.CountCells(-0.5f, 2f, 1f, 4f)', '2'], ['끝이 경계에 정확히 놓임', 'GridRange.CountCells(2f, 2f, 2f, 4f)', '4'], ['반지름 0', 'GridRange.CountCells(5f, 5f, 0f, 4f)', '1']] }),

d('b3-circle-query', 'perf', 3, '원이 걸치는 칸만 살펴서 맞은 적 세기', '`cells`에는 적의 위치가 칸별로 담겨 있습니다. 키(찾을 때 쓰는 값)는 `(가로 칸 번호, 세로 칸 번호)`이고, 위치 `p`는 `(Floor(p.X / cellSize), Floor(p.Y / cellSize))` 칸에 들어 있습니다. 적이 없는 칸은 `cells`에 없습니다. 중심 `center`, 반지름 `radius`인 원 안에 있는 적의 수를 돌려주세요. 원을 감싸는 정사각형(가로·세로 모두 중심 ± 반지름)이 걸치는 칸만 살펴보고, 그 칸의 적마다 제곱 거리로 원 안인지 확인합니다. 거리가 반지름과 정확히 같으면 맞은 것입니다. 채점은 결과만 봅니다.', {
  bridge: 't3-impl-aoe-uniform-grid',
  warm: [['원을 감싸는 정사각형 안에 있는 적은 모두 원 안에 있을까요?', '아니다. 모서리 쪽은 원 밖이다', '그렇다. 정사각형이 원과 같다', '칸 크기가 작으면 그렇다', '정사각형의 모서리는 원보다 바깥입니다. 그래서 칸으로 후보를 고른 뒤 거리로 한 번 더 확인합니다.']],
  steps: ['정사각형이 걸치는 칸 번호의 범위를 `Floor`로 구한다', '그 범위의 칸을 두 겹 반복문으로 돈다', '칸이 `cells`에 없으면 건너뛴다', '칸 안의 적마다 제곱 거리가 반지름의 제곱 이하인지 확인하고 센다'],
  code: `public static class GridQuery
{
    public static int CountInCircle(Dictionary<(int, int), List<Vector2>> cells, float cellSize, Vector2 center, float radius)
    {
        //{
        int minX = (int)MathF.Floor((center.X - radius) / cellSize);
        int maxX = (int)MathF.Floor((center.X + radius) / cellSize);
        int minY = (int)MathF.Floor((center.Y - radius) / cellSize);
        int maxY = (int)MathF.Floor((center.Y + radius) / cellSize);
        int count = 0;
        for (int y = minY; y ⟦<= maxY⟧; y++)
        for (int x = minX; x <= maxX; x++)
        {
            if (!cells.⟦TryGetValue⟧((x, y), out List<Vector2> list)) continue;
            foreach (Vector2 p in list)
            {
                if (Vector2.⟦DistanceSquared⟧(p, center) ⟦<=⟧ radius * radius) count++;
            }
        }
        return count;
        //}
    }
}`,
  unity: 'Unity의 `Vector2`에는 `DistanceSquared`가 없습니다. `(p - center).sqrMagnitude`를 씁니다.',
  extra: `static class __G
{
    public static Dictionary<(int, int), List<Vector2>> Build(float cs, params Vector2[] ps)
    {
        var d = new Dictionary<(int, int), List<Vector2>>();
        foreach (var p in ps)
        {
            var k = ((int)MathF.Floor(p.X / cs), (int)MathF.Floor(p.Y / cs));
            if (!d.TryGetValue(k, out var l)) d[k] = l = new List<Vector2>();
            l.Add(p);
        }
        return d;
    }
}`,
  tests: [['같은 칸 안에서 고르기', 'GridQuery.CountInCircle(__G.Build(4f, new Vector2(1, 1), new Vector2(3, 3)), 4f, new Vector2(1, 1), 1f)', '1'],
    ['여러 칸에 걸친 큰 원', 'GridQuery.CountInCircle(__G.Build(4f, new Vector2(1, 1), new Vector2(9, 1), new Vector2(-7, 1), new Vector2(1, 13)), 4f, new Vector2(1, 1), 8.5f)', '3'],
    ['경계는 포함, 모서리 쪽은 제외', 'GridQuery.CountInCircle(__G.Build(4f, new Vector2(4, 0), new Vector2(0, -4), new Vector2(3, 3)), 4f, new Vector2(0, 0), 4f)', '2'],
    ['음수 좌표의 칸', 'GridQuery.CountInCircle(__G.Build(4f, new Vector2(-1, -1), new Vector2(-5, -5)), 4f, new Vector2(-1.5f, -1.5f), 1f)', '1'],
    ['적이 없는 격자', 'GridQuery.CountInCircle(__G.Build(4f), 4f, new Vector2(0, 0), 10f)', '0']] }),

/* ---------- 스택형 인벤토리 ---------- */
d('b3-stack-fill', 'cs-collection', 2, '칸마다 최대 개수까지 앞에서부터 채우기', '같은 아이템만 담는 칸들이 있습니다. `counts[i]`는 i번 칸에 든 개수이고, 한 칸에는 `maxStack`개까지 들어갑니다. 아이템 `amount`개를 앞 칸부터 빈자리만큼 채워 넣고, 끝내 넣지 못한 개수를 돌려주세요. 전부 들어갔으면 0입니다. `amount`는 1 이상입니다.', {
  bridge: 't3-impl-inventory-stacking',
  warm: [['한 칸에 5개까지 들어가고 지금 3개가 있습니다. 4개를 넣으려 하면 이 칸에 들어가는 개수는?', '`2`', '`4`', '`5`', '빈자리는 5 - 3 = 2입니다. 넣을 개수와 빈자리 중 작은 쪽만큼 들어갑니다.']],
  steps: ['앞 칸부터 돌되, 넣을 것이 남아 있는 동안만 돈다', '이 칸의 빈자리를 구한다', '넣을 개수와 빈자리 중 작은 쪽만큼 넣는다', '남은 개수를 돌려준다'],
  code: `public static class Bag
{
    public static int Fill(int[] counts, int maxStack, int amount)
    {
        //{
        for (int i = 0; i < counts.Length && amount > 0; i++)
        {
            int room = ⟦maxStack - counts[i]⟧;
            int put = Math.⟦Min⟧(amount, room);
            counts[i] ⟦+=⟧ put;
            amount -= put;
        }
        return ⟦amount⟧;
        //}
    }
}`,
  extra: J,
  tests: [['앞 칸을 먼저 채우고 다음 칸으로', 'var c = new[] { 3, 0, 0 }; int left = Bag.Fill(c, 5, 4); return Eq(__T.J(c) + " 남음 " + left, "5,2,0 남음 0");'],
    ['가득 찬 칸은 건너뜀', 'var c = new[] { 5, 1, 5 }; int left = Bag.Fill(c, 5, 3); return Eq(__T.J(c) + " 남음 " + left, "5,4,5 남음 0");'],
    ['다 못 넣으면 남은 개수', 'var c = new[] { 4, 4 }; int left = Bag.Fill(c, 5, 7); return Eq(__T.J(c) + " 남음 " + left, "5,5 남음 5");'],
    ['딱 맞게 채움', 'var c = new[] { 0, 0 }; int left = Bag.Fill(c, 5, 10); return Eq(__T.J(c) + " 남음 " + left, "5,5 남음 0");'],
    ['모든 칸이 가득 참', 'var c = new[] { 5, 5 }; int left = Bag.Fill(c, 5, 2); return Eq(__T.J(c) + " 남음 " + left, "5,5 남음 2");']] }),

d('b3-stack-take', 'cs-collection', 2, '모자라면 손대지 않고, 충분하면 뒤 칸부터 빼기', '`counts[i]`는 i번 칸에 든 개수입니다. 모든 칸의 합이 `amount` 이상이면 뒤 칸부터 `amount`개를 빼고 `true`를 돌려주세요. 합이 `amount`보다 적으면 어떤 칸도 바꾸지 않고 `false`를 돌려줍니다. `amount`는 1 이상입니다.', {
  bridge: 't3-impl-inventory-stacking',
  warm: [['모두 3개 있는데 4개를 빼 달라고 합니다. 올바른 처리는?', '하나도 빼지 않고 `false`', '3개를 빼고 `false`', '3개를 빼고 `true`', '빼다가 모자란 것을 알면 이미 늦습니다. 먼저 충분한지 확인하고, 모자라면 아무것도 바꾸지 않습니다.']],
  steps: ['모든 칸의 합을 구한다', '합이 모자라면 바로 `false`', '뒤 칸부터 돌며 뺄 개수와 그 칸의 개수 중 작은 쪽만큼 뺀다', '`true`를 돌려준다'],
  code: `public static class Bag
{
    public static bool Take(int[] counts, int amount)
    {
        //{
        int total = 0;
        foreach (int c in counts) total += c;
        if (total ⟦<⟧ amount) return false;
        for (int i = ⟦counts.Length - 1⟧; i >= 0 && amount > 0; i--)
        {
            int take = Math.Min(amount, ⟦counts[i]⟧);
            counts[i] -= take;
            amount -= take;
        }
        return true;
        //}
    }
}`,
  extra: J,
  tests: [['뒤 칸부터 뺀다', 'var c = new[] { 5, 1, 2 }; bool ok = Bag.Take(c, 3); return Eq(__T.J(c) + (ok ? " 성공" : " 실패"), "5,0,0 성공");'],
    ['한 칸 안에서 끝남', 'var c = new[] { 5, 4 }; bool ok = Bag.Take(c, 3); return Eq(__T.J(c) + (ok ? " 성공" : " 실패"), "5,1 성공");'],
    ['모자라면 그대로 두고 실패', 'var c = new[] { 2, 1 }; bool ok = Bag.Take(c, 4); return Eq(__T.J(c) + (ok ? " 성공" : " 실패"), "2,1 실패");'],
    ['가진 것을 전부 뺌', 'var c = new[] { 2, 3 }; bool ok = Bag.Take(c, 5); return Eq(__T.J(c) + (ok ? " 성공" : " 실패"), "0,0 성공");'],
    ['빈 칸이 섞여 있음', 'var c = new[] { 3, 0, 2, 0 }; bool ok = Bag.Take(c, 4); return Eq(__T.J(c) + (ok ? " 성공" : " 실패"), "1,0,0,0 성공");']] }),

/* ---------- 가중치 뽑기 ---------- */
d('b3-weighted-pick', 'cs-basic', 3, '누적 가중치를 만들고 주어진 수로 항목 고르기', '가중치가 클수록 자주 뽑히는 뽑기입니다. 두 함수를 만드세요. `BuildCumulative(weights)`는 누적 배열을 돌려줍니다. 누적 배열의 i번 값은 `weights[0]`부터 `weights[i]`까지의 합입니다. `PickIndex(cumulative, roll)`은 누적 값이 `roll`보다 큰 첫 번호를 돌려줍니다. 예를 들어 가중치가 70, 25, 5이면 누적 배열은 70, 95, 100이고, `roll`이 0~69이면 0번, 70~94이면 1번, 95~99이면 2번입니다. 가중치는 모두 1 이상이고 1개 이상 들어옵니다. `roll`은 0 이상이고 마지막 누적 값보다 작습니다. `PickIndex`는 앞에서부터 차례로 보며 찾으면 됩니다. 실전 문제에서는 같은 일을 이분 탐색으로 더 빠르게 합니다.', {
  bridge: 't3-tutor-weighted-random-loot',
  warm: [['누적 배열이 70, 95, 100일 때 `roll`이 70이면 몇 번?', '1번', '0번', '2번', '0번의 구간은 0~69로 70개입니다. 70은 누적 값 70보다 크지 않으므로 다음 항목의 차례입니다.']],
  steps: ['`BuildCumulative`: 합을 하나씩 더해 가며 그때의 합을 적는다', '`PickIndex`: 앞에서부터 누적 값을 하나씩 본다', '`roll`보다 큰 누적 값을 처음 만나면 그 번호를 돌려준다'],
  code: `public static class Loot
{
    public static int[] BuildCumulative(int[] weights)
    {
        //{
        int[] cumulative = new int[weights.Length];
        int sum = 0;
        for (int i = 0; i < weights.Length; i++)
        {
            sum ⟦+=⟧ weights[i];
            cumulative[i] = ⟦sum⟧;
        }
        return cumulative;
        //}
    }

    public static int PickIndex(int[] cumulative, int roll)
    {
        //{
        for (int i = 0; i < cumulative.Length; i++)
        {
            if (cumulative[i] ⟦>⟧ roll) return ⟦i⟧;
        }
        return cumulative.Length - 1;
        //}
    }
}`,
  extra: J,
  tests: [['누적 배열 만들기', '__T.J(Loot.BuildCumulative(new[] { 70, 25, 5 }))', '"70,95,100"'],
    ['roll 0은 첫 항목', 'Loot.PickIndex(new[] { 70, 95, 100 }, 0)', '0'],
    ['첫 구간의 마지막 수 69', 'Loot.PickIndex(new[] { 70, 95, 100 }, 69)', '0'],
    ['경계 70은 둘째 항목', 'Loot.PickIndex(new[] { 70, 95, 100 }, 70)', '1'],
    ['마지막 수 99는 마지막 항목', 'Loot.PickIndex(new[] { 70, 95, 100 }, 99)', '2'],
    ['가중치가 모두 1', 'Loot.PickIndex(Loot.BuildCumulative(new[] { 1, 1, 1 }), 1)', '1']] }),

/* ---------- 상위 K개 랭킹 (최소 힙) ---------- */
d('b3-heap-push', 'cs-collection', 2, '최소 힙에 값 넣기: 위로 올리기', '리스트 하나로 최소 힙을 나타냅니다. 최소 힙은 모든 칸에서 부모의 값이 자식의 값보다 크지 않은 구조이고, 그래서 가장 작은 값이 0번에 있습니다. i번 칸의 부모는 `(i - 1) / 2`번 칸입니다. `heap`은 이미 이 규칙을 지키고 있습니다. `value`를 맨 뒤에 넣은 다음, 부모가 더 큰 동안 부모와 자리를 바꾸며 위로 올리세요. 부모와 값이 같으면 멈춥니다.', {
  bridge: 't3-impl-leaderboard-topk-minheap',
  warm: [['4번 칸의 부모는 몇 번 칸?', '1번', '2번', '3번', '(4 - 1) / 2 = 1입니다. 정수 나눗셈이라 소수는 버립니다. 1번 칸의 자식이 3번과 4번입니다.']],
  steps: ['값을 맨 뒤에 넣고 그 번호를 기억한다', '0번이 아닌 동안 부모 번호를 구한다', '부모가 더 크지 않으면 멈춘다', '부모와 자리를 바꾸고 부모 번호로 올라간다'],
  code: `public static class MinHeap
{
    public static void Push(List<int> heap, int value)
    {
        //{
        heap.Add(value);
        int i = heap.Count - 1;
        while (i ⟦> 0⟧)
        {
            int parent = ⟦(i - 1) / 2⟧;
            if (heap[parent] ⟦<=⟧ heap[i]) break;
            (heap[parent], heap[i]) = (heap[i], heap[parent]);
            i = ⟦parent⟧;
        }
        //}
    }
}`,
  unity: '.NET 6 이상에는 우선순위가 가장 작은 것부터 꺼내 주는 `PriorityQueue<TElement, TPriority>`가 들어 있습니다. Unity에서는 버전에 따라 이 클래스를 쓸 수 없으므로(.NET Standard 2.1에는 없습니다) 직접 만든 힙을 그대로 쓰게 됩니다.',
  extra: J,
  tests: [['빈 힙에 넣기', 'var h = new List<int>(); MinHeap.Push(h, 5); return Eq(__T.J(h), "5");'],
    ['큰 값은 맨 뒤에 그대로', 'var h = new List<int> { 1, 3, 2 }; MinHeap.Push(h, 4); return Eq(__T.J(h), "1,3,2,4");'],
    ['한 번만 올라감', 'var h = new List<int> { 1, 3, 2 }; MinHeap.Push(h, 2); return Eq(__T.J(h), "1,2,2,3");'],
    ['가장 작은 값은 0번까지', 'var h = new List<int> { 2, 5, 3, 9 }; MinHeap.Push(h, 1); return Eq(__T.J(h), "1,2,3,9,5");'],
    ['큰 값부터 다섯 번 넣기', 'var h = new List<int>(); foreach (int v in new[] { 5, 4, 3, 2, 1 }) MinHeap.Push(h, v); return Eq(__T.J(h), "1,2,4,5,3");']] }),

d('b3-heap-pop', 'cs-collection', 3, '최소 힙에서 가장 작은 값 꺼내기: 아래로 내리기', '리스트로 나타낸 최소 힙입니다. 부모의 값은 자식의 값보다 크지 않고, i번 칸의 자식은 `2 * i + 1`번(왼쪽)과 `2 * i + 2`번(오른쪽)입니다. `heap`은 이 규칙을 지키고 있고 값이 1개 이상 들어 있습니다. 0번의 값을 꺼내 돌려주세요. 꺼낸 자리에는 맨 뒤의 값을 옮기고 맨 뒤 칸을 지웁니다. 그다음 0번부터 시작해, 자식 중 더 작은 쪽이 자신보다 작으면 그 자식과 자리를 바꾸며 아래로 내립니다. 두 자식의 값이 같으면 왼쪽과 바꿉니다. 자신보다 작은 자식이 없으면 멈춥니다.', {
  bridge: 't3-impl-leaderboard-topk-minheap',
  warm: [['내려갈 때 두 자식 중 어느 쪽과 바꿔야 할까요?', '더 작은 쪽', '항상 왼쪽', '더 큰 쪽', '위로 올라온 값은 다른 자식의 부모가 됩니다. 더 작은 쪽을 올려야 부모가 자식보다 크지 않다는 규칙이 지켜집니다.']],
  steps: ['0번의 값을 따로 담아 둔다', '맨 뒤의 값을 0번에 옮기고 맨 뒤 칸을 지운다', '왼쪽·오른쪽 자식 중 리스트 안에 있고 더 작은 칸을 찾는다', '그런 자식이 없으면 멈추고, 있으면 바꾼 뒤 그 칸에서 반복한다', '담아 둔 값을 돌려준다'],
  code: `public static class MinHeap
{
    public static int Pop(List<int> heap)
    {
        //{
        int top = heap[0];
        int last = heap.Count - 1;
        heap[0] = heap[last];
        heap.RemoveAt(last);
        int i = 0;
        while (true)
        {
            int left = ⟦2 * i + 1⟧, right = left + 1, small = i;
            if (left < heap.Count && heap[left] ⟦<⟧ heap[small]) small = left;
            if (right ⟦< heap.Count⟧ && heap[right] < heap[small]) small = right;
            if (small ⟦== i⟧) break;
            (heap[i], heap[small]) = (heap[small], heap[i]);
            i = ⟦small⟧;
        }
        return top;
        //}
    }
}`,
  extra: J,
  tests: [['가장 작은 값을 돌려준다', 'var h = new List<int> { 1, 3, 2 }; int t = MinHeap.Pop(h); return Eq(t + " | " + __T.J(h), "1 | 2,3");'],
    ['하나 남은 힙', 'var h = new List<int> { 7 }; int t = MinHeap.Pop(h); return Eq(t + " | " + __T.J(h), "7 | ");'],
    ['왼쪽 자식과 바꿈', 'var h = new List<int> { 1, 2, 4, 5, 3 }; int t = MinHeap.Pop(h); return Eq(t + " | " + __T.J(h), "1 | 2,3,4,5");'],
    ['두 자식이 같으면 왼쪽과 바꿈', 'var h = new List<int> { 1, 2, 2, 3 }; int t = MinHeap.Pop(h); return Eq(t + " | " + __T.J(h), "1 | 2,3,2");'],
    ['오른쪽 자식이 더 작음', 'var h = new List<int> { 1, 5, 2, 9, 6, 4 }; int t = MinHeap.Pop(h); return Eq(t + " | " + __T.J(h), "1 | 2,5,4,9,6");'],
    ['두 단계 내려감', 'var h = new List<int> { 1, 2, 3, 4, 5, 6, 7, 8 }; int t = MinHeap.Pop(h); return Eq(t + " | " + __T.J(h), "1 | 2,4,3,8,5,6,7");'],
    ['모두 꺼내면 작은 값부터', 'var h = new List<int> { 1, 2, 4, 5, 3 }; var o = new List<int>(); while (h.Count > 0) o.Add(MinHeap.Pop(h)); return Eq(__T.J(o), "1,2,3,4,5");']] }),

/* ---------- 매치-3 ---------- */
d('b3-match-row', 'cs-basic', 2, '한 줄에서 3개 이상 이어진 보석 지우기', '보석 한 줄 `row`가 있습니다. 0은 빈칸이고 1 이상은 보석의 색입니다. 같은 색이 3개 이상 이어진 구간을 모두 찾아 그 칸을 0으로 바꾸고, 지운 칸의 수를 돌려주세요. 4개나 5개가 이어져 있으면 전부 지웁니다. 2개 이하는 그대로 둡니다. 빈칸은 3개가 이어져 있어도 지운 것으로 세지 않습니다.', {
  bridge: 't3-impl-match3-clear-and-gravity',
  warm: [['`{ 1, 1, 0, 1 }`에서 지워지는 칸은 몇 개?', '`0`', '`3`', '`2`', '같은 색이 3개지만 가운데 빈칸 때문에 이어져 있지 않습니다. 이어진 것은 2개뿐입니다.']],
  steps: ['구간의 시작 번호를 0으로 둔다', '시작 칸과 같은 값이 이어지는 끝을 찾는다', '빈칸이 아니고 길이가 3 이상이면 구간을 0으로 바꾸고 길이를 더한다', '다음 구간의 시작을 방금 찾은 끝으로 옮긴다'],
  code: `public static class Match
{
    public static int ClearRuns(int[] row)
    {
        //{
        int cleared = 0;
        int start = 0;
        while (start < row.Length)
        {
            int end = start + 1;
            while (end < row.Length && row[end] ⟦== row[start]⟧) end++;
            int len = ⟦end - start⟧;
            if (row[start] ⟦!= 0⟧ && len ⟦>= 3⟧)
            {
                for (int i = start; i < end; i++) row[i] = 0;
                cleared += len;
            }
            start = ⟦end⟧;
        }
        return cleared;
        //}
    }
}`,
  extra: J,
  tests: [['세 개가 이어짐', 'var r = new[] { 1, 1, 1, 2 }; int n = Match.ClearRuns(r); return Eq(__T.J(r) + " 지움 " + n, "0,0,0,2 지움 3");'],
    ['끊기거나 두 개뿐이면 그대로', 'var r = new[] { 1, 1, 0, 1, 2, 2 }; int n = Match.ClearRuns(r); return Eq(__T.J(r) + " 지움 " + n, "1,1,0,1,2,2 지움 0");'],
    ['다섯 개는 전부 지움', 'var r = new[] { 3, 3, 3, 3, 3 }; int n = Match.ClearRuns(r); return Eq(__T.J(r) + " 지움 " + n, "0,0,0,0,0 지움 5");'],
    ['빈칸 세 개는 세지 않음', 'var r = new[] { 0, 0, 0, 1 }; int n = Match.ClearRuns(r); return Eq(__T.J(r) + " 지움 " + n, "0,0,0,1 지움 0");'],
    ['구간이 두 개', 'var r = new[] { 1, 1, 1, 2, 2, 2, 2, 5 }; int n = Match.ClearRuns(r); return Eq(__T.J(r) + " 지움 " + n, "0,0,0,0,0,0,0,5 지움 7");'],
    ['줄의 끝에 붙은 구간', 'var r = new[] { 2, 1, 1, 1 }; int n = Match.ClearRuns(r); return Eq(__T.J(r) + " 지움 " + n, "2,0,0,0 지움 3");']] }),

d('b3-gravity-column', 'cs-basic', 2, '한 열의 보석을 아래로 떨어뜨리기', '보석 한 열 `column`이 있습니다. 0번이 맨 위, 마지막 번호가 맨 아래입니다. 0은 빈칸이고 1 이상은 보석입니다. 받은 배열을 고쳐서, 보석이 아래쪽에 빈틈없이 쌓이고 빈칸은 모두 위쪽에 모이게 하세요. 보석끼리의 위아래 순서는 바뀌면 안 됩니다.', {
  bridge: 't3-impl-match3-clear-and-gravity',
  warm: [['위에서부터 `{ 2, 0, 1, 0 }`인 열을 떨어뜨리면?', '`{ 0, 0, 2, 1 }`', '`{ 0, 0, 1, 2 }`', '`{ 2, 1, 0, 0 }`', '보석은 아래(뒤쪽 번호)로 모이고, 2가 1보다 위에 있던 순서는 그대로입니다. 정렬하는 것이 아닙니다.']],
  steps: ['보석을 놓을 자리를 맨 아래 번호로 둔다', '아래에서 위로 읽으며 보석을 만나면 놓을 자리에 옮기고, 놓을 자리를 한 칸 위로 올린다', '남은 위쪽 칸을 모두 0으로 채운다'],
  code: `public static class Match
{
    public static void Fall(int[] column)
    {
        //{
        int write = ⟦column.Length - 1⟧;
        for (int read = column.Length - 1; read >= 0; read--)
        {
            if (column[read] ⟦== 0⟧) continue;
            column[write] = ⟦column[read]⟧;
            write⟦--⟧;
        }
        while (⟦write >= 0⟧)
        {
            column[write] = 0;
            write--;
        }
        //}
    }
}`,
  extra: J,
  tests: [['빈칸이 여기저기 있음', 'var c = new[] { 3, 0, 0, 1, 0, 2 }; Match.Fall(c); return Eq(__T.J(c), "0,0,0,3,1,2");'],
    ['이미 바닥에 쌓여 있음', 'var c = new[] { 0, 1, 2 }; Match.Fall(c); return Eq(__T.J(c), "0,1,2");'],
    ['빈칸이 없음', 'var c = new[] { 1, 2, 3 }; Match.Fall(c); return Eq(__T.J(c), "1,2,3");'],
    ['맨 위의 보석 하나', 'var c = new[] { 5, 0, 0 }; Match.Fall(c); return Eq(__T.J(c), "0,0,5");'],
    ['큰 값이 위에 있어도 순서 유지', 'var c = new[] { 2, 0, 1, 0 }; Match.Fall(c); return Eq(__T.J(c), "0,0,2,1");'],
    ['전부 빈칸', 'var c = new[] { 0, 0 }; Match.Fall(c); return Eq(__T.J(c), "0,0");']] }),

/* ---------- 최근 N초 DPS ---------- */
d('b3-window-sum', 'cs-collection', 2, '최근 일정 시간 동안의 합: 큐에서 오래된 기록 버리기', '최근 `window` 밀리초 동안 들어온 값의 합을 구하는 클래스입니다. `Add(time, amount)`는 기록 하나를 넣습니다. `SumAt(now)`는 시각이 `now - window`보다 크고 `now` 이하인 기록의 합을 돌려줍니다. 시각이 정확히 `now - window`인 기록은 포함하지 않습니다. `SumAt`은 범위를 벗어난 오래된 기록을 큐에서 버려야 하고, 그래서 `SumAt`을 부른 직후의 `Count`는 범위 안에 있는 기록의 수와 같습니다. 두 함수에 들어오는 시각은 앞선 호출의 시각보다 작아지지 않습니다. 매번 처음부터 다시 더하지 말고 합을 변수에 들고 있으세요.', {
  bridge: 't3-impl-sliding-window-dps-meter',
  warm: [['`window`가 5000일 때 `SumAt(6000)`에 시각 1000의 기록이 포함될까요?', '포함되지 않는다', '포함된다', '`Add`한 순서에 따라 다르다', '범위는 1000보다 크고 6000 이하입니다. 정확히 1000인 기록은 범위 밖입니다.']],
  steps: ['`Add`: 큐의 뒤에 넣고 합에 더한다', '`SumAt`: 큐의 맨 앞 기록이 `now - window` 이하인 동안 꺼낸다', '꺼낸 기록의 값은 합에서 뺀다', '합을 돌려준다'],
  code: `public class WindowSum
{
    private readonly long window;
    private readonly Queue<(long time, int amount)> items = new Queue<(long time, int amount)>();
    private long sum;

    public WindowSum(long window) { this.window = window; }

    public int Count => items.Count;

    public void Add(long time, int amount)
    {
        //{
        items.⟦Enqueue⟧((time, amount));
        sum ⟦+=⟧ amount;
        //}
    }

    public long SumAt(long now)
    {
        //{
        while (items.Count > 0 && items.Peek().time ⟦<= now - window⟧)
        {
            sum -= items.⟦Dequeue⟧().amount;
        }
        return sum;
        //}
    }
}`,
  tests: [['범위 안의 합', 'var w = new WindowSum(5000); w.Add(1000, 100); w.Add(3000, 50); return Eq(w.SumAt(3000), 150L);'],
    ['정확히 window만큼 지난 기록은 제외', 'var w = new WindowSum(5000); w.Add(1000, 100); w.Add(3000, 50); w.Add(5999, 10); long a = w.SumAt(5999); long b = w.SumAt(6000); return Eq(a + "," + b, "160,60");'],
    ['시간만 흘러도 0이 된다', 'var w = new WindowSum(5000); w.Add(1000, 100); w.Add(5999, 10); return Eq(w.SumAt(10999), 0L);'],
    ['버린 기록은 들고 있지 않다', 'var w = new WindowSum(5000); w.Add(1000, 100); w.Add(3000, 50); w.Add(5999, 10); w.SumAt(8000); return Eq(w.Count, 1);'],
    ['같은 시각의 기록 여러 개', 'var w = new WindowSum(5000); w.Add(1000, 5); w.Add(1000, 7); long a = w.SumAt(1000); long b = w.SumAt(6000); return Eq(a + "," + b + " 남은 기록 " + w.Count, "12,0 남은 기록 0");']] }),
];
