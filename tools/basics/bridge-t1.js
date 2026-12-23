'use strict';
/* 중간 단계 문제: 트랙 1(C#) 실전 문제로 가는 다리. 형식은 drills.js와 같고, bridge에 목표 실전 문제 id를 적습니다. */
const d = (id, unit, level, title, task, o) => ({ id, unit, level, title, task, ...o });
/* 예외가 나야 통과하는 테스트 본문 */
const mustThrow = (type, setup, act) => `${setup} try { ${act} return "예외가 나지 않았습니다"; } catch (${type}) { return null; }`;

module.exports = [
/* ---------- 제네릭 오브젝트 풀 ---------- */
d('b1-pool-generic-reset', 'memory', 2, '무엇이든 담는 풀: 만드는 함수와 초기화 함수 받기', '`SimplePool<T>`의 `Rent`와 `Return`을 완성하세요. `Rent`는 보관한 것이 있으면 그것을 꺼내 주고, 없으면 `factory`를 불러 새로 만듭니다. `Return`은 먼저 `reset`으로 물건을 초기화한 다음 보관합니다. `reset`이 `null`이면 부르지 않고 그냥 보관합니다. `Rent`에서는 `reset`을 부르지 않습니다.', {
  bridge: 't1-impl-generic-object-pool-zero-alloc',
  warm: [['풀이 `new T()`를 직접 쓰지 않고 `factory`(만드는 함수)를 받는 이유는?', '풀은 `T`를 어떻게 만드는지 모르기 때문에', '함수를 부르는 쪽이 항상 더 빨라서', '`Stack<T>`에는 함수만 넣을 수 있어서', '`T`가 무엇이든 되려면 만드는 방법을 쓰는 쪽이 알려 줘야 합니다.']],
  steps: ['`Rent`: 보관한 것이 있으면 꺼내서 돌려준다', '없으면 `factory`를 불러 새로 만든다', '`Return`: `reset`이 있으면 부른다', '스택에 넣는다'],
  code: `public class SimplePool<T> where T : class
{
    private readonly Stack<T> items = new Stack<T>();
    private readonly Func<T> factory;
    private readonly Action<T> reset;

    public SimplePool(Func<T> factory, Action<T> reset)
    {
        this.factory = factory;
        this.reset = reset;
    }

    public int CountInactive => items.Count;

    public T Rent()
    {
        //{
        if (items.Count ⟦> 0⟧) return items.⟦Pop⟧();
        return ⟦factory()⟧;
        //}
    }

    public void Return(T item)
    {
        //{
        reset⟦?.Invoke⟧(item);
        items.⟦Push⟧(item);
        //}
    }
}`,
  extra: 'class Shot { public int Power; }',
  tests: [
    ['빈 풀은 새로 만든다', 'int made = 0; var p = new SimplePool<Shot>(() => { made++; return new Shot(); }, null); p.Rent(); p.Rent(); return Eq(made, 2);'],
    ['반납한 것을 다시 준다', 'int made = 0; var p = new SimplePool<Shot>(() => { made++; return new Shot(); }, null); Shot a = p.Rent(); p.Return(a); Shot b = p.Rent(); return Eq(ReferenceEquals(a, b) && made == 1, true);'],
    ['반납할 때 초기화한다', 'var p = new SimplePool<Shot>(() => new Shot(), s => s.Power = 0); Shot a = p.Rent(); a.Power = 9; p.Return(a); return Eq(a.Power, 0);'],
    ['빌릴 때는 초기화하지 않는다', 'int resets = 0; var p = new SimplePool<Shot>(() => new Shot(), s => resets++); Shot a = p.Rent(); p.Return(a); p.Rent(); return Eq(resets, 1);'],
    ['reset이 null이어도 된다', 'var p = new SimplePool<Shot>(() => new Shot(), null); p.Return(p.Rent()); return Eq(p.CountInactive, 1);'],
    ['빌려 가면 보관한 수가 줄어든다', 'var p = new SimplePool<Shot>(() => new Shot(), null); Shot a = p.Rent(); Shot b = p.Rent(); p.Return(a); p.Return(b); p.Rent(); return Eq(p.CountInactive, 1);'],
  ] }),

d('b1-pool-max-double-return', 'memory', 3, '크기가 정해진 풀: 넘치면 버리고, 두 번 반납하면 예외', '보관함이 배열인 `BoundedPool<T>`의 `Return`과 `TryRent`를 완성하세요. `maxSize`는 1 이상입니다.\n\n`Return(item)`은 이 순서로 합니다. ① `item`이 이미 보관되어 있으면(같은 객체인지로 판단) `InvalidOperationException`을 던집니다. 이때 `reset`은 부르지 않고, 보관함이 가득 차 있어도 이 검사가 먼저입니다. ② 그 밖에는 `reset`을 부릅니다(`null`이면 부르지 않음). ③ 보관함이 가득 차 있으면 초기화만 하고 보관하지 않은 채 `false`를, 자리가 있으면 보관하고 `true`를 돌려줍니다.\n\n`TryRent(out item)`은 보관한 것이 없으면 `item`을 `null`로 두고 `false`를, 있으면 가장 나중에 반납된 것을 꺼내 `true`를 돌려줍니다. 꺼낸 것은 더 이상 보관된 것이 아니므로 다시 반납할 수 있습니다.', {
  bridge: 't1-impl-generic-object-pool-zero-alloc',
  warm: [['같은 탄환을 두 번 반납해도 그냥 두면 생기는 일은?', '한 탄환이 두 곳에 동시에 빌려진다', '풀이 자동으로 한 번만 보관한다', '컴파일 오류가 난다', '보관함에 같은 객체가 두 번 들어가서, 두 번의 대여가 같은 객체를 받습니다.']],
  steps: ['`Return`: 보관 중인 칸(0번부터 `count` 앞까지)에 같은 객체가 있으면 예외', '`reset`을 부른다', '가득 찼으면 `false`, 아니면 `count`번 칸에 넣고 `count`를 늘린다','`TryRent`: 비어 있으면 `false`', '`count`를 줄이고 그 칸의 것을 꺼낸 뒤 칸을 비운다'],
  code: `public class BoundedPool<T> where T : class
{
    private readonly T[] items;
    private int count;
    private readonly Action<T> reset;

    public BoundedPool(int maxSize, Action<T> reset)
    {
        items = new T[maxSize];
        this.reset = reset;
    }

    public int CountInactive => count;

    public bool Return(T item)
    {
        //{
        for (int i = 0; i < count; i++)
            if (⟦ReferenceEquals⟧(items[i], item)) throw new ⟦InvalidOperationException⟧();
        reset?.Invoke(item);
        if (count == items.Length) return false;
        items[⟦count⟧] = item;
        count⟦++⟧;
        return true;
        //}
    }

    public bool TryRent(out T item)
    {
        //{
        if (count == 0) { item = null; return false; }
        count⟦--⟧;
        item = items[⟦count⟧];
        items[count] = null;
        return true;
        //}
    }
}`,
  extra: 'class Shot { public int Power; }',
  tests: [
    ['가득 차면 버린다', 'var p = new BoundedPool<Shot>(1, null); bool first = p.Return(new Shot()); bool second = p.Return(new Shot()); return Eq(first && !second && p.CountInactive == 1, true);'],
    ['버리는 것도 초기화는 한다', 'int resets = 0; var p = new BoundedPool<Shot>(1, s => resets++); p.Return(new Shot()); p.Return(new Shot()); return Eq(resets, 2);'],
    ['두 번 반납이면 초기화하지 않는다', 'int resets = 0; var p = new BoundedPool<Shot>(4, s => resets++); var a = new Shot(); p.Return(a); try { p.Return(a); } catch (InvalidOperationException) { } return Eq(resets, 1);'],
    ['같은 것을 두 번 반납하면 예외', mustThrow('InvalidOperationException', 'var p = new BoundedPool<Shot>(4, null); var a = new Shot(); p.Return(new Shot()); p.Return(a);', 'p.Return(a);')],
    ['가득 차 있어도 두 번 반납은 예외', mustThrow('InvalidOperationException', 'var p = new BoundedPool<Shot>(1, null); var a = new Shot(); p.Return(a);', 'p.Return(a);')],
    ['빌려 간 뒤에는 다시 반납할 수 있다', 'var p = new BoundedPool<Shot>(2, null); var a = new Shot(); p.Return(a); p.TryRent(out Shot got); bool again = p.Return(a); return Eq(ReferenceEquals(got, a) && again && p.CountInactive == 1, true);'],
    ['나중에 반납한 것부터, 비면 false', 'var p = new BoundedPool<Shot>(3, null); var a = new Shot(); var b = new Shot(); p.Return(a); p.Return(b); bool r1 = p.TryRent(out Shot x); bool r2 = p.TryRent(out Shot y); bool r3 = p.TryRent(out Shot z); return Eq(r1 && r2 && !r3 && ReferenceEquals(x, b) && ReferenceEquals(y, a) && z == null, true);'],
  ] }),

/* ---------- 이벤트 구독 해지 ---------- */
d('b1-event-unsubscribe', 'cs-event', 2, '구독했으면 해지하기: 처치 수 세는 카운터', '`KillCounter`는 만들어질 때 `arena.EnemyKilled`를 구독해서, 알림이 올 때마다 `Kills`를 1 늘립니다. `Dispose`를 부르면 구독을 해지해서 그 뒤로는 세지 않습니다. `Dispose` 뒤에는 `arena.SubscriberCount`(구독자 수)가 이 카운터의 몫만큼 줄어야 합니다. `Dispose`는 두 번 불러도 예외가 없어야 하고, 다른 구독자는 그대로 남아야 합니다.', {
  bridge: 't1-debug-event-subscription-leak',
  warm: [['`e += () => n++;`로 구독한 뒤 `e -= () => n++;`를 하면?', '해지되지 않는다', '해지된다', '컴파일 오류가 난다', '모양이 같아도 두 람다는 서로 다른 델리게이트라서 `-=`가 찾지 못합니다. 그래서 이름 있는 메서드로 구독합니다.']],
  steps: ['생성자: `arena`를 필드에 담는다', '`OnEnemyKilled` 메서드를 `+=`로 구독한다', '`OnEnemyKilled`: `Kills`를 1 늘린다', '`Dispose`: 같은 메서드를 `-=`로 해지한다'],
  code: `public class Arena
{
    public event Action EnemyKilled;
    public int SubscriberCount => EnemyKilled == null ? 0 : EnemyKilled.GetInvocationList().Length;
    public void RaiseEnemyKilled() => EnemyKilled?.Invoke();
}

public class KillCounter
{
    private Arena arena;
    public int Kills { get; private set; }

    public KillCounter(Arena arena)
    {
        //{
        this.arena = arena;
        arena.EnemyKilled ⟦+=⟧ ⟦OnEnemyKilled⟧;
        //}
    }

    private void OnEnemyKilled()
    {
        //{
        Kills⟦++⟧;
        //}
    }

    public void Dispose()
    {
        //{
        arena.EnemyKilled ⟦-=⟧ OnEnemyKilled;
        //}
    }
}`,
  unity: 'Unity에서는 보통 `OnEnable`에서 구독하고 `OnDisable`에서 해지해 짝을 맞춥니다.',
  tests: [
    ['처치를 센다', 'var arena = new Arena(); var c = new KillCounter(arena); arena.RaiseEnemyKilled(); arena.RaiseEnemyKilled(); return Eq(c.Kills, 2);'],
    ['해지 뒤에는 세지 않는다', 'var arena = new Arena(); var c = new KillCounter(arena); arena.RaiseEnemyKilled(); c.Dispose(); arena.RaiseEnemyKilled(); return Eq(c.Kills, 1);'],
    ['해지하면 구독자 수가 줄어든다', 'var arena = new Arena(); var c = new KillCounter(arena); int before = arena.SubscriberCount; c.Dispose(); return Eq(before * 10 + arena.SubscriberCount, 10);'],
    ['다른 구독자는 그대로 남는다', 'var arena = new Arena(); int n = 0; arena.EnemyKilled += () => n++; var c = new KillCounter(arena); c.Dispose(); arena.RaiseEnemyKilled(); return Eq(n * 10 + arena.SubscriberCount, 11);'],
    ['Dispose를 두 번 불러도 된다', 'var arena = new Arena(); var c1 = new KillCounter(arena); var c2 = new KillCounter(arena); c1.Dispose(); c1.Dispose(); arena.RaiseEnemyKilled(); return Eq(c1.Kills * 100 + c2.Kills * 10 + arena.SubscriberCount, 11);'],
  ] }),

d('b1-event-dispose-mid-dispatch', 'cs-event', 3, '한 번만 주는 보너스: 알림 도중에 정리되어도 주지 않기', '`FirstKillBonus`는 첫 처치 알림에 한 번만 100골드를 주고, 준 다음에는 스스로 구독을 해지합니다. `Dispose`가 불린 뒤에는 어떤 경우에도 골드를 주지 않고, 구독도 해지되어 있어야 합니다.\n\n주의할 점이 있습니다. 이벤트는 알리기 시작할 때의 구독자 목록을 끝까지 차례로 부릅니다. 그래서 알림이 도는 도중에 앞선 구독자가 이 보너스의 `Dispose`를 불러 해지해도, 이번 알림에서는 `OnEnemyKilled`가 그대로 불립니다. 이 경우에도 골드를 주면 안 됩니다. 구독 해지만으로는 막을 수 없으니 `done` 표시를 함께 쓰세요.', {
  bridge: 't1-debug-event-subscription-leak',
  warm: [['알림이 도는 도중에 `-=`로 해지된 구독자는 이번 알림에서 어떻게 되나?', '이번에는 그대로 불리고 다음 알림부터 빠진다', '그 자리에서 바로 빠져 불리지 않는다', '예외가 난다', '델리게이트는 바뀌지 않는 값이라, 이미 시작된 알림은 시작할 때의 목록대로 끝까지 부릅니다.']],
  steps: ['`OnEnemyKilled`: 이미 끝났으면(`done`) 아무것도 하지 않는다', '100골드를 준다', '`Dispose`를 불러 정리한다', '`Dispose`: `done`을 `true`로 바꾸고 구독을 해지한다'],
  code: `public class Arena
{
    public event Action EnemyKilled;
    public int SubscriberCount => EnemyKilled == null ? 0 : EnemyKilled.GetInvocationList().Length;
    public void RaiseEnemyKilled() => EnemyKilled?.Invoke();
}

public class Wallet
{
    public int Gold;
}

public class FirstKillBonus
{
    private readonly Arena arena;
    private readonly Wallet wallet;
    private bool done;

    public FirstKillBonus(Arena arena, Wallet wallet)
    {
        this.arena = arena;
        this.wallet = wallet;
        arena.EnemyKilled += OnEnemyKilled;
    }

    private void OnEnemyKilled()
    {
        //{
        if (⟦done⟧) return;
        wallet.Gold ⟦+= 100⟧;
        Dispose();
        //}
    }

    public void Dispose()
    {
        //{
        done = ⟦true⟧;
        arena.EnemyKilled ⟦-=⟧ OnEnemyKilled;
        //}
    }
}`,
  tests: [
    ['첫 처치에 100골드', 'var arena = new Arena(); var w = new Wallet(); var b = new FirstKillBonus(arena, w); arena.RaiseEnemyKilled(); return Eq(w.Gold, 100);'],
    ['두 번째 처치부터는 주지 않는다', 'var arena = new Arena(); var w = new Wallet(); var b = new FirstKillBonus(arena, w); arena.RaiseEnemyKilled(); arena.RaiseEnemyKilled(); arena.RaiseEnemyKilled(); return Eq(w.Gold, 100);'],
    ['준 다음에는 구독을 해지한다', 'var arena = new Arena(); var w = new Wallet(); var b = new FirstKillBonus(arena, w); arena.RaiseEnemyKilled(); return Eq(arena.SubscriberCount, 0);'],
    ['Dispose 뒤에는 주지 않는다', 'var arena = new Arena(); var w = new Wallet(); var b = new FirstKillBonus(arena, w); b.Dispose(); arena.RaiseEnemyKilled(); return Eq(w.Gold + arena.SubscriberCount, 0);'],
    ['알림 도중에 Dispose되어도 주지 않는다', 'var arena = new Arena(); var w = new Wallet(); FirstKillBonus b = null; arena.EnemyKilled += () => b.Dispose(); b = new FirstKillBonus(arena, w); arena.RaiseEnemyKilled(); return Eq(w.Gold, 0);'],
    ['Dispose를 두 번 불러도 된다', 'var arena = new Arena(); var w = new Wallet(); var b = new FirstKillBonus(arena, w); var other = new FirstKillBonus(arena, w); b.Dispose(); b.Dispose(); arena.RaiseEnemyKilled(); return Eq(w.Gold, 100);'],
  ] }),

/* ---------- struct를 Dictionary 키로 ---------- */
d('b1-cell-equals-hash', 'cs-collection', 2, '칸 좌표를 Dictionary 키로: Equals와 GetHashCode', '`Cell`의 `Equals(Cell)`, `Equals(object)`, `GetHashCode`를 완성하세요. `X`와 `Y`가 모두 같을 때만 같은 칸입니다. `Equals(object)`는 `Cell`이 아닌 것(`null`, 문자열 등)을 받으면 예외 없이 `false`를 돌려줍니다. 같은 칸은 언제나 같은 해시(`GetHashCode`가 돌려주는 정수)를 내야 합니다. 그리고 이 문제에서는 `X`와 `Y`가 각각 0~9인 100칸의 해시가 모두 서로 달라야 합니다. `(1, 2)`와 `(2, 1)`도 달라야 한다는 뜻입니다. 음수 좌표도 마찬가지입니다. `X`와 `Y`가 각각 -8~7인 256칸의 해시도 모두 서로 달라야 합니다.', {
  bridge: 't1-impl-gridpos-equality-dictionary-key',
  warm: [['`Equals`로 같다고 나오는 두 값의 `GetHashCode`는?', '반드시 같아야 한다', '반드시 달라야 한다', '아무 관계가 없다', '`Dictionary`는 해시로 먼저 자리를 찾습니다. 같은 값의 해시가 다르면 넣은 것을 찾지 못합니다.']],
  steps: ['`Equals(Cell)`: `X`끼리, `Y`끼리 모두 같은지 본다', '`Equals(object)`: `Cell`일 때만 위의 `Equals`로 넘긴다', '`GetHashCode`: `X`에 큰 홀수를 곱하고 `Y`를 더한다'],
  unity: '실제 코드에서는 `HashCode.Combine(X, Y)`를 쓰면 됩니다. 비트를 고르게 섞어 주므로 곱할 수를 직접 고르지 않아도 됩니다. 좌표 범위가 넓고 음수가 섞이는 실전 문제에서도 이것을 쓰세요. `X * 397 ^ Y`처럼 `^`로 합치면 음수 좌표에서 해시가 많이 겹칩니다.',
  code: `public readonly struct Cell : IEquatable<Cell>
{
    public readonly int X;
    public readonly int Y;

    public Cell(int x, int y) { X = x; Y = y; }

    public bool Equals(Cell other)
    {
        //{
        return X == other.X ⟦&&⟧ Y == ⟦other.Y⟧;
        //}
    }

    public override bool Equals(object obj)
    {
        //{
        return obj ⟦is Cell⟧ other && Equals(other);
        //}
    }

    public override int GetHashCode()
    {
        //{
        return ⟦X * 397⟧ + ⟦Y⟧;
        //}
    }
}`,
  tests: [
    ['같은 좌표는 같다', 'new Cell(3, 4).Equals(new Cell(3, 4))', 'true'],
    ['하나만 같으면 다르다', 'new Cell(3, 4).Equals(new Cell(3, 5)) || new Cell(3, 4).Equals(new Cell(2, 4))', 'false'],
    ['object로 받아도 같게 판단한다', 'object same = new Cell(1, 2); object text = "1,2"; var c = new Cell(1, 2); return Eq(c.Equals(same) && !c.Equals(text) && !c.Equals((object)null), true);'],
    ['같은 좌표는 같은 해시', 'new Cell(-7, 12).GetHashCode() == new Cell(-7, 12).GetHashCode()', 'true'],
    ['0~9 범위 100칸의 해시가 모두 다르다', 'var seen = new HashSet<int>(); for (int x = 0; x < 10; x++) for (int y = 0; y < 10; y++) seen.Add(new Cell(x, y).GetHashCode()); return Eq(seen.Count, 100);'],
    ['음수가 섞인 -8~7 범위 256칸의 해시가 모두 다르다', 'var seen = new HashSet<int>(); for (int x = -8; x < 8; x++) for (int y = -8; y < 8; y++) seen.Add(new Cell(x, y).GetHashCode()); return Eq(seen.Count, 256);'],
    ['Dictionary에서 새로 만든 키로 찾는다', 'var map = new Dictionary<Cell, string>(); map[new Cell(2, 3)] = "tree"; return Eq(map.ContainsKey(new Cell(3, 2)) ? "wrong" : map[new Cell(2, 3)], "tree");'],
  ] }),

d('b1-wrap-comparer', 'cs-collection', 3, '동서로 이어진 지도: 같은 칸을 정하는 비교자 만들기', '지도가 동서로 이어져 있어서 열 `x`와 열 `x + width`는 같은 칸입니다. 이 규칙으로 `Cell`을 비교하는 `WrapXComparer`를 완성하세요. `width`는 1 이상입니다.\n\n`Wrap(x)`는 `x`를 0 이상 `width` 미만의 열 번호로 바꿉니다. 음수도 됩니다. 너비가 10이면 `Wrap(12)`는 2, `Wrap(-1)`은 9, `Wrap(-10)`은 0입니다. `Equals(a, b)`는 `Y`가 같고 `Wrap`한 `X`가 같을 때만 `true`입니다. `GetHashCode(c)`는 `Equals`가 같다고 하는 두 칸에 언제나 같은 값을 내야 합니다.', {
  bridge: 't1-impl-gridpos-equality-dictionary-key',
  warm: [['C#에서 `-1 % 10`의 값은?', '`-1`', '`9`', '`1`', 'C#의 `%`는 나눠지는 수의 부호를 따릅니다. 그래서 음수이면 너비를 한 번 더해 줘야 합니다.']],
  steps: ['`Wrap`: `width`로 나눈 나머지를 구한다', '나머지가 음수이면 `width`를 더한다', '`Equals`: `Y`가 같고 `Wrap`한 `X`가 같은지 본다', '`GetHashCode`: `X` 대신 `Wrap`한 `X`로 계산한다'],
  code: `public readonly struct Cell
{
    public readonly int X;
    public readonly int Y;

    public Cell(int x, int y) { X = x; Y = y; }
}

public class WrapXComparer : IEqualityComparer<Cell>
{
    private readonly int width;

    public WrapXComparer(int width) { this.width = width; }

    public int Wrap(int x)
    {
        //{
        int r = x ⟦%⟧ width;
        return r < 0 ? ⟦r + width⟧ : r;
        //}
    }

    public bool Equals(Cell a, Cell b)
    {
        //{
        return a.Y == b.Y && ⟦Wrap(a.X)⟧ == Wrap(b.X);
        //}
    }

    public int GetHashCode(Cell c)
    {
        //{
        return ⟦Wrap(c.X)⟧ * 397 + c.Y;
        //}
    }
}`,
  tests: [
    ['Wrap: 너비를 넘는 열', 'var w = new WrapXComparer(10); return Eq(w.Wrap(12) * 100 + w.Wrap(10) * 10 + w.Wrap(7), 207);'],
    ['Wrap: 음수 열', 'var w = new WrapXComparer(10); return Eq(w.Wrap(-1) * 100 + w.Wrap(-10) * 10 + w.Wrap(-13), 907);'],
    ['한 바퀴 돈 칸은 같은 칸', 'var w = new WrapXComparer(10); return Eq(w.Equals(new Cell(0, 1), new Cell(10, 1)) && w.Equals(new Cell(-1, 0), new Cell(9, 0)), true);'],
    ['Y가 다르거나 열이 다르면 다른 칸', 'var w = new WrapXComparer(10); return Eq(w.Equals(new Cell(0, 1), new Cell(10, 2)) || w.Equals(new Cell(3, 1), new Cell(4, 1)), false);'],
    ['같은 칸은 같은 해시', 'var w = new WrapXComparer(10); return Eq(w.GetHashCode(new Cell(-1, 3)) == w.GetHashCode(new Cell(19, 3)) && w.GetHashCode(new Cell(5, 3)) == w.GetHashCode(new Cell(-5, 3)), true);'],
    ['Dictionary에서 한 바퀴 돈 좌표로 찾는다', 'var map = new Dictionary<Cell, string>(new WrapXComparer(10)); map[new Cell(0, 0)] = "gate"; return Eq(map.TryGetValue(new Cell(-10, 0), out string v) ? v : "none", "gate");'],
  ] }),

/* ---------- 원형 버퍼 ---------- */
d('b1-ring-recent', 'cs-collection', 2, '최근 N개만 남기는 원형 버퍼', '크기가 정해진 배열에 최근 피해량만 남기는 `RecentHits`를 완성하세요. `capacity`는 1 이상입니다. `Add`는 값을 하나 넣습니다. 가득 차 있으면 가장 오래된 값이 지워집니다. `Count`는 들어 있는 개수이고 `capacity`를 넘지 않습니다. `GetFromNewest(ago)`는 최신에서 `ago`번째 값을 돌려줍니다. 0이 가장 최근 값이고 `Count - 1`이 가장 오래된 값입니다. `ago`가 0보다 작거나 `Count` 이상이면 `ArgumentOutOfRangeException`을 던집니다.\n\n필드 `next`는 다음에 쓸 칸의 번호입니다. 배열 끝을 지나면 0번으로 돌아갑니다.', {
  bridge: 't1-impl-damage-log-ring-buffer-span-views',
  warm: [['크기 3인 배열에서 `next`가 2일 때 값을 넣으면 그다음 `next`는?', '`0`', '`3`', '`2`', '`(2 + 1) % 3`은 0입니다. 끝을 지나면 처음으로 돌아갑니다.']],
  steps: ['`Add`: `next`번 칸에 쓴다', '`next`를 1 늘리고 배열 길이로 나눈 나머지로 맞춘다', '가득 차지 않았으면 `count`를 늘린다', '`GetFromNewest`: 범위를 벗어난 `ago`는 예외', '`next - 1 - ago`에 배열 길이를 더하고 나머지를 구해 그 칸을 읽는다'],
  code: `public class RecentHits
{
    private readonly int[] items;
    private int next;
    private int count;

    public RecentHits(int capacity) { items = new int[capacity]; }

    public int Count => count;

    public void Add(int damage)
    {
        //{
        items[⟦next⟧] = damage;
        next = (next + 1) ⟦%⟧ items.Length;
        if (count ⟦<⟧ items.Length) count++;
        //}
    }

    public int GetFromNewest(int ago)
    {
        //{
        if (ago < 0 || ago ⟦>=⟧ count) throw new ArgumentOutOfRangeException(nameof(ago));
        int index = (next - 1 - ago ⟦+ items.Length⟧) % items.Length;
        return items[index];
        //}
    }
}`,
  tests: [
    ['가장 최근 값과 그 앞의 값', 'var r = new RecentHits(5); r.Add(10); r.Add(20); r.Add(30); return Eq(r.GetFromNewest(0) * 10000 + r.GetFromNewest(1) * 100 + r.GetFromNewest(2), 302010);'],
    ['딱 가득 찼을 때', 'var r = new RecentHits(3); r.Add(10); r.Add(20); r.Add(30); return Eq(r.GetFromNewest(0) * 100 + r.GetFromNewest(2), 3010);'],
    ['넘치면 오래된 것이 지워진다', 'var r = new RecentHits(3); for (int i = 1; i <= 7; i++) r.Add(i); return Eq(r.GetFromNewest(0) * 100 + r.GetFromNewest(1) * 10 + r.GetFromNewest(2), 765);'],
    ['Count는 크기를 넘지 않는다', 'var r = new RecentHits(3); r.Add(1); int one = r.Count; for (int i = 0; i < 6; i++) r.Add(i); return Eq(one * 10 + r.Count, 13);'],
    ['ago가 Count와 같으면 예외', mustThrow('ArgumentOutOfRangeException', 'var r = new RecentHits(5); r.Add(1); r.Add(2);', 'r.GetFromNewest(2);')],
    ['비어 있거나 음수이면 예외', mustThrow('ArgumentOutOfRangeException', 'var r = new RecentHits(5); try { r.GetFromNewest(0); return "빈 버퍼에서 예외가 나지 않았습니다"; } catch (ArgumentOutOfRangeException) { } r.Add(1);', 'r.GetFromNewest(-1);')],
  ] }),

d('b1-ring-split', 'cs-collection', 3, '원형 버퍼의 최근 n개: 배열에서 두 토막으로 나누기', '원형 버퍼의 최근 `n`개를 복사 없이 보여 주려면, 그 값들이 배열의 어디에 있는지 알아야 합니다. `RingMath.Split`을 완성하세요.\n\n배열의 칸 수는 `capacity`(1 이상), 다음에 쓸 칸은 `next`(0 이상 `capacity` 미만), 들어 있는 개수는 `count`(0 이상 `capacity` 이하)입니다. 가장 최근 값은 `next` 바로 앞 칸에 있고, 0번 칸의 앞은 마지막 칸입니다. `n`은 0 이상이고, `count`보다 크면 `count`개만 봅니다.\n\n- `start`: 볼 값들 중 가장 오래된 값이 있는 칸. 볼 것이 0개이면 `next`와 같습니다.\n- `firstLen`: `start`부터 배열 끝까지 이어서 읽을 수 있는 개수(볼 개수를 넘지 않음).\n- `secondLen`: 나머지 개수. 이 값들은 0번 칸부터 이어집니다.\n\n예: 칸 5개, `next` 1, `count` 5, `n` 3이면 최근 3개는 3번, 4번, 0번 칸에 있습니다. `start` 3, `firstLen` 2, `secondLen` 1입니다.', {
  bridge: 't1-impl-damage-log-ring-buffer-span-views',
  warm: [['칸 5개, `next`가 1일 때 가장 최근 값이 있는 칸은?', '0번', '1번', '2번', '`next`는 다음에 쓸 칸이므로 마지막으로 쓴 칸은 그 앞인 0번입니다.']],
  steps: ['`n`이 `count`보다 크면 `count`로 줄인다', '`next`에서 `n`칸 뒤로 간 칸이 `start`다. 음수가 되지 않게 `capacity`를 더하고 나머지를 구한다', '`firstLen`은 `n`과 "`start`부터 끝까지의 칸 수" 중 작은 쪽', '`secondLen`은 남은 개수'],
  code: `public static class RingMath
{
    public static void Split(int capacity, int next, int count, int n, out int start, out int firstLen, out int secondLen)
    {
        //{
        if (n ⟦>⟧ count) n = count;
        start = (next - n ⟦+ capacity⟧) ⟦%⟧ capacity;
        firstLen = Math.⟦Min⟧(n, capacity - start);
        secondLen = ⟦n - firstLen⟧;
        //}
    }
}`,
  unity: '실전 문제에서는 이 두 토막을 `ReadOnlySpan<T>` 두 개(`AsSpan(start, firstLen)`, `AsSpan(0, secondLen)`)로 돌려줍니다.',
  tests: [
    ['한 토막으로 이어진 경우', 'RingMath.Split(5, 3, 3, 2, out int s, out int a, out int b); return Eq((s, a, b), (1, 2, 0));'],
    ['배열 끝에서 끊기는 경우', 'RingMath.Split(5, 1, 5, 3, out int s, out int a, out int b); return Eq((s, a, b), (3, 2, 1));'],
    ['정확히 배열 끝에서 끝나는 경우', 'RingMath.Split(4, 0, 4, 2, out int s, out int a, out int b); return Eq((s, a, b), (2, 2, 0));'],
    ['가득 찬 버퍼 전부', 'RingMath.Split(4, 2, 4, 4, out int s, out int a, out int b); return Eq((s, a, b), (2, 2, 2));'],
    ['n이 count보다 크면 count개만', 'RingMath.Split(5, 2, 2, 10, out int s, out int a, out int b); return Eq((s, a, b), (0, 2, 0));'],
    ['0개를 보는 경우', 'RingMath.Split(4, 3, 3, 0, out int s, out int a, out int b); return Eq((s, a, b), (3, 0, 0));'],
  ] }),

/* ---------- 정적 상태 ---------- */
d('b1-static-shared-count', 'cs-class', 2, 'static은 모두가 함께 쓴다: 각자 센 수와 전체 합계', '`Spawner`의 `Spawn`을 부르면 그 스포너의 `Count`와 모든 스포너가 함께 쓰는 `Total`이 1씩 늘어납니다. `Count`는 스포너마다 따로 있고, `Total`은 프로그램에 하나뿐이라 새 스포너를 만들어도 0으로 돌아가지 않습니다. `ResetTotal`은 `Total`만 0으로 만들고 각 스포너의 `Count`는 건드리지 않습니다.', {
  bridge: 't1-debug-static-state-level-reload',
  warm: [['`static` 필드에 담아 둔 목록은 언제 비워지나?', '코드에서 직접 비울 때까지 남는다', '그 클래스의 객체가 모두 사라지면 비워진다', '메서드가 끝날 때마다 비워진다', '`static`은 객체가 아니라 클래스에 붙어 있습니다. 레벨이 바뀌어 객체를 새로 만들어도 그대로 남습니다.']],
  steps: ['`Total`은 `static`이라 모두가 함께 쓰고, `Count`는 스포너마다 따로다(둘 다 이미 선언되어 있다)','`Spawn`: 둘 다 1씩 늘린다', '`ResetTotal`: `Total`을 0으로 만든다'],
  code: `public class Spawner
{
    public ⟦static⟧ int Total { get; private set; }
    public int Count { get; private set; }

    public void Spawn()
    {
        //{
        Count⟦++⟧;
        Total⟦++⟧;
        //}
    }

    public static void ResetTotal()
    {
        //{
        ⟦Total⟧ = ⟦0⟧;
        //}
    }
}`,
  tests: [
    ['Count는 스포너마다 따로', 'Spawner.ResetTotal(); var a = new Spawner(); var b = new Spawner(); a.Spawn(); a.Spawn(); b.Spawn(); return Eq(a.Count * 10 + b.Count, 21);'],
    ['Total은 함께 쓴다', 'Spawner.ResetTotal(); var a = new Spawner(); var b = new Spawner(); a.Spawn(); a.Spawn(); b.Spawn(); return Eq(Spawner.Total, 3);'],
    ['새로 만들어도 Total은 남는다', 'Spawner.ResetTotal(); new Spawner().Spawn(); new Spawner().Spawn(); var c = new Spawner(); return Eq(c.Count * 10 + Spawner.Total, 2);'],
    ['ResetTotal은 Count를 건드리지 않는다', 'var a = new Spawner(); a.Spawn(); a.Spawn(); Spawner.ResetTotal(); return Eq(a.Count * 10 + Spawner.Total, 20);'],
  ] }),

d('b1-instance-cache', 'cs-class', 3, '한 번 계산한 값은 담아 두기: 레벨마다 따로 갖는 캐시', '`LootCache`는 레벨 하나가 갖는 캐시(한 번 계산한 값을 담아 두고 다시 쓰는 곳)입니다. 만들 때 그 레벨의 배수 `multiplier`를 받습니다. `GoldFor(kind)`는 그 종류의 골드를 돌려줍니다. 골드는 `kind`의 글자 수 × 10 × `multiplier`입니다. 같은 `kind`를 다시 물으면 새로 계산하지 않고 담아 둔 값을 돌려줍니다. `BuildCount`는 실제로 계산한 횟수라서, 같은 `kind`를 여러 번 물어도 1만 늘어납니다. 캐시끼리는 아무것도 함께 쓰지 않습니다. 배수가 다른 두 캐시는 같은 `kind`에 서로 다른 값을 내고 `BuildCount`도 따로 셉니다.\n\n값을 담아 둘 `Dictionary`는 `static` 없이 이미 선언되어 있습니다. 여기서는 `GoldFor`만 씁니다. 왜 `static`이면 안 되는지는 1단계 퀴즈에서 확인하세요.', {
  bridge: 't1-debug-static-state-level-reload',
  warm: [['이 캐시의 `Dictionary`를 `static`으로 바꾸면 배수 2인 다음 레벨에서 생기는 일은?', '이전 레벨에서 계산해 둔 값이 그대로 나온다', '레벨마다 자동으로 비워진다', '조회가 느려진다', '`static`은 모든 객체가 함께 씁니다. 키가 `kind`뿐이라 이전 레벨의 배수로 계산한 값이 나옵니다.']],
  steps: ['`TryGetValue`로 담아 둔 값이 있는지 본다. 있으면 그 값을 돌려준다', '없으면 계산한다', '`BuildCount`를 늘리고 계산한 값을 담아 둔다', '값을 돌려준다'],
  code: `public class LootCache
{
    private readonly Dictionary<string, int> cache = new Dictionary<string, int>();
    private readonly int multiplier;

    public LootCache(int multiplier) { this.multiplier = multiplier; }

    public int BuildCount { get; private set; }

    public int GoldFor(string kind)
    {
        //{
        if (cache.⟦TryGetValue⟧(kind, out int gold)) return ⟦gold⟧;
        gold = kind.Length * 10 * ⟦multiplier⟧;
        BuildCount⟦++⟧;
        cache[⟦kind⟧] = gold;
        return gold;
        //}
    }
}`,
  tests: [
    ['글자 수 × 10 × 배수', 'new LootCache(3).GoldFor("goblin")', '180'],
    ['같은 종류는 한 번만 계산한다', 'var c = new LootCache(1); c.GoldFor("goblin"); c.GoldFor("goblin"); int g = c.GoldFor("goblin"); return Eq(g * 10 + c.BuildCount, 601);'],
    ['종류가 다르면 따로 계산한다', 'var c = new LootCache(1); c.GoldFor("goblin"); c.GoldFor("bat"); c.GoldFor("goblin"); c.GoldFor("bat"); return Eq(c.GoldFor("bat") * 10 + c.BuildCount, 302);'],
    ['캐시마다 값이 따로', 'var easy = new LootCache(1); var hard = new LootCache(2); int a = easy.GoldFor("goblin"); int b = hard.GoldFor("goblin"); return Eq(a * 1000 + b, 60120);'],
    ['캐시마다 계산 횟수도 따로', 'var easy = new LootCache(1); var hard = new LootCache(2); easy.GoldFor("goblin"); easy.GoldFor("bat"); hard.GoldFor("goblin"); return Eq(easy.BuildCount * 10 + hard.BuildCount, 21);'],
  ] }),
];
