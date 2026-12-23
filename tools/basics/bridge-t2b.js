'use strict';
/* 중간 단계 문제 2차: 트랙 2(C++). 쉬운 첫걸음 7개, 보통 1개, 어려운 것 2개입니다. 형식은 drills.js와 같고, bridge는 이 문제가 준비시키는 실전 문제의 id입니다. 모두 C++17로 채점합니다. */
const d = (id, unit, level, title, task, o) => ({ id, unit, level, title, task, ...o });

const STR = 'static std::string __Str(const std::vector<int>& v) { std::string s; for (int x : v) s += std::to_string(x) + " "; return s; }';

module.exports = [
/* ---------- 정렬에 맞춘 위치 ---------- */
d('b2-align-up', 'cpp-memory', 1, 'C++: 위치를 정렬 단위의 배수로 올리기', '메모리 안의 위치 `offset`을 `alignment`의 배수로 올려 주는 `AlignUp`을 만드세요. `offset` 이상인 `alignment`의 배수 가운데 가장 작은 값을 돌려줍니다. 이미 배수이면 그대로 돌려줍니다. `alignment`는 1, 2, 4, 8, 16처럼 2를 여러 번 곱한 수(2의 거듭제곱)로만 들어옵니다.', { lang: 'cpp',
  bridge: 't2-impl-frame-arena-alignment',
  warm: [['`alignment`가 8일 때 `~(alignment - 1)`과 `&`를 하면 어떤 일이 일어나나요?', '아래 3비트가 0이 되어 8의 배수로 내려간다', '아래 3비트만 남는다', '8을 더한 값이 된다', '`alignment - 1`은 `0b111`이고, 이것을 뒤집은 값과 `&`를 하면 아래 3비트가 지워집니다. 먼저 7을 더해 두면 "내림"이 "올림"이 됩니다.']],
  steps: ['`alignment - 1`을 구한다', '그 값을 `offset`에 더한다', '뒤집은 값과 `&`를 해 아래 비트를 지운다'],
  code: `#include <cstddef>

std::size_t AlignUp(std::size_t offset, std::size_t alignment)
{
    //{
    std::size_t mask = alignment ⟦- 1⟧;
    return (offset ⟦+ mask⟧) ⟦& ~⟧mask;
    //}
}`,
  unity: '표준 라이브러리의 `std::align`은 포인터를 같은 방식으로 올려 주고, 남은 공간이 모자라면 `nullptr`을 돌려줍니다.',
  tests: [
    ['13을 8의 배수로', 'return Eq((int)AlignUp(13, 8), 16);'],
    ['이미 배수이면 그대로', 'return Eq((int)AlignUp(16, 8), 16);'],
    ['0은 그대로', 'return Eq((int)AlignUp(0, 16), 0);'],
    ['1을 64의 배수로', 'return Eq((int)AlignUp(1, 64), 64);'],
    ['정렬 단위가 1이면 바뀌지 않음', 'return Eq((int)AlignUp(7, 1), 7);'],
    ['배수를 1 넘긴 값', 'return Eq((int)AlignUp(17, 16), 32);'],
  ] }),

/* ---------- 빈칸 없는 배열에서 지우기 ---------- */
d('b2-swap-pop', 'cpp', 1, 'C++: 마지막 원소로 덮어쓰고 끝을 줄여 지우기', '`ids`의 `index`번 원소를 지우는 `SwapRemove`를 만드세요. 뒤의 원소를 모두 한 칸씩 당기지 않고, **마지막 원소를 그 자리에 옮긴 뒤** 마지막 칸을 없앱니다. 그래서 남은 원소의 순서는 바뀔 수 있습니다. `index`는 항상 `ids.size()`보다 작게 들어옵니다. 마지막 원소를 지울 때도 같은 코드로 동작해야 합니다.', { lang: 'cpp',
  bridge: 't2-impl-hot-cold-unit-store',
  warm: [['`{1, 2, 3, 4}`에서 1번 원소(2)를 이 방법으로 지우면?', '`{1, 4, 3}`', '`{1, 3, 4}`', '`{1, 4, 3, 4}`', '마지막 원소 4가 1번 자리로 오고, 마지막 칸이 사라집니다. `{1, 3, 4}`는 뒤를 모두 당기는 `erase`의 결과입니다.']],
  steps: ['마지막 원소를 지울 자리에 넣는다', '마지막 칸을 `pop_back`으로 없앤다'],
  code: `void SwapRemove(std::vector<int>& ids, std::size_t index)
{
    //{
    ids[⟦index⟧] = ids.⟦back⟧();
    ids.⟦pop_back⟧();
    //}
}`,
  extra: STR,
  tests: [
    ['가운데를 지움', 'std::vector<int> v{1, 2, 3, 4}; SwapRemove(v, 1); return Eq(__Str(v), std::string("1 4 3 "));'],
    ['맨 앞을 지움', 'std::vector<int> v{1, 2, 3, 4}; SwapRemove(v, 0); return Eq(__Str(v), std::string("4 2 3 "));'],
    ['마지막을 지움', 'std::vector<int> v{1, 2, 3, 4}; SwapRemove(v, 3); return Eq(__Str(v), std::string("1 2 3 "));'],
    ['하나뿐일 때', 'std::vector<int> v{9}; SwapRemove(v, 0); return Eq((int)v.size(), 0);'],
    ['두 번 이어서', 'std::vector<int> v{5, 6, 7, 8, 9}; SwapRemove(v, 0); SwapRemove(v, 0); return Eq(__Str(v), std::string("8 6 7 "));'],
  ] }),

/* ---------- 빈 칸 목록 ---------- */
d('b2-free-chain', 'cpp-memory', 1, 'C++: 빈 칸들을 번호로 이어 두기 (free list 만들기)', '오브젝트 풀은 빈 칸을 찾으려고 배열을 훑지 않습니다. 빈 칸마다 "다음 빈 칸의 번호"를 적어 두고 따라가기만 합니다. 이렇게 이어 둔 것을 free list라고 합니다. 칸이 `count`개이고 처음에는 모두 비어 있을 때, 그 번호 표를 만들어 돌려주는 `BuildFreeList`를 만드세요.\n- 돌려주는 `vector`의 크기는 `count`입니다.\n- `i`번 칸에는 `i + 1`을 넣습니다. 다만 마지막 칸에는 "더 없다"는 뜻으로 -1을 넣습니다.\n- `count`는 0 이상이고, 0이면 빈 `vector`를 돌려줍니다.', { lang: 'cpp',
  bridge: 't2-impl-object-pool-free-list',
  warm: [['칸이 4개일 때 돌려줄 값은?', '`{1, 2, 3, -1}`', '`{0, 1, 2, 3}`', '`{1, 2, 3, 4}`', '각 칸에는 자기 번호가 아니라 다음 칸의 번호가 들어가고, 마지막 칸은 -1입니다. 4를 넣으면 없는 칸을 가리킵니다.']],
  steps: ['크기가 `count`인 `vector`를 만든다', '칸마다 다음 번호를 넣는다', '마지막 칸에는 -1을 넣는다', '`vector`를 돌려준다'],
  code: `std::vector<int> BuildFreeList(int count)
{
    //{
    std::vector<int> next(⟦count⟧);
    for (int i = 0; i < count; ++i)
        next[i] = (i + 1 < count) ? ⟦i + 1⟧ : ⟦-1⟧;
    return ⟦next⟧;
    //}
}`,
  extra: STR + `
// 0번 칸부터 번호를 따라가며 몇 칸을 지나는지 센다. 표가 잘못되어 끝나지 않으면 -1.
static int __Walk(const std::vector<int>& next)
{
    int steps = 0, at = next.empty() ? -1 : 0;
    while (at != -1)
    {
        if (at < 0 || at >= (int)next.size() || steps > (int)next.size()) return -1;
        at = next[at]; ++steps;
    }
    return steps;
}`,
  tests: [
    ['칸 4개', 'return Eq(__Str(BuildFreeList(4)), std::string("1 2 3 -1 "));'],
    ['칸 1개', 'return Eq(__Str(BuildFreeList(1)), std::string("-1 "));'],
    ['칸 0개', 'return Eq((int)BuildFreeList(0).size(), 0);'],
    ['칸 2개', 'return Eq(__Str(BuildFreeList(2)), std::string("1 -1 "));'],
    ['0번부터 따라가면 모든 칸을 한 번씩 지남', 'return Eq(__Walk(BuildFreeList(6)), 6);'],
  ] }),

/* ---------- 넘치기 전에 검사하기 ---------- */
d('b2-add-capped', 'cpp', 1, 'C++: 더하기 전에 넘치는지 확인하기', '`total`에 `add`를 더한 값을 돌려주는 `AddCapped`를 만드세요. 두 값은 모두 0 이상입니다. 합이 `int`가 담을 수 있는 가장 큰 값(2147483647)을 넘으면 그 가장 큰 값을 돌려줍니다.\n\nC++에서 `int` 덧셈이 넘치면 미정의 동작(무슨 일이 일어날지 정해져 있지 않은 것)입니다. 그래서 "더한 뒤 음수인지 보는" 방법은 쓸 수 없습니다. 어떤 컴퓨터에서는 우연히 맞는 값이 나오지만 믿을 수 없습니다. **더하기 전에** `add`가 남은 여유(`가장 큰 값 - total`)보다 큰지 확인하세요.\n\n함수 앞의 `constexpr`은 "컴파일할 때도 계산할 수 있는 함수"라는 표시입니다. 컴파일러는 컴파일할 때 계산하다가 넘침을 만나면 계산을 거부합니다. 테스트는 이 점을 이용해, 값이 우연히 맞더라도 넘치는 덧셈을 한 답을 가려냅니다.', { lang: 'cpp',
  bridge: 't2-debug-ub-combat-numbers',
  warm: [['`int total = a + b; if (total < 0) return max;` (a, b는 0 이상)로 넘침을 막을 수 있나요?', '없다. 넘치는 순간 이미 미정의 동작이다', '있다. 넘치면 항상 음수가 된다', '있다. 넘치면 예외가 난다', '부호 있는 정수의 넘침은 결과가 정해져 있지 않습니다. 컴파일러는 "넘치지 않는다"고 보고 `total < 0` 검사를 지워 버릴 수도 있습니다.']],
  steps: ['`int`의 가장 큰 값을 구한다', '`add`가 `가장 큰 값 - total`보다 큰지 본다', '크면 가장 큰 값을, 아니면 합을 돌려준다'],
  code: `#include <limits>

constexpr int AddCapped(int total, int add)
{
    //{
    const int max = std::numeric_limits<int>::⟦max⟧();
    if (add ⟦>⟧ max ⟦- total⟧) return ⟦max⟧;
    return total + add;
    //}
}`,
  extra: `// 컴파일할 때 AddCapped(A, B)를 계산할 수 있으면 true. 계산 도중에 넘침(미정의 동작)이 있으면 컴파일러가 계산을 거부하므로 false.
template <int A, int B, int = AddCapped(A, B)> static bool __Defined(int) { return true; }
template <int A, int B> static bool __Defined(...) { return false; }
static const char* const __Overflow = "넘치는 덧셈을 했습니다(미정의 동작). 값이 맞게 나오는 것은 우연입니다";`,
  tests: [
    ['보통 덧셈', 'return Eq(AddCapped(100, 50), 150);'],
    ['합이 정확히 가장 큰 값', 'return Eq(AddCapped(2147483647 - 5, 5), 2147483647);'],
    ['1만큼 넘침', 'int r = AddCapped(2147483647 - 5, 6); if (!__Defined<2147483647 - 5, 6>(0)) return std::string(__Overflow); return Eq(r, 2147483647);'],
    ['둘 다 가장 큰 값', 'int r = AddCapped(2147483647, 2147483647); if (!__Defined<2147483647, 2147483647>(0)) return std::string(__Overflow); return Eq(r, 2147483647);'],
    ['가장 큰 값 바로 아래', 'return Eq(AddCapped(2147483640, 6), 2147483646);'],
    ['0 더하기', 'return Eq(AddCapped(0, 0) + AddCapped(7, 0), 7);'],
  ] }),

/* ---------- 람다 캡처 ---------- */
d('b2-lambda-capture', 'cpp', 1, 'C++: 람다가 값을 복사해 둘지, 원본을 볼지 고르기', '나중에 불릴 함수(콜백)를 만들어 돌려주는 두 함수를 만드세요.\n- `Snapshot(score)`: 콜백을 **만든 순간**의 `score` 값을 돌려주는 콜백을 만듭니다. 그 뒤에 원본이 바뀌어도 콜백이 돌려주는 값은 바뀌지 않습니다.\n- `Live(score)`: 콜백을 **부르는 순간**의 `score` 값을 돌려주는 콜백을 만듭니다. 원본이 바뀌면 콜백이 돌려주는 값도 바뀝니다. 이 콜백은 원본 변수가 살아 있는 동안에만 불립니다.', { lang: 'cpp',
  bridge: 't2-tutor-lambda-capture-delayed-popup',
  warm: [['`int hp = 10; auto f = [hp] { return hp; }; hp = 3;` 다음에 `f()`의 값은?', '`10`', '`3`', '컴파일 오류', '`[hp]`는 람다를 만드는 순간의 값을 복사해 둡니다. 그 뒤에 원본을 바꿔도 복사본은 그대로입니다.']],
  steps: ['`Snapshot`은 `[score]`로 값을 복사해 둔다', '`Live`는 `[&score]`로 원본을 가리키게 한다', '두 람다 모두 `score`를 돌려준다'],
  code: `std::function<int()> Snapshot(int& score)
{
    //{
    return ⟦[score]⟧ { return score; };
    //}
}

std::function<int()> Live(int& score)
{
    //{
    return ⟦[&score]⟧ { return ⟦score⟧; };
    //}
}`,
  tests: [
    ['만든 순간의 값을 기억', 'int s = 10; auto f = Snapshot(s); s = 99; return Eq(f(), 10);'],
    ['원본이 바뀌지 않았을 때', 'int s = 7; auto f = Snapshot(s); return Eq(f(), 7);'],
    ['부르는 순간의 값을 읽음', 'int s = 10; auto f = Live(s); s = 99; return Eq(f(), 99);'],
    ['부를 때마다 그때의 값', 'int s = 1; auto f = Live(s); int a = f(); s = 2; int b = f(); return Eq(a * 10 + b, 12);'],
    ['같은 변수로 둘을 만들었을 때', 'int s = 5; auto a = Snapshot(s); auto b = Live(s); s = 6; return Eq(a() * 10 + b(), 56);'],
  ] }),

/* ---------- 순회하면서 추가하기 ---------- */
d('b2-split-loop', 'cpp', 1, 'C++: 목록을 돌면서 같은 목록 끝에 추가하기', '`sizes`에는 슬라임들의 크기가 들어 있습니다. 함수를 부른 시점에 들어 있던 슬라임 가운데 크기가 2 이상인 것마다, 크기가 절반(`크기 / 2`, 소수 버림)인 새 슬라임을 목록 **끝에** 추가하는 `SplitBig`을 만드세요.\n- 원래 있던 슬라임의 크기와 순서는 그대로입니다.\n- 새 슬라임은 원래 슬라임의 순서대로 추가됩니다.\n- 이번에 추가된 새 슬라임은 이번 호출에서 다시 나뉘지 않습니다.\n\n`push_back`은 `vector`의 메모리를 새로 잡을 수 있습니다. 그러면 그 전에 얻은 반복자와 참조는 쓸 수 없게 되므로, 범위 기반 `for` 대신 번호로 도세요. 범위 기반 `for`로 짠 답은 미정의 동작입니다. 테스트에서 엉뚱한 값이 나올 수도, 프로그램이 죽을 수도, 우연히 통과할 수도 있습니다.', { lang: 'cpp',
  bridge: 't2-debug-iterator-invalidation-cleanup',
  warm: [['`for (int s : sizes) sizes.push_back(s / 2);`는 왜 위험한가요?', '`push_back`이 메모리를 새로 잡으면, 순회에 쓰던 반복자가 사라진 메모리를 가리킨다', '`push_back`은 `for` 안에서 컴파일되지 않는다', '느릴 뿐 문제는 없다', '범위 기반 `for`는 처음에 얻은 반복자로 돕니다. `vector`가 자라면서 메모리를 옮기면 그 반복자는 쓸 수 없게 되고, 그 뒤의 동작은 정해져 있지 않습니다.']],
  steps: ['처음 원소 수를 변수에 담아 둔다', '0번부터 그 수만큼만 번호로 돈다', '크기가 2 이상이면 절반 크기를 끝에 추가한다'],
  code: `void SplitBig(std::vector<int>& sizes)
{
    //{
    const std::size_t count = sizes.⟦size⟧();
    for (std::size_t i = 0; i < ⟦count⟧; ++i)
    {
        if (sizes[i] >= 2) sizes.⟦push_back⟧(sizes[i] ⟦/ 2⟧);
    }
    //}
}`,
  extra: STR,
  tests: [
    ['하나가 나뉨 (새 슬라임은 다시 나뉘지 않음)', 'std::vector<int> v{8}; SplitBig(v); return Eq(__Str(v), std::string("8 4 "));'],
    ['작은 것은 나뉘지 않음', 'std::vector<int> v{8, 1, 6}; SplitBig(v); return Eq(__Str(v), std::string("8 1 6 4 3 "));'],
    ['나뉠 것이 없음', 'std::vector<int> v{1, 1}; SplitBig(v); return Eq(__Str(v), std::string("1 1 "));'],
    ['빈 목록', 'std::vector<int> v; SplitBig(v); return Eq((int)v.size(), 0);'],
    ['홀수 크기는 소수 버림', 'std::vector<int> v{3, 2}; SplitBig(v); return Eq(__Str(v), std::string("3 2 1 1 "));'],
    ['많이 추가되어 메모리를 새로 잡는 경우', 'std::vector<int> v(9, 4); SplitBig(v); return Eq(__Str(v), std::string("4 4 4 4 4 4 4 4 4 2 2 2 2 2 2 2 2 2 "));'],
  ] }),

/* ---------- 깊은 복사 ---------- */
d('b2-deep-copy', 'cpp-memory', 1, 'C++: 버퍼까지 따로 갖는 복사 생성자', '`Grid`는 `new int[]`로 잡은 버퍼 `cells`의 주인이고, 소멸자에서 그 버퍼를 지웁니다. 복사 생성자를 직접 쓰지 않으면 컴파일러가 포인터 값만 베껴서, 원본과 사본이 **같은 버퍼**를 가리키게 됩니다. 사본이 자기 버퍼를 따로 갖도록 복사 생성자를 만드세요.\n- `count`는 원본과 같습니다.\n- `cells`는 `count`칸짜리 **새** 버퍼이고, 원본의 값이 모두 복사되어 있습니다.\n- 복사한 뒤에는 한쪽을 고쳐도 다른 쪽이 바뀌지 않습니다.\n\n`count`는 1 이상입니다.', { lang: 'cpp',
  bridge: 't2-debug-rule-of-three-influence-map',
  warm: [['원본과 사본이 같은 버퍼를 가리킨 채로 둘 다 사라지면?', '같은 버퍼를 두 번 `delete[]` 하게 된다', '버퍼가 지워지지 않고 남는다', '아무 문제도 없다', '두 객체의 소멸자가 각각 같은 포인터를 지웁니다. 같은 메모리를 두 번 지우는 것은 미정의 동작입니다.']],
  steps: ['원본의 `count`를 가져온다', '`count`칸짜리 새 버퍼를 `new`로 잡는다', '`std::copy`로 원본의 값을 새 버퍼에 옮긴다'],
  code: `struct Grid
{
    int count = 0;
    int* cells = nullptr;

    explicit Grid(int n) : count(n), cells(new int[n]()) {}   // 0으로 채운 n칸
    ~Grid() { delete[] cells; }
    Grid& operator=(const Grid&) = delete;

    Grid(const Grid& other)
    {
        //{
        count = ⟦other.count⟧;
        cells = ⟦new int[count]⟧;
        std::⟦copy⟧(other.cells, other.cells + count, ⟦cells⟧);
        //}
    }
};`,
  extra: `// 검사가 끝난 두 객체를 지운다. 버퍼를 같이 쓰는 틀린 답에서는 같은 버퍼를 두 번 지우지 않도록 그대로 둔다.
static std::string __Done(Grid* a, Grid* b, const std::string& result) { if (a->cells != b->cells) { delete a; delete b; } return result; }`,
  tests: [
    ['사본은 크기와 값이 같음', 'auto* a = new Grid(3); a->cells[1] = 7; auto* b = new Grid(*a); return __Done(a, b, Eq(b->count * 10 + b->cells[1], 37));'],
    ['사본을 고쳐도 원본은 그대로', 'auto* a = new Grid(3); auto* b = new Grid(*a); b->cells[0] = 9; return __Done(a, b, Eq(a->cells[0], 0));'],
    ['원본을 고쳐도 사본은 그대로', 'auto* a = new Grid(3); a->cells[2] = 4; auto* b = new Grid(*a); a->cells[2] = 8; return __Done(a, b, Eq(b->cells[2], 4));'],
    ['버퍼가 서로 다름', 'auto* a = new Grid(2); auto* b = new Grid(*a); return __Done(a, b, Eq(a->cells != b->cells, true));'],
    ['각자 고친 값은 자기 버퍼에만 남음', 'auto* a = new Grid(2); a->cells[0] = 5; auto* b = new Grid(*a); b->cells[1] = 6; return __Done(a, b, Eq(a->cells[0] + a->cells[1] + b->cells[0] + b->cells[1], 16));'],
  ] }),

/* ---------- 복사 대입 ---------- */
d('b2-copy-assign', 'cpp-memory', 2, 'C++: 자기 대입에도 안전한 복사 대입 연산자', '`Buffer`는 `new int[]`로 잡은 버퍼 `data`의 주인입니다. 복사 대입 연산자(`a = b`)를 만드세요.\n- 자기 자신을 대입하면(`a = a`) 아무것도 바꾸지 않습니다. `data` 포인터도 그대로입니다.\n- 그 밖에는 `other.size`칸짜리 새 버퍼를 잡아 `other`의 값을 복사하고, 원래 갖고 있던 버퍼를 지운 뒤, `data`와 `size`를 새것으로 바꿉니다. 대입한 뒤에는 한쪽을 고쳐도 다른 쪽이 바뀌지 않습니다.\n- 순서는 "새 버퍼를 만들고 복사한 다음에 옛 버퍼를 지운다"로 하세요. 옛 버퍼를 먼저 지우면, 새 버퍼를 잡다가 실패했을 때(`new`가 `std::bad_alloc` 예외를 던짐) 객체가 이미 지워진 버퍼를 가리킨 채로 남습니다. 테스트는 `new`가 실패하는 상황을 일부러 만들어, 그때도 원래 내용이 그대로인지 확인합니다.\n- `*this`를 돌려주어 `a = b = c`처럼 이어 쓸 수 있게 합니다.', { lang: 'cpp',
  bridge: 't2-impl-rule-of-five-packet-buffer',
  warm: [['복사 대입에서 옛 버퍼를 먼저 지운 다음 `other`의 값을 복사하게 짰습니다. `a = a`를 하면?', '방금 지운 버퍼에서 값을 읽게 된다', '아무 일도 일어나지 않는다', '컴파일 오류가 난다', '자기 대입에서는 `other`가 자기 자신입니다. 내 버퍼를 지우면 `other`의 버퍼도 지워진 것이라, 그 뒤의 복사는 지워진 메모리를 읽습니다.']],
  steps: ['`this`와 `&other`가 같으면 바로 `*this`를 돌려준다', '새 버퍼를 잡고 `other`의 값을 복사한다', '옛 버퍼를 `delete[]`로 지운다', '`data`와 `size`를 새것으로 바꾼다', '`*this`를 돌려준다'],
  code: `struct Buffer
{
    int size = 0;
    int* data = nullptr;

    explicit Buffer(int n) : size(n), data(new int[n]()) {}   // 0으로 채운 n칸
    Buffer(const Buffer& other) : size(other.size), data(new int[other.size])
    {
        std::copy(other.data, other.data + size, data);
    }
    ~Buffer() { delete[] data; }

    Buffer& operator=(const Buffer& other)
    {
        //{
        if (⟦this == &other⟧) return *this;
        int* fresh = new int[⟦other.size⟧];
        std::copy(other.data, other.data + other.size, fresh);
        ⟦delete[]⟧ data;
        data = ⟦fresh⟧;
        size = other.size;
        return ⟦*this⟧;
        //}
    }
};`,
  extra: `#include <cstdlib>
#include <new>
static std::string __Str(const Buffer& b) { std::string s; for (int i = 0; i < b.size; ++i) s += std::to_string(b.data[i]) + " "; return s; }
// 검사가 끝난 객체들을 지운다. 버퍼를 같이 쓰는 틀린 답에서는 같은 버퍼를 두 번 지우지 않도록 그대로 둔다.
static std::string __Done(Buffer* a, Buffer* b, const std::string& result) { if (a->data != b->data) { delete a; delete b; } return result; }
static std::string __Done(Buffer* a, Buffer* b, Buffer* c, const std::string& result) { if (a->data != b->data && b->data != c->data && a->data != c->data) { delete a; delete b; delete c; } return result; }
// 채점용: new[]와 delete[]가 불린 횟수를 세고, __failNew가 true인 동안에는 new[]가 실패하게 한다.
static int __news = 0, __deletes = 0;
static bool __failNew = false;
struct __FailNew { __FailNew() { __failNew = true; } ~__FailNew() { __failNew = false; } };
void* operator new[](std::size_t n)
{
    if (__failNew) throw std::bad_alloc();
    void* p = std::malloc(n ? n : 1);
    if (!p) throw std::bad_alloc();
    ++__news;
    return p;
}
void operator delete[](void* p) noexcept { if (p) ++__deletes; std::free(p); }
void operator delete[](void* p, std::size_t) noexcept { if (p) ++__deletes; std::free(p); }`,
  tests: [
    ['크기와 값이 복사됨', 'auto* a = new Buffer(2); auto* b = new Buffer(3); b->data[0] = 4; b->data[2] = 6; *a = *b; return __Done(a, b, Eq(__Str(*a), std::string("4 0 6 ")));'],
    ['대입한 뒤 한쪽을 고쳐도 다른 쪽은 그대로', 'auto* a = new Buffer(2); auto* b = new Buffer(3); b->data[0] = 4; *a = *b; a->data[0] = 9; return __Done(a, b, Eq(b->data[0], 4));'],
    ['더 작은 것을 대입', 'auto* a = new Buffer(5); auto* b = new Buffer(1); b->data[0] = 7; *a = *b; return __Done(a, b, Eq(__Str(*a), std::string("7 ")));'],
    ['자기 대입은 아무것도 바꾸지 않음', 'Buffer a(4); for (int i = 0; i < 4; ++i) a.data[i] = i + 1; int* before = a.data; Buffer& same = a; a = same; return Eq(std::string(a.data == before ? "same " : "moved ") + __Str(a), std::string("same 1 2 3 4 "));'],
    ['이어서 대입', 'auto* a = new Buffer(1); auto* b = new Buffer(1); auto* c = new Buffer(2); c->data[1] = 8; *a = *b = *c; c->data[1] = 5; return __Done(a, b, c, Eq(__Str(*a) + "/" + __Str(*b), std::string("0 8 /0 8 ")));'],
    ['새 버퍼를 하나 만들고 옛 버퍼를 지움', 'auto* a = new Buffer(2); auto* b = new Buffer(3); int n0 = __news, d0 = __deletes; *a = *b; return __Done(a, b, Eq("new " + std::to_string(__news - n0) + "번, delete " + std::to_string(__deletes - d0) + "번", std::string("new 1번, delete 1번")));'],
    ['새 버퍼를 잡다가 실패해도 원래 내용이 그대로', 'auto* a = new Buffer(2); a->data[0] = 3; auto* b = new Buffer(3); int d0 = __deletes; bool threw = false; try { __FailNew guard; *a = *b; } catch (const std::bad_alloc&) { threw = true; } if (__deletes != d0) return std::string("새 버퍼를 만들기 전에 옛 버퍼를 지웠습니다"); return __Done(a, b, Eq(std::string(threw ? "실패 " : "성공 ") + __Str(*a), std::string("실패 3 0 ")));'],
  ] }),

/* ---------- 번호로 빌려 주는 풀 ---------- */
d('b2-index-pool', 'cpp-memory', 3, 'C++: 빈 칸 목록으로 칸을 빌려 주고 돌려받기', '칸이 `capacity`개인 풀입니다. 빈 칸들은 free list로 이어져 있습니다. `head_`는 첫 빈 칸의 번호이고(-1이면 빈 칸이 없음), `next_[i]`는 `i`번 칸이 비어 있을 때 그다음 빈 칸의 번호입니다(-1이면 끝). 생성자는 이미 0 → 1 → 2 → … 순서로 이어 두었습니다. `used_[i]`는 `i`번 칸을 빌려 준 상태인지, `size_`는 빌려 준 칸의 수입니다.\n- `Acquire()`: 빈 칸이 없으면 -1을 돌려줍니다. 있으면 `head_`가 가리키는 칸을 목록에서 떼어 내 그 번호를 돌려주고, 그 칸을 빌려 준 상태로 표시하고, `size_`를 1 늘립니다.\n- `Release(index)`: `index`가 0보다 작거나 `capacity` 이상이면 `false`입니다. 빌려 준 상태가 아닌 칸이면(두 번 반납 포함) `false`입니다. 둘 다 아무것도 바꾸지 않습니다. 그 밖에는 그 칸을 빈 칸 목록의 **맨 앞**에 넣고, 빌려 준 표시를 지우고, `size_`를 1 줄이고 `true`를 돌려줍니다. 범위 검사는 반드시 `used_[index]`를 읽기 **전에** 하세요. 범위 밖의 칸을 읽는 것은 미정의 동작이라, 검사를 빼먹어도 테스트가 우연히 통과할 수 있습니다.\n\n맨 앞에 넣으므로 가장 최근에 반납한 칸이 가장 먼저 다시 나갑니다. 두 함수 모두 칸 수와 상관없이 몇 줄만 실행해야 합니다(배열을 훑지 않습니다).', { lang: 'cpp',
  bridge: 't2-impl-object-pool-free-list',
  warm: [['빈 칸 목록이 `2 → 0 → 끝`일 때(`head_`가 2) 1번 칸을 반납하면 목록은?', '`1 → 2 → 0 → 끝`', '`2 → 0 → 1 → 끝`', '`0 → 1 → 2 → 끝`', '반납한 칸을 맨 앞에 넣습니다. `next_[1]`에 지금의 `head_`(2)를 적고 `head_`를 1로 바꾸면 끝이라, 목록의 끝까지 따라갈 필요가 없습니다.']],
  steps: ['`Acquire`: 빈 칸이 없으면 -1', '`head_`의 번호를 기억하고 `head_`를 그다음 빈 칸으로 옮긴다', '빌려 준 표시를 하고 개수를 늘린 뒤 번호를 돌려준다', '`Release`: 범위 밖이거나 빌려 준 칸이 아니면 `false`', '그 칸의 `next_`에 지금의 `head_`를 적고 `head_`를 그 칸으로 바꾼다'],
  code: `class IndexPool
{
public:
    explicit IndexPool(int capacity)
        : next_(capacity), used_(capacity, false), head_(capacity > 0 ? 0 : -1)
    {
        for (int i = 0; i < capacity; ++i) next_[i] = (i + 1 < capacity) ? i + 1 : -1;
    }

    int Acquire()
    {
        //{
        if (head_ == ⟦-1⟧) return -1;
        int index = head_;
        head_ = ⟦next_[index]⟧;
        used_[index] = true;
        ++size_;
        return index;
        //}
    }

    bool Release(int index)
    {
        //{
        if (index < 0 || index >= (int)next_.size()) return false;
        if (⟦!used_[index]⟧) return false;
        used_[index] = false;
        next_[index] = ⟦head_⟧;
        head_ = ⟦index⟧;
        --size_;
        return true;
        //}
    }

    int Size() const { return size_; }   // 빌려 준 칸의 수

private:
    std::vector<int> next_;
    std::vector<bool> used_;
    int head_;
    int size_ = 0;
};`,
  tests: [
    ['처음에는 0번부터 차례로, 다 나가면 -1', 'IndexPool p(3); std::string s; for (int i = 0; i < 4; ++i) s += std::to_string(p.Acquire()) + " "; s += std::to_string(p.Size()); return Eq(s, std::string("0 1 2 -1 3"));'],
    ['가장 최근에 반납한 칸부터 다시 나감', 'IndexPool p(3); p.Acquire(); p.Acquire(); p.Acquire(); p.Release(0); p.Release(2); std::string s; for (int i = 0; i < 3; ++i) s += std::to_string(p.Acquire()) + " "; return Eq(s, std::string("2 0 -1 "));'],
    ['두 번 반납하면 두 번째는 거절', 'IndexPool p(2); int a = p.Acquire(); bool r1 = p.Release(a); bool r2 = p.Release(a); int size = p.Size(); int x = p.Acquire(); int y = p.Acquire(); int z = p.Acquire(); std::string s = std::string(r1 ? "T" : "F") + (r2 ? "T" : "F") + " " + std::to_string(size) + " " + std::to_string(x) + " " + std::to_string(y) + " " + std::to_string(z); return Eq(s, std::string("TF 0 0 1 -1"));'],
    ['범위 밖이거나 빌려 준 적 없는 번호는 거절', 'IndexPool p(3); p.Acquire(); bool a = p.Release(-1); bool b = p.Release(3); bool c = p.Release(1); std::string s = std::string(a ? "T" : "F") + (b ? "T" : "F") + (c ? "T" : "F") + std::to_string(p.Size()); return Eq(s, std::string("FFF1"));'],
    ['빌려 준 개수', 'IndexPool p(5); p.Acquire(); p.Acquire(); p.Acquire(); bool ok = p.Release(1); return Eq(std::string(ok ? "T" : "F") + std::to_string(p.Size()), std::string("T2"));'],
    ['칸이 없는 풀', 'IndexPool p(0); int a = p.Acquire(); bool r = p.Release(0); return Eq(std::to_string(a) + (r ? "T" : "F") + std::to_string(p.Size()), std::string("-1F0"));'],
  ] }),

/* ---------- 부르는 도중에 바뀌어도 안전한 알림 ---------- */
d('b2-signal-safe', 'cpp', 3, 'C++: 알리는 도중에 구독이 바뀌어도 안전한 알림 목록', '값이 생길 때마다 구독한 함수(핸들러)들을 불러 주는 `Signal`을 완성하세요. 핸들러는 `slots_`에 구독한 순서대로 들어 있고, 하나하나에 번호(`id`)가 붙습니다. 이미 있는 `Find(id)`는 그 번호의 칸을 가리키는 포인터를, 없으면 `nullptr`을 돌려줍니다.\n- `Subscribe(handler)`: `nextId_`를 번호로 붙여 `slots_` 끝에 추가하고 그 번호를 돌려줍니다. 번호는 1부터 시작해 1씩 늘고 다시 쓰지 않습니다.\n- `Unsubscribe(id)`: 그 번호의 칸을 `slots_`에서 지우고 `true`를 돌려줍니다. 남은 핸들러의 순서는 그대로입니다. 없는 번호면 `false`입니다.\n- `Emit(value)`: `Emit`을 부른 시점에 구독 중이던 핸들러를 구독한 순서대로 `value`와 함께 부릅니다. 핸들러 안에서 `Subscribe`나 `Unsubscribe`를 불러도 안전해야 합니다.\n  - 도중에 해지된 핸들러는 그 순간부터 부르지 않습니다. 아직 차례가 오지 않았더라도 건너뜁니다.\n  - 도중에 새로 구독한 핸들러는 다음 `Emit`부터 부릅니다.\n  - 핸들러가 자기 자신을 해지해도 됩니다. 실행 중인 핸들러가 지워지지 않도록 **복사본**을 만들어 그것을 부르세요.\n\n`slots_`를 직접 돌면서 핸들러를 부르면, 핸들러가 `slots_`를 고치는 순간 순회가 깨집니다. 이것은 미정의 동작이라 예외가 나거나 프로그램이 죽을 수 있고, 우연히 통과할 수도 있습니다. 먼저 번호만 따로 모아 두고, 번호마다 `Find`로 아직 있는지 확인한 뒤 부르세요.', { lang: 'cpp',
  bridge: 't2-impl-lifetime-safe-event-bus',
  warm: [['`for (auto& s : slots_) s.handler(value);`로 부르는 도중에 핸들러가 `slots_`에서 원소를 지우면?', '순회에 쓰던 반복자가 무효가 되어 그 뒤의 동작이 정해져 있지 않다', '지운 핸들러만 빼고 문제없이 끝까지 돈다', '컴파일 오류가 난다', '`vector`에서 원소를 지우거나 추가하면 그 위치 뒤의 반복자(추가는 전부일 수도 있음)가 무효가 됩니다. 순회 중인 컨테이너를 그 안에서 고치면 안 됩니다.']],
  steps: ['`Subscribe`: 번호를 하나 꺼내고 핸들러를 `std::move`로 옮겨 담는다', '`Unsubscribe`: 번호가 같은 칸을 찾아 `erase`로 지운다', '`Emit`: 지금 구독 중인 번호들을 따로 모은다', '번호마다 `Find`로 아직 있는지 확인하고, 없으면 건너뛴다', '핸들러를 복사한 뒤 복사본을 부른다'],
  code: `class Signal
{
public:
    int Subscribe(std::function<void(int)> handler)
    {
        //{
        int id = ⟦nextId_++⟧;
        slots_.push_back(Slot{ id, std::⟦move⟧(handler) });
        return id;
        //}
    }

    bool Unsubscribe(int id)
    {
        //{
        for (std::size_t i = 0; i < slots_.size(); ++i)
        {
            if (slots_[i].id == id)
            {
                slots_.⟦erase⟧(slots_.begin() + i);
                return true;
            }
        }
        return false;
        //}
    }

    void Emit(int value)
    {
        //{
        std::vector<int> ids;
        for (const Slot& s : slots_) ids.push_back(s.id);
        for (int id : ids)
        {
            const Slot* found = Find(id);
            if (found == ⟦nullptr⟧) continue;                      // 도중에 해지됨
            std::function<void(int)> handler = ⟦found->handler⟧;   // 복사본을 부른다
            handler(value);
        }
        //}
    }

    int Count() const { return (int)slots_.size(); }   // 구독 중인 핸들러 수

private:
    struct Slot
    {
        int id;
        std::function<void(int)> handler;
    };

    const Slot* Find(int id) const
    {
        for (const Slot& s : slots_)
            if (s.id == id) return &s;
        return nullptr;
    }

    std::vector<Slot> slots_;
    int nextId_ = 1;
};`,
  tests: [
    ['구독한 순서대로 부름', 'Signal s; std::string log; s.Subscribe([&](int v) { log += "a" + std::to_string(v); }); s.Subscribe([&](int v) { log += "b" + std::to_string(v); }); s.Emit(7); return Eq(log, std::string("a7b7"));'],
    ['번호는 1부터, 해지는 한 번만 성공', 'Signal s; int a = s.Subscribe([](int) {}); int b = s.Subscribe([](int) {}); bool r1 = s.Unsubscribe(a); bool r2 = s.Unsubscribe(a); bool r3 = s.Unsubscribe(99); int c = s.Subscribe([](int) {}); std::string r = std::to_string(a) + std::to_string(b) + std::to_string(c) + (r1 ? "T" : "F") + (r2 ? "T" : "F") + (r3 ? "T" : "F") + std::to_string(s.Count()); return Eq(r, std::string("123TFF2"));'],
    ['해지한 핸들러는 부르지 않음', 'Signal s; std::string log; int a = s.Subscribe([&](int) { log += "a"; }); s.Subscribe([&](int) { log += "b"; }); s.Subscribe([&](int) { log += "c"; }); s.Unsubscribe(a); s.Emit(0); return Eq(log, std::string("bc"));'],
    ['핸들러가 자기 자신을 해지', 'Signal s; std::string log; int idA = 0; idA = s.Subscribe([&](int) { log += "A"; s.Unsubscribe(idA); }); s.Subscribe([&](int) { log += "B"; }); s.Emit(0); s.Emit(0); return Eq(log, std::string("ABB"));'],
    ['핸들러가 아직 차례가 오지 않은 핸들러를 해지', 'Signal s; std::string log; int idB = 0; s.Subscribe([&](int) { log += "A"; s.Unsubscribe(idB); }); idB = s.Subscribe([&](int) { log += "B"; }); s.Subscribe([&](int) { log += "C"; }); s.Emit(0); return Eq(log + std::to_string(s.Count()), std::string("AC2"));'],
    ['도중에 새로 구독하면 다음 Emit부터', 'Signal s; std::string log; bool added = false; s.Subscribe([&](int) { log += "A"; if (!added) { added = true; s.Subscribe([&](int) { log += "C"; }); } }); s.Emit(0); log += "|"; s.Emit(0); return Eq(log, std::string("A|AC"));'],
    ['자기 자신을 해지해도 실행 중인 핸들러는 지워지지 않음', 'Signal s; std::string log; int id = 0; auto token = std::make_shared<int>(1); std::weak_ptr<int> weak = token; id = s.Subscribe([&log, &s, &id, &weak, token](int) { std::string& l = log; std::weak_ptr<int>& w = weak; s.Unsubscribe(id); l += w.expired() ? "지워짐" : "살아 있음"; }); token.reset(); s.Emit(0); return Eq(log + (weak.expired() ? "/끝난 뒤 지워짐" : "/끝나도 남음"), std::string("살아 있음/끝난 뒤 지워짐"));'],
  ] }),
];
