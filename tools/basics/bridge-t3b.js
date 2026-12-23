'use strict';
/* 중간 단계 문제 2차: 트랙 3(알고리즘). 쉬운 첫걸음 7개, 보통 1개, 어려움 2개. 형식은 bridge-t3.js와 같습니다. */
const d = (id, unit, level, title, task, o) => ({ id, unit, level, title, task, ...o });
const J = 'static class __T { public static string J(IEnumerable<int> a) => string.Join(",", a); }';

module.exports = [
/* ---------- 타일 맵 A* ---------- */
d('b3-manhattan', 'cs-basic', 1, '두 칸 사이의 맨해튼 거리 구하기', '격자에서 상하좌우로만 움직일 때, 벽이 없다면 칸 `(ax, ay)`에서 칸 `(bx, by)`까지 가는 가장 적은 걸음 수를 돌려주세요. 이 값은 가로로 떨어진 칸 수와 세로로 떨어진 칸 수를 더한 것이고, 맨해튼 거리라고 부릅니다. 좌표는 음수일 수도 있습니다. 같은 칸이면 0입니다.', {
  bridge: 't3-impl-astar-tile-grid',
  warm: [['상하좌우로만 움직일 때 `(0, 0)`에서 `(3, 4)`까지 가장 적은 걸음 수는?', '`7`', '`5`', '`12`', '가로로 3걸음, 세로로 4걸음이 필요합니다. 5는 대각선으로 곧게 잰 거리입니다.']],
  steps: ['가로로 떨어진 칸 수를 구한다. 음수가 나오지 않게 `Math.Abs`로 절댓값을 쓴다', '세로도 같은 방법으로 구한다', '둘을 더해서 돌려준다'],
  code: `public static class Tiles
{
    public static int Manhattan(int ax, int ay, int bx, int by)
    {
        //{
        int dx = Math.⟦Abs⟧(ax - bx);
        int dy = Math.Abs(⟦ay - by⟧);
        return dx ⟦+⟧ dy;
        //}
    }
}`,
  tests: [['같은 칸', 'Tiles.Manhattan(2, 3, 2, 3)', '0'],
    ['가로로만 떨어짐', 'Tiles.Manhattan(1, 2, 4, 2)', '3'],
    ['대각선 쪽에 있는 칸', 'Tiles.Manhattan(0, 0, 3, 4)', '7'],
    ['도착 칸이 왼쪽 아래에 있을 때', 'Tiles.Manhattan(5, 2, 1, 7)', '9'],
    ['음수 좌표', 'Tiles.Manhattan(-2, -3, 1, 1)', '7']] }),

d('b3-path-rebuild', 'cs-collection', 2, '어디서 왔는지 적어 둔 배열로 경로 되짚기', '칸마다 번호가 있습니다. 길찾기가 끝나면 `cameFrom[i]`에 "i번 칸에 오기 바로 전에 있던 칸의 번호"가 적혀 있습니다. 출발 칸과 한 번도 닿지 못한 칸에는 -1이 적혀 있습니다. `start`에서 `goal`까지의 경로를 `start`가 맨 앞, `goal`이 맨 뒤가 되게 리스트로 돌려주세요. `start`와 `goal`이 같으면 그 칸 하나만 든 리스트입니다. `goal`이 `start`와 다르고 `cameFrom[goal]`이 -1이면 닿지 못한 것이므로 빈 리스트입니다. `cameFrom[goal]`이 -1이 아니면, 거꾸로 따라가다 반드시 `start`에 닿습니다.', {
  bridge: 't3-impl-astar-tile-grid',
  warm: [['`goal`에서 `cameFrom`을 따라가며 리스트에 담으면 어떤 순서가 될까요?', '도착 칸부터 출발 칸까지, 거꾸로 된 순서', '출발 칸부터 도착 칸까지', '칸 번호가 작은 순서', '도착 칸에서 시작해 한 칸씩 전으로 돌아가므로 거꾸로 담깁니다. 마지막에 뒤집어야 합니다.']],
  steps: ['닿지 못한 경우를 먼저 걸러 빈 리스트를 돌려준다', '`goal`에서 시작해 `start`가 나올 때까지, 지금 칸을 담고 `cameFrom`으로 한 칸 전으로 간다', '`start`도 담는다', '리스트를 뒤집어서 돌려준다'],
  code: `public static class PathTrace
{
    public static List<int> Rebuild(int[] cameFrom, int start, int goal)
    {
        //{
        var path = new List<int>();
        if (goal != start && cameFrom[goal] ⟦== -1⟧) return path;
        int current = ⟦goal⟧;
        while (current ⟦!= start⟧)
        {
            path.Add(current);
            current = ⟦cameFrom[current]⟧;
        }
        path.Add(start);
        path.⟦Reverse⟧();
        return path;
        //}
    }
}`,
  tests: [['한 줄로 이어진 경로', 'PathTrace.Rebuild(new[] { -1, 0, 1, 2 }, 0, 3)', 'new List<int> { 0, 1, 2, 3 }'],
    ['출발과 도착이 같은 칸', 'PathTrace.Rebuild(new[] { -1, 0, 1 }, 0, 0)', 'new List<int> { 0 }'],
    ['닿지 못한 칸은 빈 리스트', 'PathTrace.Rebuild(new[] { -1, 0, -1, -1 }, 0, 3)', 'new List<int>()'],
    ['번호가 뒤섞인 경로', 'PathTrace.Rebuild(new[] { 4, 3, -1, 2, 1, 0 }, 2, 5)', 'new List<int> { 2, 3, 1, 4, 0, 5 }'],
    ['경로에 들지 않은 칸은 넣지 않는다', 'PathTrace.Rebuild(new[] { 2, 0, -1, 2, 3 }, 2, 1)', 'new List<int> { 2, 0, 1 }'],
    ['바로 옆 칸', 'PathTrace.Rebuild(new[] { 1, -1 }, 1, 0)', 'new List<int> { 1, 0 }']] }),

/* ---------- 정적 장애물 쿼드트리 ---------- */
d('b3-rect-overlap', 'perf', 1, '두 사각형이 겹치는지 검사하기', '칸 단위 사각형 `RectI`는 가로 `MinX` 이상 `MaxX` 미만, 세로 `MinY` 이상 `MaxY` 미만인 범위입니다. 끝 값(`MaxX`, `MaxY`)은 범위에 들어가지 않습니다. 두 사각형이 함께 덮는 칸이 하나라도 있으면 `true`를 돌려주세요. 변이나 모서리만 맞닿아 있으면 함께 덮는 칸이 없으므로 `false`입니다. 들어오는 사각형은 모두 `MinX < MaxX`, `MinY < MaxY`입니다.', {
  bridge: 't3-impl-quadtree-static-obstacles',
  warm: [['가로 범위 2 이상 5 미만과 5 이상 8 미만은 겹칠까요?', '겹치지 않는다. 5는 앞 범위에 들어가지 않는다', '5에서 겹친다', '5와 6에서 겹친다', '앞 범위는 2, 3, 4까지이고 뒤 범위는 5부터입니다. 함께 가진 수가 없습니다.']],
  steps: ['가로로 겹치려면 `a`의 시작이 `b`의 끝보다 작고, `b`의 시작이 `a`의 끝보다 작아야 한다', '세로도 같은 조건이다', '가로와 세로가 모두 겹칠 때만 `true`'],
  code: `public readonly struct RectI
{
    public readonly int MinX, MinY, MaxX, MaxY;
    public RectI(int minX, int minY, int maxX, int maxY) { MinX = minX; MinY = minY; MaxX = maxX; MaxY = maxY; }
}

public static class Rects
{
    public static bool Overlaps(RectI a, RectI b)
    {
        //{
        bool overlapX = a.MinX ⟦<⟧ b.MaxX && b.MinX < ⟦a.MaxX⟧;
        bool overlapY = a.MinY < ⟦b.MaxY⟧ && b.MinY < a.MaxY;
        return overlapX ⟦&&⟧ overlapY;
        //}
    }
}`,
  tests: [['한쪽 귀퉁이가 겹침', 'Rects.Overlaps(new RectI(0, 0, 4, 4), new RectI(2, 2, 6, 6))', 'true'],
    ['변만 맞닿으면 겹치지 않는다', 'Rects.Overlaps(new RectI(0, 0, 4, 4), new RectI(4, 0, 8, 4))', 'false'],
    ['모서리만 맞닿으면 겹치지 않는다', 'Rects.Overlaps(new RectI(0, 0, 4, 4), new RectI(4, 4, 8, 8))', 'false'],
    ['가로는 겹치지만 세로가 떨어져 있다', 'Rects.Overlaps(new RectI(0, 0, 4, 4), new RectI(1, 6, 3, 9))', 'false'],
    ['작은 사각형이 큰 사각형 안에 들어 있다', 'Rects.Overlaps(new RectI(3, 3, 4, 4), new RectI(0, 0, 10, 10))', 'true'],
    ['꼭짓점이 서로 안에 들지 않는 십자 모양', 'Rects.Overlaps(new RectI(0, 4, 10, 6), new RectI(4, 0, 6, 10))', 'true']] }),

d('b3-quadrant', 'perf', 1, '점이 네 구역 중 어디에 속하는지 번호로 구하기', '왼쪽 위 꼭짓점이 `(originX, originY)`이고 한 변이 `size`칸인 정사각형 영역을 가로세로 절반씩 나눠 네 구역으로 만듭니다. `half = size / 2`라고 할 때, 점의 `x`가 `originX + half` 이상이면 오른쪽, 아니면 왼쪽입니다. `y`가 `originY + half` 이상이면 아래쪽, 아니면 위쪽입니다. 구역 번호는 왼쪽 위 0, 오른쪽 위 1, 왼쪽 아래 2, 오른쪽 아래 3입니다. 점 `(x, y)`가 속한 구역 번호를 돌려주세요. `size`는 2 이상의 짝수이고 점은 영역 안에 있습니다.', {
  bridge: 't3-impl-quadtree-static-obstacles',
  warm: [['영역이 `x = 0`에서 시작하고 한 변이 8칸일 때, `x = 4`인 점은 왼쪽일까요 오른쪽일까요?', '오른쪽. 4 이상이면 오른쪽이다', '왼쪽. 4까지가 왼쪽이다', '어느 쪽도 아니다', '절반 지점은 0 + 4 = 4입니다. 왼쪽은 0, 1, 2, 3이고 4부터 오른쪽입니다.']],
  steps: ['`half`를 구한다', '오른쪽이면 1, 왼쪽이면 0인 값을 구한다', '아래쪽이면 1, 위쪽이면 0인 값을 구한다', '`세로 값 * 2 + 가로 값`을 돌려준다'],
  code: `public static class Quad
{
    public static int ChildIndex(int originX, int originY, int size, int x, int y)
    {
        //{
        int half = size ⟦/ 2⟧;
        int right = x ⟦>=⟧ originX + half ? 1 : 0;
        int bottom = y >= ⟦originY + half⟧ ? 1 : 0;
        return bottom ⟦* 2⟧ + right;
        //}
    }
}`,
  tests: [['왼쪽 위', 'Quad.ChildIndex(0, 0, 8, 1, 2)', '0'],
    ['오른쪽 위', 'Quad.ChildIndex(0, 0, 8, 6, 3)', '1'],
    ['왼쪽 아래', 'Quad.ChildIndex(0, 0, 8, 3, 7)', '2'],
    ['오른쪽 아래', 'Quad.ChildIndex(0, 0, 8, 5, 5)', '3'],
    ['나누는 선 위의 점은 오른쪽 아래', 'Quad.ChildIndex(0, 0, 8, 4, 4)', '3'],
    ['영역이 원점에서 시작하지 않을 때', 'Quad.ChildIndex(16, 32, 16, 20, 41)', '2']] }),

/* ---------- 동굴 층 생성기 ---------- */
d('b3-is-wall', 'cs-basic', 1, '격자 밖은 벽으로 치기', '`walls[r, c]`가 `true`이면 벽, `false`이면 바닥입니다. `r`은 행(위에서부터), `c`는 열(왼쪽에서부터)입니다. `(r, c)`가 벽이면 `true`를 돌려주세요. `(r, c)`가 격자 밖이면(`r`이나 `c`가 0보다 작거나, 행 수·열 수 이상이면) 배열을 읽지 말고 `true`를 돌려줍니다. 행 수는 `walls.GetLength(0)`, 열 수는 `walls.GetLength(1)`입니다.', {
  bridge: 't3-impl-cellular-automata-cave-connectivity',
  warm: [['3행 4열 배열에서 `walls[3, 0]`을 읽으면?', '범위를 벗어났다는 예외가 난다', '`false`가 나온다', '`walls[0, 0]`이 나온다', '행 번호는 0, 1, 2까지만 있습니다. C#은 범위 밖을 읽으면 `IndexOutOfRangeException`을 냅니다.']],
  steps: ['행 번호가 범위 밖이면 `true`', '열 번호가 범위 밖이면 `true`', '범위 안이면 `walls[r, c]`를 그대로 돌려준다'],
  code: `public static class Cave
{
    public static bool IsWall(bool[,] walls, int r, int c)
    {
        //{
        if (r < 0 || r ⟦>=⟧ walls.GetLength(0)) return true;
        if (c ⟦< 0⟧ || c >= walls.⟦GetLength(1)⟧) return true;
        return ⟦walls[r, c]⟧;
        //}
    }
}`,
  tests: [['안쪽의 벽', 'Cave.IsWall(new[,] { { false, true, false }, { false, false, false } }, 0, 1)', 'true'],
    ['안쪽의 바닥', 'Cave.IsWall(new[,] { { false, true, false }, { false, false, false } }, 1, 2)', 'false'],
    ['위쪽과 왼쪽 밖', 'Cave.IsWall(new bool[2, 3], -1, 0) && Cave.IsWall(new bool[2, 3], 0, -1)', 'true'],
    ['행 번호가 행 수와 같으면 밖', 'Cave.IsWall(new bool[2, 3], 2, 0)', 'true'],
    ['열 번호가 열 수와 같으면 밖', 'Cave.IsWall(new bool[2, 3], 0, 3)', 'true'],
    ['행 수보다 큰 열 번호도 안쪽일 수 있다', 'Cave.IsWall(new bool[2, 3], 1, 2)', 'false']] }),

d('b3-cave-rule', 'cs-basic', 1, '주변 벽의 수로 다음 모습 정하기', '동굴 모양을 다듬는 규칙입니다. 칸 하나의 지금 상태 `isWall`(벽이면 `true`)과 그 칸을 둘러싼 8칸 중 벽의 수 `wallNeighbors`(0~8)를 받아, 다듬은 뒤에 그 칸이 벽이면 `true`를 돌려주세요. 지금 벽인 칸은 주변 벽이 4개 이상이면 벽으로 남고, 아니면 바닥이 됩니다. 지금 바닥인 칸은 주변 벽이 5개 이상이면 벽이 되고, 아니면 바닥으로 남습니다.', {
  bridge: 't3-impl-cellular-automata-cave-connectivity',
  warm: [['지금 바닥이고 주변 벽이 4개인 칸은 다듬은 뒤에?', '바닥으로 남는다', '벽이 된다', '주변 칸에 따라 다르다', '바닥이 벽이 되려면 주변 벽이 5개 이상이어야 합니다. 4개는 모자랍니다.']],
  steps: ['지금 벽인지 바닥인지에 따라 기준이 다르다', '벽이면 4개 이상인지 본다', '바닥이면 5개 이상인지 본다'],
  code: `public static class CaveRule
{
    public static bool NextIsWall(bool isWall, int wallNeighbors)
    {
        //{
        if (⟦isWall⟧) return wallNeighbors ⟦>= 4⟧;
        return wallNeighbors ⟦>= 5⟧;
        //}
    }
}`,
  tests: [['벽이고 주변 벽 4개: 벽으로 남는다', 'CaveRule.NextIsWall(true, 4)', 'true'],
    ['벽이고 주변 벽 3개: 바닥이 된다', 'CaveRule.NextIsWall(true, 3)', 'false'],
    ['바닥이고 주변 벽 5개: 벽이 된다', 'CaveRule.NextIsWall(false, 5)', 'true'],
    ['바닥이고 주변 벽 4개: 바닥으로 남는다', 'CaveRule.NextIsWall(false, 4)', 'false'],
    ['벽이고 주변 벽 0개', 'CaveRule.NextIsWall(true, 0)', 'false'],
    ['바닥이고 주변 벽 8개', 'CaveRule.NextIsWall(false, 8)', 'true']] }),

/* ---------- 스킬 트리 검증기 ---------- */
d('b3-prereq-count', 'cs-collection', 1, '스킬마다 먼저 배워야 하는 스킬이 몇 개인지 세기', '스킬은 0번부터 `skillCount - 1`번까지 있습니다. 조건 하나는 "`before[i]`번을 먼저 배워야 `after[i]`번을 배울 수 있다"는 뜻이고, `before`와 `after`의 길이는 같습니다. 길이가 `skillCount`인 배열을 만들어, s번 칸에 s번 스킬이 먼저 배워야 하는 스킬의 수를 담아 돌려주세요. 같은 조건이 두 번 적혀 있지는 않습니다. 조건이 하나도 없으면 모든 칸이 0입니다.', {
  bridge: 't3-impl-skilltree-validator-learn-order',
  warm: [['"0번을 먼저 배워야 2번을 배울 수 있다"는 조건에서, 먼저 배워야 하는 스킬의 수가 1 늘어나는 쪽은?', '2번', '0번', '0번과 2번 모두', '0번은 조건 없이 배울 수 있습니다. 기다려야 하는 쪽은 2번입니다.']],
  steps: ['길이가 `skillCount`인 배열을 만든다 (처음 값은 모두 0)', '조건을 하나씩 보며 `after[i]`번 칸을 1 늘린다', '배열을 돌려준다'],
  unity: '이 수가 0인 스킬은 바로 배울 수 있습니다. 그런 스킬을 하나 꺼낼 때마다 그 스킬을 기다리던 스킬들의 수를 1씩 줄이고, 0이 된 스킬을 또 꺼내면 배울 수 있는 순서가 나옵니다. 위상 정렬이라고 부르는 방법이고, 이 문제는 그 첫 단계입니다.',
  code: `public static class SkillGraph
{
    public static int[] CountRequired(int skillCount, int[] before, int[] after)
    {
        //{
        var required = new int[⟦skillCount⟧];
        for (int i = 0; i < ⟦after.Length⟧; i++)
        {
            required[⟦after[i]⟧]⟦++⟧;
        }
        return required;
        //}
    }
}`,
  extra: J,
  tests: [['조건이 없으면 모두 0', '__T.J(SkillGraph.CountRequired(3, new int[0], new int[0]))', '"0,0,0"'],
    ['한 줄로 이어진 스킬', '__T.J(SkillGraph.CountRequired(3, new[] { 0, 1 }, new[] { 1, 2 }))', '"0,1,1"'],
    ['두 스킬을 모두 배워야 하는 스킬', '__T.J(SkillGraph.CountRequired(4, new[] { 0, 1, 2 }, new[] { 3, 3, 3 }))', '"0,0,0,3"'],
    ['한 스킬이 여러 스킬의 조건일 때', '__T.J(SkillGraph.CountRequired(4, new[] { 2, 2, 2 }, new[] { 0, 1, 3 }))', '"1,1,0,1"'],
    ['조건에 나오지 않는 스킬은 0', '__T.J(SkillGraph.CountRequired(5, new[] { 4, 1 }, new[] { 1, 0 }))', '"1,1,0,0,0"']] }),

/* ---------- 콘솔 명령 자동 완성 ---------- */
d('b3-prefix-count', 'cs-basic', 1, '입력한 글자로 시작하는 이름 세기', '`names`에서 `prefix`로 시작하는 이름의 수를 돌려주세요. "시작한다"는 것은 이름의 앞에서부터 `prefix`의 글자가 하나하나 똑같이 놓여 있다는 뜻입니다. 이름이 `prefix`와 완전히 같아도 시작하는 것으로 셉니다. `prefix`가 빈 문자열이면 모든 이름이 맞습니다. 이름이 `prefix`보다 짧으면 맞지 않습니다. 대문자와 소문자는 다른 글자입니다. 글자를 있는 그대로 비교하도록 `StartsWith`에 `StringComparison.Ordinal`을 함께 넘기세요.', {
  bridge: 't3-impl-console-autocomplete-topn',
  warm: [['`"spawn"`으로 시작하는 이름은?', '`"spawn_boss"`', '`"respawn"`', '`"spa"`', '`"respawn"`은 가운데에 들어 있을 뿐이고, `"spa"`는 `"spawn"`보다 짧아서 시작할 수 없습니다.']],
  steps: ['개수를 0으로 시작한다', '이름을 하나씩 보며 `prefix`로 시작하는지 확인한다', '맞으면 개수를 1 늘리고, 끝나면 돌려준다'],
  code: `public static class Names
{
    public static int CountWithPrefix(string[] names, string prefix)
    {
        //{
        int count = 0;
        foreach (string name in ⟦names⟧)
        {
            if (name.⟦StartsWith⟧(⟦prefix⟧, StringComparison.Ordinal)) ⟦count++⟧;
        }
        return count;
        //}
    }
}`,
  tests: [['앞부분이 같은 이름만 센다', 'Names.CountWithPrefix(new[] { "give", "give_all", "god", "heal" }, "gi")', '2'],
    ['빈 문자열은 모든 이름과 맞는다', 'Names.CountWithPrefix(new[] { "give", "god", "heal" }, "")', '3'],
    ['가운데나 끝에 들어 있는 것은 세지 않는다', 'Names.CountWithPrefix(new[] { "spawn", "respawn", "spawn_boss", "despawn" }, "spawn")', '2'],
    ['이름이 더 짧으면 맞지 않는다', 'Names.CountWithPrefix(new[] { "sp", "spa", "speed" }, "spawn")', '0'],
    ['대문자와 소문자는 다르다', 'Names.CountWithPrefix(new[] { "God", "god", "GOTO" }, "go")', '1'],
    ['이름이 없을 때', 'Names.CountWithPrefix(new string[0], "a")', '0']] }),

/* ---------- 전술 RPG 이동 범위 ---------- */
d('b3-move-range', 'cs-collection', 3, '지형 비용과 이동력으로 갈 수 있는 칸 구하기', '`cost[r, c]`는 `r`행 `c`열 칸에 **들어갈 때** 쓰는 이동력입니다(1 이상). 0인 칸은 들어갈 수 없습니다. 유닛은 `(startR, startC)`에서 이동력 `movePoints`(0 이상)를 가지고 상하좌우로만 움직입니다. 시작 칸에 서 있는 데는 이동력을 쓰지 않습니다. `cost`와 크기가 같은 배열을 만들어, 칸마다 "그 칸에 도착했을 때 남길 수 있는 이동력 중 가장 큰 값"을 담아 돌려주세요. 시작 칸은 `movePoints`입니다. 이동력이 모자라 갈 수 없는 칸, 들어갈 수 없는 칸, 길이 막혀 닿지 못하는 칸은 -1입니다. 이동력을 정확히 다 쓰고 도착하는 칸은 0입니다. 걸음 수가 적은 길이 이동력을 더 많이 쓸 수도 있으므로, 한 번 닿은 칸이라도 이동력을 더 많이 남기는 길을 찾으면 값을 고치고 그 칸에서 다시 퍼져 나가야 합니다. 시작 칸은 격자 안에 있고 들어갈 수 있는 칸입니다.', {
  bridge: 't3-impl-tactics-move-range',
  warm: [['늪(비용 4)을 지나 2걸음에 가는 길과 평지(비용 1)로 4걸음 돌아가는 길 중 이동력을 더 많이 남기는 길은?', '돌아가는 길. 4 + 1 = 5보다 1 × 4 = 4가 적게 든다', '늪을 지나는 길. 걸음 수가 적다', '둘이 같다', '남는 이동력은 걸음 수가 아니라 들어간 칸의 비용 합으로 정해집니다.']],
  unity: '이어지는 실전 문제는 같은 탐색에 아군·적 유닛 규칙과 경로 되짚기를 더합니다. 그리고 거기서는 배열을 `terrain[x, y]`처럼 가로 번호를 먼저 적습니다. 이 문제의 `cost[r, c]`(행 번호, 곧 세로 번호가 먼저)와 순서가 반대이니 옮겨 갈 때 주의하세요.',
  steps: ['결과 배열을 모두 -1로 채우고, 시작 칸에 `movePoints`를 적는다', '큐에 시작 칸을 넣고, 큐가 빌 때까지 칸을 하나씩 꺼낸다', '꺼낸 칸의 상하좌우 칸마다: 격자 밖이거나 비용이 0이면 건너뛴다', '`지금 칸의 남은 이동력 - 들어갈 칸의 비용`을 구한다. 음수이거나, 그 칸에 이미 적힌 값보다 크지 않으면 건너뛴다', '더 크면 그 값으로 고치고 그 칸을 큐에 넣는다'],
  code: `public static class MoveArea
{
    public static int[,] Remaining(int[,] cost, int startR, int startC, int movePoints)
    {
        //{
        int rows = cost.GetLength(0), cols = cost.GetLength(1);
        var remain = new int[rows, cols];
        for (int r = 0; r < rows; r++)
            for (int c = 0; c < cols; c++)
                remain[r, c] = ⟦-1⟧;
        remain[startR, startC] = movePoints;

        var queue = new Queue<(int r, int c)>();
        queue.Enqueue((startR, startC));
        int[] dr = { -1, 1, 0, 0 };
        int[] dc = { 0, 0, -1, 1 };
        while (queue.Count > 0)
        {
            var (r, c) = queue.⟦Dequeue⟧();
            for (int i = 0; i < 4; i++)
            {
                int nr = r + dr[i], nc = c + dc[i];
                if (nr < 0 || nr >= rows || nc < 0 || nc >= cols) continue;
                if (cost[nr, nc] ⟦== 0⟧) continue;
                int left = remain[r, c] ⟦- cost[nr, nc]⟧;
                if (left < 0 || left ⟦<=⟧ remain[nr, nc]) continue;
                remain[nr, nc] = left;
                queue.Enqueue((nr, nc));
            }
        }
        return remain;
        //}
    }
}`,
  extra: `static class __T
{
    public static string G(int[,] a)
    {
        var rows = new List<string>();
        for (int r = 0; r < a.GetLength(0); r++)
        {
            var row = new List<int>();
            for (int c = 0; c < a.GetLength(1); c++) row.Add(a[r, c]);
            rows.Add(string.Join(",", row));
        }
        return string.Join(" / ", rows);
    }
}`,
  tests: [['평지 한 줄: 이동력만큼만 간다', '__T.G(MoveArea.Remaining(new[,] { { 1, 1, 1, 1, 1 } }, 0, 0, 3))', '"3,2,1,0,-1"'],
    ['늪을 피해 돌아가는 길이 더 많이 남긴다', '__T.G(MoveArea.Remaining(new[,] { { 1, 5, 1 }, { 1, 1, 1 } }, 0, 0, 5))', '"5,0,1 / 4,3,2"'],
    ['먼저 닿은 길보다 나은 길로 값을 고친다', '__T.G(MoveArea.Remaining(new[,] { { 1, 4, 1, 1 }, { 1, 1, 1, 1 } }, 0, 0, 6))', '"6,2,2,1 / 5,4,3,2"'],
    ['들어갈 수 없는 칸과 그 너머', '__T.G(MoveArea.Remaining(new[,] { { 1, 0, 1 }, { 1, 0, 1 } }, 0, 0, 9))', '"9,-1,-1 / 8,-1,-1"'],
    ['이동력 0이면 시작 칸만', '__T.G(MoveArea.Remaining(new[,] { { 1, 1 }, { 1, 1 } }, 1, 1, 0))', '"-1,-1 / -1,0"'],
    ['가운데에서 사방으로, 비용이 서로 다른 칸', '__T.G(MoveArea.Remaining(new[,] { { 1, 2, 1 }, { 3, 1, 1 }, { 1, 2, 0 } }, 1, 1, 3))', '"0,1,1 / 0,3,2 / 0,1,-1"']] }),

/* ---------- 제작 레시피 ---------- */
d('b3-craft-total', 'cs-collection', 3, '레시피를 따라 내려가며 기초 재료의 총 개수 구하기', '`recipes`는 사전이고, 키는 아이템 이름, 값은 그 아이템 1개를 만드는 재료 줄의 배열입니다. 재료 줄 하나는 `(item, count)`로, 재료 이름과 개수(1 이상)입니다. `recipes`에 키가 없는 아이템은 기초 재료입니다. `Total`은 `item` 1개를 처음부터 만들 때 드는 기초 재료의 총 개수를 돌려줍니다. 기초 재료 자신은 1입니다. 레시피가 있는 아이템은 재료 줄마다 `count × (그 재료의 총 개수)`를 구해 모두 더한 값입니다. 같은 재료가 여러 줄에 나오면 줄마다 더합니다. 레시피가 돌고 도는 경우(순환)도 있습니다. 재료를 따라 내려가다 지금 계산하고 있는 아이템을 다시 만나면 만들 수 없는 것이고, 이때는 -1을 돌려줍니다. 재료 중 하나라도 -1이면 그 아이템도 -1입니다. `memo`는 이미 계산한 값을 적어 두는 사전입니다. `item`이 `memo`에 있으면 다시 계산하지 말고 적힌 값을 그대로 돌려주세요. 레시피가 있는 아이템은 계산이 끝나면 값을 `memo`에 적습니다(-1도 적습니다). 기초 재료를 `memo`에 적는지는 채점하지 않습니다. `visiting`은 지금 계산하고 있는 아이템의 이름을 담는 집합입니다. 레시피가 있는 아이템은 계산을 시작할 때 넣고, 계산이 끝나면(-1이 나왔을 때도) 뺍니다. 그래서 `Total`이 끝나면 `visiting`은 부르기 전과 같습니다. 처음 부를 때 `visiting`은 비어 있습니다. `memo`는 비어 있거나, 같은 `recipes`로 앞서 부른 결과가 적혀 있습니다.', {
  bridge: 't3-impl-crafting-recipe-resolver',
  warm: [['판자 1개는 통나무 2개, 막대 1개는 판자 1개, 손잡이 1개는 막대 2개와 가죽 1개로 만듭니다. 손잡이 1개에 드는 기초 재료는 모두 몇 개?', '`5`', '`3`', '`4`', '막대 1개는 통나무 2개입니다. 막대 2개면 통나무 4개이고, 가죽 1개를 더해 5개입니다.']],
  unity: '이어지는 실전 문제는 총 개수 하나 대신 "기초 재료 이름 → 개수" 사전을 돌려주고, 만들 수 없으면 -1 대신 `null`을 돌려줍니다. 내려가는 방법, 적어 두기, 순환을 막는 방법은 이 문제와 같습니다.',
  steps: ['`memo`에 있으면 그 값을 돌려준다', '레시피가 없으면 기초 재료이므로 1을 돌려준다', '`visiting`에 이미 있으면 순환이므로 -1을 돌려준다. 없으면 넣는다', '재료 줄마다 자기 자신(`Total`)을 불러 총 개수를 구하고 `count`를 곱해 더한다. -1이 나오면 결과도 -1로 하고 멈춘다', '`visiting`에서 빼고, `memo`에 적고, 돌려준다'],
  code: `public static class Craft
{
    public static long Total(Dictionary<string, (string item, int count)[]> recipes, string item, Dictionary<string, long> memo, HashSet<string> visiting)
    {
        //{
        if (memo.TryGetValue(item, out long known)) return ⟦known⟧;
        if (!recipes.TryGetValue(item, out var lines)) return ⟦1⟧;
        if (!visiting.⟦Add⟧(item)) return -1;

        long total = 0;
        foreach (var line in lines)
        {
            long sub = ⟦Total⟧(recipes, line.item, memo, visiting);
            if (sub < 0)
            {
                total = -1;
                break;
            }
            total += ⟦line.count * sub⟧;
        }
        visiting.Remove(item);
        ⟦memo[item]⟧ = total;
        return total;
        //}
    }
}`,
  extra: `static class __R
{
    public static Dictionary<string, (string item, int count)[]> Book() => new Dictionary<string, (string item, int count)[]>
    {
        ["plank"] = new[] { ("log", 2) },
        ["stick"] = new[] { ("plank", 1) },
        ["handle"] = new[] { ("stick", 2), ("leather", 1) },
        ["glue"] = new[] { ("sap", 1), ("sap", 2) },
        ["bow"] = new[] { ("stick", 3), ("handle", 1), ("glue", 2) },
        ["egg"] = new[] { ("egg", 1) },
        ["ring"] = new[] { ("gem", 1), ("chain", 1) },
        ["chain"] = new[] { ("ring", 2) },
        ["crown"] = new[] { ("log", 1), ("ring", 1) },
    };
    public static long T(string item) => Craft.Total(Book(), item, new Dictionary<string, long>(), new HashSet<string>());
}`,
  tests: [['기초 재료와 한 단계 레시피', '__R.T("log") + " " + __R.T("plank")', '"1 2"'],
    ['여러 단계를 내려가며 곱하고 더한다', '__R.T("handle") + " " + __R.T("bow")', '"5 17"'],
    ['같은 재료가 두 줄에 나오면 줄마다 더한다', '__R.T("glue")', '3L'],
    ['계산한 값을 memo에 적는다', 'var m = new Dictionary<string, long>(); Craft.Total(__R.Book(), "handle", m, new HashSet<string>()); return Eq(m.GetValueOrDefault("plank", -9) + " " + m.GetValueOrDefault("stick", -9) + " " + m.GetValueOrDefault("handle", -9), "2 2 5");'],
    ['memo에 있는 값은 다시 계산하지 않는다', 'var m = new Dictionary<string, long> { ["plank"] = 100 }; return Eq(Craft.Total(__R.Book(), "stick", m, new HashSet<string>()), 100L);'],
    ['순환에 걸리면 -1, 순환과 상관없는 아이템은 그대로', 'var m = new Dictionary<string, long>(); var v = new HashSet<string>(); var b = __R.Book(); return Eq(Craft.Total(b, "egg", m, v) + " " + Craft.Total(b, "crown", m, v) + " " + Craft.Total(b, "chain", m, v) + " " + Craft.Total(b, "bow", m, v), "-1 -1 -1 17");'],
    ['순환에 걸린 아이템도 memo에 -1로 적는다', 'var m = new Dictionary<string, long>(); Craft.Total(__R.Book(), "crown", m, new HashSet<string>()); return Eq(m.GetValueOrDefault("ring", -9) + " " + m.GetValueOrDefault("chain", -9) + " " + m.GetValueOrDefault("crown", -9), "-1 -1 -1");'],
    ['계산이 끝나면 visiting은 비어 있다', 'var m = new Dictionary<string, long>(); var v = new HashSet<string>(); var b = __R.Book(); Craft.Total(b, "bow", m, v); int afterBow = v.Count; Craft.Total(b, "crown", m, v); return Eq(afterBow + " " + v.Count, "0 0");']] }),
];
