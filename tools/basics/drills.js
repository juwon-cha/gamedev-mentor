'use strict';
/* 단계별 코딩 원본. 코드 하나에서 네 단계를 만듭니다.
   ⟦…⟧  2단계에서 ____ 로 바뀌는 빈칸
   //{ 와 //}  사이  3단계에서 비워지는 본문
   warm: [질문, 정답, 오답, 오답, 이유] (1단계)   steps: 3단계에서 보여 주는 순서
   tests: [이름, 실제 값, 기대 값] 또는 [이름, '문장들; return Eq(실제, 기대);']
   고친 뒤에는 node tools/build-basics.js 와 node tools/check-tests.js data/basics.json 을 실행합니다. */
const d = (id, unit, level, title, task, o) => ({ id, unit, level, title, task, ...o });

module.exports = [
/* ---------- C# ---------- */
d('damage', 'cs-basic', 1, '피해를 주되 체력은 0 아래로 내려가지 않게', '현재 체력 `hp`에서 `damage`를 뺀 값을 돌려주세요. 결과가 0보다 작으면 0입니다.', {
  warm: [['체력 5에서 피해 8을 받으면 돌려줄 값은?', '`0`', '`-3`', '`8`', '빼면 -3이지만 체력은 0 아래로 내려가지 않습니다.']],
  steps: ['남은 체력을 계산한다', '0보다 작으면 0을 돌려준다', '아니면 그대로 돌려준다'],
  code: `public static class Combat
{
    public static int ApplyDamage(int hp, int damage)
    {
        //{
        int left = ⟦hp - damage⟧;
        if (left ⟦<⟧ 0) return 0;
        return ⟦left⟧;
        //}
    }
}`,
  unity: '`Mathf.Max(0, hp - damage)` 한 줄로도 쓸 수 있습니다.',
  tests: [['보통 피해', 'Combat.ApplyDamage(100, 30)', '70'], ['정확히 0', 'Combat.ApplyDamage(30, 30)', '0'], ['체력보다 큰 피해', 'Combat.ApplyDamage(5, 8)', '0'], ['피해 0', 'Combat.ApplyDamage(10, 0)', '10']] }),

d('hp-ratio', 'cs-basic', 1, '체력바에 넣을 0~1 비율 구하기', '`hp / max`를 0~1 사이의 `float`으로 돌려주세요. `max`가 0 이하이면 0을 돌려줍니다. `max`가 0보다 크면 `hp`는 0 이상 `max` 이하로 들어옵니다.', {
  warm: [['`30 / 100` (둘 다 `int`)의 결과는?', '`0`', '`0.3`', '`1`', '정수끼리 나누면 소수가 사라집니다.']],
  steps: ['`max`가 0 이하인 경우를 먼저 처리한다', '나누기 전에 `float`으로 바꾼다'],
  code: `public static class Combat
{
    public static float HpRatio(int hp, int max)
    {
        //{
        if (max ⟦<=⟧ 0) return 0f;
        return ⟦(float)⟧hp / max;
        //}
    }
}`,
  tests: [['30%', 'Combat.HpRatio(30, 100)', '0.3f'], ['가득', 'Combat.HpRatio(50, 50)', '1f'], ['3분의 1', 'Combat.HpRatio(1, 3)', '1f / 3f'], ['max가 0', 'Combat.HpRatio(10, 0)', '0f']] }),

d('sum-score', 'cs-basic', 1, '점수 모두 더하기', '배열 `scores`의 합을 돌려주세요. 비어 있으면 0입니다.', {
  warm: [['합을 담을 변수의 처음 값은?', '`0`', '`1`', '`scores[0]`', '배열이 비어 있어도 0이 나와야 하고, `scores[0]`은 빈 배열에서 예외가 납니다.']],
  steps: ['합을 담을 변수를 0으로 만든다', '배열을 하나씩 돌며 더한다', '합을 돌려준다'],
  code: `public static class Score
{
    public static int Sum(int[] scores)
    {
        //{
        int total = ⟦0⟧;
        foreach (int s in ⟦scores⟧)
            total ⟦+=⟧ s;
        return total;
        //}
    }
}`,
  tests: [['세 개', 'Score.Sum(new[] { 10, 20, 30 })', '60'], ['빈 배열', 'Score.Sum(new int[0])', '0'], ['음수 포함', 'Score.Sum(new[] { 5, -2 })', '3']] }),

d('max-index', 'cs-basic', 1, '가장 큰 값의 번호 찾기', '`values`에서 가장 큰 값의 번호를 돌려주세요. 같으면 앞의 번호, 비어 있으면 -1입니다.', {
  warm: [['`{ 3, 9, 9, 1 }`의 답은?', '`1`', '`2`', '`9`', '값이 아니라 번호이고, 같으면 앞의 것입니다.']],
  steps: ['비어 있으면 -1', '0번이 가장 크다고 가정한다', '1번부터 돌며 더 큰 것이 나오면 번호를 바꾼다'],
  code: `public static class Search
{
    public static int MaxIndex(int[] values)
    {
        //{
        if (values.Length == 0) return ⟦-1⟧;
        int best = 0;
        for (int i = ⟦1⟧; i < values.⟦Length⟧; i++)
        {
            if (values[i] ⟦>⟧ values[best]) best = ⟦i⟧;
        }
        return best;
        //}
    }
}`,
  tests: [['가운데', 'Search.MaxIndex(new[] { 3, 9, 1 })', '1'], ['같은 값', 'Search.MaxIndex(new[] { 3, 9, 9, 1 })', '1'], ['모두 음수', 'Search.MaxIndex(new[] { -5, -2, -9 })', '1'], ['빈 배열', 'Search.MaxIndex(new int[0])', '-1']] }),

d('next-character', 'cs-basic', 1, '대시하면 다음 캐릭터로', '지금 번호 `current`에서 다음 캐릭터 번호를 돌려주세요. 마지막 다음은 0입니다. `count`는 1 이상입니다.', {
  warm: [['캐릭터가 3명이고 지금 2번이면 다음은?', '`0`', '`3`', '`1`', '번호는 0, 1, 2뿐이라 한 바퀴 돌아 0입니다.']],
  steps: ['1을 더한다', '캐릭터 수로 나눈 나머지를 구한다'],
  code: `public static class Swap
{
    public static int Next(int current, int count)
    {
        //{
        return (current ⟦+ 1⟧) ⟦%⟧ ⟦count⟧;
        //}
    }
}`,
  tests: [['0 다음', 'Swap.Next(0, 3)', '1'], ['마지막 다음', 'Swap.Next(2, 3)', '0'], ['한 명뿐', 'Swap.Next(0, 1)', '0'], ['네 명', 'Swap.Next(2, 4)', '3']] }),

d('health', 'cs-class', 1, '체력 클래스 만들기', '처음 체력으로 시작하고 `TakeDamage`로만 줄어드는 `Health`를 완성하세요. 체력은 0 아래로 내려가지 않고, 0 이하의 피해는 무시합니다.', {
  warm: [['`Hp`를 `{ get; private set; }`로 두는 이유는?', '밖에서 마음대로 바꾸지 못하게 하려고', '더 빨라져서', '저장이 자동으로 되어서', '체력을 바꾸는 길을 하나로 모읍니다.']],
  steps: ['0 이하의 피해면 바로 끝낸다', '체력을 줄인다', '0보다 작으면 0으로 맞춘다', '`IsDead`는 체력이 0인지로 정한다'],
  code: `public class Health
{
    public int Hp { get; ⟦private⟧ set; }
    public bool IsDead => Hp ⟦<=⟧ 0;

    public Health(int max) { Hp = max; }

    public void TakeDamage(int damage)
    {
        //{
        if (damage <= 0) ⟦return⟧;
        Hp ⟦-=⟧ damage;
        if (Hp < 0) Hp = ⟦0⟧;
        //}
    }
}`,
  tests: [['줄어든다', 'var h = new Health(100); h.TakeDamage(30); return Eq(h.Hp, 70);'], ['0에서 멈춘다', 'var h = new Health(10); h.TakeDamage(99); return Eq(h.Hp, 0);'], ['죽음 판정', 'var h = new Health(10); h.TakeDamage(10); return Eq(h.IsDead, true);'], ['음수 피해 무시', 'var h = new Health(10); h.TakeDamage(-5); return Eq(h.Hp, 10);'], ['객체마다 따로', 'var a = new Health(10); var b = new Health(10); a.TakeDamage(3); return Eq(b.Hp, 10);']] }),

d('cooldown', 'cs-class', 2, '대시 재사용 대기시간', '처음에는 바로 쓸 수 있습니다. `TryUse`는 쓸 수 있으면 대기시간을 시작하고 `true`, 아직이면 남은 시간을 그대로 두고 `false`를 돌려줍니다. `Tick`은 지난 시간만큼 남은 시간 `Left`를 줄이며, `Left`는 0 아래로 내려가지 않습니다.', {
  warm: [['남은 시간이 0.3초일 때 `TryUse`는?', '`false`, 남은 시간은 그대로', '`true`', '`false`, 남은 시간을 다시 채움', '실패했을 때 대기시간을 다시 시작하면 연타할수록 못 쓰게 됩니다.']],
  steps: ['`Tick`: 남은 시간을 줄이고 0보다 작으면 0', '`TryUse`: 남은 시간이 있으면 `false`', '없으면 남은 시간을 채우고 `true`'],
  code: `public class Cooldown
{
    private readonly float duration;
    public float Left { get; private set; }

    public Cooldown(float duration) { this.duration = duration; }

    public void Tick(float dt)
    {
        //{
        Left ⟦-= dt⟧;
        if (Left < 0f) Left = 0f;
        //}
    }

    public bool TryUse()
    {
        //{
        if (Left ⟦> 0f⟧) return false;
        Left = ⟦duration⟧;
        return ⟦true⟧;
        //}
    }
}`,
  unity: '`Update`에서 `cooldown.Tick(Time.deltaTime);`을 부르고, 입력이 들어오면 `TryUse()`를 봅니다.',
  tests: [['처음엔 가능', 'var c = new Cooldown(1f); return Eq(c.TryUse(), true);'], ['바로 다시는 불가', 'var c = new Cooldown(1f); c.TryUse(); return Eq(c.TryUse(), false);'], ['시간이 지나면 가능', 'var c = new Cooldown(1f); c.TryUse(); c.Tick(0.5f); c.Tick(0.6f); return Eq(c.TryUse(), true);'], ['실패해도 다시 채우지 않음', 'var c = new Cooldown(1f); c.TryUse(); c.Tick(0.5f); c.TryUse(); return Eq(c.Left, 0.5f);'], ['0 아래로 안 감', 'var c = new Cooldown(1f); c.Tick(5f); return Eq(c.Left, 0f);']] }),

d('damageable', 'cs-event', 2, '무엇이든 때릴 수 있게: 인터페이스', '`Attack.HitAll`이 목록의 모든 대상에게 피해를 주게 하세요. 대상이 몬스터인지 상자인지는 몰라야 합니다. `Crate`는 한 번 맞으면 부서집니다.', {
  warm: [['`HitAll`이 `Enemy` 대신 `IDamageable`을 받으면?', '새 종류가 생겨도 `HitAll`을 고치지 않는다', '실행이 항상 빨라진다', '필드를 쓸 수 없다', '약속(인터페이스)만 알면 되기 때문입니다.']],
  steps: ['`Crate`가 `IDamageable`을 구현한다고 적는다', '맞으면 `Broken`을 `true`로 바꾼다', '`HitAll`은 하나씩 돌며 `TakeDamage`를 부른다'],
  code: `public interface IDamageable { void TakeDamage(int damage); }

public class Crate : ⟦IDamageable⟧
{
    public bool Broken { get; private set; }
    public void TakeDamage(int damage)
    {
        //{
        Broken = ⟦true⟧;
        //}
    }
}

public static class Attack
{
    public static void HitAll(List<IDamageable> targets, int damage)
    {
        //{
        foreach (⟦IDamageable⟧ t in targets)
            t.⟦TakeDamage⟧(damage);
        //}
    }
}`,
  extra: 'class __Mob : IDamageable { public int Hp = 10; public void TakeDamage(int d) { Hp -= d; } }',
  tests: [['상자가 부서진다', 'var c = new Crate(); Attack.HitAll(new List<IDamageable> { c }, 1); return Eq(c.Broken, true);'], ['다른 종류도 맞는다', 'var m = new __Mob(); Attack.HitAll(new List<IDamageable> { new Crate(), m }, 3); return Eq(m.Hp, 7);'], ['맞기 전에는 멀쩡', 'return Eq(new Crate().Broken, false);'], ['빈 목록', 'Attack.HitAll(new List<IDamageable>(), 1); return Eq(1, 1);']] }),

d('score-event', 'cs-event', 2, '점수가 바뀌면 알리기', '`Add`로 점수가 바뀔 때 `Changed` 이벤트로 새 점수를 알리세요. 더할 값이 0이면 알리지 않습니다. 듣는 쪽이 없어도 예외가 나면 안 됩니다.', {
  warm: [['듣는 쪽이 하나도 없을 때 `Changed`의 값은?', '`null`', '빈 목록', '`0`', '그래서 `Changed?.Invoke(…)`로 부릅니다.']],
  steps: ['더할 값이 0이면 끝낸다', '점수를 바꾼다', '바꾼 **뒤에** 새 점수를 알린다'],
  code: `public class ScoreBoard
{
    public int Score { get; private set; }
    public ⟦event⟧ Action<int> Changed;

    public void Add(int amount)
    {
        //{
        if (amount == 0) return;
        Score ⟦+= amount⟧;
        Changed⟦?.⟧Invoke(⟦Score⟧);
        //}
    }
}`,
  tests: [['새 점수를 알린다', 'var b = new ScoreBoard(); int got = -1; b.Changed += s => got = s; b.Add(10); return Eq(got, 10);'], ['듣는 쪽이 없어도 된다', 'var b = new ScoreBoard(); b.Add(5); return Eq(b.Score, 5);'], ['0이면 알리지 않는다', 'var b = new ScoreBoard(); int n = 0; b.Changed += s => n++; b.Add(0); return Eq(n, 0);'], ['해제하면 듣지 않는다', 'var b = new ScoreBoard(); int n = 0; Action<int> f = s => n++; b.Changed += f; b.Add(1); b.Changed -= f; b.Add(1); return Eq(n, 1);']] }),

d('inventory', 'cs-collection', 1, '아이템 개수 세기', '`Add`는 아이템 개수를 늘리고, `Count`는 개수를 돌려줍니다. 없는 아이템의 개수는 0입니다.', {
  warm: [['없는 키를 `items[id]`로 **읽으면**?', '예외가 난다', '0이 나온다', '키가 추가된다', '그래서 `TryGetValue`를 씁니다.']],
  steps: ['`Count`: `TryGetValue`로 찾는다. 없으면 기본값 0이 나온다', '`Add`: 지금 개수에 더해 다시 넣는다'],
  code: `public class Inventory
{
    private readonly Dictionary<string, int> items = new Dictionary<string, int>();

    public int Count(string id)
    {
        //{
        items.⟦TryGetValue⟧(id, ⟦out⟧ int n);
        return ⟦n⟧;
        //}
    }

    public void Add(string id, int amount)
    {
        //{
        items[id] = ⟦Count(id)⟧ + amount;
        //}
    }
}`,
  tests: [['없는 아이템', 'return Eq(new Inventory().Count("potion"), 0);'], ['한 번 추가', 'var i = new Inventory(); i.Add("potion", 2); return Eq(i.Count("potion"), 2);'], ['두 번 추가', 'var i = new Inventory(); i.Add("potion", 2); i.Add("potion", 3); return Eq(i.Count("potion"), 5);'], ['섞이지 않는다', 'var i = new Inventory(); i.Add("potion", 2); i.Add("key", 1); return Eq(i.Count("key"), 1);']] }),

d('remove-dead', 'cs-collection', 1, '죽은 적을 목록에서 지우기', '체력 목록 `hps`에서 0 이하인 것을 모두 지우고, 지운 개수를 돌려주세요. 남은 것의 순서는 그대로입니다. `RemoveAll`은 쓰지 말고 `for`로 풉니다.', {
  warm: [['`{ 0, 0, 5 }`를 앞에서부터 `RemoveAt(i)`로 지우면?', '두 번째 0을 건너뛴다', '정상으로 모두 지워진다', '5가 지워진다', '첫 0을 지우면 두 번째 0이 0번으로 오는데 `i`는 1이 됩니다.']],
  steps: ['지운 개수를 셀 변수를 만든다', '마지막 번호부터 0번까지 거꾸로 돈다', '0 이하이면 지우고 개수를 늘린다'],
  code: `public static class Cleanup
{
    public static int RemoveDead(List<int> hps)
    {
        //{
        int removed = 0;
        for (int i = hps.Count ⟦- 1⟧; i ⟦>= 0⟧; ⟦i--⟧)
        {
            if (hps[i] <= 0)
            {
                hps.⟦RemoveAt⟧(i);
                removed++;
            }
        }
        return removed;
        //}
    }
}`,
  tests: [['이어진 0', 'var l = new List<int> { 0, 0, 5 }; Cleanup.RemoveDead(l); return Eq(l, new List<int> { 5 });'], ['개수', 'var l = new List<int> { 3, -1, 4, 0 }; return Eq(Cleanup.RemoveDead(l), 2);'], ['순서 유지', 'var l = new List<int> { 3, 0, 1, 2 }; Cleanup.RemoveDead(l); return Eq(l, new List<int> { 3, 1, 2 });'], ['빈 목록', 'return Eq(Cleanup.RemoveDead(new List<int>()), 0);']] }),

d('pool', 'cs-collection', 2, '총알 풀: 다시 쓰기', '`Rent`는 쉬는 총알이 있으면 꺼내고, 없으면 새로 만듭니다. 꺼낸 총알의 `Pierce`는 항상 0이어야 합니다. `Return`은 돌려받아 보관합니다. `Created`는 지금까지 새로 만든 총알의 수입니다.', {
  warm: [['돌려받은 총알의 `Pierce`가 3이었습니다. 다시 꺼낼 때 할 일은?', '0으로 되돌린다', '그대로 준다', '버리고 새로 만든다', '이전 총알의 상태가 옮겨 붙는 것이 풀의 대표적인 버그입니다.']],
  steps: ['`Rent`: 보관함이 비었으면 새로, 아니면 꺼낸다', '상태를 처음 값으로 되돌린다', '`Return`: 보관함에 넣는다'],
  code: `public class Bullet { public int Pierce; }

public class BulletPool
{
    private readonly Stack<Bullet> idle = new Stack<Bullet>();
    public int Created { get; private set; }

    public Bullet Rent()
    {
        //{
        Bullet b;
        if (idle.Count ⟦> 0⟧) b = idle.⟦Pop⟧();
        else { b = ⟦new Bullet()⟧; Created++; }
        b.Pierce = ⟦0⟧;
        return b;
        //}
    }

    public void Return(Bullet b)
    {
        //{
        idle.⟦Push⟧(b);
        //}
    }
}`,
  unity: 'Unity에는 `UnityEngine.Pool.ObjectPool<T>`가 있습니다. 먼저 직접 만들어 보면 무엇을 해 주는지 알 수 있습니다.',
  tests: [['처음엔 새로 만든다', 'var p = new BulletPool(); p.Rent(); p.Rent(); return Eq(p.Created, 2);'], ['다시 쓴다', 'var p = new BulletPool(); var a = p.Rent(); p.Return(a); return Eq(ReferenceEquals(p.Rent(), a), true);'], ['새로 만들지 않는다', 'var p = new BulletPool(); p.Return(p.Rent()); p.Rent(); return Eq(p.Created, 1);'], ['상태 초기화', 'var p = new BulletPool(); var a = p.Rent(); a.Pierce = 3; p.Return(a); return Eq(p.Rent().Pierce, 0);']] }),

d('game-state', 'design', 2, '한 판의 상태: 준비 → 진행 → 클리어', '`Start`는 준비일 때만 진행으로, `Clear`는 진행 중일 때만 클리어로 바꿉니다. `Restart`는 언제든 준비로 되돌립니다. `Start`와 `Clear`는 상태가 바뀌었으면 `true`, 아니면 `false`를 돌려주세요.', {
  warm: [['준비 상태에서 `Clear()`가 불리면?', '무시하고 `false`', '클리어로 바뀐다', '예외를 던진다', '시작도 안 한 판이 클리어되면 안 됩니다.']],
  steps: ['`Start`와 `Clear`는 허용된 상태가 아니면 `false`', '맞으면 상태를 바꾸고 `true`', '`Restart`는 준비로 바꾼다'],
  code: `public enum GameState { Ready, Playing, Cleared }

public class GameFlow
{
    public GameState State { get; private set; } = GameState.Ready;

    public bool Start()
    {
        //{
        if (State ⟦!=⟧ GameState.Ready) return false;
        State = ⟦GameState.Playing⟧;
        return true;
        //}
    }

    public bool Clear()
    {
        //{
        if (State != ⟦GameState.Playing⟧) return ⟦false⟧;
        State = GameState.Cleared;
        return true;
        //}
    }

    public void Restart()
    {
        //{
        State = ⟦GameState.Ready⟧;
        //}
    }
}`,
  tests: [['시작', 'var g = new GameFlow(); g.Start(); return Eq(g.State, GameState.Playing);'], ['준비에서 클리어 불가', 'var g = new GameFlow(); return Eq(g.Clear(), false);'], ['클리어', 'var g = new GameFlow(); g.Start(); g.Clear(); return Eq(g.State, GameState.Cleared);'], ['두 번 시작 불가', 'var g = new GameFlow(); g.Start(); return Eq(g.Start(), false);'], ['재시작', 'var g = new GameFlow(); g.Start(); g.Clear(); g.Restart(); return Eq(g.Start(), true);']] }),

/* ---------- 벡터 ---------- */
d('direction', 'vector', 1, 'A에서 B로 가는 벡터', '`from`에서 `to`로 가는 벡터를 돌려주세요. 정규화는 하지 않습니다.', {
  warm: [['A에서 B로 가는 벡터는?', '`B - A`', '`A - B`', '`A + B`', '도착 빼기 출발입니다.']],
  steps: ['도착에서 출발을 뺀다'],
  code: `public static class Vec
{
    public static Vector3 FromTo(Vector3 from, Vector3 to)
    {
        //{
        return ⟦to⟧ - ⟦from⟧;
        //}
    }
}`,
  tests: [['오른쪽', 'Vec.FromTo(new Vector3(1, 0, 0), new Vector3(4, 0, 0))', 'new Vector3(3, 0, 0)'], ['반대', 'Vec.FromTo(new Vector3(4, 0, 0), new Vector3(1, 0, 0))', 'new Vector3(-3, 0, 0)'], ['세 축', 'Vec.FromTo(new Vector3(1, 2, 3), new Vector3(2, 0, 5))', 'new Vector3(1, -2, 2)']] }),

d('length', 'vector', 1, '벡터의 길이를 직접 계산하기', '`v.Length()`를 쓰지 말고 길이를 계산하세요.', {
  warm: [['`(3, 4, 0)`의 길이는?', '`5`', '`7`', '`25`', '√(9 + 16) = 5']],
  steps: ['세 성분을 각각 제곱해 더한다', '제곱근을 구한다'],
  code: `public static class Vec
{
    public static float Length(Vector3 v)
    {
        //{
        float sq = v.X * v.X + ⟦v.Y * v.Y⟧ + v.Z * ⟦v.Z⟧;
        return MathF.⟦Sqrt⟧(sq);
        //}
    }
}`,
  unity: 'Unity에서는 성분이 소문자(`v.x`)이고, `v.magnitude`가 길이입니다.',
  tests: [['3-4-5', 'Vec.Length(new Vector3(3, 4, 0))', '5f'], ['음수', 'Vec.Length(new Vector3(0, -2, 0))', '2f'], ['세 축', 'Vec.Length(new Vector3(1, 2, 2))', '3f'], ['영벡터', 'Vec.Length(Vector3.Zero)', '0f']] }),

d('normalize', 'vector', 1, '안전하게 정규화하기', '방향은 그대로 두고 길이를 1로 만드세요. 길이가 아주 작으면(0.0001보다 작으면) 영벡터를 돌려줍니다. `Vector3.Normalize`는 쓰지 않습니다.', {
  warm: [['정규화하면 바뀌는 것은?', '길이', '방향', '둘 다', '방향은 그대로이고 길이만 1이 됩니다.']],
  steps: ['길이를 구한다', '너무 작으면 영벡터를 돌려준다', '벡터를 길이로 나눈다'],
  code: `public static class Vec
{
    public static Vector3 SafeNormalize(Vector3 v)
    {
        //{
        float len = v.Length();
        if (len ⟦< 0.0001f⟧) return ⟦Vector3.Zero⟧;
        return v ⟦/⟧ ⟦len⟧;
        //}
    }
}`,
  tests: [['길이 1', 'Vec.SafeNormalize(new Vector3(3, 0, 4))', 'new Vector3(0.6f, 0, 0.8f)'], ['긴 벡터', 'Vec.SafeNormalize(new Vector3(0, -10, 0))', 'new Vector3(0, -1, 0)'], ['영벡터', 'Vec.SafeNormalize(Vector3.Zero)', 'Vector3.Zero']] }),

d('planet-up', 'vector', 1, '행성 위에서 위쪽(up) 구하기', '행성 중심 `center`와 플레이어 위치 `player`로 위쪽 방향(길이 1)을 구하세요. 플레이어는 중심에 있지 않습니다.', {
  warm: [['플레이어가 행성 맨 아래에 있으면 up은 월드의 어느 쪽?', '아래쪽', '위쪽', '앞쪽', '행성 바깥쪽이 위입니다.']],
  steps: ['중심에서 플레이어로 가는 벡터를 구한다', '정규화한다'],
  code: `public static class Planet
{
    public static Vector3 Up(Vector3 center, Vector3 player)
    {
        //{
        Vector3 outward = ⟦player - center⟧;
        return Vector3.⟦Normalize⟧(outward);
        //}
    }
}`,
  unity: '`Vector3 up = (transform.position - planet.position).normalized;` 그리고 `Debug.DrawRay(transform.position, up * 3f, Color.green);`로 확인합니다.',
  tests: [['오른쪽에 서면', 'Planet.Up(Vector3.Zero, new Vector3(10, 0, 0))', 'new Vector3(1, 0, 0)'], ['맨 아래', 'Planet.Up(Vector3.Zero, new Vector3(0, -10, 0))', 'new Vector3(0, -1, 0)'], ['중심이 원점이 아님', 'Planet.Up(new Vector3(5, 5, 5), new Vector3(5, 5, 8))', 'new Vector3(0, 0, 1)']] }),

d('planet-gravity', 'vector', 1, '행성 중심으로 당기는 중력', '플레이어에게 줄 중력 가속도 벡터를 구하세요. 크기는 `strength`, 방향은 행성 중심 쪽입니다.', {
  warm: [['중력의 방향은?', '`-up`', '`up`', '항상 월드 아래', '위쪽의 반대가 중심 쪽입니다.']],
  steps: ['up을 구한다', '반대로 뒤집어 세기를 곱한다'],
  code: `public static class Planet
{
    public static Vector3 Gravity(Vector3 center, Vector3 player, float strength)
    {
        //{
        Vector3 up = Vector3.Normalize(⟦player - center⟧);
        return ⟦-up⟧ * ⟦strength⟧;
        //}
    }
}`,
  unity: '`FixedUpdate`에서 `rb.AddForce(gravity, ForceMode.Acceleration);`으로 줍니다. `rb.useGravity`는 끕니다.',
  tests: [['오른쪽에서 왼쪽으로', 'Planet.Gravity(Vector3.Zero, new Vector3(10, 0, 0), 9.8f)', 'new Vector3(-9.8f, 0, 0)'], ['맨 아래에서 위로', 'Planet.Gravity(Vector3.Zero, new Vector3(0, -7, 0), 10f)', 'new Vector3(0, 10, 0)'], ['거리가 달라도 크기는 같다', 'Planet.Gravity(Vector3.Zero, new Vector3(0, 0, 500), 5f).Length()', '5f']] }),

d('move', 'vector', 1, '프레임이 달라도 같은 속도로 움직이기', '`dir` 방향으로 초속 `speed`로 `dt`초 동안 움직인 새 위치를 구하세요. `dir`의 길이는 1이 아닐 수 있고, 영벡터면 움직이지 않습니다.', {
  warm: [['초속 5m로 0.02초 움직인 거리는?', '`0.1m`', '`5m`', '`250m`', '속도 × 시간입니다.']],
  steps: ['방향이 영벡터면 그대로 돌려준다', '방향을 정규화한다', '방향 × 속도 × 시간을 더한다'],
  code: `public static class Mover
{
    public static Vector3 Step(Vector3 pos, Vector3 dir, float speed, float dt)
    {
        //{
        if (dir == Vector3.Zero) return ⟦pos⟧;
        dir = Vector3.⟦Normalize⟧(dir);
        return pos + dir * ⟦speed⟧ * ⟦dt⟧;
        //}
    }
}`,
  tests: [['앞으로', 'Mover.Step(Vector3.Zero, new Vector3(0, 0, 1), 5f, 0.1f)', 'new Vector3(0, 0, 0.5f)'], ['대각선도 같은 거리', 'Mover.Step(Vector3.Zero, new Vector3(1, 0, 1), 5f, 1f).Length()', '5f'], ['입력 없음', 'Mover.Step(new Vector3(1, 2, 3), Vector3.Zero, 5f, 1f)', 'new Vector3(1, 2, 3)'], ['60번 나눠도 같다', 'var p = Vector3.Zero; for (int i = 0; i < 60; i++) p = Mover.Step(p, Vector3.UnitX, 3f, 1f / 60f); return Eq(p, new Vector3(3, 0, 0));']] }),

d('nearest', 'vector', 2, '가장 가까운 적 찾기', '`me`에서 가장 가까운 적의 번호를 돌려주세요. 없으면 -1, 거리가 같으면 앞의 번호입니다. 제곱근 없이 풉니다.', {
  warm: [['거리를 비교만 할 때 제곱 거리를 써도 되는 이유는?', '거리는 0 이상이라 제곱해도 크기 순서가 같다', '제곱하면 항상 작아진다', '방향도 비교되기 때문', '3 < 5이면 9 < 25입니다.']],
  steps: ['가장 가까운 제곱 거리를 아주 큰 값으로 시작한다', '적마다 제곱 거리를 구한다', '더 가까우면 번호와 거리를 바꾼다'],
  code: `public static class Search
{
    public static int Nearest(Vector3 me, Vector3[] enemies)
    {
        //{
        int best = ⟦-1⟧;
        float bestSq = float.⟦MaxValue⟧;
        for (int i = 0; i < enemies.Length; i++)
        {
            float sq = (enemies[i] - me).⟦LengthSquared⟧();
            if (sq ⟦<⟧ bestSq) { bestSq = ⟦sq⟧; best = i; }
        }
        return best;
        //}
    }
}`,
  unity: 'Unity에서는 `(b - a).sqrMagnitude`입니다.',
  tests: [['가운데', 'Search.Nearest(Vector3.Zero, new[] { new Vector3(9, 0, 0), new Vector3(0, 2, 0), new Vector3(0, 0, 5) })', '1'], ['없음', 'Search.Nearest(Vector3.Zero, new Vector3[0])', '-1'], ['같은 거리', 'Search.Nearest(Vector3.Zero, new[] { new Vector3(3, 0, 0), new Vector3(-3, 0, 0) })', '0'], ['내 위치 기준', 'Search.Nearest(new Vector3(10, 0, 0), new[] { Vector3.Zero, new Vector3(9, 0, 0) })', '1']] }),

/* ---------- 내적, 외적, 투영 ---------- */
d('dot', 'dot-cross', 1, '내적 직접 계산하기', '`Vector3.Dot`을 쓰지 말고 내적을 계산하세요.', {
  warm: [['내적의 결과는?', '숫자 하나', '벡터', '각도(도)', '같은 자리끼리 곱해 모두 더합니다.']],
  steps: ['x끼리, y끼리, z끼리 곱한다', '모두 더한다'],
  code: `public static class Vec
{
    public static float Dot(Vector3 a, Vector3 b)
    {
        //{
        return a.X * b.X ⟦+⟧ a.Y * ⟦b.Y⟧ + ⟦a.Z * b.Z⟧;
        //}
    }
}`,
  tests: [['숫자', 'Vec.Dot(new Vector3(1, 2, 3), new Vector3(4, 5, 6))', '32f'], ['직각', 'Vec.Dot(Vector3.UnitX, Vector3.UnitY)', '0f'], ['반대', 'Vec.Dot(Vector3.UnitZ, -Vector3.UnitZ)', '-1f']] }),

d('in-front', 'dot-cross', 1, '적이 내 앞에 있나?', '내 위치 `me`와 앞 방향 `forward`를 보고 `enemy`가 앞쪽에 있으면 `true`를 돌려주세요. 정확히 옆이면 `false`입니다.', {
  warm: [['내적이 음수면 적은?', '뒤쪽', '앞쪽', '바로 옆', '90도를 넘으면 음수가 됩니다.']],
  steps: ['나에게서 적으로 가는 벡터를 구한다', '앞 방향과 내적한다', '0보다 큰지 본다'],
  code: `public static class Sight
{
    public static bool InFront(Vector3 me, Vector3 forward, Vector3 enemy)
    {
        //{
        Vector3 toEnemy = ⟦enemy - me⟧;
        return Vector3.⟦Dot⟧(forward, toEnemy) ⟦> 0f⟧;
        //}
    }
}`,
  tests: [['앞', 'Sight.InFront(Vector3.Zero, Vector3.UnitZ, new Vector3(1, 0, 5))', 'true'], ['뒤', 'Sight.InFront(Vector3.Zero, Vector3.UnitZ, new Vector3(1, 0, -5))', 'false'], ['내가 원점이 아님', 'Sight.InFront(new Vector3(0, 0, 10), Vector3.UnitZ, new Vector3(0, 0, 5))', 'false'], ['정확히 옆', 'Sight.InFront(Vector3.Zero, Vector3.UnitZ, new Vector3(3, 0, 0))', 'false']] }),

d('fov', 'dot-cross', 2, '시야각 안에 있는지 검사하기', '앞 방향 `forward`(길이 1)를 기준으로 전체 시야각이 `fovDegrees`일 때, `enemy`가 시야 안에 있으면 `true`를 돌려주세요. 거리는 보지 않고, 시야각은 180도 이하입니다. 적은 나와 다른 위치에 있습니다.', {
  warm: [['시야각이 90도면 앞에서 몇 도까지 보이나요?', '양쪽으로 45도씩', '양쪽으로 90도씩', '한쪽으로만 90도', '전체 각의 절반을 비교합니다.']],
  steps: ['적을 향한 방향을 정규화한다', '내적으로 cos 값을 구한다', '절반 각도를 라디안으로 바꿔 cos을 구한다', '적의 cos이 더 크거나 같으면 시야 안'],
  code: `public static class Sight
{
    public static bool InFov(Vector3 me, Vector3 forward, Vector3 enemy, float fovDegrees)
    {
        //{
        Vector3 dir = Vector3.Normalize(⟦enemy - me⟧);
        float cos = Vector3.Dot(⟦forward⟧, dir);
        float half = fovDegrees ⟦* 0.5f⟧ * MathF.PI / ⟦180f⟧;
        return cos ⟦>=⟧ MathF.Cos(half);
        //}
    }
}`,
  unity: '`Vector3.Angle(forward, dir) <= fov * 0.5f`로도 쓸 수 있습니다.',
  tests: [['정면', 'Sight.InFov(Vector3.Zero, Vector3.UnitZ, new Vector3(0, 0, 5), 90f)', 'true'], ['40도는 안', 'Sight.InFov(Vector3.Zero, Vector3.UnitZ, new Vector3(MathF.Sin(0.698f), 0, MathF.Cos(0.698f)) * 9f, 90f)', 'true'], ['60도는 밖', 'Sight.InFov(Vector3.Zero, Vector3.UnitZ, new Vector3(MathF.Sin(1.047f), 0, MathF.Cos(1.047f)) * 9f, 90f)', 'false'], ['뒤', 'Sight.InFov(Vector3.Zero, Vector3.UnitZ, new Vector3(0, 0, -5), 170f)', 'false']] }),

d('cross', 'dot-cross', 2, '외적 직접 계산하기', '`Vector3.Cross`를 쓰지 말고 외적을 계산하세요.', {
  warm: [['외적의 결과는?', '두 벡터에 모두 수직인 벡터', '숫자 하나', '두 벡터의 중간 방향', '`cross(x축, y축)`은 z축입니다.']],
  steps: ['x에는 y와 z만, y에는 z와 x만, z에는 x와 y만 쓴다', '각각 "a의 앞 × b의 뒤 - a의 뒤 × b의 앞"'],
  code: `public static class Vec
{
    public static Vector3 Cross(Vector3 a, Vector3 b)
    {
        //{
        return new Vector3(
            a.Y * b.Z - ⟦a.Z * b.Y⟧,
            a.Z * b.X - ⟦a.X * b.Z⟧,
            ⟦a.X * b.Y⟧ - a.Y * b.X);
        //}
    }
}`,
  tests: [['x × y = z', 'Vec.Cross(Vector3.UnitX, Vector3.UnitY)', 'Vector3.UnitZ'], ['순서를 바꾸면 반대', 'Vec.Cross(Vector3.UnitY, Vector3.UnitX)', '-Vector3.UnitZ'], ['숫자', 'Vec.Cross(new Vector3(1, 2, 3), new Vector3(4, 5, 6))', 'new Vector3(-3, 6, -3)'], ['나란하면 0', 'Vec.Cross(new Vector3(1, 2, 3), new Vector3(2, 4, 6))', 'Vector3.Zero']] }),

d('project-plane', 'dot-cross', 2, '카메라 앞 방향을 지면에 눕히기', '`v`에서 `up` 방향 성분을 빼서 지면과 나란하게 만드세요. `up`의 길이는 1이고, 결과는 정규화하지 않습니다.', {
  warm: [['`up` 방향 성분의 크기를 구하는 계산은?', '내적', '외적', '덧셈', '`dot(v, up)`이 v 안에 든 up 성분의 크기입니다.']],
  steps: ['`v`와 `up`을 내적해 성분의 크기를 구한다', '`up`에 그 크기를 곱해 성분 벡터를 만든다', '`v`에서 뺀다'],
  code: `public static class Vec
{
    public static Vector3 OnPlane(Vector3 v, Vector3 up)
    {
        //{
        float amount = Vector3.⟦Dot⟧(v, up);
        return v ⟦-⟧ ⟦up⟧ * ⟦amount⟧;
        //}
    }
}`,
  unity: '`Vector3.ProjectOnPlane(camera.forward, up)`이 같은 계산을 합니다.',
  tests: [['아래를 보는 카메라', 'Vec.OnPlane(new Vector3(0, -0.6f, 0.8f), Vector3.UnitY)', 'new Vector3(0, 0, 0.8f)'], ['옆에 서 있을 때', 'Vec.OnPlane(new Vector3(-0.6f, 0, 0.8f), Vector3.UnitX)', 'new Vector3(0, 0, 0.8f)'], ['이미 나란함', 'Vec.OnPlane(Vector3.UnitZ, Vector3.UnitY)', 'Vector3.UnitZ'], ['결과는 up과 직각', 'var up = Vector3.Normalize(new Vector3(1, 2, 3)); return Eq(Vector3.Dot(Vec.OnPlane(new Vector3(4, -1, 2), up), up), 0f);']] }),

d('safe-forward', 'dot-cross', 3, '극점에서도 튀지 않는 앞 방향', '카메라 앞 `camForward`를 지면에 눕혀 길이 1로 돌려주세요. 눕힌 결과의 길이가 0.001보다 작으면 대신 `lastForward`를 눕혀 씁니다. `up`의 길이는 1이고, `lastForward`는 `up`과 나란하지 않습니다.', {
  warm: [['카메라가 `up`과 같은 방향을 보면 눕힌 결과는?', '길이가 거의 0', '길이가 1', '`up`과 같음', '남는 성분이 없어 정규화하면 안 됩니다.']],
  steps: ['카메라 앞에서 up 성분을 뺀다', '길이가 너무 작으면 직전 앞 방향으로 같은 계산을 한다', '정규화해 돌려준다'],
  code: `public static class Planet
{
    public static Vector3 GroundForward(Vector3 camForward, Vector3 up, Vector3 lastForward)
    {
        //{
        Vector3 f = camForward - up * ⟦Vector3.Dot(camForward, up)⟧;
        if (f.Length() ⟦< 0.001f⟧)
            f = ⟦lastForward⟧ - up * Vector3.Dot(⟦lastForward⟧, up);
        return Vector3.⟦Normalize⟧(f);
        //}
    }
}`,
  tests: [['보통', 'Planet.GroundForward(new Vector3(0, -0.6f, 0.8f), Vector3.UnitY, Vector3.UnitX)', 'Vector3.UnitZ'], ['바로 위를 볼 때', 'Planet.GroundForward(Vector3.UnitY, Vector3.UnitY, Vector3.UnitX)', 'Vector3.UnitX'], ['바로 아래를 볼 때', 'Planet.GroundForward(-Vector3.UnitY, Vector3.UnitY, new Vector3(0, 0.5f, 0.5f))', 'Vector3.UnitZ'], ['항상 길이 1', 'Planet.GroundForward(new Vector3(3, 9, 1), Vector3.UnitY, Vector3.UnitX).Length()', '1f']] }),

d('camera-move', 'dot-cross', 3, '카메라 기준으로 구 위에서 이동 방향 구하기', '눕힌 앞 방향 `forward`와 `up`(서로 직각, 길이 1)이 있습니다. 입력 `inputX`(오른쪽 +), `inputY`(앞 +)를 이동 방향으로 바꾸세요. 입력이 없으면 영벡터, 있으면 길이 1입니다. 오른쪽은 `Cross(up, forward)`입니다.', {
  warm: [['Unity에서 up이 y축, 앞이 z축일 때 `Cross(up, forward)`는?', '오른쪽(x축)', '왼쪽(-x축)', '아래쪽', '`cross(y, z) = x`입니다. 순서를 바꾸면 왼쪽이 됩니다.']],
  steps: ['up과 forward의 외적으로 오른쪽을 구한다', '앞 × 입력Y + 오른쪽 × 입력X', '영벡터가 아니면 정규화한다'],
  code: `public static class Planet
{
    public static Vector3 MoveDirection(Vector3 forward, Vector3 up, float inputX, float inputY)
    {
        //{
        Vector3 right = Vector3.Cross(⟦up⟧, ⟦forward⟧);
        Vector3 dir = forward * ⟦inputY⟧ + right * ⟦inputX⟧;
        if (dir ⟦==⟧ Vector3.Zero) return Vector3.Zero;
        return Vector3.Normalize(dir);
        //}
    }
}`,
  tests: [['앞', 'Planet.MoveDirection(Vector3.UnitZ, Vector3.UnitY, 0, 1)', 'Vector3.UnitZ'], ['오른쪽', 'Planet.MoveDirection(Vector3.UnitZ, Vector3.UnitY, 1, 0)', 'Vector3.UnitX'], ['대각선 길이', 'Planet.MoveDirection(Vector3.UnitZ, Vector3.UnitY, 1, 1).Length()', '1f'], ['입력 없음', 'Planet.MoveDirection(Vector3.UnitZ, Vector3.UnitY, 0, 0)', 'Vector3.Zero'], ['행성 옆면', 'Planet.MoveDirection(Vector3.UnitZ, Vector3.UnitX, 1, 0)', '-Vector3.UnitY']] }),

/* ---------- 회전과 구 표면 ---------- */
d('yaw', 'rotation', 1, '각도를 방향으로 바꾸기', 'y축으로 `degrees`도 돌았을 때의 앞 방향을 구하세요. 0도는 `(0, 0, 1)`, 90도는 `(1, 0, 0)`입니다.', {
  warm: [['`MathF.Sin`이 받는 단위는?', '라디안', '도', '회전 수', '도에 π/180을 곱해 바꿉니다.']],
  steps: ['도를 라디안으로 바꾼다', 'x에는 sin, z에는 cos을 넣는다'],
  code: `public static class Rot
{
    public static Vector3 YawToForward(float degrees)
    {
        //{
        float rad = degrees * ⟦MathF.PI / 180f⟧;
        return new Vector3(MathF.⟦Sin⟧(rad), 0f, MathF.⟦Cos⟧(rad));
        //}
    }
}`,
  unity: '`Quaternion.Euler(0, degrees, 0) * Vector3.forward`와 같습니다.',
  tests: [['0도', 'Rot.YawToForward(0)', 'new Vector3(0, 0, 1)'], ['90도', 'Rot.YawToForward(90)', 'new Vector3(1, 0, 0)'], ['180도', 'Rot.YawToForward(180)', 'new Vector3(0, 0, -1)'], ['-90도', 'Rot.YawToForward(-90)', 'new Vector3(-1, 0, 0)']] }),

d('rotate-axis', 'rotation', 2, '축을 중심으로 벡터 돌리기', '`v`를 `axis`(길이 1) 둘레로 `degrees`도 돌리세요. `Quaternion.CreateFromAxisAngle`과 `Vector3.Transform`을 씁니다.', {
  warm: [['행성 위에서 캐릭터를 좌우로 돌릴 때의 회전축은?', '캐릭터의 up', '항상 월드 y축', '캐릭터의 앞', '서 있는 곳마다 up이 다릅니다.']],
  steps: ['도를 라디안으로 바꾼다', '축과 각도로 회전을 만든다', '벡터에 회전을 적용한다'],
  code: `public static class Rot
{
    public static Vector3 Around(Vector3 v, Vector3 axis, float degrees)
    {
        //{
        float rad = degrees * MathF.PI / ⟦180f⟧;
        Quaternion q = Quaternion.CreateFromAxisAngle(⟦axis⟧, ⟦rad⟧);
        return Vector3.⟦Transform⟧(v, q);
        //}
    }
}`,
  unity: '`Quaternion.AngleAxis(degrees, axis) * v`입니다. Unity는 각도를 **도**로 받고, 순서도 (각도, 축)입니다.',
  tests: [['y축 90도', 'Rot.Around(Vector3.UnitZ, Vector3.UnitY, 90)', 'Vector3.UnitX'], ['축과 나란하면 그대로', 'Rot.Around(Vector3.UnitY, Vector3.UnitY, 77)', 'Vector3.UnitY'], ['x축 90도', 'Rot.Around(Vector3.UnitY, Vector3.UnitX, 90)', 'Vector3.UnitZ'], ['길이는 그대로', 'Rot.Around(new Vector3(1, 2, 2), Vector3.UnitX, 33).Length()', '3f']] }),

d('snap', 'sphere', 1, '행성 표면에 붙이기', '`pos`를 행성 중심에서 같은 방향으로 `radius`만큼 떨어진 표면 위치로 옮기세요. `pos`는 중심과 다릅니다.', {
  warm: [['반지름 10, 위치 `(12, 0, 0)`, 중심 원점이면 답은?', '`(10, 0, 0)`', '`(2, 0, 0)`', '`(22, 0, 0)`', '방향은 유지하고 거리만 반지름으로 맞춥니다.']],
  steps: ['중심에서 본 방향을 정규화한다', '중심 + 방향 × 반지름'],
  code: `public static class Planet
{
    public static Vector3 Snap(Vector3 center, float radius, Vector3 pos)
    {
        //{
        Vector3 up = Vector3.Normalize(⟦pos - center⟧);
        return ⟦center⟧ + up * ⟦radius⟧;
        //}
    }
}`,
  tests: [['떠 있을 때', 'Planet.Snap(Vector3.Zero, 10, new Vector3(12, 0, 0))', 'new Vector3(10, 0, 0)'], ['파묻혔을 때', 'Planet.Snap(Vector3.Zero, 10, new Vector3(0, -3, 0))', 'new Vector3(0, -10, 0)'], ['중심이 원점이 아님', 'Planet.Snap(new Vector3(1, 1, 1), 2, new Vector3(1, 1, 9))', 'new Vector3(1, 1, 3)']] }),

d('sphere-step', 'sphere', 3, '구 위에서 한 걸음 움직이기', '표면 위의 `pos`에서 `dir` 방향으로 `distance`만큼 움직인 뒤 다시 표면에 붙이세요. `dir`에는 위쪽 성분이 섞여 있을 수 있으니 먼저 눕힙니다. 눕힌 길이가 0.0001보다 작으면 움직이지 않습니다. `distance`는 작은 값입니다.', {
  warm: [['표면에 다시 붙이지 않고 계속 앞으로 가면?', '행성에서 점점 멀어진다', '행성 안으로 파고든다', '제자리를 돈다', '접선은 구 바깥으로 나가는 직선입니다.']],
  steps: ['up을 구한다', '`dir`에서 up 성분을 빼고 길이를 확인한다', '정규화해 거리만큼 움직인다', '방향을 다시 구해 반지름 위치에 놓는다'],
  code: `public static class Planet
{
    public static Vector3 Step(Vector3 center, float radius, Vector3 pos, Vector3 dir, float distance)
    {
        //{
        Vector3 up = Vector3.Normalize(pos - center);
        Vector3 flat = dir - ⟦up * Vector3.Dot(dir, up)⟧;
        if (flat.Length() < 0.0001f) return ⟦pos⟧;
        Vector3 moved = pos + Vector3.Normalize(⟦flat⟧) * ⟦distance⟧;
        return center + Vector3.Normalize(⟦moved - center⟧) * radius;
        //}
    }
}`,
  tests: [['항상 표면 위', 'Planet.Step(Vector3.Zero, 10, new Vector3(0, 10, 0), Vector3.UnitX, 0.5f).Length()', '10f'], ['앞으로 간다', 'Planet.Step(Vector3.Zero, 10, new Vector3(0, 10, 0), Vector3.UnitX, 0.5f).X > 0.4f', 'true'], ['위로만 밀면 제자리', 'Planet.Step(Vector3.Zero, 10, new Vector3(0, 10, 0), Vector3.UnitY, 0.5f)', 'new Vector3(0, 10, 0)'], ['위 성분이 섞여도 같다', 'var p = new Vector3(0, 10, 0); return Eq(Planet.Step(Vector3.Zero, 10, p, new Vector3(1, 3, 0), 0.2f), Planet.Step(Vector3.Zero, 10, p, Vector3.UnitX, 0.2f));'], ['1000걸음 뒤에도 표면', 'var p = new Vector3(0, 10, 0); for (int i = 0; i < 1000; i++) p = Planet.Step(Vector3.Zero, 10, p, new Vector3(1, 0, 0.3f), 0.1f); return Eq(p.Length(), 10f);']] }),

d('sphere-uv', 'sphere', 2, '구 위의 방향을 UV로 바꾸기', '중심에서 본 방향 `dir`(길이 1)을 0~1 좌표로 바꾸세요. `u = atan2(z, x) / 2π + 0.5`, `v = asin(y) / π + 0.5`입니다. 계산 오차로 `y`가 1을 살짝 넘을 수 있으니, `asin`에 넣기 전에 -1~1로 제한하세요.', {
  warm: [['맨 위 `(0, 1, 0)`의 `v`는?', '`1`', '`0`', '`0.5`', 'asin(1) = π/2이므로 0.5 + 0.5 = 1입니다.']],
  steps: ['경도를 `Atan2`로 구해 2π로 나누고 0.5를 더한다', 'y를 -1~1로 제한한다(작은 오차 때문)', '위도를 `Asin`으로 구해 π로 나누고 0.5를 더한다'],
  code: `public static class Planet
{
    public static Vector2 ToUv(Vector3 dir)
    {
        //{
        float u = MathF.Atan2(⟦dir.Z⟧, ⟦dir.X⟧) / (2f * MathF.PI) + 0.5f;
        float y = Math.Clamp(dir.Y, ⟦-1f⟧, 1f);
        float v = MathF.⟦Asin⟧(y) / MathF.PI ⟦+ 0.5f⟧;
        return new Vector2(u, v);
        //}
    }
}`,
  tests: [['+x 방향', 'Planet.ToUv(Vector3.UnitX)', 'new Vector2(0.5f, 0.5f)'], ['+z 방향', 'Planet.ToUv(Vector3.UnitZ)', 'new Vector2(0.75f, 0.5f)'], ['-z 방향', 'Planet.ToUv(-Vector3.UnitZ)', 'new Vector2(0.25f, 0.5f)'], ['맨 위', 'Planet.ToUv(Vector3.UnitY).Y', '1f'], ['1을 살짝 넘은 y', 'Planet.ToUv(new Vector3(0, 1.000001f, 0)).Y', '1f']] }),

d('uv-cell', 'sphere', 2, 'UV를 칸 번호로 바꾸기', '0~1 범위의 `u`, `v`를 가로 `w`칸, 세로 `h`칸 배열의 번호로 바꾸세요. 번호는 `y * w + x`입니다. `u = 1`은 한 바퀴 돌아 0번 칸, `v = 1`은 마지막 줄입니다.', {
  warm: [['가로 64칸에서 세로 2번 줄, 가로 3번 칸의 번호는?', '`131`', '`67`', '`194`', '2 × 64 + 3 = 131입니다.']],
  steps: ['`u * w`를 정수로 바꾸고 `w`로 나눈 나머지를 구한다', '`v * h`를 정수로 바꾸고 `h - 1`을 넘지 않게 한다', '줄 번호 × 가로 칸 수 + 칸 번호'],
  code: `public static class Grid
{
    public static int CellIndex(float u, float v, int w, int h)
    {
        //{
        int x = (int)(u * w) ⟦% w⟧;
        int y = Math.⟦Min⟧((int)(v * h), ⟦h - 1⟧);
        return ⟦y * w⟧ + x;
        //}
    }
}`,
  tests: [['처음', 'Grid.CellIndex(0, 0, 64, 32)', '0'], ['가운데', 'Grid.CellIndex(0.5f, 0.5f, 64, 32)', '16 * 64 + 32'], ['u가 1', 'Grid.CellIndex(1f, 0, 64, 32)', '0'], ['v가 1', 'Grid.CellIndex(0, 1f, 64, 32)', '31 * 64']] }),

d('paint', 'sphere', 2, '정화 기록: 처음 칠할 때만 세기', '`Paint(i)`는 `i`번 칸을 정화합니다. 처음이면 `true`, 이미 정화됐으면 `false`를 돌려주세요. `Ratio`는 정화된 비율(0~1)입니다. 칸을 매번 전부 세지 마세요.', {
  warm: [['같은 칸을 두 번 지나가면 정화된 칸 수는?', '1만 늘어난다', '2가 늘어난다', '늘지 않는다', '처음 바뀔 때만 셉니다.']],
  steps: ['이미 정화됐으면 `false`', '정화로 바꾸고 개수를 1 늘린 뒤 `true`', '비율은 개수 ÷ 전체, 정수 나눗셈에 주의'],
  code: `public class CleanMap
{
    private readonly bool[] cleaned;
    private int count;

    public CleanMap(int cells) { cleaned = new bool[cells]; }

    public float Ratio => ⟦(float)⟧count / cleaned.Length;

    public bool Paint(int i)
    {
        //{
        if (cleaned[i]) return ⟦false⟧;
        cleaned[i] = ⟦true⟧;
        ⟦count++⟧;
        return true;
        //}
    }
}`,
  tests: [['처음 칠하기', 'return Eq(new CleanMap(4).Paint(2), true);'], ['두 번째는 false', 'var m = new CleanMap(4); m.Paint(2); return Eq(m.Paint(2), false);'], ['비율', 'var m = new CleanMap(4); m.Paint(0); return Eq(m.Ratio, 0.25f);'], ['중복은 세지 않음', 'var m = new CleanMap(4); m.Paint(0); m.Paint(0); m.Paint(1); return Eq(m.Ratio, 0.5f);']] }),

d('weighted-ratio', 'sphere', 3, '극점이 과하게 계산되지 않는 정화율', '가로 `w`칸, 세로 `h`칸의 `cleaned`에서 실제 넓이를 반영한 정화율을 구하세요. `x`번 칸, `y`번 줄의 배열 번호는 `y * w + x`입니다. `y`번 줄의 위도는 `((y + 0.5) / h - 0.5) * π`이고, 칸마다 그 위도의 cos을 무게로 씁니다.', {
  warm: [['극점에 가까운 줄의 무게는?', '작다', '크다', '적도와 같다', '실제로 좁은 칸이라 조금만 셉니다.']],
  steps: ['줄마다 위도와 무게를 구한다', '칸마다 전체 무게에 더하고, 정화됐으면 정화 무게에도 더한다', '정화 무게 ÷ 전체 무게'],
  code: `public static class Grid
{
    public static float CleanRatio(bool[] cleaned, int w, int h)
    {
        //{
        float total = 0f, done = 0f;
        for (int y = 0; y < h; y++)
        {
            float lat = ((y + ⟦0.5f⟧) / h - 0.5f) * MathF.PI;
            float weight = MathF.⟦Cos⟧(lat);
            for (int x = 0; x < w; x++)
            {
                total += ⟦weight⟧;
                if (cleaned[⟦y * w + x⟧]) done += weight;
            }
        }
        return ⟦done / total⟧;
        //}
    }
}`,
  tests: [['모두 정화', 'var c = new bool[8]; Array.Fill(c, true); return Eq(Grid.CleanRatio(c, 2, 4), 1f);'], ['정화 없음', 'return Eq(Grid.CleanRatio(new bool[8], 2, 4), 0f);'], ['극점 줄은 적게', 'var c = new bool[8]; c[0] = c[1] = true; return Eq(Grid.CleanRatio(c, 2, 4), 0.1464f);'], ['적도 줄은 많이', 'var c = new bool[8]; c[2] = c[3] = true; return Eq(Grid.CleanRatio(c, 2, 4), 0.3536f);']] }),

/* ---------- 보간 ---------- */
d('lerp', 'interp', 1, 'Lerp 직접 만들기', '`t`가 0이면 `a`, 1이면 `b`가 되는 보간을 만드세요. `t`가 0~1을 벗어나면 끝값으로 막습니다.', {
  warm: [['`Lerp(10, 20, 0.5)`는?', '`15`', '`5`', '`0.5`', '가운데입니다.']],
  steps: ['`t`를 0~1로 제한한다', 'a에서 b까지의 차이에 `t`를 곱해 a에 더한다'],
  code: `public static class Ease
{
    public static float Lerp(float a, float b, float t)
    {
        //{
        t = Math.⟦Clamp⟧(t, 0f, 1f);
        return a + ⟦(b - a)⟧ * ⟦t⟧;
        //}
    }
}`,
  tests: [['가운데', 'Ease.Lerp(10, 20, 0.5f)', '15f'], ['처음', 'Ease.Lerp(10, 20, 0)', '10f'], ['거꾸로', 'Ease.Lerp(20, 10, 0.25f)', '17.5f'], ['넘으면 막기', 'Ease.Lerp(0, 10, 1.5f)', '10f']] }),

d('inverse-lerp', 'interp', 1, '지금 값이 어디쯤인지 0~1로', '`value`가 `a`에서 `b` 사이의 어디쯤인지 0~1로 돌려주세요. 벗어나면 막고, `a`와 `b`가 같으면 0입니다.', {
  warm: [['0~120에서 30은?', '`0.25`', '`4`', '`30`', '30 ÷ 120입니다.']],
  steps: ['`a`와 `b`가 같으면 0 (0으로 나누기 방지)', '(value - a) ÷ (b - a)', '0~1로 제한한다'],
  code: `public static class Ease
{
    public static float InverseLerp(float a, float b, float value)
    {
        //{
        if (a ⟦==⟧ b) return 0f;
        float t = (value ⟦- a⟧) / ⟦(b - a)⟧;
        return Math.Clamp(t, ⟦0f⟧, ⟦1f⟧);
        //}
    }
}`,
  tests: [['4분의 1', 'Ease.InverseLerp(0, 120, 30)', '0.25f'], ['0에서 시작하지 않음', 'Ease.InverseLerp(10, 20, 15)', '0.5f'], ['벗어남', 'Ease.InverseLerp(10, 20, 5)', '0f'], ['a와 b가 같음', 'Ease.InverseLerp(3, 3, 3)', '0f']] }),

d('smoothstep', 'interp', 2, 'smoothstep 직접 만들기', '`x`가 `lo` 이하면 0, `hi` 이상이면 1, 사이는 `t² × (3 - 2t)`로 부드럽게 이어지게 하세요. `lo`는 `hi`보다 작습니다.', {
  warm: [['smoothstep의 양 끝은 왜 부드러운가요?', '끝에서 기울기가 0이라서', '값이 정수라서', '더 느려서', '갑자기 시작하거나 멈추지 않습니다.']],
  steps: ['(x - lo) ÷ (hi - lo)를 0~1로 제한해 t를 구한다', 't × t × (3 - 2 × t)'],
  code: `public static class Ease
{
    public static float SmoothStep(float lo, float hi, float x)
    {
        //{
        float t = Math.Clamp(⟦(x - lo)⟧ / (hi - lo), 0f, 1f);
        return ⟦t * t⟧ * (⟦3f⟧ - ⟦2f⟧ * t);
        //}
    }
}`,
  unity: 'HLSL의 `smoothstep(lo, hi, x)`와 같은 순서입니다. Unity C#의 `Mathf.SmoothStep(from, to, t)`은 뜻이 다릅니다. 결과가 from과 to 사이의 값입니다.',
  tests: [['가운데', 'Ease.SmoothStep(0, 1, 0.5f)', '0.5f'], ['4분의 1', 'Ease.SmoothStep(0, 1, 0.25f)', '0.15625f'], ['아래', 'Ease.SmoothStep(2, 4, 1)', '0f'], ['위', 'Ease.SmoothStep(2, 4, 9)', '1f']] }),

d('ease-out', 'interp', 1, '빠르게 시작해 천천히 멈추기', 'ease-out 곡선 `1 - (1 - t)²`를 만드세요. `t`는 0~1로 제한합니다.', {
  warm: [['`t = 0.5`일 때 값은?', '`0.75`', '`0.25`', '`0.5`', '1 - 0.25 = 0.75입니다.']],
  steps: ['`t`를 제한한다', '남은 양 `1 - t`를 구한다', '1에서 남은 양의 제곱을 뺀다'],
  code: `public static class Ease
{
    public static float Out(float t)
    {
        //{
        t = Math.Clamp(t, 0f, 1f);
        float left = ⟦1f - t⟧;
        return 1f - ⟦left * left⟧;
        //}
    }
}`,
  tests: [['처음', 'Ease.Out(0)', '0f'], ['절반', 'Ease.Out(0.5f)', '0.75f'], ['끝', 'Ease.Out(1)', '1f'], ['넘음', 'Ease.Out(2)', '1f']] }),

d('damp', 'interp', 3, '프레임 수와 상관없이 부드럽게 따라가기', '`current`가 `target`을 부드럽게 따라가게 하세요. 섞는 비율은 `1 - exp(-sharpness * dt)`입니다. 60fps로 1초와 30fps로 1초의 결과가 같아야 합니다.', {
  warm: [['매 프레임 `Lerp(현재, 목표, 0.1f)`를 쓰면?', '프레임이 많을수록 빨리 붙는다', '항상 같은 속도다', '움직이지 않는다', '같은 1초라도 곱해지는 횟수가 다릅니다.']],
  steps: ['비율을 `MathF.Exp`로 구한다', '현재에서 목표까지의 차이에 비율을 곱해 더한다'],
  code: `public static class Ease
{
    public static float Damp(float current, float target, float sharpness, float dt)
    {
        //{
        float t = ⟦1f⟧ - MathF.⟦Exp⟧(⟦-sharpness⟧ * ⟦dt⟧);
        return current + ⟦(target - current)⟧ * t;
        //}
    }
}`,
  tests: [['시간이 0이면 그대로', 'Ease.Damp(3, 10, 5, 0)', '3f'], ['오래 지나면 도착', 'Ease.Damp(3, 10, 5, 100)', '10f'], ['60fps와 30fps가 같다', 'float a = 0, b = 0; for (int i = 0; i < 60; i++) a = Ease.Damp(a, 10, 3, 1f / 60); for (int i = 0; i < 30; i++) b = Ease.Damp(b, 10, 3, 1f / 30); return Eq(a, b);'], ['1초 뒤 값', 'float a = 0; for (int i = 0; i < 60; i++) a = Ease.Damp(a, 1, 1, 1f / 60); return Eq(a, 0.6321f);']] }),

/* ---------- 셰이더 계산 ---------- */
d('mix-color', 'shader', 1, '오염색과 정화색 섞기', '`mask`가 0이면 `dirty`, 1이면 `clean`이 되게 섞으세요. `mask`는 0~1로 제한합니다. 색은 `Vector3`(R, G, B)입니다.', {
  warm: [['HLSL로 쓰면?', '`lerp(dirty, clean, saturate(mask))`', '`dirty * clean`', '`step(dirty, clean)`', '정화 셰이더의 핵심 한 줄입니다.']],
  steps: ['`mask`를 0~1로 제한한다', '오염색 + (정화색 - 오염색) × mask'],
  code: `public static class Shade
{
    public static Vector3 Mix(Vector3 dirty, Vector3 clean, float mask)
    {
        //{
        mask = Math.Clamp(mask, 0f, 1f);
        return ⟦dirty⟧ + (⟦clean - dirty⟧) * ⟦mask⟧;
        //}
    }
}`,
  unity: 'HLSL: `float3 c = lerp(dirty, clean, saturate(mask));`',
  tests: [['오염', 'Shade.Mix(new Vector3(0.4f, 0, 0.4f), new Vector3(0, 1, 0), 0)', 'new Vector3(0.4f, 0, 0.4f)'], ['정화', 'Shade.Mix(new Vector3(0.4f, 0, 0.4f), new Vector3(0, 1, 0), 1)', 'new Vector3(0, 1, 0)'], ['중간', 'Shade.Mix(new Vector3(0.4f, 0, 0.4f), new Vector3(0, 1, 0), 0.5f)', 'new Vector3(0.2f, 0.5f, 0.2f)'], ['넘친 mask', 'Shade.Mix(Vector3.Zero, Vector3.One, 3)', 'Vector3.One']] }),

d('lambert', 'shader', 1, '빛을 받는 정도 구하기', '노멀 `normal`과 표면에서 빛을 향하는 방향 `toLight`(둘 다 길이 1)로 0~1 밝기를 구하세요. 빛 반대쪽은 0입니다.', {
  warm: [['빛이 정면으로 비추면 밝기는?', '`1`', '`0`', '`-1`', '두 방향이 같으니 내적이 1입니다.']],
  steps: ['두 방향을 내적한다', '음수면 0으로 막는다'],
  code: `public static class Shade
{
    public static float Lambert(Vector3 normal, Vector3 toLight)
    {
        //{
        return MathF.⟦Max⟧(⟦0f⟧, Vector3.⟦Dot⟧(normal, toLight));
        //}
    }
}`,
  unity: 'HLSL: `float ndl = saturate(dot(normalize(i.normalWS), lightDir));`',
  tests: [['정면', 'Shade.Lambert(Vector3.UnitY, Vector3.UnitY)', '1f'], ['60도', 'Shade.Lambert(Vector3.UnitY, new Vector3(0.8660254f, 0.5f, 0))', '0.5f'], ['반대쪽', 'Shade.Lambert(Vector3.UnitY, -Vector3.UnitY)', '0f'], ['옆', 'Shade.Lambert(Vector3.UnitY, Vector3.UnitX)', '0f']] }),

d('toon', 'shader', 2, '카툰 명암: 밝기를 단계로 끊기', '0~1 밝기 `light`를 같은 폭의 `steps`개 구간으로 나눠 단계로 끊으세요. 3단계라면 결과는 0, 0.5, 1 중 하나입니다. `steps`는 2 이상입니다.', {
  warm: [['3단계에서 밝기 0.5는 몇 번째 단계인가요? (0부터)', '`1`', '`0`', '`2`', '0.5 × 3 = 1.5 → 1번입니다.']],
  steps: ['`light × steps`의 소수를 버려 단계 번호를 구한다', '밝기가 1일 때 번호가 넘치지 않게 `steps - 1`로 막는다', '번호를 `steps - 1`로 나눈다'],
  code: `public static class Shade
{
    public static float Toon(float light, int steps)
    {
        //{
        float level = MathF.⟦Floor⟧(light * ⟦steps⟧);
        level = MathF.Min(level, ⟦steps - 1⟧);
        return level / ⟦(steps - 1)⟧;
        //}
    }
}`,
  unity: 'HLSL도 `floor`, `min`으로 똑같이 씁니다. 경계를 살짝 부드럽게 하려면 `smoothstep`을 좁은 범위로 씁니다.',
  tests: [['어두움', 'Shade.Toon(0.2f, 3)', '0f'], ['중간', 'Shade.Toon(0.5f, 3)', '0.5f'], ['밝음', 'Shade.Toon(0.9f, 3)', '1f'], ['정확히 1', 'Shade.Toon(1f, 3)', '1f'], ['두 단계', 'Shade.Toon(0.4f, 2)', '0f']] }),

d('edge-glow', 'shader', 2, '정화 경계만 빛나게', '`mask`가 0.5일 때 1, 0이나 1일 때 0이 되는 빛의 세기를 구하세요. 식은 `mask × (1 - mask) × 4`입니다. `mask`는 0~1로 제한합니다.', {
  warm: [['4를 곱하는 이유는?', '가운데 값 0.25를 1로 만들려고', '네 방향이라서', '색이 네 개라서', '0.5 × 0.5 = 0.25입니다.']],
  steps: ['`mask`를 제한한다', '`mask`와 `1 - mask`를 곱하고 4를 곱한다'],
  code: `public static class Shade
{
    public static float EdgeGlow(float mask)
    {
        //{
        mask = Math.⟦Clamp⟧(mask, 0f, 1f);
        return mask * ⟦(1f - mask)⟧ * ⟦4f⟧;
        //}
    }
}`,
  unity: 'HLSL: `color += glowColor * mask * (1 - mask) * 4;` 더 가늘게 하려면 `pow(…, 4)`를 씌워 보세요.',
  tests: [['가운데', 'Shade.EdgeGlow(0.5f)', '1f'], ['오염 쪽', 'Shade.EdgeGlow(0)', '0f'], ['정화 쪽', 'Shade.EdgeGlow(1)', '0f'], ['4분의 1', 'Shade.EdgeGlow(0.25f)', '0.75f'], ['넘친 값', 'Shade.EdgeGlow(2)', '0f']] }),

d('rim', 'shader', 2, '테두리 빛(림 라이트)', '노멀 `normal`과 표면에서 카메라를 향하는 방향 `toCamera`(둘 다 길이 1)로 테두리 빛을 구하세요. 식은 `(1 - 제한한 내적)^power`입니다.', {
  warm: [['카메라를 정면으로 보는 면의 림 라이트는?', '`0`', '`1`', '`power`', '내적이 1이라 1 - 1 = 0입니다. 비스듬할수록 밝아집니다.']],
  steps: ['내적을 0~1로 제한한다', '1에서 뺀다', '`power`만큼 거듭제곱한다'],
  code: `public static class Shade
{
    public static float Rim(Vector3 normal, Vector3 toCamera, float power)
    {
        //{
        float facing = Math.Clamp(Vector3.Dot(⟦normal⟧, ⟦toCamera⟧), 0f, 1f);
        return MathF.⟦Pow⟧(⟦1f - facing⟧, ⟦power⟧);
        //}
    }
}`,
  tests: [['정면', 'Shade.Rim(Vector3.UnitZ, Vector3.UnitZ, 2)', '0f'], ['가장자리', 'Shade.Rim(Vector3.UnitX, Vector3.UnitZ, 2)', '1f'], ['60도', 'Shade.Rim(Vector3.UnitZ, new Vector3(0.8660254f, 0, 0.5f), 2)', '0.25f'], ['뒷면도 1을 넘지 않는다', 'Shade.Rim(-Vector3.UnitZ, Vector3.UnitZ, 3)', '1f']] }),

/* ---------- 대량 전투와 성능 ---------- */
d('circle-hit', 'perf', 1, '원형 범위 공격에 맞았나?', '`center`에서 반지름 `radius` 안에 있는 적의 수를 돌려주세요. 경계도 맞은 것입니다. 제곱근 없이 풉니다.', {
  warm: [['반지름 3을 제곱 거리와 비교할 때 오른쪽 값은?', '`9`', '`3`', '`6`', '양쪽 모두 제곱해야 합니다.']],
  steps: ['반지름의 제곱을 한 번 구한다', '적마다 제곱 거리와 비교한다', '작거나 같으면 센다'],
  code: `public static class Hit
{
    public static int CountInCircle(Vector2 center, float radius, Vector2[] enemies)
    {
        //{
        float r2 = ⟦radius * radius⟧;
        int hit = 0;
        foreach (Vector2 e in enemies)
        {
            if ((e - center).⟦LengthSquared⟧() ⟦<=⟧ r2) ⟦hit++⟧;
        }
        return hit;
        //}
    }
}`,
  tests: [['섞여 있음', 'Hit.CountInCircle(Vector2.Zero, 3, new[] { new Vector2(1, 1), new Vector2(5, 0), new Vector2(0, -2) })', '2'], ['경계 포함', 'Hit.CountInCircle(Vector2.Zero, 3, new[] { new Vector2(3, 0) })', '1'], ['적 없음', 'Hit.CountInCircle(Vector2.Zero, 3, new Vector2[0])', '0'], ['중심이 다름', 'Hit.CountInCircle(new Vector2(10, 10), 1, new[] { Vector2.Zero, new Vector2(10, 9.5f) })', '1']] }),

d('grid-cell', 'perf', 1, '위치를 칸 좌표로 바꾸기', '위치 `p`가 크기 `size`인 격자의 어느 칸에 있는지 구하세요. 음수 위치도 맞아야 합니다.', {
  warm: [['칸 크기 2일 때 x = -0.5는 몇 번 칸?', '`-1`', '`0`', '`1`', '`(int)`는 0 쪽으로 버려서 0이 됩니다. 그러면 0번 칸이 두 배로 커집니다.']],
  steps: ['위치를 칸 크기로 나눈다', '`Floor`로 아래쪽 정수를 구한다', '`int`로 바꾼다'],
  code: `public static class Grid
{
    public static (int x, int y) CellOf(Vector2 p, float size)
    {
        //{
        int x = (int)MathF.⟦Floor⟧(p.X ⟦/ size⟧);
        int y = (int)⟦MathF.Floor(p.Y / size)⟧;
        return (x, y);
        //}
    }
}`,
  tests: [['양수', 'Grid.CellOf(new Vector2(5, 3), 2)', '(2, 1)'], ['음수', 'Grid.CellOf(new Vector2(-0.5f, -3), 2)', '(-1, -2)'], ['경계', 'Grid.CellOf(new Vector2(4, 0), 2)', '(2, 0)']] }),

d('grid-build', 'perf', 2, '적을 칸별로 나눠 담기', '적의 칸 좌표 목록 `cells`를 받아, 칸마다 적 번호 목록을 담은 `Dictionary`를 만드세요. 적 번호는 `cells`의 순서(0부터)이고, 각 목록에는 작은 번호부터 담습니다.', {
  warm: [['처음 나온 칸이라면 무엇을 해야 하나요?', '새 목록을 만들어 넣는다', '건너뛴다', '예외를 던진다', '목록이 없으면 번호를 담을 곳이 없습니다.']],
  steps: ['빈 `Dictionary`를 만든다', '적마다 칸의 목록을 찾는다', '없으면 새로 만들어 넣는다', '목록에 번호를 추가한다'],
  code: `public static class Grid
{
    public static Dictionary<(int, int), List<int>> Build((int, int)[] cells)
    {
        //{
        var map = new Dictionary<(int, int), List<int>>();
        for (int i = 0; i < cells.Length; i++)
        {
            if (⟦!⟧map.TryGetValue(cells[i], out List<int> list))
            {
                list = ⟦new List<int>()⟧;
                map[⟦cells[i]⟧] = list;
            }
            list.⟦Add⟧(i);
        }
        return map;
        //}
    }
}`,
  unity: '매 프레임 새로 만들면 쓰레기가 많이 생깁니다. 실제로는 목록을 `Clear()`해 다시 씁니다.',
  tests: [['같은 칸', 'var m = Grid.Build(new[] { (0, 0), (1, 0), (0, 0) }); return Eq(m[(0, 0)], new List<int> { 0, 2 });'], ['칸 개수', 'return Eq(Grid.Build(new[] { (0, 0), (1, 0), (0, 0) }).Count, 2);'], ['음수 칸', 'return Eq(Grid.Build(new[] { (-1, -2) })[(-1, -2)], new List<int> { 0 });'], ['적 없음', 'return Eq(Grid.Build(new (int, int)[0]).Count, 0);']] }),

d('grid-near', 'perf', 3, '내 칸과 둘레 8칸만 살펴보기', '칸 `(cx, cy)`와 둘레 8칸에 있는 적의 수를 구하세요. `counts`에는 적이 있는 칸만 들어 있습니다.', {
  warm: [['살펴볼 칸은 모두 몇 개?', '`9`', '`8`', '`4`', '가로 3 × 세로 3입니다.']],
  steps: ['세로 -1~1, 가로 -1~1을 두 번 돈다', '이웃 칸의 좌표를 만든다', '있으면 수를 더한다'],
  code: `public static class Grid
{
    public static int CountNear(Dictionary<(int, int), int> counts, int cx, int cy)
    {
        //{
        int total = 0;
        for (int dy = ⟦-1⟧; dy ⟦<= 1⟧; dy++)
        for (int dx = -1; dx <= 1; dx++)
        {
            if (counts.⟦TryGetValue⟧((cx ⟦+ dx⟧, cy ⟦+ dy⟧), out int n))
                total += n;
        }
        return total;
        //}
    }
}`,
  tests: [['둘레 포함', 'var c = new Dictionary<(int, int), int> { [(0, 0)] = 2, [(1, 1)] = 3, [(-1, 0)] = 1 }; return Eq(Grid.CountNear(c, 0, 0), 6);'], ['먼 칸 제외', 'var c = new Dictionary<(int, int), int> { [(2, 0)] = 9, [(0, 1)] = 1 }; return Eq(Grid.CountNear(c, 0, 0), 1);'], ['음수 칸', 'var c = new Dictionary<(int, int), int> { [(-5, -5)] = 4 }; return Eq(Grid.CountNear(c, -4, -6), 4);'], ['비어 있음', 'return Eq(Grid.CountNear(new Dictionary<(int, int), int>(), 0, 0), 0);']] }),

d('distance-tier', 'perf', 1, '거리에 따라 계산 줄이기', '플레이어와의 제곱 거리 `sq`를 보고, 40m 이하면 `Full`, 100m 이하면 `Reduced`, 더 멀면 `DataOnly`를 돌려주세요.', {
  warm: [['40m와 비교할 제곱 값은?', '`1600`', '`80`', '`400`', '40 × 40입니다.']],
  steps: ['가까운 것부터 검사한다', '제곱끼리 비교한다'],
  code: `public enum Tier { Full, Reduced, DataOnly }

public static class Lod
{
    public static Tier TierOf(float sq)
    {
        //{
        if (sq <= ⟦40f * 40f⟧) return Tier.Full;
        if (sq <= ⟦100f * 100f⟧) return ⟦Tier.Reduced⟧;
        return ⟦Tier.DataOnly⟧;
        //}
    }
}`,
  tests: [['가까움', 'Lod.TierOf(100f)', 'Tier.Full'], ['정확히 40m', 'Lod.TierOf(1600f)', 'Tier.Full'], ['70m', 'Lod.TierOf(4900f)', 'Tier.Reduced'], ['150m', 'Lod.TierOf(22500f)', 'Tier.DataOnly']] }),

d('frame-stats', 'perf', 2, '평균과 가장 느린 1%', '프레임 시간(ms) 목록에서 평균과 가장 느린 1%의 평균을 구하세요. 1%의 개수는 올림이고 최소 1개입니다. 원본 배열의 순서를 바꾸면 안 되고, 배열은 비어 있지 않습니다.', {
  warm: [['프레임 250개의 1%는 몇 개? (올림)', '`3`', '`2`', '`25`', '2.5를 올려 3개입니다.']],
  steps: ['평균을 구한다', '배열을 복사해 정렬한다', '1% 개수를 `(n + 99) / 100`으로 구한다', '정렬한 배열의 뒤쪽에서 그만큼 평균을 낸다'],
  code: `public static class Perf
{
    public static (float avg, float worst) Stats(float[] ms)
    {
        //{
        float sum = 0f;
        foreach (float m in ms) sum += m;

        float[] sorted = (float[])ms.⟦Clone⟧();
        Array.⟦Sort⟧(sorted);
        int count = (ms.Length + ⟦99⟧) / 100;
        float slow = 0f;
        for (int i = 0; i < count; i++)
            slow += sorted[sorted.Length - 1 ⟦- i⟧];
        return (sum / ⟦ms.Length⟧, slow / ⟦count⟧);
        //}
    }
}`,
  tests: [['평균', 'Perf.Stats(new float[] { 10, 20, 30 }).avg', '20f'], ['최소 1개', 'Perf.Stats(new float[] { 10, 50, 30 }).worst', '50f'], ['200개면 2개', 'var a = new float[200]; Array.Fill(a, 10f); a[3] = 100f; a[90] = 50f; return Eq(Perf.Stats(a).worst, 75f);'], ['250개면 3개', 'var a = new float[250]; Array.Fill(a, 10f); a[0] = 100f; a[1] = 40f; return Eq(Perf.Stats(a).worst, 50f);'], ['원본 유지', 'var a = new float[] { 30, 10, 20 }; Perf.Stats(a); return Eq(a[0], 30f);']] }),

d('chain-burst', 'perf', 3, '언 적의 연쇄 폭발', '`start`번 적을 터뜨리면 거리가 `radius` 이하인 다른 적도 이어서 터집니다(경계 포함). 터진 적의 총수를 구하세요. 같은 적은 한 번만 터집니다. 재귀 없이 `Queue`로 풉니다.', {
  warm: [['"이미 터짐"을 언제 표시해야 안전한가요?', '큐에 넣을 때', '큐에서 꺼낸 뒤 한참 뒤', '표시하지 않아도 된다', '넣을 때 표시하지 않으면 같은 적이 여러 번 들어갑니다.']],
  steps: ['시작 적을 표시하고 큐에 넣는다', '하나를 꺼내고 개수를 센다', '아직 안 터졌고 범위 안인 적을 표시하고 큐에 넣는다', '큐가 빌 때까지 반복한다'],
  code: `public static class Chain
{
    public static int Burst(Vector2[] frozen, int start, float radius)
    {
        //{
        var done = new bool[frozen.Length];
        var queue = new Queue<int>();
        done[start] = ⟦true⟧;
        queue.Enqueue(start);
        int count = 0;
        while (queue.Count ⟦> 0⟧)
        {
            int cur = queue.⟦Dequeue⟧();
            count++;
            for (int i = 0; i < frozen.Length; i++)
            {
                if (⟦done[i]⟧) continue;
                if ((frozen[i] - frozen[cur]).LengthSquared() > radius * radius) ⟦continue⟧;
                done[i] = true;
                queue.⟦Enqueue⟧(i);
            }
        }
        return count;
        //}
    }
}`,
  tests: [['줄줄이 이어짐', 'Chain.Burst(new[] { new Vector2(0, 0), new Vector2(2, 0), new Vector2(4, 0), new Vector2(6, 0) }, 0, 2)', '4'], ['끊긴 무리', 'Chain.Burst(new[] { new Vector2(0, 0), new Vector2(2, 0), new Vector2(9, 0) }, 0, 3)', '2'], ['혼자', 'Chain.Burst(new[] { Vector2.Zero }, 0, 5)', '1'], ['가운데에서 시작', 'Chain.Burst(new[] { new Vector2(0, 0), new Vector2(1, 0), new Vector2(2, 0) }, 1, 1)', '3']] }),
];
