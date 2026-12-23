'use strict';
/* 중간 단계 문제: 트랙 5(자료구조) 실전 문제로 가는 다리. 형식은 drills.js와 같고, bridge에 이어질 실전 문제 id를 적습니다. */
const d = (id, unit, level, title, task, o) => ({ id, unit, level, title, task, ...o });
const J = 'static class __T { public static string J(IEnumerable<int> a) => string.Join(",", a); }';
/* 테스트용 맵: '.'은 지나갈 수 있는 칸, '#'은 벽 */
const MAP = `static class __M
{
    public static bool[,] Of(params string[] rows)
    {
        var m = new bool[rows.Length, rows[0].Length];
        for (int r = 0; r < rows.Length; r++)
            for (int c = 0; c < rows[0].Length; c++) m[r, c] = rows[r][c] == '.';
        return m;
    }
}`;

module.exports = [
/* ---------- BFS: 타일 맵 ---------- */
d('b5-tile-neighbors', 'cs-basic', 2, '상하좌우 칸 중 갈 수 있는 칸 세기', '타일 맵 `walkable`은 2차원 배열이고 `walkable[row, col]`이 `true`인 칸만 지나갈 수 있습니다. 행의 수는 `walkable.GetLength(0)`, 열의 수는 `walkable.GetLength(1)`입니다. 칸 `(row, col)`의 위·아래·왼쪽·오른쪽 네 칸 가운데, 맵 안에 있고 지나갈 수 있는 칸의 수를 돌려주세요. 대각선 칸과 자기 칸은 세지 않습니다. `(row, col)`은 항상 맵 안의 칸입니다.', {
  bridge: 't5-impl-bfs-tile-shortest-steps',
  warm: [['3행 4열 맵에서 `(0, 3)` 칸의 오른쪽 칸을 그냥 읽으면?', '배열 범위를 벗어나 예외가 난다', '`false`가 나온다', '다음 행의 첫 칸이 나온다', '열 번호는 0~3까지입니다. 4번 열은 없으므로 읽기 전에 범위를 확인해야 합니다.']],
  steps: ['네 방향의 행 변화와 열 변화를 배열 두 개로 적어 둔다', '방향마다 이웃 칸의 행과 열을 구한다', '맵 밖이면 건너뛴다', '지나갈 수 있는 칸이면 센다'],
  code: `public static class Tiles
{
    public static int CountOpenNeighbors(bool[,] walkable, int row, int col)
    {
        //{
        int[] dr = { -1, 1, 0, 0 };
        int[] dc = { 0, 0, -1, 1 };
        int rows = walkable.GetLength(0), cols = walkable.⟦GetLength(1)⟧;
        int count = 0;
        for (int i = 0; i < 4; i++)
        {
            int r = row ⟦+ dr[i]⟧, c = col + dc[i];
            if (r ⟦< 0⟧ || r >= rows || c < 0 || c ⟦>= cols⟧) continue;
            if (⟦walkable[r, c]⟧) count++;
        }
        return count;
        //}
    }
}`,
  extra: MAP,
  tests: [['가운데 칸, 사방이 열림', 'Tiles.CountOpenNeighbors(__M.Of("...", "...", "..."), 1, 1)', '4'],
    ['모서리 칸은 맵 밖을 빼고 센다', 'Tiles.CountOpenNeighbors(__M.Of("...", "...", "..."), 0, 0)', '2'],
    ['벽은 세지 않는다', 'Tiles.CountOpenNeighbors(__M.Of(".#.", "...", ".#."), 1, 1)', '2'],
    ['대각선만 열려 있으면 0', 'Tiles.CountOpenNeighbors(__M.Of(".#.", "#.#", ".#."), 1, 1)', '0'],
    ['한 줄짜리 가로로 긴 맵', 'Tiles.CountOpenNeighbors(__M.Of("...."), 0, 1)', '2'],
    ['오른쪽 아래 모서리', 'Tiles.CountOpenNeighbors(__M.Of("..", "..", ".."), 2, 1)', '2']] }),

d('b5-bfs-reach', 'cs-collection', 3, '큐로 퍼져 나가며 갈 수 있는 칸 모두 세기', '타일 맵 `walkable[row, col]`이 `true`인 칸만 지나갈 수 있습니다. 시작 칸에서 상하좌우로 한 칸씩 움직여 닿을 수 있는 칸의 수를 돌려주세요. 시작 칸도 한 칸으로 셉니다. 시작 칸이 벽이면 0입니다. 대각선으로는 움직일 수 없습니다. 같은 칸을 두 번 세면 안 되고, `walkable`의 내용을 바꾸면 안 됩니다(방문 표시는 따로 만든 배열에 합니다). 시작 칸은 항상 맵 안입니다. 방문 표시를 빼먹으면 같은 칸이 큐에 끝없이 다시 들어가 프로그램이 끝나지 않습니다. 실행이 10초 뒤에 중단되면 이 부분을 확인하세요.', {
  bridge: 't5-impl-bfs-tile-shortest-steps',
  warm: [['칸이 큐에 두 번 들어가지 않게 하려면 방문 표시는 언제 해야 할까요?', '큐에 넣을 때', '큐에서 꺼낼 때', '모든 칸을 다 돈 뒤에', '꺼낼 때 표시하면 그 사이에 다른 이웃이 같은 칸을 또 넣습니다. 넣을 때 표시해야 칸마다 한 번만 들어갑니다.']],
  steps: ['시작 칸이 벽이면 0을 돌려준다', '방문 배열과 큐를 만들고, 시작 칸을 방문 표시한 뒤 큐에 넣는다', '큐가 빌 때까지 한 칸씩 꺼내며 센다', '꺼낸 칸의 네 이웃 중 맵 안이고, 지나갈 수 있고, 아직 방문하지 않은 칸을 표시하고 큐에 넣는다'],
  code: `public static class Tiles
{
    public static int CountReachable(bool[,] walkable, int startRow, int startCol)
    {
        //{
        if (!walkable[startRow, startCol]) return 0;
        int rows = walkable.GetLength(0), cols = walkable.GetLength(1);
        int[] dr = { -1, 1, 0, 0 };
        int[] dc = { 0, 0, -1, 1 };
        bool[,] visited = new bool[rows, cols];
        Queue<(int r, int c)> queue = new Queue<(int r, int c)>();
        visited[startRow, startCol] = true;
        queue.Enqueue((startRow, startCol));
        int count = 0;
        while (queue.⟦Count > 0⟧)
        {
            (int r, int c) = queue.⟦Dequeue⟧();
            count++;
            for (int i = 0; i < 4; i++)
            {
                int nr = r + dr[i], nc = c + dc[i];
                if (nr < 0 || nr >= rows || nc < 0 || nc >= cols) continue;
                if (!walkable[nr, nc] || ⟦visited[nr, nc]⟧) continue;
                ⟦visited[nr, nc] = true⟧;
                queue.⟦Enqueue⟧((nr, nc));
            }
        }
        return count;
        //}
    }
}`,
  extra: MAP,
  tests: [['막힌 곳이 없는 방', 'Tiles.CountReachable(__M.Of("...", "..."), 0, 0)', '6'],
    ['벽으로 나뉜 방', 'Tiles.CountReachable(__M.Of(".#.", ".#.", ".#."), 0, 0)', '3'],
    ['돌아서 가야 닿는 칸', 'Tiles.CountReachable(__M.Of("..#", "#..", "..#"), 0, 0)', '6'],
    ['대각선으로는 못 간다', 'Tiles.CountReachable(__M.Of(".#", "#."), 0, 0)', '1'],
    ['시작 칸이 벽', 'Tiles.CountReachable(__M.Of("#."), 0, 0)', '0'],
    ['맵을 바꾸지 않는다', 'var m = __M.Of("..", ".."); int n = Tiles.CountReachable(m, 1, 1); return Eq(n + " " + (m[0, 0] && m[0, 1] && m[1, 0] && m[1, 1]), "4 True");']] }),

/* ---------- 링 버퍼 ---------- */
d('b5-ring-push', 'cs-collection', 2, '가득 차면 가장 오래된 값을 밀어내는 고리 모양 버퍼', '정해진 칸 수만 쓰는 버퍼입니다. 배열의 끝까지 가면 다시 0번 칸으로 돌아와 씁니다. `head`는 가장 오래된 값이 있는 칸의 번호입니다. `Push(value)`는 빈자리가 있으면 맨 뒤에 넣고 `false`를 돌려줍니다. 가득 차 있으면 가장 오래된 값을 버리고 넣은 뒤 `true`를 돌려주며, 이때 `Count`는 그대로입니다. 돌려주는 값은 "오래된 값을 버렸는가"입니다. `At(i)`는 오래된 순서로 i번째 값을 돌려줍니다(0이 가장 오래된 값). `At`은 0 이상 `Count` 미만의 `i`로만 불립니다. 용량은 1 이상입니다.', {
  bridge: 't5-impl-ring-buffer-input',
  warm: [['칸이 4개이고 `head`가 3, 들어 있는 값이 2개입니다. 다음 값이 들어갈 칸은?', '1번', '5번', '0번', '(3 + 2) % 4 = 1입니다. 3번, 0번 칸이 차 있고 그다음은 1번입니다.']],
  steps: ['`Push`: 빈자리가 있으면 `head`에서 `count`만큼 뒤의 칸(나머지 연산)에 넣고 개수를 늘린다', '가득 찼으면 `head` 칸에 덮어쓰고 `head`를 한 칸 옮긴다', '`At`: `head`에서 `i`만큼 뒤의 칸을 나머지 연산으로 구해 읽는다'],
  code: `public class RingBuffer
{
    private readonly int[] buf;
    private int head;
    private int count;

    public RingBuffer(int capacity) { buf = new int[capacity]; }

    public int Count => count;

    public bool Push(int value)
    {
        //{
        if (count < buf.Length)
        {
            buf[⟦(head + count) % buf.Length⟧] = value;
            count++;
            return false;
        }
        buf[⟦head⟧] = value;
        head = ⟦(head + 1) % buf.Length⟧;
        return ⟦true⟧;
        //}
    }

    public int At(int i)
    {
        //{
        return buf[⟦(head + i) % buf.Length⟧];
        //}
    }
}`,
  unity: '실전 문제는 같은 구조를 C++로 만듭니다. 칸 번호가 음수가 없는 `std::size_t`라서, 지금처럼 더한 뒤 나머지를 구하는 방식을 그대로 씁니다.',
  extra: `static class __R
{
    public static string S(RingBuffer b, params int[] push)
    {
        foreach (int v in push) b.Push(v);
        var l = new List<int>();
        for (int i = 0; i < b.Count; i++) l.Add(b.At(i));
        return string.Join(",", l);
    }
}`,
  tests: [['넣은 순서대로 읽힌다', '__R.S(new RingBuffer(3), 1, 2)', '"1,2"'],
    ['빈자리가 있으면 false', 'var b = new RingBuffer(2); bool a = b.Push(1); bool c = b.Push(2); return Eq(a || c, false);'],
    ['가득 차면 true이고 개수는 그대로', 'var b = new RingBuffer(2); b.Push(1); b.Push(2); bool o = b.Push(3); return Eq(o + " " + b.Count, "True 2");'],
    ['가장 오래된 값이 밀려난다', '__R.S(new RingBuffer(3), 1, 2, 3, 4)', '"2,3,4"'],
    ['두 바퀴를 넘게 돌아도 최근 값만', '__R.S(new RingBuffer(3), 1, 2, 3, 4, 5, 6, 7, 8)', '"6,7,8"'],
    ['용량이 1', '__R.S(new RingBuffer(1), 5, 6)', '"6"']] }),

/* ---------- 동적 배열 ---------- */
d('b5-list-grow', 'cs-collection', 2, '가득 차면 배열을 두 배로 늘리기', '`List<int>`의 안쪽을 직접 만들어 봅니다. 값은 배열 `items`에 담고, 실제로 든 개수는 `count`입니다. `Capacity`는 배열의 길이입니다. `Add(value)`는 맨 뒤에 값을 넣습니다. 넣으려는데 배열이 가득 차 있으면(`count`가 배열 길이와 같으면) 먼저 더 큰 새 배열을 만들고 원래 값을 순서대로 옮깁니다. 새 길이는 원래 길이가 0이면 4, 아니면 정확히 2배입니다. 가득 차지 않았을 때는 배열을 새로 만들지 않습니다.', {
  bridge: 't5-impl-dynamic-array-mylist',
  warm: [['용량 0에서 시작해 값을 5개 넣으면 `Capacity`는?', '`8`', '`5`', '`4`', '첫 번째에서 4가 되고, 다섯 번째를 넣을 때 가득 차 있으므로 2배인 8이 됩니다.']],
  steps: ['가득 찼는지 확인한다', '가득 찼으면 새 길이를 정하고(0이면 4, 아니면 2배) 새 배열을 만든다', '원래 값을 새 배열로 옮기고 `items`를 새 배열로 바꾼다', '`count`번 칸에 값을 넣고 `count`를 늘린다'],
  code: `public class IntList
{
    private int[] items = new int[0];
    private int count;

    public int Count => count;
    public int Capacity => items.Length;
    public int Get(int index) => items[index];

    public void Add(int value)
    {
        //{
        if (count ⟦== items.Length⟧)
        {
            int newCapacity = items.Length == 0 ? ⟦4⟧ : ⟦items.Length * 2⟧;
            int[] bigger = new int[newCapacity];
            for (int i = 0; i < count; i++) bigger[i] = ⟦items[i]⟧;
            items = bigger;
        }
        items[count] = value;
        ⟦count++⟧;
        //}
    }
}`,
  unity: '`List<T>`도 가득 차면 더 큰 배열을 새로 만들어 옮깁니다. 넣을 개수를 미리 안다면 `new List<int>(개수)`로 용량을 정해 두어 옮기는 일을 줄일 수 있습니다.',
  extra: `static class __L
{
    public static IntList Make(int n) { var l = new IntList(); for (int i = 0; i < n; i++) l.Add(i * 10); return l; }
    public static string S(IntList l) { var o = new List<int>(); for (int i = 0; i < l.Count; i++) o.Add(l.Get(i)); return string.Join(",", o); }
}`,
  tests: [['첫 값을 넣으면 용량 4', 'var l = __L.Make(1); return Eq("개수 " + l.Count + " 용량 " + l.Capacity, "개수 1 용량 4");'],
    ['4개까지는 늘리지 않는다', 'var l = __L.Make(4); return Eq("개수 " + l.Count + " 용량 " + l.Capacity, "개수 4 용량 4");'],
    ['다섯 번째에 8로', 'var l = __L.Make(5); return Eq("개수 " + l.Count + " 용량 " + l.Capacity, "개수 5 용량 8");'],
    ['아홉 번째에 16으로', 'var l = __L.Make(9); return Eq("개수 " + l.Count + " 용량 " + l.Capacity, "개수 9 용량 16");'],
    ['늘린 뒤에도 값과 순서가 그대로', '__L.S(__L.Make(9))', '"0,10,20,30,40,50,60,70,80"']] }),

d('b5-insert-shift', 'cs-collection', 2, '배열 가운데에 끼워 넣기: 뒤에서부터 한 칸씩 밀기', '배열 `items`의 앞쪽 `count`개가 실제 값이고 그 뒤는 빈자리입니다. `index` 자리에 `value`를 끼워 넣으세요. 원래 `index`번부터 있던 값들은 순서를 지킨 채 한 칸씩 뒤로 밀립니다. `index`는 0 이상 `count` 이하이고(`count`이면 맨 뒤에 넣기), 빈자리는 항상 한 칸 이상 있습니다. 값이 옮겨 가는 칸 말고 다른 빈자리는 건드리지 않습니다.', {
  bridge: 't5-impl-dynamic-array-mylist',
  warm: [['값을 한 칸씩 뒤로 밀 때 어느 쪽부터 옮겨야 할까요?', '맨 뒤의 값부터', '`index`의 값부터', '어느 쪽이든 같다', '앞에서부터 옮기면 다음 칸의 값을 옮기기 전에 덮어써 버립니다. 뒤에서부터 옮겨야 값이 지워지지 않습니다.']],
  steps: ['`count`번 칸에서 시작해 `index`보다 큰 동안 거꾸로 돈다', '바로 앞 칸의 값을 지금 칸으로 옮긴다', '비워진 `index` 칸에 값을 넣는다'],
  code: `public static class ArrayOps
{
    public static void InsertAt(int[] items, int count, int index, int value)
    {
        //{
        for (int i = ⟦count⟧; i > ⟦index⟧; i⟦--⟧)
        {
            items[i] = ⟦items[i - 1]⟧;
        }
        items[index] = ⟦value⟧;
        //}
    }
}`,
  extra: J,
  tests: [['가운데에 끼워 넣기', 'var a = new[] { 1, 2, 4, 0 }; ArrayOps.InsertAt(a, 3, 2, 3); return Eq(__T.J(a), "1,2,3,4");'],
    ['맨 앞에 끼워 넣기', 'var a = new[] { 2, 3, 0 }; ArrayOps.InsertAt(a, 2, 0, 1); return Eq(__T.J(a), "1,2,3");'],
    ['맨 뒤에 넣기', 'var a = new[] { 1, 2, 0 }; ArrayOps.InsertAt(a, 2, 2, 3); return Eq(__T.J(a), "1,2,3");'],
    ['값이 하나도 없을 때', 'var a = new[] { 0, 0 }; ArrayOps.InsertAt(a, 0, 0, 7); return Eq(__T.J(a), "7,0");'],
    ['여러 칸을 밀어도 값이 살아 있다', 'var a = new[] { 1, 2, 3, 4, 0 }; ArrayOps.InsertAt(a, 4, 1, 9); return Eq(__T.J(a), "1,9,2,3,4");'],
    ['남는 빈자리는 그대로', 'var a = new[] { 1, 0, 0, 0 }; ArrayOps.InsertAt(a, 1, 0, 5); return Eq(__T.J(a), "5,1,0,0");']] }),

/* ---------- 이분 탐색 ---------- */
d('b5-binary-find', 'cs-basic', 2, '정렬된 배열에서 값의 번호 찾기 (이분 탐색)', '`sorted`는 작은 값부터 정렬되어 있고 같은 값이 없습니다. `x`가 있으면 그 번호를, 없으면 -1을 돌려주세요. 빈 배열이면 -1입니다. 찾을 범위의 가운데 값을 보고 범위를 절반으로 줄이는 이분 탐색으로 만듭니다. 범위는 처음 번호 `lo`와 끝 번호 `hi`로 나타내며 두 번호의 칸 모두 범위에 들어갑니다. 채점은 결과만 확인하므로 앞에서부터 찾아도 통과합니다. 하지만 이 문제의 연습 대상은 범위를 절반씩 줄이는 방법입니다.', {
  bridge: 't5-debug-binary-search-level-table',
  warm: [['`lo`와 `hi` 칸이 모두 범위에 들어갈 때, 둘이 같은 번호가 되었습니다. 아직 확인할 칸이 남았을까요?', '한 칸 남았다', '남지 않았다', '두 칸 남았다', '`lo`와 `hi` 칸이 모두 범위에 들어가므로 둘이 같으면 그 한 칸이 남아 있습니다. 그래서 반복 조건은 `lo <= hi`입니다.']],
  steps: ['`lo`는 0, `hi`는 마지막 번호로 둔다', '`lo <= hi`인 동안 가운데 번호를 구한다', '가운데 값이 `x`이면 그 번호를 돌려준다', '가운데 값이 `x`보다 작으면 `lo`를 가운데 다음으로, 크면 `hi`를 가운데 앞으로 옮긴다', '끝까지 못 찾으면 -1'],
  code: `public static class Search
{
    public static int IndexOf(int[] sorted, int x)
    {
        //{
        int lo = 0, hi = ⟦sorted.Length - 1⟧;
        while (lo ⟦<=⟧ hi)
        {
            int mid = lo + (hi - lo) / 2;
            if (sorted[mid] == x) return ⟦mid⟧;
            if (sorted[mid] < x) lo = ⟦mid + 1⟧;
            else hi = ⟦mid - 1⟧;
        }
        return -1;
        //}
    }
}`,
  unity: '가운데 번호를 `(lo + hi) / 2`로 구하면 배열이 10억 칸을 넘을 때 두 수의 합이 `int` 범위를 넘어 음수가 됩니다. 그래서 `lo + (hi - lo) / 2`로 쓰는 습관을 들입니다.',
  tests: [['가운데에 있는 값', 'Search.IndexOf(new[] { 10, 20, 30, 40, 50 }, 30)', '2'],
    ['맨 앞의 값', 'Search.IndexOf(new[] { 10, 20, 30, 40, 50 }, 10)', '0'],
    ['맨 뒤의 값', 'Search.IndexOf(new[] { 10, 20, 30, 40, 50 }, 50)', '4'],
    ['사이에 없는 값', 'Search.IndexOf(new[] { 10, 20, 30, 40, 50 }, 35)', '-1'],
    ['값이 하나뿐인 배열', 'Search.IndexOf(new[] { 7 }, 7)', '0'],
    ['빈 배열', 'Search.IndexOf(new int[0], 3)', '-1']] }),

d('b5-lower-bound', 'cs-basic', 3, 'x 이상인 첫 번호 찾기 (같은 값이 있어도)', '`sorted`는 작은 값부터 정렬되어 있고 같은 값이 여러 번 나올 수 있습니다. 값이 `x` 이상인 첫 번호를 돌려주세요. 그런 값이 없으면 배열의 길이를 돌려줍니다(빈 배열이면 0). 이분 탐색으로 만듭니다. 이번에는 `hi`를 배열의 길이로 둡니다. 살펴볼 칸은 `lo`번부터 `hi - 1`번까지이고, 그 안에 `x` 이상인 값이 없으면 답은 `hi`입니다. 채점은 결과만 확인하므로 앞에서부터 찾아도 통과합니다. 하지만 이 문제의 연습 대상은 범위를 절반씩 줄이는 방법입니다.', {
  bridge: 't5-debug-binary-search-level-table',
  warm: [['`{ 10, 20, 20, 20, 30 }`에서 20 이상인 첫 번호는?', '1번', '2번', '3번', '20이 처음 나오는 곳은 1번입니다. 가운데에서 20을 찾았다고 바로 멈추면 2번이 나옵니다. 더 앞에 같은 값이 있는지 계속 좁혀야 합니다.']],
  steps: ['`lo`는 0, `hi`는 배열의 길이로 둔다', '`lo < hi`인 동안 가운데 번호를 구한다', '가운데 값이 `x`보다 작으면 답은 가운데보다 뒤이므로 `lo`를 가운데 다음으로 옮긴다', '아니면 가운데가 답일 수 있으므로 `hi`를 가운데로 옮긴다', '`lo`를 돌려준다'],
  code: `public static class Search
{
    public static int FirstAtLeast(int[] sorted, int x)
    {
        //{
        int lo = 0, hi = ⟦sorted.Length⟧;
        while (lo ⟦<⟧ hi)
        {
            int mid = lo + (hi - lo) / 2;
            if (sorted[mid] ⟦<⟧ x) lo = ⟦mid + 1⟧;
            else hi = ⟦mid⟧;
        }
        return lo;
        //}
    }
}`,
  tests: [['사이의 값', 'Search.FirstAtLeast(new[] { 10, 20, 30, 40 }, 25)', '2'],
    ['정확히 같은 값', 'Search.FirstAtLeast(new[] { 10, 20, 30, 40 }, 20)', '1'],
    ['모든 값보다 작음', 'Search.FirstAtLeast(new[] { 10, 20, 30, 40 }, 5)', '0'],
    ['모든 값보다 크면 배열의 길이', 'Search.FirstAtLeast(new[] { 10, 20, 30, 40 }, 50)', '4'],
    ['같은 값이 여러 개면 첫 번호', 'Search.FirstAtLeast(new[] { 10, 20, 20, 20, 30 }, 20)', '1'],
    ['빈 배열', 'Search.FirstAtLeast(new int[0], 3)', '0']] }),

/* ---------- 유니온 파인드 ---------- */
d('b5-uf-find', 'cs-collection', 3, '무리의 대표 찾기, 그리고 지나온 길 줄이기', '여러 번호를 무리로 묶어 관리합니다. `parent[i]`는 i번의 부모 번호이고, `parent[i]`가 `i` 자신이면 그 번호가 무리의 대표입니다. `Find(parent, x)`는 `x`에서 부모를 따라 올라가 만나는 대표의 번호를 돌려줍니다. 돌려주기 전에, `x`에서 대표까지 올라가며 지나온 모든 번호의 `parent`를 대표로 바꿔 두세요(경로 압축이라고 합니다. 다음에 찾을 때 한 번에 올라갑니다). 지나오지 않은 번호의 `parent`는 바꾸지 않습니다.', {
  bridge: 't5-impl-union-find-guild-alliance',
  warm: [['`parent`가 `{ 0, 0, 1, 2 }`일 때 3번의 대표는?', '0번', '2번', '1번', '3 → 2 → 1 → 0으로 올라가고, 0번은 부모가 자기 자신이므로 대표입니다.']],
  steps: ['`x`에서 시작해 부모가 자기 자신인 번호가 나올 때까지 올라가 대표를 찾는다', '다시 `x`에서 시작해 올라가며, 다음에 갈 부모를 먼저 기억해 둔다', '지금 번호의 `parent`를 대표로 바꾸고 기억해 둔 번호로 옮긴다', '대표를 돌려준다'],
  code: `public static class Groups
{
    public static int Find(int[] parent, int x)
    {
        //{
        int root = x;
        while (parent[root] ⟦!= root⟧) root = ⟦parent[root]⟧;
        while (parent[x] != root)
        {
            int next = parent[x];
            parent[x] = ⟦root⟧;
            x = ⟦next⟧;
        }
        return root;
        //}
    }
}`,
  extra: J,
  tests: [['대표 자신', 'Groups.Find(new[] { 0, 1, 2 }, 1)', '1'],
    ['한 단계 위', 'Groups.Find(new[] { 0, 0 }, 1)', '0'],
    ['여러 단계 위', 'Groups.Find(new[] { 0, 0, 1, 2 }, 3)', '0'],
    ['지나온 번호가 모두 대표를 가리킨다', 'var p = new[] { 0, 0, 1, 2 }; Groups.Find(p, 3); return Eq(__T.J(p), "0,0,0,0");'],
    ['지나오지 않은 번호는 그대로', 'var p = new[] { 0, 0, 1, 2, 3, 5 }; int r = Groups.Find(p, 2); return Eq(r + " | " + __T.J(p), "0 | 0,0,0,2,3,5");'],
    ['대표가 0번이 아닌 무리', 'var p = new[] { 1, 2, 2, 0 }; int r = Groups.Find(p, 3); return Eq(r + " | " + __T.J(p), "2 | 2,2,2,2");']] }),

d('b5-uf-union', 'cs-collection', 3, '두 무리 합치기와 무리의 크기', '0번부터 n-1번까지가 처음에는 저마다 혼자인 무리입니다. `Find`는 이미 만들어져 있습니다. `Union(a, b)`는 `a`가 속한 무리와 `b`가 속한 무리를 하나로 합치고 `true`를 돌려줍니다. 이미 같은 무리이면(`a`와 `b`가 같은 번호일 때도) 아무것도 바꾸지 않고 `false`를 돌려줍니다. 합칠 때마다 `GroupCount`(무리의 수)가 1 줄어듭니다. `SizeOf(x)`는 `x`가 속한 무리에 든 번호의 수입니다. 작은 무리의 대표를 큰 무리의 대표 밑에 붙이세요(크기가 같으면 어느 쪽이든 됩니다). 그래야 올라가는 길이 짧게 유지됩니다. `Depth(x)`는 `x`에서 대표까지 올라가는 걸음 수이고 이미 만들어져 있습니다.', {
  bridge: 't5-impl-union-find-guild-alliance',
  warm: [['`Union(a, b)`에서 `parent[b] = a`라고만 쓰면 생기는 문제는?', '`b`가 대표가 아니면 `b`의 원래 무리가 따라오지 않는다', '아무 문제 없다', '`a`와 `b`가 서로 바뀐다', '무리 전체를 옮기려면 대표를 다른 대표 밑에 붙여야 합니다. 대표가 아닌 번호의 부모만 바꾸면 그 번호와 그 밑에 붙은 번호만 옮겨 가고, 원래 무리의 나머지는 따라오지 않습니다.']],
  steps: ['두 번호의 대표를 `Find`로 구한다', '대표가 같으면 `false`', '크기가 작은 쪽 대표를 큰 쪽 대표 밑에 붙인다', '붙인 쪽의 크기를 더하고 무리의 수를 줄인다', '`SizeOf`: 대표 칸에 적힌 크기를 돌려준다'],
  code: `public class Groups
{
    private readonly int[] parent;
    private readonly int[] size;
    public int GroupCount { get; private set; }

    public Groups(int n)
    {
        parent = new int[n];
        size = new int[n];
        for (int i = 0; i < n; i++) { parent[i] = i; size[i] = 1; }
        GroupCount = n;
    }

    public int Find(int x)
    {
        while (parent[x] != x) x = parent[x];
        return x;
    }

    public int Depth(int x)
    {
        int d = 0;
        while (parent[x] != x) { x = parent[x]; d++; }
        return d;
    }

    public bool Union(int a, int b)
    {
        //{
        int ra = Find(a), rb = Find(b);
        if (ra ⟦==⟧ rb) return ⟦false⟧;
        if (size[ra] < size[rb]) (ra, rb) = (rb, ra);
        parent[⟦rb⟧] = ra;
        size[ra] ⟦+=⟧ size[rb];
        GroupCount⟦--⟧;
        return true;
        //}
    }

    public int SizeOf(int x)
    {
        //{
        return size[⟦Find(x)⟧];
        //}
    }
}`,
  tests: [['합치면 true, 무리 수가 준다', 'var g = new Groups(5); bool ok = g.Union(0, 1); return Eq(ok + " " + g.GroupCount, "True 4");'],
    ['이미 같은 무리면 false', 'var g = new Groups(5); g.Union(0, 1); bool ok = g.Union(1, 0); return Eq(ok + " " + g.GroupCount, "False 4");'],
    ['자기 자신과는 합치지 않는다', 'var g = new Groups(5); bool ok = g.Union(2, 2); return Eq(ok + " " + g.GroupCount + " " + g.SizeOf(2), "False 5 1");'],
    ['건너서 이어진 번호도 같은 무리', 'var g = new Groups(5); g.Union(0, 1); g.Union(1, 2); return Eq((g.Find(0) == g.Find(2)) + " " + (g.Find(0) == g.Find(3)), "True False");'],
    ['대표가 아닌 번호끼리 합쳐도 무리 전체가 합쳐진다', 'var g = new Groups(5); g.Union(0, 1); g.Union(2, 3); g.Union(1, 3); return Eq((g.Find(0) == g.Find(2)) + " " + g.GroupCount, "True 2");'],
    ['작은 무리를 큰 무리 밑에 붙이면 길이 길어지지 않는다', 'var g = new Groups(5); var h = new Groups(5); for (int i = 0; i < 4; i++) { g.Union(i, i + 1); h.Union(i + 1, i); } int dg = 0, dh = 0; for (int i = 0; i < 5; i++) { dg = Math.Max(dg, g.Depth(i)); dh = Math.Max(dh, h.Depth(i)); } return Eq("가장 긴 길 " + dg + " " + dh, "가장 긴 길 1 1");'],
    ['무리의 크기', 'var g = new Groups(6); g.Union(0, 1); g.Union(2, 3); g.Union(3, 4); g.Union(1, 4); return Eq(g.SizeOf(0) + " " + g.SizeOf(3) + " " + g.SizeOf(5), "5 5 1");']] }),

/* ---------- Undo / Redo ---------- */
d('b5-undo-redo', 'cs-collection', 2, '스택 두 개로 되돌리기와 다시 실행 만들기', '그림 도구에서 고른 색 번호 `Value`를 관리합니다. 처음 값은 0입니다. `Set(value)`는 값을 바꾸고, 바꾸기 전의 값을 되돌리기 스택에 쌓습니다. 새 값이 지금 값과 같으면 아무 일도 하지 않습니다. `Undo()`는 가장 최근의 바꾸기를 되돌리고 `true`를 돌려주며, 되돌릴 것이 없으면 아무것도 바꾸지 않고 `false`를 돌려줍니다. `Redo()`는 가장 최근에 되돌린 것을 다시 실행하고 `true`, 다시 실행할 것이 없으면 `false`입니다. `Redo`로 다시 실행한 것은 또 `Undo`할 수 있어야 합니다. 되돌린 뒤에 `Set`으로 값을 새로 바꾸면, 그전에 되돌려 둔 것들은 더는 `Redo`할 수 없습니다.', {
  bridge: 't5-debug-undo-redo-two-stacks',
  warm: [['비어 있는 `Stack<int>`에서 `Pop()`을 부르면?', '예외가 난다', '0이 나온다', '`null`이 나온다', '빈 스택에서 꺼내면 `InvalidOperationException`이 납니다. 꺼내기 전에 `Count`를 확인해야 합니다.']],
  steps: ['`Set`: 같은 값이면 끝낸다. 아니면 지금 값을 되돌리기 스택에 넣고 값을 바꾼 뒤, 다시 실행 스택을 비운다', '`Undo`: 되돌리기 스택이 비었으면 `false`. 아니면 지금 값을 다시 실행 스택에 넣고, 되돌리기 스택에서 꺼낸 값으로 바꾼다', '`Redo`: 반대로 한다. 지금 값을 되돌리기 스택에 넣고, 다시 실행 스택에서 꺼낸 값으로 바꾼다'],
  code: `public class ColorPick
{
    private readonly Stack<int> undo = new Stack<int>();
    private readonly Stack<int> redo = new Stack<int>();
    public int Value { get; private set; }

    public void Set(int value)
    {
        //{
        if (value == Value) return;
        undo.Push(⟦Value⟧);
        Value = value;
        redo.⟦Clear⟧();
        //}
    }

    public bool Undo()
    {
        //{
        if (undo.Count ⟦== 0⟧) return false;
        redo.Push(Value);
        Value = undo.⟦Pop⟧();
        return true;
        //}
    }

    public bool Redo()
    {
        //{
        if (redo.Count == 0) return false;
        undo.⟦Push⟧(Value);
        Value = redo.Pop();
        return true;
        //}
    }
}`,
  tests: [['한 번 되돌리기', 'var c = new ColorPick(); c.Set(3); c.Set(5); bool ok = c.Undo(); return Eq(ok + " " + c.Value, "True 3");'],
    ['되돌릴 것이 없으면 false', 'var c = new ColorPick(); bool a = c.Undo(); c.Set(4); c.Undo(); bool b = c.Undo(); return Eq(a + " " + b + " " + c.Value, "False False 0");'],
    ['되돌린 것을 다시 실행', 'var c = new ColorPick(); c.Set(3); c.Undo(); bool a = c.Redo(); bool b = c.Redo(); return Eq(a + " " + b + " " + c.Value, "True False 3");'],
    ['다시 실행한 것을 또 되돌리기', 'var c = new ColorPick(); c.Set(3); c.Set(5); c.Undo(); c.Redo(); c.Undo(); int v = c.Value; c.Undo(); return Eq(v + " " + c.Value, "3 0");'],
    ['새로 바꾸면 다시 실행할 수 없다', 'var c = new ColorPick(); c.Set(3); c.Undo(); c.Set(7); bool ok = c.Redo(); return Eq(ok + " " + c.Value, "False 7");'],
    ['같은 값은 기록하지 않는다', 'var c = new ColorPick(); c.Set(3); c.Set(3); bool a = c.Undo(); bool b = c.Undo(); return Eq(a + " " + b + " " + c.Value, "True False 0");']] }),
];
