'use strict';
/* 중간 단계 문제: 트랙 10(디자인 패턴) 실전 문제로 가는 다리. 형식은 drills.js와 같고, bridge에 목표 실전 문제 id를 적습니다. */
const d = (id, unit, level, title, task, o) => ({ id, unit, level, title, task, ...o });
/* 예외가 나야 통과하는 테스트 본문 */
const mustThrow = (type, setup, act) => `${setup} try { ${act} return "예외가 나지 않았습니다"; } catch (${type}) { return null; }`;

const FSM_EXTRA = `class LogState : IState
{
    readonly string name; readonly List<string> log; readonly Fsm fsm;
    public LogState(string name, List<string> log, Fsm fsm) { this.name = name; this.log = log; this.fsm = fsm; }
    public void Enter() { log.Add(name + ".Enter@" + fsm.Current); }
    public void Exit() { log.Add(name + ".Exit@" + fsm.Current); }
}
static class FsmTest
{
    // Idle, Move, Attack만 등록한다. Stunned는 전이표에는 있지만 등록하지 않는다.
    public static Fsm Make(List<string> log)
    {
        var f = new Fsm();
        f.AddState(CharState.Idle, new LogState("Idle", log, f));
        f.AddState(CharState.Move, new LogState("Move", log, f));
        f.AddState(CharState.Attack, new LogState("Attack", log, f));
        f.Allow(CharState.Idle, CharState.Move);
        f.Allow(CharState.Move, CharState.Attack);
        f.Allow(CharState.Attack, CharState.Attack);
        f.Allow(CharState.Idle, CharState.Stunned);
        return f;
    }
}`;

module.exports = [
/* ---------- 상태 기계 ---------- */
d('b10-transition-table', 'design', 2, '전이 표: 어느 상태에서 어느 상태로 갈 수 있나', '상태 기계의 "전이"는 한 상태에서 다른 상태로 바뀌는 것입니다. 허용된 전이를 기억하는 `TransitionTable`을 완성하세요. `Allow(from, to)`는 `from`에서 `to`로 가는 전이를 허용합니다. 같은 전이를 두 번 허용해도 예외가 없어야 합니다. `CanGo(from, to)`는 그 전이가 허용되어 있을 때만 `true`입니다. 방향을 구분하므로 Idle→Move를 허용해도 Move→Idle은 따로 허용해야 합니다. 같은 상태로 가는 전이(Attack→Attack)도 따로 허용해야만 `true`입니다.', {
  bridge: 't10-impl-state-character-fsm',
  warm: [['허용된 전이를 `List`에 담고 `CanGo`에서 처음부터 훑는 방법과 `HashSet`에 담는 방법의 차이는?', '`HashSet`은 전이 수가 늘어도 찾는 시간이 거의 같다', '`List`만 방향을 구분할 수 있다', '`HashSet`에는 쌍을 넣을 수 없다', '`HashSet`은 해시로 바로 찾습니다. `(from, to)` 쌍(튜플)도 값으로 비교되므로 그대로 넣을 수 있습니다.']],
  steps: ['`Allow`: `(from, to)` 쌍을 집합에 넣는다', '`CanGo`: 같은 순서의 쌍이 집합에 있는지 본다'],
  code: `public enum CharState { Idle, Move, Attack, Stunned }

public class TransitionTable
{
    private readonly HashSet<(CharState, CharState)> allowed = new HashSet<(CharState, CharState)>();

    public void Allow(CharState from, CharState to)
    {
        //{
        allowed.⟦Add⟧((from, to));
        //}
    }

    public bool CanGo(CharState from, CharState to)
    {
        //{
        return allowed.⟦Contains⟧((⟦from, to⟧));
        //}
    }
}`,
  tests: [
    ['허용한 전이', 'var t = new TransitionTable(); t.Allow(CharState.Idle, CharState.Move); return Eq(t.CanGo(CharState.Idle, CharState.Move), true);'],
    ['반대 방향은 따로 허용해야 한다', 'var t = new TransitionTable(); t.Allow(CharState.Idle, CharState.Move); return Eq(t.CanGo(CharState.Move, CharState.Idle), false);'],
    ['허용하지 않은 전이', 'var t = new TransitionTable(); t.Allow(CharState.Idle, CharState.Move); t.Allow(CharState.Move, CharState.Attack); return Eq(t.CanGo(CharState.Idle, CharState.Attack) || t.CanGo(CharState.Stunned, CharState.Idle), false);'],
    ['같은 상태로 가는 전이도 허용해야만', 'var t = new TransitionTable(); t.Allow(CharState.Idle, CharState.Attack); bool before = t.CanGo(CharState.Attack, CharState.Attack); t.Allow(CharState.Attack, CharState.Attack); return Eq(!before && t.CanGo(CharState.Attack, CharState.Attack), true);'],
    ['두 번 허용해도 된다', 'var t = new TransitionTable(); t.Allow(CharState.Idle, CharState.Move); t.Allow(CharState.Idle, CharState.Move); return Eq(t.CanGo(CharState.Idle, CharState.Move), true);'],
  ] }),

d('b10-fsm-enter-exit', 'design', 3, '상태 기계: 전이할 때 Exit 다음에 Enter 부르기', '상태 객체(`IState`)를 갈아 끼우는 `Fsm`의 `Start`와 `Request`를 완성하세요. `AddState`와 `Allow`는 완성되어 있습니다.\n\n`Start(initial)`은 `Current`를 `initial`로 정하고 그 상태의 `Enter`를 한 번 부릅니다. `initial`은 등록된 상태만 들어옵니다.\n\n`Request(to)`는 `to`가 `AddState`로 등록된 상태이고, 지금 상태에서 `to`로 가는 전이가 `Allow`로 허용되어 있을 때만 전이하고 `true`를 돌려줍니다. 전이는 이 순서입니다: 이전 상태의 `Exit` → `Current`를 `to`로 바꿈 → 새 상태의 `Enter`. 조건에 맞지 않으면 `false`를 돌려주고, `Enter`와 `Exit`를 부르지 않으며 `Current`도 그대로입니다. 같은 상태로 가는 전이도 허용되어 있어야만 하고, 허용되어 있으면 그 상태의 `Exit`와 `Enter`를 차례로 부릅니다.', {
  bridge: 't10-impl-state-character-fsm',
  warm: [['Idle에서 Move로 전이할 때 부르는 순서는?', 'Idle의 `Exit` 다음에 Move의 `Enter`', 'Move의 `Enter` 다음에 Idle의 `Exit`', 'Move의 `Enter`만', '이전 상태를 먼저 정리해야 두 상태가 동시에 켜져 있는 순간이 없습니다.']],
  steps: ['`Start`: `Current`를 정하고 그 상태의 `Enter`를 부른다', '`Request`: 등록되지 않은 상태이면 `false`', '(지금 상태, `to`) 전이가 허용되지 않았으면 `false`', '이전 상태의 `Exit`를 부르고, `Current`를 바꾸고, 새 상태의 `Enter`를 부른다'],
  code: `public enum CharState { Idle, Move, Attack, Stunned }

public interface IState
{
    void Enter();
    void Exit();
}

public class Fsm
{
    private readonly Dictionary<CharState, IState> states = new Dictionary<CharState, IState>();
    private readonly HashSet<(CharState, CharState)> allowed = new HashSet<(CharState, CharState)>();

    public CharState Current { get; private set; }

    public void AddState(CharState id, IState state) { states[id] = state; }
    public void Allow(CharState from, CharState to) { allowed.Add((from, to)); }

    public void Start(CharState initial)
    {
        //{
        Current = initial;
        states[initial].⟦Enter⟧();
        //}
    }

    public bool Request(CharState to)
    {
        //{
        if (!states.⟦ContainsKey⟧(to)) return false;
        if (!allowed.Contains((⟦Current⟧, to))) return false;
        states[Current].⟦Exit⟧();
        Current = ⟦to⟧;
        states[to].Enter();
        return true;
        //}
    }
}`,
  extra: FSM_EXTRA,
  tests: [
    ['Start는 Enter를 한 번 부른다', 'var log = new List<string>(); var f = FsmTest.Make(log); f.Start(CharState.Idle); return Eq(string.Join(",", log), "Idle.Enter@Idle");'],
    ['Exit, Current 변경, Enter 순서', 'var log = new List<string>(); var f = FsmTest.Make(log); f.Start(CharState.Idle); log.Clear(); bool ok = f.Request(CharState.Move); return Eq(ok + ":" + string.Join(",", log), "True:Idle.Exit@Idle,Move.Enter@Move");'],
    ['허용되지 않은 전이는 거절한다', 'var log = new List<string>(); var f = FsmTest.Make(log); f.Start(CharState.Idle); log.Clear(); bool ok = f.Request(CharState.Attack); return Eq(ok + ":" + log.Count + ":" + f.Current, "False:0:Idle");'],
    ['등록되지 않은 상태는 거절한다', 'var log = new List<string>(); var f = FsmTest.Make(log); f.Start(CharState.Idle); log.Clear(); bool ok = f.Request(CharState.Stunned); return Eq(ok + ":" + log.Count + ":" + f.Current, "False:0:Idle");'],
    ['허용되지 않은 자기 전이는 거절한다', 'var log = new List<string>(); var f = FsmTest.Make(log); f.Start(CharState.Idle); f.Request(CharState.Move); log.Clear(); bool ok = f.Request(CharState.Move); return Eq(ok + ":" + log.Count, "False:0");'],
    ['허용된 자기 전이는 Exit와 Enter를 부른다', 'var log = new List<string>(); var f = FsmTest.Make(log); f.Start(CharState.Idle); f.Request(CharState.Move); f.Request(CharState.Attack); log.Clear(); bool ok = f.Request(CharState.Attack); return Eq(ok + ":" + string.Join(",", log), "True:Attack.Exit@Attack,Attack.Enter@Attack");'],
  ] }),

/* ---------- 전략 ---------- */
d('b10-effect-table', 'design', 2, 'switch 대신 표에서 찾기: 효과 id와 함수', '스킬 효과를 `switch`로 고르지 않고, id와 함수를 짝지은 표에서 찾는 `EffectTable`을 완성하세요. 효과 함수는 지금 체력 `hp`와 세기 `power`를 받아 새 체력을 돌려줍니다.\n\n`Register(id, effect)`는 효과를 등록하고 `true`를 돌려줍니다. 이미 있는 id이면 등록하지 않고 `false`를 돌려주며, 먼저 등록한 효과가 그대로 남습니다. `Apply(id, hp, power)`는 그 id의 효과를 불러 결과를 돌려줍니다. 등록되지 않은 id이면 `hp`를 그대로 돌려줍니다. id는 대소문자를 구분하고 `null`은 들어오지 않습니다.', {
  bridge: 't10-impl-strategy-skill-effects',
  warm: [['효과가 14개인 `switch` 대신 표를 쓰면 새 효과를 넣을 때 무엇이 달라지나?', '`Apply`는 고치지 않고 등록만 한 줄 더한다', '효과마다 `Apply`에 `case`를 하나씩 더한다', '효과를 더 넣을 수 없다', '고르는 코드와 효과 코드가 떨어져 있어서, 새 효과는 등록만 하면 됩니다.']],
  steps: ['`Register`: 이미 있는 id이면 `false`', '표에 넣고 `true`', '`Apply`: `TryGetValue`로 찾아서 있으면 함수를 부른다', '없으면 `hp`를 그대로 돌려준다'],
  code: `public class EffectTable
{
    private readonly Dictionary<string, Func<int, int, int>> effects = new Dictionary<string, Func<int, int, int>>();

    public bool Register(string id, Func<int, int, int> effect)
    {
        //{
        if (effects.⟦ContainsKey⟧(id)) return ⟦false⟧;
        effects[id] = ⟦effect⟧;
        return true;
        //}
    }

    public int Apply(string id, int hp, int power)
    {
        //{
        if (effects.⟦TryGetValue⟧(id, out var effect)) return effect(⟦hp, power⟧);
        return hp;
        //}
    }
}`,
  tests: [
    ['등록한 효과를 부른다', 'var t = new EffectTable(); t.Register("damage", (hp, p) => hp - p); t.Register("heal", (hp, p) => hp + p); return Eq(t.Apply("damage", 50, 20) * 100 + t.Apply("heal", 50, 20), 3070);'],
    ['없는 id는 체력을 그대로', 'var t = new EffectTable(); t.Register("damage", (hp, p) => hp - p); return Eq(t.Apply("stun", 50, 20), 50);'],
    ['대소문자를 구분한다', 'var t = new EffectTable(); t.Register("damage", (hp, p) => hp - p); return Eq(t.Apply("Damage", 50, 20), 50);'],
    ['처음 등록은 true, 같은 id는 false', 'var t = new EffectTable(); bool a = t.Register("damage", (hp, p) => hp - p); bool b = t.Register("damage", (hp, p) => 0); return Eq(a && !b, true);'],
    ['같은 id를 또 등록해도 먼저 것이 남는다', 'var t = new EffectTable(); t.Register("damage", (hp, p) => hp - p); t.Register("damage", (hp, p) => 0); return Eq(t.Apply("damage", 50, 20), 30);'],
  ] }),

d('b10-effect-strategy', 'design', 3, '효과를 객체로: 인터페이스 전략과 시전', '효과 하나를 `IEffect`를 구현한 객체 하나로 만듭니다. 이렇게 바꿔 끼울 수 있는 동작 객체를 "전략"이라고 부릅니다.\n\n- `DamageEffect`: 체력을 `power`만큼 줄입니다. 0 아래로 내려가지 않습니다.\n- `HealEffect`: 체력을 `power`만큼 늘립니다. `MaxHp`를 넘지 않습니다.\n- `SkillCaster.Register(id, effect)`: 효과를 등록합니다. `effect`가 `null`이거나 이미 있는 id이면 `ArgumentException`을 던지고 기존 등록은 그대로입니다. id로 `null`은 들어오지 않습니다.\n- `SkillCaster.Cast(target, ids, power)`: `ids`에 적힌 순서대로 효과를 찾아 `target`에 적용합니다. 등록되지 않은 id는 건너뛰고, 건너뛴 개수를 돌려줍니다.\n\n`power`는 0 이상입니다. `Cast` 안에는 id 문자열로 나누는 `if`나 `switch`를 두지 않습니다.', {
  bridge: 't10-impl-strategy-skill-effects',
  warm: [['`Cast`가 `DamageEffect`가 아니라 `IEffect`만 알면 좋은 점은?', '새 효과 클래스를 추가해도 `Cast`를 고치지 않는다', '효과가 자동으로 등록된다', '체력 계산이 빨라진다', '`Cast`는 `Apply`를 부른다는 약속만 알면 되고, 무엇을 하는지는 각 효과 객체가 압니다.']],
  unity: '실전 문제는 없는 id를 다르게 다룹니다. 없는 id가 하나라도 있으면 아무 효과도 적용하지 않고 `false`를 돌려줍니다. 그래서 적용하기 전에 먼저 전부 찾아봐야 합니다.',
  steps: ['`DamageEffect.Apply`: 뺀 값과 0 중 큰 쪽을 체력으로 한다', '`HealEffect.Apply`: 더한 값과 `MaxHp` 중 작은 쪽을 체력으로 한다', '`Register`: `null`이거나 이미 있으면 예외, 아니면 표에 넣는다', '`Cast`: id를 하나씩 찾아서 있으면 `Apply`, 없으면 센다'],
  code: `public class Unit
{
    public int Hp;
    public readonly int MaxHp;

    public Unit(int hp, int maxHp) { Hp = hp; MaxHp = maxHp; }
}

public interface IEffect
{
    void Apply(Unit target, int power);
}

public class DamageEffect : ⟦IEffect⟧
{
    public void Apply(Unit target, int power)
    {
        //{
        target.Hp = Math.⟦Max⟧(0, target.Hp - power);
        //}
    }
}

public class HealEffect : IEffect
{
    public void Apply(Unit target, int power)
    {
        //{
        target.Hp = Math.⟦Min⟧(target.MaxHp, target.Hp + power);
        //}
    }
}

public class SkillCaster
{
    private readonly Dictionary<string, IEffect> effects = new Dictionary<string, IEffect>();

    public void Register(string id, IEffect effect)
    {
        //{
        if (effect == null || effects.ContainsKey(id)) throw new ⟦ArgumentException⟧();
        effects[id] = effect;
        //}
    }

    public int Cast(Unit target, string[] ids, int power)
    {
        //{
        int missing = 0;
        foreach (string id in ids)
        {
            if (effects.TryGetValue(id, out IEffect e)) e.⟦Apply⟧(target, power);
            else ⟦missing++⟧;
        }
        return missing;
        //}
    }
}`,
  extra: `class DoubleEffect : IEffect { public void Apply(Unit target, int power) { target.Hp *= 2; } }
static class CastTest
{
    public static SkillCaster Make()
    {
        var c = new SkillCaster();
        c.Register("damage", new DamageEffect());
        c.Register("heal", new HealEffect());
        return c;
    }
}`,
  tests: [
    ['피해는 0 아래로 내려가지 않는다', 'var a = new Unit(50, 100); var b = new Unit(10, 100); new DamageEffect().Apply(a, 30); new DamageEffect().Apply(b, 30); return Eq(a.Hp * 100 + b.Hp, 2000);'],
    ['회복은 최대 체력을 넘지 않는다', 'var a = new Unit(50, 100); var b = new Unit(90, 100); new HealEffect().Apply(a, 30); new HealEffect().Apply(b, 30); return Eq(a.Hp * 1000 + b.Hp, 80100);'],
    ['적힌 순서대로 적용한다', 'var u = new Unit(20, 100); int missing = CastTest.Make().Cast(u, new[] { "damage", "heal" }, 30); return Eq(u.Hp * 10 + missing, 300);'],
    ['없는 id는 건너뛰고 센다', 'var u = new Unit(80, 100); int missing = CastTest.Make().Cast(u, new[] { "stun", "damage", "Heal", "damage" }, 10); return Eq(u.Hp * 10 + missing, 602);'],
    ['이미 있는 id와 null 효과는 예외이고 먼저 것이 남는다', 'var c = CastTest.Make(); var u = new Unit(40, 100); try { c.Register("damage", new DoubleEffect()); return "같은 id에 예외가 나지 않았습니다"; } catch (ArgumentException) { } try { c.Register("empty", null); return "null 효과에 예외가 나지 않았습니다"; } catch (ArgumentException) { } int missing = c.Cast(u, new[] { "damage", "empty" }, 10); return Eq(u.Hp * 10 + missing, 301);'],
    ['새 효과 클래스도 등록만 하면 된다', 'var c = CastTest.Make(); c.Register("double", new DoubleEffect()); var u = new Unit(15, 100); c.Cast(u, new[] { "double", "damage" }, 5); return Eq(u.Hp, 25);'],
  ] }),

/* ---------- 빌더 ---------- */
d('b10-builder-chain', 'design', 2, '이어서 부르는 빌더: 틀린 인자는 그 자리에서 거절', '웨이브(적이 몰려오는 한 차례)를 조립하는 `WaveBuilder`를 완성하세요. `Named`와 `AddEnemy`는 자기 자신(`this`)을 돌려줘서 `b.Named("A").AddEnemy("slime", 4)`처럼 이어서 부를 수 있어야 합니다. 두 메서드는 어떤 순서로 불러도 됩니다.\n\n- `Named(name)`: `name`이 `null`이거나 빈 문자열이면 `ArgumentException`을 던집니다. 아니면 `Name`에 담습니다.\n- `AddEnemy(kind, count)`: `kind`가 `null`이거나 빈 문자열이면 `ArgumentException`, `count`가 0 이하이면 `ArgumentOutOfRangeException`을 던집니다. 아니면 `Total`에 `count`를 더합니다.\n\n예외를 던진 호출은 `Name`과 `Total`을 바꾸지 않습니다.', {
  bridge: 't10-impl-builder-wave-config',
  warm: [['`b.Named("A").AddEnemy("slime", 4)`처럼 이어서 부르려면 `Named`가 돌려줘야 하는 것은?', '`this`', '`name`', '아무것도 돌려주지 않는다(`void`)', '돌려받은 것에 바로 `.AddEnemy`를 부르므로 빌더 자신을 돌려줘야 합니다.']],
  steps: ['`Named`: 이름이 비었으면 예외', '`Name`에 담고 `this`를 돌려준다', '`AddEnemy`: 종류가 비었으면 예외, 마릿수가 0 이하이면 예외', '검사를 모두 통과한 뒤에 `Total`에 더하고 `this`를 돌려준다'],
  code: `public class WaveBuilder
{
    public string Name { get; private set; }
    public int Total { get; private set; }

    public WaveBuilder Named(string name)
    {
        //{
        if (string.⟦IsNullOrEmpty⟧(name)) throw new ArgumentException("이름이 비어 있습니다.", nameof(name));
        Name = name;
        return ⟦this⟧;
        //}
    }

    public WaveBuilder AddEnemy(string kind, int count)
    {
        //{
        if (string.IsNullOrEmpty(kind)) throw new ArgumentException("종류가 비어 있습니다.", nameof(kind));
        if (count ⟦<=⟧ 0) throw new ⟦ArgumentOutOfRangeException⟧(nameof(count));
        Total ⟦+= count⟧;
        return this;
        //}
    }
}`,
  tests: [
    ['이어서 부른다', 'var b = new WaveBuilder().Named("Wave 3").AddEnemy("slime", 4).AddEnemy("bat", 2); return Eq(b.Name + ":" + b.Total, "Wave 3:6");'],
    ['같은 빌더를 돌려준다', 'var b = new WaveBuilder(); return Eq(ReferenceEquals(b, b.Named("A")) && ReferenceEquals(b, b.AddEnemy("slime", 1)), true);'],
    ['순서를 바꿔 불러도 된다', 'var b = new WaveBuilder().AddEnemy("slime", 1).Named("B").AddEnemy("bat", 1); return Eq(b.Name + ":" + b.Total, "B:2");'],
    ['빈 이름은 바로 예외', mustThrow('ArgumentException', 'var b = new WaveBuilder(); try { b.Named(null); return "null 이름에 예외가 나지 않았습니다"; } catch (ArgumentException) { }', 'b.Named("");')],
    ['0마리와 빈 종류는 바로 예외', mustThrow('ArgumentException', 'var b = new WaveBuilder(); try { b.AddEnemy("slime", 0); return "0마리에 예외가 나지 않았습니다"; } catch (ArgumentOutOfRangeException) { }', 'b.AddEnemy("", 3);')],
    ['실패한 호출은 값을 바꾸지 않는다', 'var b = new WaveBuilder().Named("A").AddEnemy("slime", 3); try { b.AddEnemy("bat", -5); } catch (ArgumentException) { } try { b.Named(""); } catch (ArgumentException) { } return Eq(b.Name + ":" + b.Total, "A:3");'],
  ] }),

d('b10-builder-build-snapshot', 'design', 3, 'Build: 빠진 것은 여기서 거절하고, 결과는 바꿀 수 없게', '`WaveBuilder.Build`를 완성하세요. `Named`와 `AddEnemy`는 완성되어 있습니다.\n\n- 이름을 정하지 않았거나(`null`) 적이 하나도 없으면 `InvalidOperationException`을 던집니다. 빠진 것을 채운 뒤 다시 `Build`하면 됩니다.\n- 아니면 지금까지 조립한 내용으로 새 `Wave`를 만들어 돌려줍니다. `Build`를 부를 때마다 새 객체입니다.\n- `Build` 뒤에 빌더에 적을 더 넣어도 이미 만든 `Wave`는 변하지 않습니다. 그러려면 적 목록을 복사해서 넘겨야 합니다.\n- `Wave.Enemies`는 읽기만 되어야 합니다. 받은 쪽이 `IList<string>`로 캐스팅(형식을 바꿔서 다루기)해서 원소를 바꾸려 해도 내용이 바뀌지 않아야 합니다. 배열이나 `List`를 그대로 넘기지 말고 읽기 전용 포장(`Array.AsReadOnly`가 돌려주는 `ReadOnlyCollection`)으로 감싸세요.', {
  bridge: 't10-impl-builder-wave-config',
  warm: [['`Build`가 빌더의 `List`를 복사하지 않고 그대로 `Wave`에 넘기면?', '나중에 빌더에 넣은 적이 이미 만든 `Wave`에도 보인다', '`Wave`마다 자동으로 복사된다', '컴파일 오류가 난다', '`List`는 참조 형식이라 둘이 같은 목록을 가리킵니다.']],
  steps: ['이름이 없거나 적이 없으면 예외', '적 목록을 새 배열로 복사한다', '복사본을 읽기 전용으로 감싸 새 `Wave`를 만든다'],
  code: `public class Wave
{
    public string Name { get; }
    public IReadOnlyList<string> Enemies { get; }

    internal Wave(string name, IReadOnlyList<string> enemies)
    {
        Name = name;
        Enemies = enemies;
    }
}

public class WaveBuilder
{
    private string name;
    private readonly List<string> enemies = new List<string>();

    public WaveBuilder Named(string name) { this.name = name; return this; }
    public WaveBuilder AddEnemy(string kind) { enemies.Add(kind); return this; }

    public Wave Build()
    {
        //{
        if (name ⟦== null⟧ || enemies.Count ⟦== 0⟧) throw new ⟦InvalidOperationException⟧();
        string[] copy = enemies.⟦ToArray⟧();
        return new Wave(name, Array.⟦AsReadOnly⟧(copy));
        //}
    }
}`,
  tests: [
    ['조립한 대로 만든다', 'Wave w = new WaveBuilder().Named("Wave 3").AddEnemy("slime").AddEnemy("bat").Build(); return Eq(w.Name + ":" + string.Join(",", w.Enemies), "Wave 3:slime,bat");'],
    ['이름이 없으면 Build에서 예외', mustThrow('InvalidOperationException', 'var b = new WaveBuilder().AddEnemy("slime");', 'b.Build();')],
    ['적이 없으면 Build에서 예외', mustThrow('InvalidOperationException', 'var b = new WaveBuilder().Named("A");', 'b.Build();')],
    ['Build 뒤에 빌더를 고쳐도 그대로', 'var b = new WaveBuilder().Named("A").AddEnemy("slime"); Wave w = b.Build(); b.AddEnemy("bat"); return Eq(w.Enemies.Count * 10 + b.Build().Enemies.Count, 12);'],
    ['캐스팅해도 내용을 바꿀 수 없다', 'Wave w = new WaveBuilder().Named("A").AddEnemy("slime").Build(); if (w.Enemies is IList<string> list) { try { list[0] = "dragon"; } catch (NotSupportedException) { } } return Eq(w.Enemies[0], "slime");'],
    ['빠진 것을 채우면 다시 Build할 수 있고 매번 새 객체', 'var b = new WaveBuilder().AddEnemy("slime"); try { b.Build(); return "예외가 나지 않았습니다"; } catch (InvalidOperationException) { } b.Named("A"); Wave w1 = b.Build(); Wave w2 = b.Build(); return Eq(!ReferenceEquals(w1, w2) && w1.Name == "A" && w2.Enemies.Count == 1, true);'],
  ] }),

/* ---------- 메멘토 ---------- */
d('b10-unit-deep-copy', 'design', 2, '아무것도 함께 쓰지 않는 복사본 만들기', '`Unit.Clone`은 이 유닛과 내용이 같은 새 `Unit`을 돌려줍니다. `Name`과 `Hp`가 같고, `Statuses`(걸린 상태 이름들)의 내용과 순서가 같습니다. 복사본은 원본과 아무것도 함께 쓰지 않아야 합니다(문자열은 바꿀 수 없는 값이라 함께 써도 괜찮습니다). 복사한 뒤에 원본의 체력을 바꾸거나 원본의 `Statuses`에 넣고 빼도 복사본은 그대로이고, 반대로 복사본을 고쳐도 원본은 그대로입니다.', {
  bridge: 't10-impl-memento-battle-undo',
  warm: [['`copy.Statuses = Statuses;`로 복사하면?', '두 유닛이 같은 목록을 함께 쓴다', '목록의 내용이 새 목록으로 복사된다', '컴파일 오류가 난다', '`List`는 참조 형식이라 대입하면 가리키는 곳만 복사됩니다. 새 목록을 만들어 내용을 옮겨야 합니다.']],
  steps: ['이름과 체력으로 새 `Unit`을 만든다(새 유닛은 자기 빈 목록을 갖는다)', '원본의 상태들을 새 유닛의 목록에 차례로 넣는다', '새 유닛을 돌려준다'],
  code: `public class Unit
{
    public string Name;
    public int Hp;
    public List<string> Statuses = new List<string>();

    public Unit(string name, int hp) { Name = name; Hp = hp; }

    public Unit Clone()
    {
        //{
        Unit copy = new Unit(Name, Hp);
        copy.Statuses.⟦AddRange⟧(⟦Statuses⟧);
        return ⟦copy⟧;
        //}
    }
}`,
  tests: [
    ['내용이 같다', 'var u = new Unit("Knight", 40); u.Statuses.Add("burn"); u.Statuses.Add("stun"); Unit c = u.Clone(); return Eq(c.Name + ":" + c.Hp + ":" + string.Join(",", c.Statuses), "Knight:40:burn,stun");'],
    ['새 객체이고 목록도 새것이다', 'var u = new Unit("Knight", 40); Unit c = u.Clone(); return Eq(!ReferenceEquals(u, c) && !ReferenceEquals(u.Statuses, c.Statuses), true);'],
    ['원본 체력을 바꿔도 복사본은 그대로', 'var u = new Unit("Knight", 40); Unit c = u.Clone(); u.Hp = 5; return Eq(c.Hp, 40);'],
    ['원본 상태를 넣고 빼도 복사본은 그대로', 'var u = new Unit("Knight", 40); u.Statuses.Add("burn"); u.Statuses.Add("stun"); Unit c = u.Clone(); u.Statuses.Remove("burn"); u.Statuses.Add("poison"); return Eq(string.Join(",", c.Statuses), "burn,stun");'],
    ['복사본을 고쳐도 원본은 그대로', 'var u = new Unit("Knight", 40); u.Statuses.Add("burn"); Unit c = u.Clone(); c.Hp = 1; c.Statuses.Clear(); return Eq(u.Hp + ":" + string.Join(",", u.Statuses), "40:burn");'],
  ] }),

d('b10-undo-stack', 'design', 3, '되돌리기: 스냅숏을 쌓고 최근 것부터 꺼내기', '`HpHistory`는 전투가 쓰는 체력 배열 `hp`를 받아 둡니다. `Checkpoint`는 지금 배열의 내용을 스냅숏(그 순간의 복사본)으로 쌓습니다. `Undo`는 가장 최근 스냅숏을 꺼내 그 내용을 `hp` 배열에 다시 써넣고 `true`를 돌려줍니다. 쌓인 것이 없으면 아무것도 바꾸지 않고 `false`를 돌려줍니다. `Count`는 쌓인 스냅숏 수입니다.\n\n전투 코드는 같은 배열을 계속 들고 있으므로, `Undo`는 새 배열로 바꿔 끼우지 말고 원래 배열의 칸에 값을 써넣어야 합니다. 스냅숏은 `hp` 배열과 따로 있어야 합니다. 찍은 뒤에 전투가 `hp`를 고쳐도 스냅숏은 변하지 않습니다.', {
  bridge: 't10-impl-memento-battle-undo',
  warm: [['`snapshots.Push(hp);`처럼 배열을 그대로 쌓으면 `Undo`가 되돌리는 값은?', '지금 값 그대로다(아무것도 되돌아가지 않는다)', '찍을 때의 값', '모두 0', '쌓인 것이 전투가 고치는 바로 그 배열이라, 스냅숏도 함께 바뀌어 있습니다.']],
  steps: ['`Checkpoint`: 배열을 복사해서 스택에 넣는다', '`Undo`: 스택이 비었으면 `false`', '가장 최근 스냅숏을 꺼낸다', '그 내용을 `hp` 배열에 복사하고 `true`'],
  code: `public class HpHistory
{
    private readonly int[] hp;
    private readonly Stack<int[]> snapshots = new Stack<int[]>();

    public HpHistory(int[] hp) { this.hp = hp; }

    public int Count => snapshots.Count;

    public void Checkpoint()
    {
        //{
        snapshots.⟦Push⟧((int[])hp.⟦Clone⟧());
        //}
    }

    public bool Undo()
    {
        //{
        if (snapshots.Count ⟦== 0⟧) return false;
        int[] saved = snapshots.⟦Pop⟧();
        Array.Copy(saved, ⟦hp⟧, hp.Length);
        return true;
        //}
    }
}`,
  tests: [
    ['찍은 순간으로 되돌린다', 'int[] hp = { 10, 20 }; var h = new HpHistory(hp); h.Checkpoint(); hp[0] = 3; hp[1] = 0; bool ok = h.Undo(); return Eq(ok + ":" + hp[0] + ":" + hp[1], "True:10:20");'],
    ['최근 것부터 되돌린다', 'int[] hp = { 10 }; var h = new HpHistory(hp); h.Checkpoint(); hp[0] = 5; h.Checkpoint(); hp[0] = 1; h.Undo(); int first = hp[0]; h.Undo(); return Eq(first * 100 + hp[0], 510);'],
    ['쌓인 것이 없으면 false이고 그대로', 'int[] hp = { 7 }; var h = new HpHistory(hp); bool ok = h.Undo(); return Eq(ok + ":" + hp[0], "False:7");'],
    ['Count는 쌓은 만큼 늘고 되돌린 만큼 준다', 'int[] hp = { 7 }; var h = new HpHistory(hp); h.Checkpoint(); h.Checkpoint(); int two = h.Count; h.Undo(); return Eq(two * 10 + h.Count, 21);'],
    ['되돌린 뒤 고쳐도 남은 스냅숏은 그대로', 'int[] hp = { 10 }; var h = new HpHistory(hp); h.Checkpoint(); hp[0] = 5; h.Checkpoint(); hp[0] = 1; h.Undo(); hp[0] = 99; h.Undo(); bool more = h.Undo(); return Eq(hp[0] + ":" + more, "10:False");'],
  ] }),

/* ---------- 타입 오브젝트 ---------- */
d('b10-breed-inherit', 'design', 2, '종족을 데이터로: 빈칸은 부모에게서 물려받기', '몬스터 종족마다 클래스를 만들지 않고 `Breed` 객체 하나로 나타냅니다. 생성자를 완성하세요. `maxHealth`와 `armor`는 `int?`(값이 없을 수 있는 `int`)입니다. `null`은 "부모의 값을 물려받는다"는 뜻이고, `null`이 아닌 값은 0까지 포함해 "이 값으로 덮어쓴다"는 뜻입니다. 두 값은 따로 판단합니다. `parent`가 `null`인 종족(맨 위 종족)에는 두 값이 모두 들어옵니다. 부모도 물려받은 값을 갖고 있으므로, 할아버지 종족의 값이 손자까지 내려옵니다.', {
  bridge: 't10-impl-type-object-breeds',
  warm: [['`int? armor`가 `null`일 때 `armor ?? 2`의 값은?', '`2`', '`0`', '`null`', '`??`는 왼쪽이 `null`일 때만 오른쪽 값을 씁니다. 왼쪽이 0이면 0이 그대로 나옵니다.']],
  steps: ['이름과 부모를 담는다', '`maxHealth`가 있으면 그 값, `null`이면 부모의 `MaxHealth`', '`armor`도 같은 방법으로 정한다'],
  code: `public class Breed
{
    public string Name { get; }
    public Breed Parent { get; }
    public int MaxHealth { get; }
    public int Armor { get; }

    public Breed(string name, Breed parent, int? maxHealth, int? armor)
    {
        //{
        Name = name;
        Parent = parent;
        MaxHealth = maxHealth ⟦??⟧ parent.⟦MaxHealth⟧;
        Armor = ⟦armor⟧ ?? ⟦parent.Armor⟧;
        //}
    }
}`,
  tests: [
    ['맨 위 종족은 받은 값 그대로', 'var troll = new Breed("Troll", null, 48, 2); return Eq(troll.Name + ":" + troll.MaxHealth + ":" + troll.Armor, "Troll:48:2");'],
    ['빈칸은 부모에게서 물려받는다', 'var troll = new Breed("Troll", null, 48, 2); var archer = new Breed("TrollArcher", troll, null, null); return Eq(archer.MaxHealth * 10 + archer.Armor, 482);'],
    ['하나만 덮어쓴다', 'var troll = new Breed("Troll", null, 48, 2); var captain = new Breed("Captain", troll, 80, null); return Eq(captain.MaxHealth * 10 + captain.Armor, 802);'],
    ['0도 덮어쓰는 값이다', 'var troll = new Breed("Troll", null, 48, 2); var paper = new Breed("PaperTroll", troll, null, 0); return Eq(paper.MaxHealth * 10 + paper.Armor, 480);'],
    ['할아버지의 값이 손자까지 내려온다', 'var troll = new Breed("Troll", null, 48, 2); var archer = new Breed("TrollArcher", troll, null, 5); var captain = new Breed("Captain", archer, null, null); return Eq(captain.MaxHealth * 10 + captain.Armor, 485);'],
    ['부모를 기억한다', 'var troll = new Breed("Troll", null, 48, 2); var archer = new Breed("TrollArcher", troll, null, null); return Eq(ReferenceEquals(archer.Parent, troll) && troll.Parent == null, true);'],
  ] }),

d('b10-breed-table-isa', 'design', 3, '종족 표: 이름으로 부모를 잇고 조상인지 묻기', '종족을 이름으로 등록하는 `BreedTable`을 완성하세요. 이름은 대소문자를 구분하고, `name`으로 `null`은 들어오지 않습니다.\n\n`Define(name, parentName)`은 새 종족을 만들어 등록하고 돌려줍니다. `parentName`이 `null`이면 부모가 없는 종족입니다. `null`이 아니면 그 이름의 종족이 이미 등록되어 있어야 하고, 그 객체가 새 종족의 `Parent`가 됩니다. 등록되지 않은 부모 이름이면 `KeyNotFoundException`을, `name`이 이미 등록된 이름이면 `ArgumentException`을 던집니다. 예외를 던진 호출은 표를 바꾸지 않습니다. 두 오류가 한꺼번에 해당하는 경우는 검사하지 않습니다.\n\n`IsA(name, ancestor)`는 `name` 종족이 `ancestor` 종족 자신이거나, 부모를 따라 올라가다 `ancestor`를 만나면 `true`입니다. `name`이 등록되지 않았으면 `false`입니다.', {
  bridge: 't10-impl-type-object-breeds',
  warm: [['부모는 반드시 먼저 등록되어 있어야 한다는 규칙 덕분에 생기지 않는 것은?', '부모를 따라가다 제자리로 돌아오는 순환', '같은 부모를 가진 두 종족', '부모가 없는 종족', '새 종족은 이미 있는 종족만 부모로 삼을 수 있어서, 부모를 따라 올라가면 반드시 끝이 납니다.']],
  steps: ['`Define`: 이미 있는 이름이면 예외', '`parentName`이 있으면 표에서 부모를 찾고, 없으면 예외', '새 종족을 만들어 표에 넣고 돌려준다', '`IsA`: `name`을 찾는다. 없으면 `false`', '자신부터 부모를 따라 올라가며 이름이 `ancestor`와 같은지 본다'],
  code: `public class Breed
{
    public string Name { get; }
    public Breed Parent { get; }

    public Breed(string name, Breed parent) { Name = name; Parent = parent; }
}

public class BreedTable
{
    private readonly Dictionary<string, Breed> breeds = new Dictionary<string, Breed>();

    public int Count => breeds.Count;

    public Breed Define(string name, string parentName)
    {
        //{
        if (breeds.⟦ContainsKey⟧(name)) throw new ArgumentException("이미 있는 이름입니다: " + name, nameof(name));
        Breed parent = null;
        if (parentName != null && !breeds.TryGetValue(parentName, out parent))
            throw new ⟦KeyNotFoundException⟧("없는 부모 이름입니다: " + parentName);
        Breed breed = new Breed(name, ⟦parent⟧);
        breeds[name] = breed;
        return breed;
        //}
    }

    public bool IsA(string name, string ancestor)
    {
        //{
        if (!breeds.TryGetValue(name, out Breed b)) return false;
        for (; b != ⟦null⟧; b = b.⟦Parent⟧)
            if (b.Name ⟦==⟧ ancestor) return true;
        return false;
        //}
    }
}`,
  extra: `static class BreedTest
{
    public static BreedTable Make()
    {
        var t = new BreedTable();
        t.Define("Troll", null);
        t.Define("TrollArcher", "Troll");
        t.Define("Captain", "TrollArcher");
        t.Define("PaperTroll", "Troll");
        return t;
    }
}`,
  tests: [
    ['이름으로 부모를 잇는다', 'var t = new BreedTable(); Breed troll = t.Define("Troll", null); Breed archer = t.Define("TrollArcher", "Troll"); return Eq(ReferenceEquals(archer.Parent, troll) && troll.Parent == null && archer.Name == "TrollArcher" && t.Count == 2, true);'],
    ['없는 부모는 예외이고 등록되지 않는다', 'var t = new BreedTable(); t.Define("Troll", null); try { t.Define("Imp", "Demon"); return "예외가 나지 않았습니다"; } catch (KeyNotFoundException) { } return Eq(t.Count * 10 + (t.IsA("Imp", "Imp") ? 1 : 0), 10);'],
    ['자기 자신을 부모로 줄 수 없다', mustThrow('KeyNotFoundException', 'var t = new BreedTable();', 't.Define("Imp", "Imp");')],
    ['이미 있는 이름은 예외이고 먼저 것이 남는다', 'var t = BreedTest.Make(); try { t.Define("Troll", "TrollArcher"); return "예외가 나지 않았습니다"; } catch (ArgumentException) { } return Eq(t.Count * 10 + (t.IsA("Troll", "TrollArcher") ? 1 : 0), 40);'],
    ['자기 자신과 조상은 true', 'var t = BreedTest.Make(); return Eq(t.IsA("Captain", "Captain") && t.IsA("Captain", "TrollArcher") && t.IsA("Captain", "Troll"), true);'],
    ['자손, 형제, 없는 이름은 false', 'var t = BreedTest.Make(); return Eq(t.IsA("Troll", "TrollArcher") || t.IsA("PaperTroll", "TrollArcher") || t.IsA("Ghost", "Troll") || t.IsA("Troll", "Ghost"), false);'],
  ] }),
];
