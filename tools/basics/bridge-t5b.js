'use strict';
/* 중간 단계 문제 2차: 트랙 5(자료구조와 알고리즘). 쉬운 첫걸음 7개, 보통 1개, 어려움 2개. 형식은 bridge-t5.js와 같습니다. */
const d = (id, unit, level, title, task, o) => ({ id, unit, level, title, task, ...o });
const J = 'static class __T { public static string J(IEnumerable<int> a) => string.Join(",", a); }';

module.exports = [
/* ---------- 스택 두 개로 만드는 수식 계산기 ---------- */
d('b5-apply-top', 'cs-collection', 1, '스택에서 두 수를 꺼내 계산하고 결과를 다시 넣기', '수식 계산기는 숫자를 스택 `values`에 차례로 쌓습니다. `ApplyTop`은 스택에서 수 두 개를 꺼내 연산자 `op`로 계산하고 결과를 다시 스택에 넣습니다. **먼저 꺼낸 수가 오른쪽, 나중에 꺼낸 수가 왼쪽**입니다. 10과 4를 차례로 쌓은 뒤 `-`를 적용하면 `10 - 4 = 6`이 들어가야 합니다. `op`는 `+`, `-`, `*`, `/` 중 하나입니다. 계산 자체는 이미 만들어져 있는 `Compute(left, op, right)`에 맡기세요. 나눗셈은 C#의 정수 나눗셈 그대로이고(소수점 아래를 버립니다), 0으로 나누는 경우는 들어오지 않습니다. 스택에는 수가 2개 이상 있고, 꺼낸 두 수 밑에 있던 수는 그대로 둡니다.', {
  bridge: 't5-impl-stack-damage-formula-evaluator',
  warm: [['스택에 10을 넣고 4를 넣었습니다. `Pop`을 한 번 하면 나오는 수는?', '`4`', '`10`', '`14`', '스택은 나중에 넣은 것이 먼저 나옵니다. 그래서 먼저 꺼낸 수가 수식의 오른쪽 수입니다.']],
  steps: ['먼저 꺼낸 수를 `right`에 담는다', '다음에 꺼낸 수를 `left`에 담는다', '`Compute`에 왼쪽 수, 연산자, 오른쪽 수를 순서대로 넘겨 계산한다', '결과를 스택에 넣는다'],
  code: `public static class Calc
{
    // left 와 right 를 op 로 계산한다 (이미 만들어져 있습니다)
    static long Compute(long left, char op, long right)
    {
        if (op == '+') return left + right;
        if (op == '-') return left - right;
        if (op == '*') return left * right;
        return left / right;
    }

    public static void ApplyTop(Stack<long> values, char op)
    {
        //{
        long right = values.⟦Pop⟧();
        long left = values.Pop();
        long result = Compute(⟦left⟧, op, ⟦right⟧);
        values.⟦Push⟧(result);
        //}
    }
}`,
  extra: `static class __S
{
    public static string Run(char op, params long[] pushes)
    {
        var s = new Stack<long>();
        foreach (long x in pushes) s.Push(x);
        Calc.ApplyTop(s, op);
        return string.Join(",", s);
    }
}`,
  tests: [['뺄셈은 나중에 꺼낸 수에서 먼저 꺼낸 수를 뺀다', `__S.Run('-', 10, 4)`, '"6"'],
    ['나눗셈도 순서가 중요하다', `__S.Run('/', 7, 2)`, '"3"'],
    ['덧셈', `__S.Run('+', 8, 5)`, '"13"'],
    ['곱셈', `__S.Run('*', 6, 7)`, '"42"'],
    ['밑에 있던 수는 그대로 둔다', `__S.Run('-', 100, 3, 10)`, '"-7,100"'],
    ['결과를 하나만 넣는다', `__S.Run('*', 1, 2, 3, 4)`, '"12,2,1"']] }),

d('b5-eval-tokens', 'cs-collection', 3, '스택 두 개로 괄호가 있는 수식 계산하기', '`tokens`는 수식을 토막(토큰)으로 나눈 배열입니다. 토큰은 0 이상의 정수(`"35"`), 연산자 `"+"`, `"-"`, `"*"`, `"/"`, 여는 괄호 `"("`, 닫는 괄호 `")"` 중 하나입니다. 수식의 값을 돌려주세요. `*`와 `/`는 `+`와 `-`보다 먼저 계산합니다. 순위가 같은 연산자끼리는 왼쪽부터 계산합니다(`10 - 4 - 3`은 3, `100 / 10 / 5`는 2). 괄호 안은 먼저 계산합니다. 나눗셈은 C#의 정수 나눗셈 그대로입니다. 수식은 항상 올바르고, 0으로 나누는 경우와 음수 부호(`-3`)는 들어오지 않습니다. 순위를 알려 주는 `Rank`와 스택의 두 수를 계산하는 `ApplyTop`은 이미 만들어져 있습니다. 숫자를 쌓는 스택과 연산자를 쌓는 스택, 두 개를 쓰세요.', {
  bridge: 't5-impl-stack-damage-formula-evaluator',
  warm: [['`2 + 3 * 4`를 읽다가 `*`를 만났습니다. 연산자 스택 맨 위에는 `+`가 있습니다. 어떻게 할까요?', '`+`를 그대로 두고 `*`를 쌓는다. `*`가 먼저 계산돼야 한다', '`+`를 먼저 계산한다', '`*`를 버린다', '`+`를 지금 계산하면 `(2 + 3) * 4`가 됩니다. 맨 위 연산자의 순위가 새 연산자보다 낮으면 기다립니다.']],
  steps: ['토큰이 숫자면 숫자 스택에 넣는다', '`(`이면 연산자 스택에 넣는다', '`)`이면 `(`가 나올 때까지 연산자를 꺼내 계산하고, `(`를 꺼내 버린다', '연산자면: 스택 맨 위 연산자의 순위가 새 연산자의 순위 **이상**인 동안 꺼내 계산한 다음, 새 연산자를 넣는다', '토큰이 끝나면 남은 연산자를 모두 꺼내 계산하고, 숫자 스택에 남은 값을 돌려준다'],
  code: `public static class Formula
{
    // 순위: * 와 / 는 2, + 와 - 는 1, 여는 괄호는 0
    static int Rank(char op) => op == '*' || op == '/' ? 2 : op == '(' ? 0 : 1;

    // 숫자 스택에서 두 수를 꺼내 계산하고 결과를 다시 넣는다
    static void ApplyTop(Stack<long> values, char op)
    {
        long right = values.Pop(), left = values.Pop();
        values.Push(op == '+' ? left + right : op == '-' ? left - right : op == '*' ? left * right : left / right);
    }

    public static long Evaluate(string[] tokens)
    {
        //{
        var values = new Stack<long>();
        var ops = new Stack<char>();
        foreach (string token in tokens)
        {
            char first = token[0];
            if (char.IsDigit(first))
            {
                values.Push(⟦long.Parse(token)⟧);
            }
            else if (first == '(')
            {
                ops.Push(first);
            }
            else if (first == ')')
            {
                while (ops.Peek() ⟦!= '('⟧) ApplyTop(values, ops.Pop());
                ops.⟦Pop⟧();
            }
            else
            {
                while (ops.Count > 0 && Rank(ops.Peek()) ⟦>=⟧ Rank(first)) ApplyTop(values, ⟦ops.Pop()⟧);
                ops.Push(first);
            }
        }
        while (⟦ops.Count > 0⟧) ApplyTop(values, ops.Pop());
        return values.Pop();
        //}
    }
}`,
  tests: [['곱셈이 덧셈보다 먼저', 'Formula.Evaluate("2 + 3 * 4".Split(\' \'))', '14L'],
    ['같은 순위는 왼쪽부터', 'Formula.Evaluate("10 - 4 - 3".Split(\' \')) + " " + Formula.Evaluate("100 / 10 / 5".Split(\' \'))', '"3 2"'],
    ['괄호 안을 먼저', 'Formula.Evaluate("( 2 + 3 ) * 4".Split(\' \'))', '20L'],
    ['괄호 뒤에 이어지는 계산', 'Formula.Evaluate("20 - 2 * ( 3 + 4 ) - 5".Split(\' \'))', '1L'],
    ['겹친 괄호와 정수 나눗셈', 'Formula.Evaluate("( ( 1 + 2 ) * ( 3 + 4 ) ) / 2".Split(\' \'))', '10L'],
    ['숫자 하나, 여러 자리 숫자', 'Formula.Evaluate(new[] { "1000000" }) + " " + Formula.Evaluate("120 * 2 - 35".Split(\' \'))', '"1000000 205"']] }),

/* ---------- 퀵 정렬 ---------- */
d('b5-median3', 'cs-basic', 1, '세 값 중 가운데 값 고르기', '세 정수 `a`, `b`, `c`를 크기 순서로 놓았을 때 가운데에 오는 값을 돌려주세요. 같은 값이 섞여 있어도 됩니다. `(5, 5, 1)`의 가운데 값은 5이고 `(7, 7, 7)`은 7입니다. 평균이 아니라는 점에 주의하세요. `(1, 9, 2)`의 가운데 값은 2입니다.', {
  bridge: 't5-impl-quicksort-pivot-duplicates',
  warm: [['`(1, 9, 2)`를 크기 순서로 놓으면 가운데에 오는 값은?', '`2`', '`9`', '`4`', '순서대로 놓으면 1, 2, 9입니다. 4는 평균이고 9는 입력에서 가운데 자리에 적힌 값입니다.']],
  steps: ['`a`와 `b` 중 작은 값과 큰 값을 구한다', '`c`가 큰 값보다 크면 가운데는 큰 값이다: `c`와 큰 값 중 작은 쪽을 고른다', '그 값이 작은 값보다 작으면 가운데는 작은 값이다: 둘 중 큰 쪽을 돌려준다'],
  unity: '퀵 정렬에서 구간의 첫 값, 가운데 값, 마지막 값 중 가운데 값을 기준으로 삼으면, 이미 정렬된 입력에서 한쪽으로 쏠리는 일을 줄일 수 있습니다.',
  code: `public static class Pick
{
    public static int MedianOfThree(int a, int b, int c)
    {
        //{
        int low = Math.⟦Min⟧(a, b);
        int high = Math.⟦Max⟧(a, b);
        return Math.⟦Max⟧(low, Math.Min(⟦high⟧, c));
        //}
    }
}`,
  tests: [['이미 순서대로', 'Pick.MedianOfThree(1, 2, 3)', '2'],
    ['가운데 값이 맨 뒤에 있을 때', 'Pick.MedianOfThree(1, 9, 2)', '2'],
    ['가운데 값이 맨 앞에 있을 때', 'Pick.MedianOfThree(5, 9, 1)', '5'],
    ['세 번째 값이 가장 클 때', 'Pick.MedianOfThree(4, 2, 8)', '4'],
    ['같은 값이 둘', 'Pick.MedianOfThree(5, 5, 1) + " " + Pick.MedianOfThree(1, 5, 5) + " " + Pick.MedianOfThree(5, 1, 5)', '"5 5 5"'],
    ['셋 다 같고, 음수도 섞임', 'Pick.MedianOfThree(7, 7, 7) + " " + Pick.MedianOfThree(-3, -10, 0)', '"7 -3"']] }),

d('b5-partition3', 'cs-basic', 2, '기준보다 작은 값, 같은 값, 큰 값으로 세 구간 나누기', '배열 `a`의 값들의 자리를 바꿔서, 앞에서부터 `pivot`보다 작은 값들, `pivot`과 같은 값들, `pivot`보다 큰 값들 순서로 모이게 하세요. 돌려주는 값은 `(lessEnd, greaterStart)`입니다. `lessEnd`는 작은 값의 개수이고, `greaterStart`는 작은 값과 같은 값을 합친 개수입니다. 그래서 0번부터 `lessEnd - 1`번까지가 작은 값, `lessEnd`번부터 `greaterStart - 1`번까지가 같은 값, `greaterStart`번부터 끝까지가 큰 값입니다. 각 구간 안에서의 순서는 채점하지 않습니다. 값을 새로 만들거나 잃어버리면 안 됩니다. `pivot`이 배열에 없을 수도 있고 배열이 비어 있을 수도 있습니다. 새 배열을 만들지 말고 자리 바꾸기만으로 풀어 보세요(채점은 결과만 봅니다).', {
  bridge: 't5-impl-quicksort-pivot-duplicates',
  warm: [['지금 칸의 값이 `pivot`보다 커서, 뒤쪽의 아직 보지 않은 칸과 자리를 바꿨습니다. 지금 칸에 새 값이 왔는데, 다음 칸으로 넘어가도 될까요?', '안 된다. 새로 온 값은 아직 살펴보지 않았다', '된다. 이미 본 칸이다', '값이 `pivot`과 같을 때만 안 된다', '뒤에서 온 값은 작은 값일 수도, 큰 값일 수도 있습니다. 그 칸을 한 번 더 봐야 합니다.']],
  steps: ['`lt`(작은 값 구간의 끝), `i`(지금 볼 칸), `gt`(큰 값 구간의 시작)를 0, 0, 배열 길이로 둔다', '`i < gt`인 동안 반복한다', '`a[i]`가 작으면 `a[lt]`와 바꾸고 `lt`와 `i`를 모두 늘린다', '`a[i]`가 크면 `gt`를 줄이고 `a[gt]`와 바꾼다. `i`는 그대로 둔다', '같으면 `i`만 늘린다. 끝나면 `(lt, gt)`를 돌려준다'],
  code: `public static class ThreeWay
{
    public static (int lessEnd, int greaterStart) Partition(int[] a, int pivot)
    {
        //{
        int lt = 0, i = 0, gt = ⟦a.Length⟧;
        while (i ⟦< gt⟧)
        {
            if (a[i] < pivot)
            {
                (a[lt], a[i]) = (a[i], a[lt]);
                ⟦lt++⟧;
                i++;
            }
            else if (a[i] > pivot)
            {
                ⟦gt--⟧;
                (a[gt], a[i]) = (a[i], a[gt]);
            }
            else
            {
                ⟦i++⟧;
            }
        }
        return (lt, gt);
        //}
    }
}`,
  extra: `static class __P
{
    public static string Run(int pivot, params int[] original)
    {
        var a = (int[])original.Clone();
        var (lt, gt) = ThreeWay.Partition(a, pivot);
        string shown = " [" + string.Join(",", a) + "]";
        if (!original.OrderBy(x => x).SequenceEqual(a.OrderBy(x => x))) return "값이 달라짐" + shown;
        if (lt < 0 || gt < lt || gt > a.Length) return "돌려준 값이 범위 밖 " + lt + " " + gt;
        for (int i = 0; i < a.Length; i++)
        {
            bool ok = i < lt ? a[i] < pivot : i < gt ? a[i] == pivot : a[i] > pivot;
            if (!ok) return i + "번 칸이 구간에 맞지 않음" + shown + " " + lt + " " + gt;
        }
        return lt + " " + gt;
    }
}`,
  tests: [['세 종류가 섞인 배열', '__P.Run(5, 9, 1, 5, 3, 5, 8, 5)', '"2 5"'],
    ['모두 기준과 같은 값', '__P.Run(7, 7, 7, 7)', '"0 3"'],
    ['기준이 배열에 없을 때', '__P.Run(4, 6, 2, 8, 1)', '"2 2"'],
    ['뒤에서 바꿔 온 값을 다시 살펴본다', '__P.Run(5, 9, 1, 9, 1, 5)', '"2 3"'],
    ['모두 기준보다 작은 값', '__P.Run(10, 3, 1, 2)', '"3 3"'],
    ['빈 배열', '__P.Run(1)', '"0 0"']] }),

/* ---------- 격자 경로 DP ---------- */
d('b5-grid-paths', 'cs-basic', 1, '오른쪽과 아래로만 가는 길의 수를 표로 구하기', '`rows`행 `cols`열 격자의 맨 왼쪽 위 칸에서 맨 오른쪽 아래 칸까지, 한 번에 오른쪽이나 아래로 한 칸씩만 움직여 가는 서로 다른 길의 수를 돌려주세요. 벽은 없습니다. 표 `ways[r, c]`에 "그 칸까지 오는 길의 수"를 채워서 구합니다. 표를 위에서 아래로, 왼쪽에서 오른쪽으로 돌며 채우는 `Count`는 이미 만들어져 있습니다. 여러분은 칸 하나에 적을 값을 돌려주는 `Cell`을 만듭니다. 맨 윗줄(`r`이 0)과 맨 왼쪽 줄(`c`가 0)의 칸은 오는 길이 하나뿐이라 1입니다. 그 밖의 칸은 위 칸의 값과 왼쪽 칸의 값을 더한 값입니다. `Cell(ways, r, c)`가 불릴 때 위 칸과 왼쪽 칸은 이미 채워져 있습니다. `rows`와 `cols`는 1 이상입니다. 길의 수가 `int` 범위(약 21억)를 넘을 수 있어서 표는 `long`입니다. 결과가 `long` 범위를 넘는 입력은 들어오지 않습니다.', {
  bridge: 't5-debug-grid-path-dp-rolling-buffer',
  warm: [['어떤 칸에 오는 방법은 위에서 내려오거나 왼쪽에서 오는 것뿐입니다. 위 칸까지 3가지, 왼쪽 칸까지 2가지 길이 있다면 이 칸까지는?', '5가지', '6가지', '3가지', '위 칸을 거치는 길 3가지와 왼쪽 칸을 거치는 길 2가지는 서로 겹치지 않으므로 더합니다.']],
  steps: ['맨 윗줄이거나 맨 왼쪽 줄인지 확인한다. 둘 중 하나만 맞아도 1을 돌려준다', '아니면 위 칸 `ways[r - 1, c]`와 왼쪽 칸 `ways[r, c - 1]`의 값을 더해 돌려준다'],
  code: `public static class GridPaths
{
    // 표를 위에서 아래로, 왼쪽에서 오른쪽으로 채우고 맨 오른쪽 아래 칸의 값을 돌려준다 (이미 만들어져 있습니다)
    public static long Count(int rows, int cols)
    {
        var ways = new long[rows, cols];
        for (int r = 0; r < rows; r++)
        {
            for (int c = 0; c < cols; c++)
            {
                ways[r, c] = Cell(ways, r, c);
            }
        }
        return ways[rows - 1, cols - 1];
    }

    // ways[r, c]에 적을 값을 돌려준다. 위 칸과 왼쪽 칸은 이미 채워져 있다
    public static long Cell(long[,] ways, int r, int c)
    {
        //{
        if (r == 0 ⟦||⟧ c == 0) return ⟦1⟧;
        return ways[⟦r - 1⟧, c] + ways[r, ⟦c - 1⟧];
        //}
    }
}`,
  tests: [['칸이 하나뿐인 격자', 'GridPaths.Count(1, 1)', '1L'],
    ['한 줄짜리 격자는 길이 하나', 'GridPaths.Count(1, 5) + " " + GridPaths.Count(4, 1)', '"1 1"'],
    ['2행 3열', 'GridPaths.Count(2, 3)', '3L'],
    ['3행 3열', 'GridPaths.Count(3, 3)', '6L'],
    ['표에 적힌 위 칸과 왼쪽 칸의 값을 읽어 더한다', 'GridPaths.Cell(new long[,] { { 1, 1, 1 }, { 1, 2, 3 }, { 1, 4, 0 } }, 2, 2) + " " + GridPaths.Cell(new long[,] { { 1, 2, 4 }, { 1, 5, 0 } }, 1, 2)', '"7 9"'],
    ['행과 열의 수가 다를 때', 'GridPaths.Count(4, 2) + " " + GridPaths.Count(3, 5)', '"4 15"'],
    ['int 범위를 넘는 결과', 'GridPaths.Count(18, 18)', '2333606220L']] }),

/* ---------- 최장 증가 부분 수열 ---------- */
d('b5-lis-place', 'cs-collection', 1, '정렬된 목록에서 x 이상인 첫 값을 x로 바꾸기', '`tails`는 작은 값부터 놓여 있고 같은 값이 없는 리스트입니다. 앞에서부터 보며 `x` 이상인 값을 처음 만나면 그 칸의 값을 `x`로 바꾸고 그 칸의 번호를 돌려주세요. `x`와 같은 값도 `x` 이상이므로 그 칸에서 멈춥니다(값은 그대로이고 번호만 돌려줍니다). `x` 이상인 값이 하나도 없으면(빈 리스트일 때도) `x`를 맨 뒤에 붙이고 붙인 칸의 번호를 돌려줍니다. 이렇게 하면 `tails`는 계속 작은 값부터 놓여 있고 같은 값이 없는 상태로 남습니다.', {
  bridge: 't5-impl-lis-nlogn-combo-chain',
  warm: [['`tails`가 `{ 1, 3, 5 }`이고 `x`가 4일 때, 4 이상인 첫 값은 몇 번 칸에 있을까요?', '2번 칸 (값 5)', '1번 칸 (값 3)', '없다', '1과 3은 4보다 작습니다. 처음으로 4 이상인 값은 2번 칸의 5입니다.']],
  steps: ['앞에서부터 칸을 하나씩 본다', '값이 `x` 이상인 칸을 만나면 그 칸을 `x`로 바꾸고 번호를 돌려준다', '끝까지 없으면 `x`를 맨 뒤에 붙이고 마지막 번호를 돌려준다'],
  unity: '점점 커지는 가장 긴 줄(최장 증가 부분 수열)의 길이를 구할 때, 값을 하나 읽을 때마다 이 동작을 합니다. 끝났을 때 목록의 길이가 답입니다.',
  code: `public static class Tails
{
    public static int Place(List<int> tails, int x)
    {
        //{
        for (int i = 0; i < ⟦tails.Count⟧; i++)
        {
            if (tails[i] ⟦>=⟧ x)
            {
                ⟦tails[i]⟧ = x;
                return i;
            }
        }
        tails.⟦Add⟧(x);
        return tails.Count ⟦- 1⟧;
        //}
    }
}`,
  extra: J,
  tests: [['가운데 값을 바꾼다', 'var t = new List<int> { 1, 3, 5 }; int i = Tails.Place(t, 4); return Eq(i + " | " + __T.J(t), "2 | 1,3,4");'],
    ['모든 값보다 크면 맨 뒤에 붙인다', 'var t = new List<int> { 1, 3, 5 }; int i = Tails.Place(t, 9); return Eq(i + " | " + __T.J(t), "3 | 1,3,5,9");'],
    ['같은 값을 만나면 그 칸에서 멈춘다', 'var t = new List<int> { 1, 3, 5 }; int i = Tails.Place(t, 3); return Eq(i + " | " + __T.J(t), "1 | 1,3,5");'],
    ['모든 값보다 작으면 맨 앞을 바꾼다', 'var t = new List<int> { 4, 6 }; int i = Tails.Place(t, 2); return Eq(i + " | " + __T.J(t), "0 | 2,6");'],
    ['빈 리스트', 'var t = new List<int>(); int i = Tails.Place(t, 7); return Eq(i + " | " + __T.J(t), "0 | 7");'],
    ['마지막 값과 같을 때는 붙이지 않는다', 'var t = new List<int> { 2, 8 }; int i = Tails.Place(t, 8); return Eq(i + " | " + __T.J(t), "1 | 2,8");']] }),

d('b5-lis-length', 'cs-collection', 3, '점점 커지는 가장 긴 줄의 길이를 이분 탐색으로 구하기', '`values`에서 값 몇 개를 순서를 바꾸지 않고 골라(붙어 있지 않아도 됩니다) 뒤로 갈수록 값이 **커지기만** 하게 만들 때, 고를 수 있는 가장 많은 개수를 돌려주세요. 같은 값은 커진 것이 아닙니다(`{ 5, 5, 5 }`의 답은 1). 빈 배열이면 0입니다. 다음 방법으로 구하세요. 리스트 `tails`를 비워 두고 값을 앞에서부터 하나씩 읽습니다. 읽은 값 `x`에 대해 `tails`에서 `x` 이상인 첫 칸을 **이분 탐색**으로 찾습니다. 그런 칸이 있으면 그 칸을 `x`로 바꾸고, 없으면 `x`를 맨 뒤에 붙입니다. `tails`는 늘 작은 값부터 놓여 있으므로 이분 탐색을 쓸 수 있습니다. 다 읽은 뒤 `tails`의 길이가 답입니다. 채점은 결과만 보므로 칸을 앞에서부터 하나씩 찾아도 통과하지만, 이 문제는 이분 탐색으로 찾는 연습입니다. 값이 수만 개일 때 빠르게 끝나려면 이분 탐색이 필요합니다.', {
  bridge: 't5-impl-lis-nlogn-combo-chain',
  warm: [['`{ 30, 10, 20, 50, 40, 45 }`에서 점점 커지게 고를 수 있는 가장 많은 개수는?', '`4` (10, 20, 40, 45)', '`2` (30, 50)', '`3` (10, 20, 50)', '맨 앞의 30부터 고르면 손해입니다. 10, 20, 40, 45로 4개를 고를 수 있습니다.']],
  steps: ['빈 리스트 `tails`를 만든다', '값 `x`마다 `lo = 0`, `hi = tails.Count`로 시작해 범위를 절반씩 줄인다', '가운데 값이 `x`보다 작으면 `lo`를 가운데 다음으로, 아니면 `hi`를 가운데로 옮긴다', '`lo`가 리스트의 길이와 같으면 `x`를 붙이고, 아니면 `tails[lo]`를 `x`로 바꾼다', '`tails`의 길이를 돌려준다'],
  code: `public static class Chain
{
    public static int LongestLength(int[] values)
    {
        //{
        var tails = new List<int>();
        foreach (int x in values)
        {
            int lo = 0, hi = ⟦tails.Count⟧;
            while (lo < hi)
            {
                int mid = lo + (hi - lo) / 2;
                if (tails[mid] ⟦<⟧ x) lo = ⟦mid + 1⟧;
                else hi = ⟦mid⟧;
            }
            if (lo ⟦== tails.Count⟧) tails.Add(x);
            else ⟦tails[lo]⟧ = x;
        }
        return tails.Count;
        //}
    }
}`,
  tests: [['빈 배열', 'Chain.LongestLength(new int[0])', '0'],
    ['맨 앞 값부터 고르면 손해인 경우', 'Chain.LongestLength(new[] { 30, 10, 20, 50, 40, 45, 15 })', '4'],
    ['같은 값은 커진 것이 아니다', 'Chain.LongestLength(new[] { 5, 5, 5 }) + " " + Chain.LongestLength(new[] { 2, 2, 3, 3, 4 })', '"1 3"'],
    ['작아지기만 하는 배열', 'Chain.LongestLength(new[] { 9, 7, 5, 3 })', '1'],
    ['붙어 있지 않은 값을 골라야 하는 경우', 'Chain.LongestLength(new[] { 1, 5, 2, 6, 3, 7 })', '4'],
    ['커지기만 하는 배열과 뒤섞인 배열', 'Chain.LongestLength(new[] { 1, 2, 3, 4, 5 }) + " " + Chain.LongestLength(new[] { 3, 10, 2, 1, 20, 4, 6, 7 })', '"5 4"']] }),

/* ---------- 차분 배열 ---------- */
d('b5-diff-mark', 'cs-basic', 1, '구간의 시작과 끝 다음 칸에만 표시하기 (차분 배열)', '칸이 한 줄로 있고, `left`번부터 `right`번까지(양 끝 포함) 모든 칸에 `amount`를 더하려고 합니다. 칸마다 더하는 대신 두 칸에만 표시해 둡니다. `diff[left]`에 `amount`를 더하고, `right + 1`번 칸이 배열 안에 있으면 `diff[right + 1]`에서 `amount`를 뺍니다. `right`가 마지막 칸이면 빼는 표시는 하지 않습니다. 이렇게 표시한 배열을 차분 배열이라고 합니다. 표시를 모두 마친 뒤 앞에서부터 차례로 더해 나가면(0번, 0~1번의 합, 0~2번의 합 …) 칸마다의 합계가 나옵니다. `0 ≤ left ≤ right < diff.Length`이고 `amount`는 음수일 수도 있습니다.', {
  bridge: 't5-impl-prefix-sum-difference-array-lane',
  warm: [['길이 6인 배열에서 1번부터 3번 칸까지 5를 더하려고 합니다. 빼는 표시(-5)는 몇 번 칸에 할까요?', '4번 칸', '3번 칸', '5번 칸', '앞에서부터 더해 나갈 때 4번 칸부터 다시 0이 되어야 합니다. 3번 칸에 빼면 3번 칸이 5를 받지 못합니다.']],
  steps: ['`diff[left]`에 `amount`를 더한다', '`right + 1`이 배열 길이보다 작은지 확인한다', '작으면 `diff[right + 1]`에서 `amount`를 뺀다'],
  code: `public static class Lane
{
    public static void Mark(int[] diff, int left, int right, int amount)
    {
        //{
        diff[⟦left⟧] += amount;
        if (right + 1 ⟦<⟧ diff.Length)
        {
            diff[⟦right + 1⟧] ⟦-=⟧ amount;
        }
        //}
    }
}`,
  extra: `static class __T
{
    public static string J(IEnumerable<int> a) => string.Join(",", a);
    // 앞에서부터 차례로 더해 칸별 합계로 되돌린다
    public static string Cells(int[] diff)
    {
        var cells = new int[diff.Length];
        int sum = 0;
        for (int i = 0; i < diff.Length; i++) { sum += diff[i]; cells[i] = sum; }
        return J(cells);
    }
}`,
  tests: [['표시는 두 칸에만 한다', 'var d = new int[6]; Lane.Mark(d, 1, 3, 5); return Eq(__T.J(d), "0,5,0,0,-5,0");'],
    ['차례로 더하면 구간에만 값이 생긴다', 'var d = new int[6]; Lane.Mark(d, 1, 3, 5); return Eq(__T.Cells(d), "0,5,5,5,0,0");'],
    ['마지막 칸까지 가는 구간', 'var d = new int[4]; Lane.Mark(d, 2, 3, 7); return Eq(__T.Cells(d), "0,0,7,7");'],
    ['한 칸짜리 구간', 'var d = new int[4]; Lane.Mark(d, 2, 2, 4); return Eq(__T.Cells(d), "0,0,4,0");'],
    ['겹치는 두 구간', 'var d = new int[5]; Lane.Mark(d, 0, 2, 3); Lane.Mark(d, 1, 4, 2); return Eq(__T.Cells(d), "3,5,5,2,2");'],
    ['음수를 더하는 구간', 'var d = new int[4]; Lane.Mark(d, 0, 3, 10); Lane.Mark(d, 1, 2, -4); return Eq(__T.Cells(d), "10,6,6,10");']] }),

/* ---------- 해시 테이블 ---------- */
d('b5-bucket-index', 'cs-collection', 1, '음수 키도 들어갈 칸 번호 정하기', '해시 테이블은 키를 칸(버킷) 수로 나눈 나머지를 칸 번호로 씁니다. 그런데 C#의 `%`는 왼쪽 수가 음수이면 결과도 0이거나 음수입니다(`-1 % 4`는 `-1`). `key % bucketCount`가 음수이면 `bucketCount`를 더해서, 언제나 0 이상 `bucketCount` 미만인 칸 번호를 돌려주세요. 예를 들어 칸이 4개일 때 키 -1은 3번, 키 -4는 0번입니다. `key`는 `int`의 모든 값(`int.MinValue` 포함)이 될 수 있고 `bucketCount`는 1 이상입니다.', {
  bridge: 't5-impl-hashmap-chaining',
  warm: [['C#에서 `-9 % 8`의 값은?', '`-1`', '`7`', '`1`', 'C#의 `%`는 결과의 부호가 왼쪽 수를 따릅니다. 이 값을 배열 번호로 쓰면 예외가 납니다.']],
  steps: ['`key % bucketCount`를 구한다', '결과가 음수이면 `bucketCount`를 더한다', '그 값을 돌려준다'],
  code: `public static class Buckets
{
    public static int IndexOf(int key, int bucketCount)
    {
        //{
        int index = key ⟦%⟧ bucketCount;
        if (index ⟦< 0⟧) index ⟦+= bucketCount⟧;
        return index;
        //}
    }
}`,
  tests: [['양수 키', 'Buckets.IndexOf(7, 4) + " " + Buckets.IndexOf(8, 4)', '"3 0"'],
    ['키 0', 'Buckets.IndexOf(0, 8)', '0'],
    ['음수 키는 뒤쪽 칸으로', 'Buckets.IndexOf(-1, 4)', '3'],
    ['나누어떨어지는 음수 키', 'Buckets.IndexOf(-4, 4)', '0'],
    ['칸 수보다 큰 음수 키', 'Buckets.IndexOf(-9, 8)', '7'],
    ['가장 작은 int', 'Buckets.IndexOf(int.MinValue, 16) + " " + Buckets.IndexOf(int.MinValue, 10)', '"0 2"']] }),

/* ---------- 이진 탐색 트리 ---------- */
d('b5-bst-contains', 'cs-collection', 1, '이진 탐색 트리에서 값 찾기', '이진 탐색 트리는 마디(노드)마다 값 하나와 왼쪽·오른쪽 자식을 가집니다. 어느 마디에서든 왼쪽 아래에는 그 마디보다 작은 값만, 오른쪽 아래에는 큰 값만 있습니다. 같은 값은 없습니다. `root`에서 시작해 `value`가 트리에 있으면 `true`, 없으면 `false`를 돌려주세요. 찾는 값이 지금 마디의 값보다 작으면 왼쪽 자식으로, 크면 오른쪽 자식으로 내려갑니다. 자식이 없는 쪽은 `null`입니다. 빈 트리는 `root`가 `null`이고 답은 `false`입니다.', {
  bridge: 't5-impl-bst-score-tree',
  warm: [['맨 위 마디의 값이 50인 이진 탐색 트리에서 65를 찾으려면 먼저 어느 쪽으로 갈까요?', '오른쪽', '왼쪽', '양쪽 모두 살펴본다', '65는 50보다 큽니다. 큰 값은 오른쪽 아래에만 있으므로 왼쪽은 볼 필요가 없습니다.']],
  steps: ['지금 마디를 `root`로 둔다', '지금 마디가 `null`이 아닌 동안 반복한다', '값이 같으면 `true`를 돌려준다', '찾는 값이 작으면 왼쪽, 크면 오른쪽 자식으로 옮긴다', '`null`에 닿으면 `false`를 돌려준다'],
  code: `public class ScoreNode
{
    public int Value;
    public ScoreNode Left, Right;
    public ScoreNode(int value) { Value = value; }
}

public static class ScoreSearch
{
    public static bool Contains(ScoreNode root, int value)
    {
        //{
        ScoreNode node = root;
        while (node ⟦!= null⟧)
        {
            if (value == node.Value) return ⟦true⟧;
            node = value ⟦<⟧ node.Value ? node.⟦Left⟧ : node.Right;
        }
        return false;
        //}
    }
}`,
  extra: `static class __B
{
    //        50
    //    30      70
    //  20  40  60  80
    //            65
    public static ScoreNode Tree()
    {
        var n60 = new ScoreNode(60) { Right = new ScoreNode(65) };
        var n30 = new ScoreNode(30) { Left = new ScoreNode(20), Right = new ScoreNode(40) };
        var n70 = new ScoreNode(70) { Left = n60, Right = new ScoreNode(80) };
        return new ScoreNode(50) { Left = n30, Right = n70 };
    }
}`,
  tests: [['맨 위 마디의 값', 'ScoreSearch.Contains(__B.Tree(), 50)', 'true'],
    ['왼쪽으로만 내려가서 찾는 값', 'ScoreSearch.Contains(__B.Tree(), 20)', 'true'],
    ['오른쪽, 왼쪽, 오른쪽으로 내려가서 찾는 값', 'ScoreSearch.Contains(__B.Tree(), 65)', 'true'],
    ['두 값 사이에 있지만 트리에 없는 값', 'ScoreSearch.Contains(__B.Tree(), 45) || ScoreSearch.Contains(__B.Tree(), 62)', 'false'],
    ['모든 값보다 작거나 큰 값', 'ScoreSearch.Contains(__B.Tree(), 10) || ScoreSearch.Contains(__B.Tree(), 99)', 'false'],
    ['빈 트리', 'ScoreSearch.Contains(null, 5)', 'false']] }),
];
