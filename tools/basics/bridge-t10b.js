'use strict';
/* 중간 단계 문제 2차: 트랙 10(디자인 패턴). 쉬운 첫걸음 7개와 어려운 문제 3개. 형식은 drills.js와 같고, bridge에 목표 실전 문제 id를 적습니다. */
const d = (id, unit, level, title, task, o) => ({ id, unit, level, title, task, ...o });

/* 상태 트리(계층형 상태 기계 문제 두 개가 함께 씀)
   0 Alive ─ 1 Grounded ─ 2 Idle, 3 Run
           └ 4 Airborne ─ 5 Jump, 6 Fall
   7 Dead */
const HSM_EXTRA = `static class Tree
{
    public static readonly int[] Parent = { -1, 0, 1, 1, 0, 4, 4, -1 };
    public static readonly string[] Names = { "Alive", "Grounded", "Idle", "Run", "Airborne", "Jump", "Fall", "Dead" };
}`;

const PART_EXTRA = `interface IDamageable { }
class Health : IDamageable { }
class Shield : IDamageable { }
class Mover { }`;

module.exports = [
/* ---------- 스탯 수정자 ---------- */
d('b10-stat-step', 'design', 1, '수정자 하나 적용하기: 더하기와 퍼센트 곱하기', '공격력 같은 수치에 "수정자"를 하나 적용한 값을 돌려주세요. 종류가 `Add`이면 `v + value`입니다. 종류가 `Multiply`이면 `value`는 퍼센트이고 결과는 `v * (100 + value) / 100`입니다(+50은 1.5배, -30은 0.7배). 계산은 `long` 정수로만 하고, 나눗셈은 C#의 정수 나눗셈 그대로입니다(소수는 0 쪽으로 버려집니다). `float`이나 `double`은 쓰지 않습니다. 실수는 1.15 같은 값을 정확히 담지 못해서, `100 * 1.15`를 `double`로 계산해 정수로 바꾸면 115가 아니라 114가 나옵니다.', {
  bridge: 't10-impl-stat-modifier-pipeline',
  warm: [['7에 `Multiply` +50을 적용하면?', '`10`', '`10.5`', '`11`', '7 * 150 / 100 = 1050 / 100이고, 정수 나눗셈이라 10입니다.']],
  steps: ['`Add`이면 더해서 돌려준다', '아니면 `100 + value`를 곱한 다음 100으로 나눈다'],
  code: `public enum ModifierKind { Add, Multiply }

public static class StatMath
{
    public static long Apply(long v, ModifierKind kind, int value)
    {
        //{
        if (kind == ModifierKind.⟦Add⟧) return v ⟦+⟧ value;
        return v * (⟦100 + value⟧) ⟦/ 100⟧;
        //}
    }
}`,
  tests: [
    ['더하기', 'StatMath.Apply(100, ModifierKind.Add, 20)', '120L'],
    ['빼기도 더하기로', 'StatMath.Apply(100, ModifierKind.Add, -30)', '70L'],
    ['1.3배: 반올림이 아니라 버림', 'StatMath.Apply(9, ModifierKind.Multiply, 30)', '11L'],
    ['소수는 버린다', 'StatMath.Apply(7, ModifierKind.Multiply, 50)', '10L'],
    ['0.7배', 'StatMath.Apply(100, ModifierKind.Multiply, -30)', '70L'],
    ['0.7배도 곱한 다음 나눠서 버림', 'StatMath.Apply(9, ModifierKind.Multiply, -30)', '6L'],
    ['1.15배는 정확히 115', 'StatMath.Apply(100, ModifierKind.Multiply, 15)', '115L'],
    ['음수는 0 쪽으로 버린다', 'StatMath.Apply(-7, ModifierKind.Multiply, 50)', '-10L'],
  ] }),

d('b10-stat-ordered', 'design', 2, '수정자 목록: 순서대로 끼워 넣고 기본값에서 다시 계산하기', '`Stat`은 기본값 `BaseValue`와 수정자 목록을 가지고 있습니다. 값을 직접 고쳐 두지 않고, 기본값에서 시작해 수정자를 차례로 적용해서 구합니다.\n\n- `AddModifier(m)`: 목록이 항상 적용 순서대로 있도록 끼워 넣습니다. `Order`가 작은 것이 앞이고, `Order`가 같으면 먼저 넣은 것이 앞입니다. `List.Sort`는 `Order`가 같은 것들의 순서를 지켜 주지 않으므로 쓰지 않고, 들어갈 자리를 찾아 끼워 넣습니다.\n- `Value`: `BaseValue`에서 시작해 목록의 앞에서부터 하나씩 적용한 결과입니다. `Add`는 `v + Value`, `Multiply`는 `v * (100 + Value) / 100`이고, `long` 정수 나눗셈을 단계마다 합니다(소수는 0 쪽으로 버림). 수정자가 없으면 `BaseValue`입니다.\n\n`BaseValue`를 바꾸면 다음에 읽는 `Value`에 바로 반영되어야 합니다.', {
  bridge: 't10-impl-stat-modifier-pipeline',
  warm: [['기본값 7에 ×1.5, +1, ×1.5를 이 순서로 하나씩 적용하면?', '`16` (7 → 10 → 11 → 16)', '`17` (한꺼번에 계산해서 버림)', '`18`', '단계마다 버립니다. 10.5가 아니라 10에서 다음 단계가 시작됩니다.']],
  steps: ['`AddModifier`: 맨 뒤에서 시작해 `Order`가 더 큰 것만 건너뛰며 자리를 찾는다', '찾은 자리에 끼워 넣는다', '`Value`: `BaseValue`에서 시작한다', '목록을 앞에서부터 돌며 종류에 따라 더하거나 곱한다'],
  unity: '이 풀이는 `Value`를 읽을 때마다 처음부터 다시 계산합니다. 실전 문제에서는 여기에 "기본값과 수정자 목록이 바뀌지 않았으면 다시 계산하지 않는다"가 더해집니다. 계산한 값을 넣어 두고, 바뀌었을 때만 낡았다고 표시하는 방식(Dirty Flag)입니다.',
  code: `public enum ModifierKind { Add, Multiply }

public struct Modifier
{
    public ModifierKind Kind;
    public int Value;
    public int Order;
    public Modifier(ModifierKind kind, int value, int order) { Kind = kind; Value = value; Order = order; }
}

public class Stat
{
    private readonly List<Modifier> mods = new List<Modifier>();
    public int BaseValue;

    public Stat(int baseValue) { BaseValue = baseValue; }

    public void AddModifier(Modifier m)
    {
        //{
        int index = mods.Count;
        while (index > 0 && mods[index - 1].Order ⟦>⟧ m.Order) index⟦--⟧;
        mods.⟦Insert⟧(index, m);
        //}
    }

    public long Value
    {
        get
        {
            //{
            long v = ⟦BaseValue⟧;
            foreach (Modifier m in mods)
            {
                if (m.Kind == ModifierKind.Add) v += m.Value;
                else v = v * (100 + m.Value) ⟦/ 100⟧;
            }
            return v;
            //}
        }
    }
}`,
  tests: [
    ['Order가 작은 것부터 적용', 'var s = new Stat(100); s.AddModifier(new Modifier(ModifierKind.Add, 5, 20)); s.AddModifier(new Modifier(ModifierKind.Multiply, 50, 10)); s.AddModifier(new Modifier(ModifierKind.Add, 20, 0)); return Eq(s.Value, 185L);'],
    ['Order가 같으면 넣은 순서: 곱하고 더하기', 'var s = new Stat(7); s.AddModifier(new Modifier(ModifierKind.Multiply, 50, 0)); s.AddModifier(new Modifier(ModifierKind.Add, 1, 0)); s.AddModifier(new Modifier(ModifierKind.Multiply, 50, 0)); return Eq(s.Value, 16L);'],
    ['Order가 같으면 넣은 순서: 더하고 곱하기', 'var s = new Stat(7); s.AddModifier(new Modifier(ModifierKind.Add, 1, 3)); s.AddModifier(new Modifier(ModifierKind.Multiply, 50, 3)); return Eq(s.Value, 12L);'],
    ['기본값을 바꾸면 다시 계산', 'var s = new Stat(100); s.AddModifier(new Modifier(ModifierKind.Multiply, 50, 0)); long before = s.Value; s.BaseValue = 10; return Eq((before, s.Value), (150L, 15L));'],
    ['수정자가 없으면 기본값', 'new Stat(42).Value', '42L'],
    ['Order가 같은 수정자 20개도 넣은 순서대로', 'var s = new Stat(1); for (int i = 0; i < 10; i++) { s.AddModifier(new Modifier(ModifierKind.Add, 1, 0)); s.AddModifier(new Modifier(ModifierKind.Multiply, 100, 0)); } return Eq(s.Value, 3070L);'],
    ['음수 Order와 뒤섞인 순서', 'var s = new Stat(10); s.AddModifier(new Modifier(ModifierKind.Add, 10, 5)); s.AddModifier(new Modifier(ModifierKind.Multiply, 100, -1)); s.AddModifier(new Modifier(ModifierKind.Multiply, 50, 5)); s.AddModifier(new Modifier(ModifierKind.Add, 1, 0)); return Eq(s.Value, 46L);'],
  ] }),

/* ---------- 커맨드와 키 바인딩 ---------- */
d('b10-press-binding', 'design', 1, '키가 아니라 커맨드를 쌓기: 누른 순간의 바인딩으로 정하기', '`KeyInput`은 "어느 키가 어느 커맨드인가"(바인딩)를 기억합니다. 커맨드는 `"attack"` 같은 이름(id)으로 나타냅니다.\n\n- `Bind(key, commandId)`: `key`를 `commandId`에 묶습니다. 이미 묶여 있으면 새 것으로 바꿉니다.\n- `Press(key)`: 묶인 커맨드가 있으면 그 id를 `Buffer` 맨 뒤에 넣고 `true`, 없으면 아무것도 넣지 않고 `false`입니다.\n\n`Buffer`에는 키가 아니라 커맨드 id가 들어갑니다. 그래서 누른 뒤에 그 키를 다른 커맨드로 다시 묶어도 이미 들어간 것은 바뀌지 않습니다.', {
  bridge: 't10-impl-command-rebind-replay',
  warm: [['리플레이를 "눌린 키"로 저장하면 생기는 문제는?', '키 설정을 바꾸면 같은 기록이 다른 행동으로 재생된다', '저장 파일이 너무 커진다', '키는 저장할 수 없다', '키가 무슨 뜻인지는 설정에 따라 달라집니다. 커맨드 id로 저장하면 설정이 바뀌어도 뜻이 같습니다.']],
  steps: ['`Bind`: 사전에 넣는다(있으면 바뀐다)', '`Press`: 사전에서 찾고, 없으면 `false`', '찾은 id를 `Buffer`에 넣고 `true`'],
  code: `public class KeyInput
{
    private readonly Dictionary<string, string> bindings = new Dictionary<string, string>();
    public readonly List<string> Buffer = new List<string>();

    public void Bind(string key, string commandId)
    {
        //{
        bindings[⟦key⟧] = commandId;
        //}
    }

    public bool Press(string key)
    {
        //{
        if (!bindings.⟦TryGetValue⟧(key, out string id)) return ⟦false⟧;
        Buffer.Add(⟦id⟧);
        return true;
        //}
    }
}`,
  tests: [
    ['묶인 키를 누르면 커맨드가 쌓인다', 'var k = new KeyInput(); k.Bind("J", "attack"); bool ok = k.Press("J"); return Eq((ok, string.Join(",", k.Buffer)), (true, "attack"));'],
    ['묶이지 않은 키', 'var k = new KeyInput(); k.Bind("J", "attack"); bool ok = k.Press("K"); return Eq((ok, k.Buffer.Count), (false, 0));'],
    ['누른 뒤에 다시 묶어도 쌓인 것은 그대로', 'var k = new KeyInput(); k.Bind("J", "attack"); k.Press("J"); k.Bind("J", "dodge"); k.Press("J"); return Eq(string.Join(",", k.Buffer), "attack,dodge");'],
    ['두 키가 같은 커맨드', 'var k = new KeyInput(); k.Bind("J", "attack"); k.Bind("X", "attack"); k.Press("X"); k.Press("J"); return Eq(string.Join(",", k.Buffer), "attack,attack");'],
    ['같은 키를 두 번 묶어도 예외 없음', 'var k = new KeyInput(); k.Bind("J", "attack"); k.Bind("J", "attack"); return Eq(k.Press("J"), true);'],
  ] }),

/* ---------- Dirty Flag ---------- */
d('b10-dirty-cache', 'design', 1, '낡았을 때만 다시 계산하기 (Dirty Flag)', '`AttackPower`의 값은 `baseValue + bonus`입니다. 계산 결과를 `cached`에 넣어 두고, 낡았을 때만 다시 계산하세요. "낡았다"는 한 번도 계산하지 않았거나, 마지막 계산 뒤에 `SetBonus`가 불렸다는 뜻입니다(같은 값으로 불려도 낡은 것으로 봅니다).\n\n- `SetBonus(value)`: 값을 바꾸고 낡았다고 표시만 합니다. 여기서는 계산하지 않습니다.\n- `Value`: 낡았으면 다시 계산하고 `RecalcCount`를 1 올린 뒤 표시를 끕니다. 낡지 않았으면 계산 없이 `cached`를 돌려줍니다.', {
  bridge: 't10-impl-dirty-flag-scene-graph',
  warm: [['`SetBonus`를 세 번 부른 뒤 `Value`를 한 번 읽으면 계산은 몇 번?', '한 번', '세 번', '네 번', '바꿀 때는 표시만 하고, 읽을 때 한 번만 계산합니다. 아무도 읽지 않으면 계산하지 않습니다.']],
  steps: ['`SetBonus`: 값을 넣고 `dirty`를 켠다', '`Value`: `dirty`이면 계산하고, 횟수를 올리고, `dirty`를 끈다', '`cached`를 돌려준다'],
  code: `public class AttackPower
{
    private readonly int baseValue;
    private int bonus;
    private int cached;
    private bool dirty = true;

    public int RecalcCount { get; private set; }

    public AttackPower(int baseValue) { this.baseValue = baseValue; }

    public void SetBonus(int value)
    {
        //{
        bonus = value;
        dirty = ⟦true⟧;
        //}
    }

    public int Value
    {
        get
        {
            //{
            if (⟦dirty⟧)
            {
                cached = baseValue + bonus;
                RecalcCount⟦++⟧;
                dirty = ⟦false⟧;
            }
            return ⟦cached⟧;
            //}
        }
    }
}`,
  tests: [
    ['값이 맞다', 'var a = new AttackPower(10); a.SetBonus(5); return Eq(a.Value, 15);'],
    ['여러 번 읽어도 계산은 한 번', 'var a = new AttackPower(10); int x = a.Value + a.Value + a.Value; return Eq((x, a.RecalcCount), (30, 1));'],
    ['바꾼 뒤 읽으면 새 값', 'var a = new AttackPower(10); int before = a.Value; a.SetBonus(7); return Eq((before, a.Value, a.RecalcCount), (10, 17, 2));'],
    ['읽지 않으면 계산하지 않는다', 'var a = new AttackPower(10); a.SetBonus(1); a.SetBonus(2); return Eq(a.RecalcCount, 0);'],
    ['여러 번 바꿔도 읽을 때 한 번', 'var a = new AttackPower(10); int first = a.Value; a.SetBonus(1); a.SetBonus(2); a.SetBonus(3); return Eq((first, a.Value, a.RecalcCount), (10, 13, 2));'],
    ['같은 값으로 불러도 낡은 것으로 본다', 'var a = new AttackPower(10); a.SetBonus(4); int first = a.Value; a.SetBonus(4); return Eq((first, a.Value, a.RecalcCount), (14, 14, 2));'],
  ] }),

d('b10-dirty-tree', 'design', 3, '부모를 움직이면 자손이 낡는다: 트리의 Dirty Flag', '노드의 위치 `localX`는 부모 기준입니다. 월드 위치는 부모가 없으면 `localX`, 있으면 `부모의 월드 위치 + localX`입니다. 월드 위치를 `worldX`에 넣어 두고 낡은 노드만 다시 계산하는 `Node`를 완성하세요. 새 노드의 `localX`는 0이고, 아직 계산한 적이 없으므로 낡은 상태입니다.\n\n- `SetLocalX(x)`: 값을 바꾸고, 자기 자신과 모든 자손(자식, 자식의 자식, …)을 낡았다고 표시합니다. 계산은 하지 않습니다. 같은 값으로 불러도 표시합니다. 표시하며 내려가다가 이미 낡은 노드를 만나면 그 아래로는 내려가지 않아도 됩니다. 낡은 노드의 자손은 이미 모두 낡은 상태이기 때문입니다(테스트는 이것을 요구하지 않지만, 실전 문제는 요구합니다).\n- `WorldX`: 낡았으면 다시 계산하고 `RecalcCount`를 1 올린 뒤 표시를 끕니다. 계산에 부모의 `WorldX`가 필요하므로 낡은 조상도 이때 함께(각자 한 번씩) 계산됩니다. 낡지 않았으면 아무것도 계산하지 않습니다.\n\n형제나 다른 가지의 노드는 읽기 전까지 계산하지 않습니다. 부모가 먼저 읽혀 다시 계산되었더라도, 아직 읽지 않은 자식은 여전히 낡은 것이어야 합니다.', {
  bridge: 't10-impl-dirty-flag-scene-graph',
  warm: [['배를 움직였을 때, 배 위의 해적의 월드 위치를 낡았다고 표시해야 하는 이유는?', '해적의 월드 위치는 배의 위치로 계산한 값이기 때문에', '해적의 `localX`가 바뀌었기 때문에', '표시하지 않으면 예외가 나기 때문에', '해적의 로컬 값은 그대로지만 월드 값은 부모의 월드 값에 더한 것이라, 부모가 바뀌면 틀린 값이 됩니다.']],
  steps: ['`SetLocalX`: 값을 넣고 `MarkDirty`를 부른다', '`MarkDirty`: 이미 낡았으면 끝낸다(자손도 이미 낡았다). 아니면 표시하고 자식마다 `MarkDirty`를 부른다', '`WorldX`: 낡았으면 부모의 `WorldX`에 `localX`를 더한다(부모가 없으면 `localX`)', '횟수를 올리고 표시를 끈 뒤 `worldX`를 돌려준다'],
  code: `public class Node
{
    private readonly Node parent;
    private readonly List<Node> children = new List<Node>();
    private float localX;
    private float worldX;
    private bool dirty = true;

    public int RecalcCount { get; private set; }

    public Node(Node parent)
    {
        this.parent = parent;
        if (parent != null) parent.children.Add(this);
    }

    public void SetLocalX(float x)
    {
        //{
        localX = x;
        ⟦MarkDirty⟧();
        //}
    }

    private void MarkDirty()
    {
        //{
        if (dirty) return;
        dirty = ⟦true⟧;
        foreach (Node c in ⟦children⟧) c.MarkDirty();
        //}
    }

    public float WorldX
    {
        get
        {
            //{
            if (⟦dirty⟧)
            {
                worldX = parent == null ? localX : ⟦parent.WorldX⟧ + localX;
                RecalcCount++;
                dirty = ⟦false⟧;
            }
            return worldX;
            //}
        }
    }
}`,
  extra: `class Scene
{
    public Node Ship, Mast, Pirate, Cannon;
    // 배(10) ─ 돛대(2) ─ 해적(1), 배 ─ 대포(-3)
    public Scene()
    {
        Ship = new Node(null); Mast = new Node(Ship); Pirate = new Node(Mast); Cannon = new Node(Ship);
        Ship.SetLocalX(10f); Mast.SetLocalX(2f); Pirate.SetLocalX(1f); Cannon.SetLocalX(-3f);
    }
    public string Counts => Ship.RecalcCount + "," + Mast.RecalcCount + "," + Pirate.RecalcCount + "," + Cannon.RecalcCount;
}`,
  tests: [
    ['읽은 노드까지의 길만 한 번씩 계산', 'var s = new Scene(); float x = s.Pirate.WorldX; return Eq(x, 13f) ?? Eq(s.Counts, "1,1,1,0");'],
    ['다시 읽으면 계산하지 않는다', 'var s = new Scene(); float a = s.Pirate.WorldX; float b = s.Pirate.WorldX; float c = s.Mast.WorldX; return Eq((a, b, c), (13f, 13f, 12f)) ?? Eq(s.Counts, "1,1,1,0");'],
    ['부모를 움직이면 자손의 값이 바뀐다', 'var s = new Scene(); float before = s.Pirate.WorldX; s.Ship.SetLocalX(20f); return Eq((before, s.Pirate.WorldX), (13f, 23f)) ?? Eq(s.Counts, "2,2,2,0");'],
    ['자식만 움직이면 조상은 다시 계산하지 않는다', 'var s = new Scene(); float before = s.Pirate.WorldX; s.Pirate.SetLocalX(5f); return Eq((before, s.Pirate.WorldX), (13f, 17f)) ?? Eq(s.Counts, "1,1,2,0");'],
    ['부모가 먼저 계산되어도 읽지 않은 자식은 낡은 채', 'var s = new Scene(); float c0 = s.Cannon.WorldX; s.Ship.SetLocalX(20f); float ship = s.Ship.WorldX; return Eq((c0, ship, s.Cannon.WorldX, s.Pirate.WorldX), (7f, 20f, 17f, 23f)) ?? Eq(s.Counts, "2,1,1,2");'],
    ['바꾸기만 하면 계산하지 않고, 여러 번 바꿔도 읽을 때 한 번', 'var s = new Scene(); s.Ship.SetLocalX(1f); s.Ship.SetLocalX(2f); s.Mast.SetLocalX(3f); string none = s.Counts; float x = s.Pirate.WorldX; return Eq((none, x), ("0,0,0,0", 6f)) ?? Eq(s.Counts, "1,1,1,0");'],
  ] }),

/* ---------- 책임 연쇄 ---------- */
d('b10-chain-consume', 'design', 1, '위 계층부터 물어보고, 처리한 곳에서 멈추기', '입력을 받는 계층이 위에서부터 순서대로 `layers`에 들어 있습니다(0번이 맨 위, 예: 팝업 → 인벤토리 → 캐릭터). 각 계층은 입력을 받아 자기가 처리했으면 `true`를 돌려주는 함수이고, `layers[i](input)`처럼 부릅니다. `Dispatch`는 0번부터 차례로 부르다가, 처음으로 `true`를 돌려준 계층의 번호를 돌려줍니다. 그 아래 계층은 부르지 않습니다. 아무도 처리하지 않았으면(계층이 없을 때 포함) -1입니다. 각 계층은 많아야 한 번만 부릅니다.', {
  bridge: 't10-impl-chain-of-responsibility-input',
  warm: [['팝업이 `Esc`를 처리했는데 아래 계층에도 계속 넘기면?', '팝업이 닫히면서 일시정지 메뉴도 같이 열린다', '아무 문제 없다', '팝업이 닫히지 않는다', '한 입력은 한 계층만 처리해야 합니다. 처리한 곳에서 멈추지 않으면 아래 계층도 같은 입력에 반응합니다.']],
  steps: ['0번부터 차례로 부른다', '`true`가 나오면 그 번호를 바로 돌려준다', '끝까지 없으면 -1'],
  code: `public static class InputChain
{
    public static int Dispatch(List<Func<string, bool>> layers, string input)
    {
        //{
        for (int i = 0; i < ⟦layers.Count⟧; i++)
        {
            if (layers[i](⟦input⟧)) return ⟦i⟧;
        }
        return ⟦-1⟧;
        //}
    }
}`,
  extra: `static class ChainTest
{
    // 이름을 log에 남기고, 입력이 want와 같을 때만 처리하는 계층
    public static Func<string, bool> Layer(string name, string want, List<string> log)
    {
        return input => { log.Add(name); return input == want; };
    }
    public static string Run(string input, out int result)
    {
        var log = new List<string>();
        var layers = new List<Func<string, bool>> { Layer("popup", "esc", log), Layer("inventory", "click", log), Layer("character", "click", log) };
        result = InputChain.Dispatch(layers, input);
        return string.Join(",", log);
    }
}`,
  tests: [
    ['맨 위가 처리하면 아래는 부르지 않는다', 'string log = ChainTest.Run("esc", out int r); return Eq((r, log), (0, "popup"));'],
    ['가운데가 처리하면 그 아래는 부르지 않는다', 'string log = ChainTest.Run("click", out int r); return Eq((r, log), (1, "popup,inventory"));'],
    ['아무도 처리하지 않으면 모두 한 번씩', 'string log = ChainTest.Run("jump", out int r); return Eq((r, log), (-1, "popup,inventory,character"));'],
    ['계층이 없을 때', 'InputChain.Dispatch(new List<Func<string, bool>>(), "esc")', '-1'],
    ['맨 아래만 처리할 때', 'var log = new List<string>(); var layers = new List<Func<string, bool>> { ChainTest.Layer("ui", "none", log), ChainTest.Layer("world", "move", log) }; return Eq((InputChain.Dispatch(layers, "move"), string.Join(",", log)), (1, "ui,world"));'],
  ] }),

/* ---------- 컴포넌트 ---------- */
d('b10-collect-components', 'design', 1, '붙어 있는 부품 중에서 원하는 종류만 고르기', '엔티티에 붙은 부품(컴포넌트)이 `parts`에 순서대로 들어 있습니다. 그중 `T`로 볼 수 있는 것(`is T`)만 `results`에 순서대로 담으세요. `T`는 클래스일 수도 있고 인터페이스일 수도 있습니다. 담기 전에 `results`를 먼저 비웁니다. `parts`는 고치지 않습니다.', {
  bridge: 't10-impl-component-entity',
  warm: [['`Health`가 `IDamageable`을 구현할 때, `Health` 객체 `p`에 대해 `p is IDamageable`은?', '`true`', '`false`', '컴파일 오류', '`is`는 그 객체를 해당 형식으로 볼 수 있는지 묻습니다. 구현한 인터페이스와 부모 클래스에도 `true`입니다.']],
  steps: ['`results`를 비운다', '`parts`를 차례로 돌며 `is T`인지 본다', '맞으면 `T`로 바꾼 것을 `results`에 넣는다'],
  code: `public static class Parts
{
    public static void Collect<T>(List<object> parts, List<T> results) where T : class
    {
        //{
        results.⟦Clear⟧();
        foreach (object p in ⟦parts⟧)
        {
            if (p ⟦is T⟧ t) results.Add(⟦t⟧);
        }
        //}
    }
}`,
  unity: 'Unity의 `GetComponents<T>(List<T> results)`도 결과 목록을 받아 채워 주고, `T`에 인터페이스를 쓸 수 있습니다.',
  extra: PART_EXTRA,
  tests: [
    ['인터페이스로 고르면 구현한 것이 모두', 'var h = new Health(); var m = new Mover(); var s = new Shield(); var r = new List<IDamageable>(); Parts.Collect(new List<object> { h, m, s }, r); return Eq((r.Count, r.Count == 2 && ReferenceEquals(r[0], h) && ReferenceEquals(r[1], s)), (2, true));'],
    ['클래스로 고르면 그 종류만', 'var h = new Health(); var r = new List<Health>(); Parts.Collect(new List<object> { new Mover(), h, new Shield() }, r); return Eq((r.Count, r.Count == 1 && ReferenceEquals(r[0], h)), (1, true));'],
    ['먼저 비운다', 'var r = new List<Mover> { new Mover(), new Mover() }; Parts.Collect(new List<object> { new Health() }, r); return Eq(r.Count, 0);'],
    ['부품이 없을 때', 'var r = new List<IDamageable>(); Parts.Collect(new List<object>(), r); return Eq(r.Count, 0);'],
    ['parts는 그대로', 'var parts = new List<object> { new Health(), new Mover() }; var r = new List<object>(); Parts.Collect(parts, r); return Eq((parts.Count, r.Count), (2, 2));'],
  ] }),

/* ---------- 계층형 상태 기계 ---------- */
d('b10-path-to-root', 'design', 1, '상태에서 꼭대기까지: 부모를 따라 올라가기', '계층형 상태 기계에서는 상태가 다른 상태 안에 들어 있습니다(예: Idle은 Grounded 안에, Grounded는 Alive 안에). 상태는 번호로 나타내고, `parent[s]`는 `s`를 품은 상위 상태의 번호입니다. 맨 위 상태는 `parent[s]`가 -1입니다. `state`에서 시작해 맨 위 상태까지 올라가며 만나는 번호를 차례로 담아 돌려주세요. 첫 값은 `state` 자신이고 마지막 값은 맨 위 상태입니다. `state`는 올바른 번호로 들어옵니다.', {
  bridge: 't10-impl-hsm-nested-states',
  warm: [['Idle 상태에 있을 때 "지금 Grounded 안에 있나?"의 답은?', '그렇다. Idle의 조상은 모두 함께 켜져 있다', '아니다. 지금 상태는 Idle 하나뿐이다', '알 수 없다', '안쪽 상태에 있으면 그것을 품은 바깥 상태들도 모두 활성입니다. 이 문제의 결과가 바로 그 활성 상태들입니다.']],
  steps: ['빈 목록을 만든다', '`state`에서 시작해 -1이 나올 때까지 번호를 담고 부모로 올라간다', '목록을 돌려준다'],
  code: `public static class StateTree
{
    public static List<int> PathToRoot(int[] parent, int state)
    {
        //{
        var path = new List<int>();
        for (int s = state; s ⟦!= -1⟧; s = ⟦parent[s]⟧)
        {
            path.⟦Add⟧(s);
        }
        return ⟦path⟧;
        //}
    }
}`,
  extra: HSM_EXTRA,
  tests: [
    ['두 단계 위까지', 'StateTree.PathToRoot(Tree.Parent, 2)', 'new List<int> { 2, 1, 0 }'],
    ['다른 가지', 'StateTree.PathToRoot(Tree.Parent, 6)', 'new List<int> { 6, 4, 0 }'],
    ['맨 위 상태는 자기 자신뿐', 'StateTree.PathToRoot(Tree.Parent, 0)', 'new List<int> { 0 }'],
    ['부모가 없는 다른 맨 위 상태', 'StateTree.PathToRoot(Tree.Parent, 7)', 'new List<int> { 7 }'],
    ['가운데 상태', 'StateTree.PathToRoot(Tree.Parent, 4)', 'new List<int> { 4, 0 }'],
  ] }),

d('b10-hsm-exit-enter', 'design', 3, '계층형 상태 기계의 전이: 어디까지 나가고 어디부터 들어가나', '상태 트리는 `parent`(상위 상태 번호, 맨 위는 -1)와 `names`(이름)로 주어집니다. 지금 가장 안쪽 상태가 `from`이면 `from`과 그 조상이 모두 활성입니다. `to`로 전이할 때 부를 훅을 순서대로 담아 돌려주세요. 나가는 훅은 `"-이름"`, 들어가는 훅은 `"+이름"`입니다.\n\n1. 기준 상태 K를 찾습니다. `to`의 부모부터 위로 올라가며 처음 만나는 활성 상태가 K입니다. 끝까지 없으면 K는 -1입니다(트리 바깥).\n2. `from`에서 시작해 K 바로 아래 상태까지, 안쪽에서 바깥쪽 순서로 나갑니다.\n3. K 바로 아래 상태에서 시작해 `to`까지, 바깥쪽에서 안쪽 순서로 들어갑니다.\n\nK와 그 위의 상태는 건드리지 않습니다. `to`가 `from` 자신이면 K는 그 부모이므로 한 번 나갔다가 다시 들어갑니다. `to`가 `from`의 조상이면 그 조상까지 나갔다가 그 조상에 다시 들어갑니다. `to`가 `from` 안쪽의 상태이면 K는 `from`이므로 나가는 것 없이 들어가기만 합니다. `from`과 `to`는 올바른 번호로 들어옵니다.', {
  bridge: 't10-impl-hsm-nested-states',
  unity: '실전 문제에서는 `to`에 들어간 뒤 `to`의 "초기 자식"을 따라 더 안쪽으로 들어가는 단계가 하나 더 있습니다(예: Grounded로 가면 Idle까지 들어감). 이 문제에서는 `to`에서 멈춥니다.',
  warm: [['Idle(Grounded 안)에서 Run(Grounded 안)으로 갈 때 Grounded의 나가는 훅을 부르나?', '부르지 않는다. Grounded는 전이 전후에 계속 활성이다', '부른다. 전이할 때는 항상 모두 나간다', '들어가는 훅만 부른다', '공통 조상은 건드리지 않습니다. 그래서 발밑 먼지 효과처럼 Grounded에 건 것이 Idle과 Run 사이에서 꺼졌다 켜지지 않습니다.']],
  steps: ['`from`에서 꼭대기까지의 상태를 활성으로 표시한다', '`to`의 부모부터 올라가며 활성인 첫 상태 K를 찾는다', '`from`부터 K 전까지 올라가며 `"-이름"`을 담는다', '`to`부터 K 전까지 올라가며 번호를 모은다', '모은 것을 거꾸로 돌며 `"+이름"`을 담는다'],
  code: `public static class Hsm
{
    public static List<string> Plan(int[] parent, string[] names, int from, int to)
    {
        //{
        var active = new HashSet<int>();
        for (int s = from; s != -1; s = parent[s]) active.Add(s);

        int k = ⟦parent[to]⟧;
        while (k != -1 && ⟦!active.Contains(k)⟧) k = parent[k];

        var log = new List<string>();
        for (int s = from; s ⟦!= k⟧; s = parent[s]) log.Add("-" + names[s]);

        var enter = new List<int>();
        for (int s = ⟦to⟧; s != k; s = parent[s]) enter.Add(s);
        for (int i = enter.Count - 1; i ⟦>= 0⟧; i--) log.Add("+" + names[enter[i]]);
        return log;
        //}
    }
}`,
  extra: HSM_EXTRA + `
static class HsmTest
{
    public static string Run(int from, int to) => string.Join(" ", Hsm.Plan(Tree.Parent, Tree.Names, from, to));
}`,
  tests: [
    ['같은 부모 아래의 형제로', 'HsmTest.Run(2, 3)', '"-Idle +Run"'],
    ['다른 가지로: 공통 조상은 그대로', 'HsmTest.Run(2, 5)', '"-Idle -Grounded +Airborne +Jump"'],
    ['다른 트리로: 모두 나간다', 'HsmTest.Run(2, 7)', '"-Idle -Grounded -Alive +Dead"'],
    ['다른 트리에서 깊은 상태로: 바깥부터 들어간다', 'HsmTest.Run(7, 6)', '"-Dead +Alive +Airborne +Fall"'],
    ['자기 자신으로', 'HsmTest.Run(2, 2)', '"-Idle +Idle"'],
    ['조상으로: 그 조상도 나갔다 들어온다', 'HsmTest.Run(3, 1)', '"-Run -Grounded +Grounded"'],
    ['안쪽 상태로: 나가는 것 없이 들어가기만', 'HsmTest.Run(1, 2)', '"+Idle"'],
    ['두 단계 안쪽으로', 'HsmTest.Run(0, 6)', '"+Airborne +Fall"'],
  ] }),

/* ---------- Observer ---------- */
d('b10-publish-count', 'cs-event', 1, '알리는 도중에 구독이 늘어도 안전하게', '`Channel`은 구독한 함수들을 `handlers`에 순서대로 가지고 있습니다. `Publish(value)`는 `Publish`가 시작될 때 이미 있던 구독자만 구독한 순서대로 한 번씩 부릅니다. 구독자가 불리는 도중에 `Subscribe`로 새 구독자를 넣을 수 있는데, 새 구독자는 이번 `Publish`에서는 부르지 않고 다음 `Publish`부터 부릅니다. 이때 예외가 나도 안 됩니다. (`foreach`로 도는 중에 목록이 바뀌면 `InvalidOperationException`이 납니다.) 목록을 통째로 복사해 두고 도는 방법(`ToArray`, `ToList`)도 결과는 같지만, 부를 때마다 메모리를 새로 잡습니다. 여기서는 복사하지 않고 시작할 때의 개수만 기억해 둡니다.', {
  bridge: 't10-impl-observer-event-channel',
  warm: [['`for (int i = 0; i < handlers.Count; i++)`로 돌면서 도중에 구독자가 하나 늘면?', '새 구독자도 이번에 불린다', '예외가 난다', '새 구독자는 다음부터 불린다', '`handlers.Count`를 매번 다시 읽기 때문에 늘어난 만큼 더 돕니다. 시작할 때의 개수를 변수에 담아 두어야 합니다.']],
  steps: ['시작할 때의 구독자 수를 변수에 담는다', '0번부터 그 수만큼만 번호로 돌며 부른다'],
  code: `public class Channel
{
    private readonly List<Action<int>> handlers = new List<Action<int>>();

    public void Subscribe(Action<int> handler) { handlers.Add(handler); }

    public void Publish(int value)
    {
        //{
        int count = ⟦handlers.Count⟧;
        for (int i = 0; i < ⟦count⟧; i++)
        {
            handlers[⟦i⟧](⟦value⟧);
        }
        //}
    }
}`,
  tests: [
    ['구독한 순서대로 값을 받는다', 'var log = new List<int>(); var c = new Channel(); c.Subscribe(v => log.Add(v + 1)); c.Subscribe(v => log.Add(v + 2)); c.Publish(10); return Eq(log, new List<int> { 11, 12 });'],
    ['도중에 넣은 구독자는 이번에는 부르지 않는다', 'var log = new List<int>(); var c = new Channel(); c.Subscribe(v => { log.Add(1); c.Subscribe(w => log.Add(9)); }); c.Subscribe(v => log.Add(2)); c.Publish(0); return Eq(log, new List<int> { 1, 2 });'],
    ['다음 Publish부터는 맨 뒤에서 불린다', 'var log = new List<int>(); var c = new Channel(); bool added = false; c.Subscribe(v => { log.Add(1); if (!added) { added = true; c.Subscribe(w => log.Add(9)); } }); c.Subscribe(v => log.Add(2)); c.Publish(0); c.Publish(0); return Eq(log, new List<int> { 1, 2, 1, 2, 9 });'],
    ['구독자가 없어도 예외 없음', 'var c = new Channel(); c.Publish(5); return Eq(true, true);'],
    ['마지막 구독자가 넣어도 이번에는 부르지 않는다', 'var log = new List<int>(); var c = new Channel(); c.Subscribe(v => log.Add(1)); c.Subscribe(v => { log.Add(2); c.Subscribe(w => log.Add(9)); }); c.Publish(0); return Eq(log, new List<int> { 1, 2 });'],
  ] }),
];
