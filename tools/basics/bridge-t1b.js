'use strict';
/* 중간 단계 문제 2차: 트랙 1(C#). 쉬운 첫걸음 7개와 어려운 문제 3개. 형식은 drills.js와 같고, bridge에 목표 실전 문제 id를 적습니다. */
const d = (id, unit, level, title, task, o) => ({ id, unit, level, title, task, ...o });
/* 예외가 나야 통과하는 테스트 본문 */
const mustThrow = (type, setup, act) => `${setup} try { ${act} return "예외가 나지 않았습니다"; } catch (${type}) { return null; }`;

module.exports = [
/* ---------- 버프 테이블: 스왑 제거와 세대 핸들 ---------- */
d('b1-swap-remove', 'cs-collection', 1, '뒤를 당기지 않고 지우기: 마지막 값을 빈자리로', '배열 `items`의 앞쪽 `count`개만 살아 있는 값입니다(그 뒤는 쓰지 않는 칸입니다). `index`번 값을 지우세요. 뒤의 값을 모두 한 칸씩 당기지 말고, 살아 있는 값 중 마지막 값(`count - 1`번)을 `index`번 자리로 옮깁니다. 돌려주는 값은 새 개수 `count - 1`입니다. `index`는 0 이상 `count` 미만으로 들어옵니다. 다른 살아 있는 값의 자리는 바뀌지 않습니다.', {
  bridge: 't1-impl-soa-buff-table-generation-handles',
  warm: [['살아 있는 값이 `{ 10, 20, 30, 40 }`일 때 1번을 이 방식으로 지우면 앞의 3개는?', '`{ 10, 40, 30 }`', '`{ 10, 30, 40 }`', '`{ 40, 10, 30 }`', '마지막 값 40이 빈자리인 1번으로 옵니다. 순서는 달라지지만 한 번만 옮기면 됩니다.']],
  steps: ['마지막 살아 있는 값의 번호를 구한다', '그 값을 `index`번 자리에 넣는다', '새 개수를 돌려준다'],
  code: `public static class Packed
{
    public static int RemoveAt(int[] items, int count, int index)
    {
        //{
        int last = ⟦count - 1⟧;
        items[⟦index⟧] = items[⟦last⟧];
        return ⟦last⟧;
        //}
    }
}`,
  tests: [
    ['가운데를 지우면 마지막 값이 온다', 'var a = new[] { 10, 20, 30, 40 }; int n = Packed.RemoveAt(a, 4, 1); return Eq((n, a[0], a[1], a[2]), (3, 10, 40, 30));'],
    ['마지막을 지우면 앞은 그대로', 'var a = new[] { 10, 20, 30 }; int n = Packed.RemoveAt(a, 3, 2); return Eq((n, a[0], a[1]), (2, 10, 20));'],
    ['하나뿐일 때', 'var a = new[] { 5 }; return Eq(Packed.RemoveAt(a, 1, 0), 0);'],
    ['배열 길이가 아니라 count가 기준', 'var a = new[] { 1, 2, 3, 99, 99 }; int n = Packed.RemoveAt(a, 3, 0); return Eq((n, a[0], a[1]), (2, 3, 2));'],
    ['두 번 이어서 지우기', 'var a = new[] { 1, 2, 3, 4 }; int n = Packed.RemoveAt(a, 4, 0); n = Packed.RemoveAt(a, n, 0); return Eq((n, a[0], a[1]), (2, 3, 2));'],
  ] }),

d('b1-handle-alive', 'memory', 1, '이 핸들은 아직 살아 있나: 슬롯 번호와 세대 비교', '핸들은 "몇 번 슬롯의 몇 번째 주인"인지 적어 둔 값입니다. `Slot`은 슬롯 번호, `Generation`(세대)은 그 슬롯을 받았을 때의 세대입니다. 슬롯의 주인이 바뀔 때마다 그 슬롯의 세대가 1씩 올라가므로, 세대가 다르면 옛 핸들입니다. `generations[i]`는 `i`번 슬롯의 지금 세대입니다. `IsAlive`는 `h.Slot`이 0 이상 `generations.Length` 미만이고 `generations[h.Slot]`이 `h.Generation`과 같을 때만 `true`를 돌려줍니다. 슬롯 번호가 범위 밖이면 예외 없이 `false`입니다.', {
  bridge: 't1-impl-soa-buff-table-generation-handles',
  warm: [['2번 슬롯의 지금 세대가 3인데 핸들이 (슬롯 2, 세대 2)라면?', '죽은 핸들이다. 그 자리는 이미 다른 주인이 쓴다', '살아 있다. 슬롯 번호가 같으니까', '예외를 던져야 한다', '슬롯 번호만 보면 자리를 물려받은 다른 것을 가리키게 됩니다. 세대까지 같아야 같은 것입니다.']],
  steps: ['슬롯 번호가 범위 밖이면 `false`', '그 슬롯의 지금 세대와 핸들의 세대가 같은지 돌려준다'],
  code: `public readonly struct Handle
{
    public readonly int Slot;
    public readonly int Generation;
    public Handle(int slot, int generation) { Slot = slot; Generation = generation; }
}

public static class Handles
{
    public static bool IsAlive(int[] generations, Handle h)
    {
        //{
        if (h.Slot ⟦< 0⟧ || h.Slot ⟦>=⟧ generations.Length) return false;
        return generations[⟦h.Slot⟧] ⟦==⟧ h.Generation;
        //}
    }
}`,
  tests: [
    ['세대가 같으면 살아 있다', 'Handles.IsAlive(new[] { 1, 3, 1 }, new Handle(1, 3))', 'true'],
    ['세대가 다르면 죽었다', 'Handles.IsAlive(new[] { 1, 3, 1 }, new Handle(1, 2))', 'false'],
    ['슬롯 번호가 길이와 같으면 범위 밖', 'Handles.IsAlive(new[] { 1, 3, 1 }, new Handle(3, 1))', 'false'],
    ['음수 슬롯', 'Handles.IsAlive(new[] { 1, 3, 1 }, new Handle(-1, 1))', 'false'],
    ['마지막 슬롯', 'Handles.IsAlive(new[] { 1, 3, 5 }, new Handle(2, 5))', 'true'],
    ['세대가 1부터면 기본값 핸들은 죽었다', 'Handles.IsAlive(new[] { 1, 1 }, default(Handle))', 'false'],
  ] }),

d('b1-slot-table', 'memory', 3, '슬롯 표: 빈자리를 다시 쓰고, 옛 핸들은 세대로 걸러 내기', '값을 슬롯에 넣고 핸들로 찾는 `SlotTable`을 완성하세요. 빈 슬롯 번호는 `free` 스택에, 슬롯의 지금 세대는 `generations`에(모두 1에서 시작), 슬롯이 쓰이는 중인지는 `used`에 들어 있습니다.\n\n- `TryAdd(value, out handle)`: 빈 슬롯이 없으면 `handle`을 `default(Handle)`로 두고 `false`. 있으면 `free`에서 하나를 꺼내 값을 넣고, 쓰는 중으로 표시하고, `Count`를 1 올리고, (그 슬롯 번호, 그 슬롯의 지금 세대)를 핸들로 주고 `true`.\n- `IsAlive(h)`: 슬롯 번호가 0 이상 용량 미만이고, 그 슬롯이 쓰이는 중이고, 세대가 같을 때만 `true`.\n- `Remove(h)`: 살아 있지 않은 핸들이면 아무것도 바꾸지 않고 `false`. 살아 있으면 쓰는 중 표시를 끄고, 그 슬롯의 세대를 1 올리고, 슬롯 번호를 `free`에 돌려놓고, `Count`를 1 내리고 `true`.\n- `Get(h)`: 살아 있으면 값, 아니면 -1.\n\n세대를 올리기 때문에, 같은 자리에 새 값이 들어온 뒤에도 옛 핸들은 죽은 것으로 판정됩니다.', {
  bridge: 't1-impl-soa-buff-table-generation-handles',
  warm: [['`Remove`에서 세대를 올리지 않으면 생기는 일은?', '그 자리에 새 값이 들어오면 옛 핸들이 새 값을 가리킨다', '빈 슬롯을 다시 쓸 수 없다', '`Count`가 음수가 된다', '옛 핸들과 새 핸들의 슬롯 번호와 세대가 똑같아져 구별할 수 없습니다.']],
  steps: ['`TryAdd`: 빈 슬롯이 없으면 `false`, 있으면 꺼내서 값과 표시를 채우고 핸들을 만든다', '`IsAlive`: 범위, 쓰는 중, 세대 세 가지를 모두 본다', '`Remove`: 살아 있을 때만 표시를 끄고 세대를 올리고 슬롯을 돌려놓는다', '`Get`: `IsAlive`로 먼저 확인한다'],
  code: `public readonly struct Handle
{
    public readonly int Slot;
    public readonly int Generation;
    public Handle(int slot, int generation) { Slot = slot; Generation = generation; }
}

public class SlotTable
{
    private readonly int[] values;
    private readonly int[] generations;
    private readonly bool[] used;
    private readonly Stack<int> free = new Stack<int>();

    public int Count { get; private set; }

    public SlotTable(int capacity)
    {
        values = new int[capacity];
        generations = new int[capacity];
        used = new bool[capacity];
        for (int i = capacity - 1; i >= 0; i--)
        {
            generations[i] = 1;
            free.Push(i);
        }
    }

    public bool TryAdd(int value, out Handle handle)
    {
        //{
        handle = default(Handle);
        if (free.Count ⟦== 0⟧) return false;
        int slot = free.⟦Pop⟧();
        values[slot] = value;
        used[slot] = true;
        Count++;
        handle = new Handle(slot, ⟦generations[slot]⟧);
        return true;
        //}
    }

    public bool IsAlive(Handle h)
    {
        //{
        if (h.Slot < 0 || h.Slot >= generations.Length) return false;
        return used[h.Slot] && generations[h.Slot] ⟦==⟧ h.Generation;
        //}
    }

    public bool Remove(Handle h)
    {
        //{
        if (!IsAlive(h)) return false;
        used[h.Slot] = false;
        generations[h.Slot]⟦++⟧;
        free.⟦Push⟧(h.Slot);
        Count--;
        return true;
        //}
    }

    public int Get(Handle h)
    {
        //{
        return IsAlive(h) ? values[h.Slot] : -1;
        //}
    }
}`,
  tests: [
    ['넣고 핸들로 읽기', 'var t = new SlotTable(4); t.TryAdd(50, out Handle a); t.TryAdd(60, out Handle b); return Eq((t.Get(a), t.Get(b), t.Count), (50, 60, 2));'],
    ['지운 핸들은 죽고, 두 번 지울 수 없다', 'var t = new SlotTable(4); t.TryAdd(50, out Handle a); bool first = t.Remove(a); bool second = t.Remove(a); return Eq((first, second, t.IsAlive(a), t.Get(a), t.Count), (true, false, false, -1, 0));'],
    ['자리가 다시 쓰여도 옛 핸들은 죽어 있다', 'var t = new SlotTable(1); t.TryAdd(10, out Handle a); t.Remove(a); bool ok = t.TryAdd(20, out Handle b); return Eq((ok, t.IsAlive(a), t.Get(a), t.Get(b), t.Remove(a), t.Count), (true, false, -1, 20, false, 1));'],
    ['가득 차면 false와 죽은 핸들', 'var t = new SlotTable(2); t.TryAdd(1, out Handle a); t.TryAdd(2, out Handle b); bool ok = t.TryAdd(3, out Handle c); return Eq((ok, t.IsAlive(c), t.Count, t.Get(a), t.Get(b)), (false, false, 2, 1, 2));'],
    ['기본값·범위 밖·안 쓰는 슬롯의 핸들', 'var t = new SlotTable(3); t.TryAdd(7, out Handle a); return Eq((t.IsAlive(default(Handle)), t.IsAlive(new Handle(3, 1)), t.IsAlive(new Handle(-1, 1)), t.IsAlive(new Handle(2, 1)), t.IsAlive(a)), (false, false, false, false, true));'],
    ['하나를 지워도 다른 핸들은 그대로', 'var t = new SlotTable(3); t.TryAdd(1, out Handle a); t.TryAdd(2, out Handle b); t.TryAdd(3, out Handle c); t.Remove(b); t.TryAdd(4, out Handle e); return Eq((t.Get(a), t.Get(b), t.Get(c), t.Get(e), t.Count), (1, -1, 3, 4, 3));'],
  ] }),

/* ---------- 타이머 휠 ---------- */
d('b1-wheel-slot', 'cs-basic', 1, '타이머 휠: 이 예약은 몇 번 칸에 넣나', '타이머 휠은 칸이 `wheelSize`개인 둥근 표입니다. 시간은 "틱"이라는 정수로 세고, 지금 틱은 `now`입니다. `delay`틱 뒤에 울릴 예약의 "만기 틱"은 `now + delay`이고, 이 예약은 `만기 틱 % wheelSize`번 칸에 넣습니다. 그 칸 번호를 돌려주세요. `now`가 `long`이라 나머지도 `long`으로 나오므로, 앞에 `(int)`를 붙여 `int`로 바꿔 돌려줍니다. `now`는 0 이상, `delay`는 1 이상, `wheelSize`는 1 이상입니다.', {
  bridge: 't1-impl-timer-wheel-zero-alloc',
  warm: [['칸이 8개이고 지금이 5틱일 때, 3틱 뒤에 울릴 예약의 칸은?', '0번', '3번', '8번', '만기 틱은 5 + 3 = 8이고 8 % 8 = 0입니다. `delay`만 보면 3이 나오는데, 그러면 지금 시각이 빠집니다.']],
  steps: ['만기 틱을 구한다', '칸 수로 나눈 나머지를 `int`로 바꿔 돌려준다'],
  code: `public static class Wheel
{
    public static int SlotFor(long now, int delay, int wheelSize)
    {
        //{
        long due = ⟦now + delay⟧;
        return (int)(⟦due⟧ ⟦%⟧ wheelSize);
        //}
    }
}`,
  tests: [
    ['처음에 3틱 뒤', 'Wheel.SlotFor(0, 3, 8)', '3'],
    ['지금 시각을 더해야 한다', 'Wheel.SlotFor(5, 3, 8)', '0'],
    ['한 바퀴보다 긴 지연', 'Wheel.SlotFor(6, 20, 8)', '2'],
    ['지연이 칸 수와 같으면 지금 칸', 'Wheel.SlotFor(13, 8, 8)', '5'],
    ['칸이 하나뿐', 'Wheel.SlotFor(4, 9, 1)', '0'],
  ] }),

d('b1-mini-wheel', 'cs-collection', 3, '작은 타이머 휠: 같은 칸에 있어도 만기 틱이 지금일 때만 울리기', '`MiniWheel`을 완성하세요. 칸마다 예약 목록(`List<Timer>`)이 있고, 시간은 `Tick()`을 부를 때만 1틱씩 흐릅니다. `Now`는 지금 틱이고 0에서 시작합니다.\n\n- `Schedule(delay, payload)`: `delay`가 1보다 작으면 `ArgumentOutOfRangeException`을 던지고 아무것도 바꾸지 않습니다. 아니면 만기 틱 `Now + delay`와 `payload`를 담은 `Timer`를 `만기 틱 % 칸 수`번 칸의 목록 맨 뒤에 넣고 `Pending`을 1 올립니다.\n- `Tick()`: `Now`를 1 올린 다음, `Now % 칸 수`번 칸에서 만기 틱이 `Now`와 같은 예약만 골라 그 `payload`를 넣은 순서대로 담아 돌려줍니다. 울린 예약은 칸에서 지우고 그 수만큼 `Pending`을 내립니다. 만기 틱이 다른 예약(한 바퀴 넘게 남은 것)은 그대로 둡니다. 울릴 것이 없으면 빈 목록입니다.\n\n이미 만들어져 있는 `CountInSlot(i)`는 `i`번 칸에 남아 있는 예약 수입니다. 테스트가 울린 예약을 칸에서 지웠는지 볼 때 씁니다.', {
  bridge: 't1-impl-timer-wheel-zero-alloc',
  warm: [['칸이 4개이고 지금이 0틱일 때 2틱 뒤와 6틱 뒤 예약은?', '둘 다 2번 칸에 들어가므로 만기 틱까지 비교해야 한다', '서로 다른 칸에 들어간다', '6틱 뒤 예약은 넣을 수 없다', '6 % 4도 2입니다. 칸만 보고 울리면 6틱 뒤 예약이 2틱에 울립니다.']],
  steps: ['`Schedule`: 지연을 검사하고 만기 틱을 구한다', '만기 틱을 칸 수로 나눈 나머지 칸에 넣고 `Pending`을 올린다', '`Tick`: `Now`를 올리고 지금 칸을 고른다', '만기 틱이 `Now`인 것만 순서대로 담고, 칸에서 지운다', '`Pending`을 울린 수만큼 내린다'],
  code: `public struct Timer
{
    public long Due;
    public int Payload;
}

public class MiniWheel
{
    private readonly List<Timer>[] slots;

    public long Now { get; private set; }
    public int Pending { get; private set; }

    public MiniWheel(int size)
    {
        slots = new List<Timer>[size];
        for (int i = 0; i < size; i++) slots[i] = new List<Timer>();
    }

    // i번 칸에 남아 있는 예약 수(테스트용)
    public int CountInSlot(int i) { return slots[i].Count; }

    public void Schedule(int delay, int payload)
    {
        //{
        if (delay ⟦< 1⟧) throw new ArgumentOutOfRangeException(nameof(delay));
        long due = ⟦Now + delay⟧;
        slots[(int)(due ⟦%⟧ slots.Length)].Add(new Timer { Due = due, Payload = payload });
        Pending++;
        //}
    }

    public List<int> Tick()
    {
        //{
        Now++;
        long now = Now;
        List<Timer> slot = slots[(int)(⟦now⟧ % slots.Length)];
        var fired = new List<int>();
        foreach (Timer t in slot)
        {
            if (t.Due ⟦== now⟧) fired.Add(t.Payload);
        }
        slot.RemoveAll(t => t.Due == now);
        Pending ⟦-=⟧ fired.Count;
        return fired;
        //}
    }
}`,
  unity: '실전 문제에는 "실행 중에는 메모리를 새로 잡지 않는다"는 조건이 더 붙습니다. 그래서 칸마다 `List<Timer>`를 두지 않고, 미리 만들어 둔 배열 하나에 예약을 넣고 번호로 서로 이어 둡니다. `Tick`이 부를 때마다 새 목록을 만들어 돌려주는 것도 실전에서는 허용되지 않습니다. 이 문제에서는 그 전에 "칸은 나머지로 고르고, 울릴지는 만기 틱으로 정한다"는 규칙만 연습합니다.',
  extra: `static class WheelTest
{
    // ticks번 Tick을 부르고, 울린 것을 "틱 * 100 + payload"로 모은다.
    public static List<int> Run(MiniWheel w, int ticks)
    {
        var all = new List<int>();
        for (int i = 0; i < ticks; i++)
            foreach (int p in w.Tick()) all.Add((int)w.Now * 100 + p);
        return all;
    }
}`,
  tests: [
    ['같은 틱은 넣은 순서대로', 'var w = new MiniWheel(4); w.Schedule(2, 1); w.Schedule(1, 2); w.Schedule(2, 3); return Eq(WheelTest.Run(w, 3), new List<int> { 102, 201, 203 });'],
    ['한 바퀴보다 긴 지연은 제 틱에만', 'var w = new MiniWheel(4); w.Schedule(6, 9); w.Schedule(2, 5); return Eq(WheelTest.Run(w, 8), new List<int> { 205, 609 });'],
    ['지연이 칸 수와 같을 때', 'var w = new MiniWheel(4); w.Schedule(4, 7); var early = WheelTest.Run(w, 3); return Eq((early.Count, w.Pending), (0, 1)) ?? Eq(WheelTest.Run(w, 1), new List<int> { 407 });'],
    ['시간이 흐른 뒤의 예약', 'var w = new MiniWheel(4); WheelTest.Run(w, 3); w.Schedule(3, 8); w.Schedule(9, 4); return Eq(WheelTest.Run(w, 10), new List<int> { 608, 1204 });'],
    ['Pending은 울린 만큼만 줄어든다', 'var w = new MiniWheel(2); w.Schedule(1, 1); w.Schedule(3, 2); w.Schedule(1, 3); int before = w.Pending; w.Tick(); return Eq((before, w.Pending, w.Now), (3, 1, 1L));'],
    ['지연이 0이면 예외', mustThrow('ArgumentOutOfRangeException', 'var w = new MiniWheel(4);', 'w.Schedule(0, 1);')],
    ['지연이 음수면 예외이고 아무것도 바뀌지 않는다', 'var w = new MiniWheel(4); w.Schedule(1, 1); try { w.Schedule(-3, 2); return "예외가 나지 않았습니다"; } catch (ArgumentOutOfRangeException) { } return Eq((w.Pending, w.CountInSlot(1)), (1, 1));'],
    ['울린 예약은 칸에서 지워진다', 'var w = new MiniWheel(4); w.Schedule(2, 5); w.Schedule(6, 9); WheelTest.Run(w, 2); int mid = w.CountInSlot(2); WheelTest.Run(w, 4); return Eq((mid, w.CountInSlot(2), w.Pending), (1, 0, 0));'],
  ] }),

/* ---------- 가변 struct ---------- */
d('b1-struct-write-back', 'cs-class', 1, 'List 안의 구조체 고치기: 꺼내서 고치고 다시 넣기', '`Hp`는 구조체(struct)라서 `list[index]`로 꺼내면 복사본을 받습니다. 복사본만 고치면 목록 안의 값은 그대로입니다. 그래서 `list[index].Current -= damage;`라고 쓰면 컴파일러가 오류(CS1612)로 막습니다. `Hit`이 목록의 `index`번 체력을 `damage`만큼 실제로 줄이게 하세요. 꺼내서 고친 뒤 같은 자리에 다시 넣어야 합니다. `index`는 범위 안이고, `damage`는 0 이상이며 그 체력보다 크지 않습니다.', {
  bridge: 't1-debug-mutable-struct-damage-lost',
  warm: [['`Hp h = list[0]; h.Current -= 10;`만 실행한 뒤 `list[0].Current`는?', '그대로다. `h`는 복사본이다', '10 줄어든다', '예외가 난다', '구조체는 대입할 때 값이 통째로 복사됩니다. 목록 안의 것을 바꾸려면 다시 넣어야 합니다.']],
  steps: ['`index`번 값을 변수로 꺼낸다(복사본)', '복사본의 체력을 줄인다', '복사본을 `index`번 자리에 다시 넣는다'],
  code: `public struct Hp
{
    public int Current;
    public Hp(int current) { Current = current; }
}

public static class Minions
{
    public static void Hit(List<Hp> list, int index, int damage)
    {
        //{
        Hp h = ⟦list[index]⟧;
        h.Current ⟦-=⟧ damage;
        list[index] = ⟦h⟧;
        //}
    }
}`,
  unity: '`List<T>`와 달리 배열은 `array[i].Current -= damage;`처럼 칸을 바로 고칠 수 있습니다. 배열의 `[]`는 복사본이 아니라 그 칸 자체를 가리키기 때문입니다.',
  tests: [
    ['목록 안의 값이 줄어든다', 'var l = new List<Hp> { new Hp(100), new Hp(50) }; Minions.Hit(l, 0, 30); return Eq(l[0].Current, 70);'],
    ['다른 칸은 그대로', 'var l = new List<Hp> { new Hp(100), new Hp(50) }; Minions.Hit(l, 1, 20); return Eq((l[0].Current, l[1].Current), (100, 30));'],
    ['두 번 맞으면 쌓인다', 'var l = new List<Hp> { new Hp(100) }; Minions.Hit(l, 0, 30); Minions.Hit(l, 0, 30); return Eq(l[0].Current, 40);'],
    ['피해 0', 'var l = new List<Hp> { new Hp(9) }; Minions.Hit(l, 0, 0); return Eq((l[0].Current, l.Count), (9, 1));'],
  ] }),

/* ---------- HUD 타이머 ---------- */
d('b1-two-digits', 'cs-basic', 1, '문자열을 만들지 않고 숫자 두 자리 쓰기', '0 이상 99 이하의 `value`를 두 글자로 `buffer`에 쓰세요. 십의 자리 글자는 `buffer[offset]`에, 일의 자리 글자는 `buffer[offset + 1]`에 넣습니다. 한 자리 수는 앞에 `0`을 붙입니다(7은 `07`). 다른 칸은 건드리지 않습니다. 숫자 `d`(0~9)의 글자는 `(char)(\'0\' + d)`로 만듭니다. `ToString`처럼 문자열을 만드는 방법은 쓰지 않습니다.', {
  bridge: 't1-impl-hud-timer-char-buffer',
  warm: [['`(char)(\'0\' + 7)`은 무엇인가요?', '글자 `\'7\'`', '숫자 7', '글자 `\'0\'` 다음에 7을 붙인 문자열', '글자 `\'0\'`부터 `\'9\'`까지는 번호가 이어져 있어서, `\'0\'`에 7을 더하면 `\'7\'`의 번호가 됩니다.']],
  steps: ['십의 자리는 10으로 나눈 몫', '일의 자리는 10으로 나눈 나머지', '각 숫자에 `\'0\'`을 더해 글자로 바꿔 넣는다'],
  code: `public static class Digits
{
    public static void WriteTwo(char[] buffer, int offset, int value)
    {
        //{
        buffer[offset] = (char)(⟦'0'⟧ + value ⟦/ 10⟧);
        buffer[⟦offset + 1⟧] = (char)('0' + value ⟦% 10⟧);
        //}
    }
}`,
  tests: [
    ['두 자리 수', 'var b = "..".ToCharArray(); Digits.WriteTwo(b, 0, 34); return Eq(new string(b), "34");'],
    ['한 자리 수는 0을 붙인다', 'var b = "..".ToCharArray(); Digits.WriteTwo(b, 0, 7); return Eq(new string(b), "07");'],
    ['0', 'var b = "..".ToCharArray(); Digits.WriteTwo(b, 0, 0); return Eq(new string(b), "00");'],
    ['offset부터 쓰고 다른 칸은 그대로', 'var b = "12:..!".ToCharArray(); Digits.WriteTwo(b, 3, 5); return Eq(new string(b), "12:05!");'],
    ['가장 큰 값', 'var b = "..".ToCharArray(); Digits.WriteTwo(b, 0, 99); return Eq(new string(b), "99");'],
  ] }),

/* ---------- LINQ 지연 실행 ---------- */
d('b1-linq-snapshot', 'cs-collection', 1, 'LINQ 결과를 그 순간의 목록으로 굳히기', '`hps`에서 0보다 큰 체력만 순서대로 골라 돌려주세요. `Where`는 고르는 "방법"만 만들어 둘 뿐이고, 실제로 고르는 일은 결과를 읽을 때마다 다시 합니다. 그래서 `Where`의 결과를 그대로 돌려주면 나중에 `hps`가 바뀔 때 결과도 달라집니다. 이 함수의 결과는 부른 순간의 내용으로 굳어 있어야 합니다. 돌려준 뒤에 `hps`가 바뀌어도 결과는 바뀌지 않습니다. `hps` 자체는 고치지 않습니다.', {
  bridge: 't1-debug-linq-deferred-chain-lightning',
  warm: [['`var q = hps.Where(h => h > 0);` 다음에 `hps[0] = 0;`을 하고 `q.Count()`를 부르면?', '바뀐 `hps`로 다시 센다', '`Where`를 부른 순간의 개수를 돌려준다', '예외가 난다', '`Where`는 읽을 때마다 원본을 처음부터 다시 훑습니다. 이것을 지연 실행이라고 합니다.']],
  steps: ['`Where`로 0보다 큰 것만 고른다', '`ToList()`로 지금 결과를 새 목록에 담아 돌려준다'],
  unity: '항상 굳혀야 하는 것은 아닙니다. 늘 지금 상태를 보여 줘야 하는 값(예: 지금 살아 있는 적의 수)은 일부러 `Where` 그대로 두고, 읽을 때마다 다시 세게 합니다. 굳힐지 말지는 "언제의 내용이 필요한가"로 정합니다. 고른 뒤에 원본을 바꿀 계획이라면 바꾸기 전에 굳혀 둡니다.',
  code: `public static class Targets
{
    public static IEnumerable<int> Alive(List<int> hps)
    {
        //{
        return hps.⟦Where⟧(h => h ⟦> 0⟧).⟦ToList⟧();
        //}
    }
}`,
  tests: [
    ['0보다 큰 것만 순서대로', 'Targets.Alive(new List<int> { 10, 0, 5, -3, 8 }).ToList()', 'new List<int> { 10, 5, 8 }'],
    ['나중에 원본이 바뀌어도 그대로', 'var hps = new List<int> { 10, 0, 5 }; var r = Targets.Alive(hps); hps[0] = 0; hps.Add(7); return Eq(r.ToList(), new List<int> { 10, 5 });'],
    ['결과를 읽는 중에 원본을 고쳐도 예외 없음', 'var hps = new List<int> { 3, 4 }; int n = 0; foreach (int h in Targets.Alive(hps)) { hps.Add(1); n++; } return Eq(n, 2);'],
    ['원본은 고치지 않는다', 'var hps = new List<int> { 0, 2 }; Targets.Alive(hps); return Eq(hps, new List<int> { 0, 2 });'],
    ['빈 목록', 'Targets.Alive(new List<int>()).Count()', '0'],
  ] }),

/* ---------- IDisposable ---------- */
d('b1-dispose-once', 'cs-event', 1, 'Dispose는 몇 번 불러도 한 번만', '`SaveHandle`은 다 쓰면 `Dispose`로 정리하는 객체입니다. `Dispose`가 처음 불렸을 때만 `onClose`를 한 번 부르고, 그 뒤로 몇 번을 더 불러도 아무 일도 하지 않게(예외도 없이) 하세요. `IsOpen`은 `Dispose` 전에는 `true`, 뒤에는 `false`입니다. "정리했다"는 표시는 `onClose`를 부르기 전에 먼저 해 둡니다. 그래야 `onClose` 안에서 `Dispose`가 다시 불려도 한 번으로 끝납니다.', {
  bridge: 't1-debug-idisposable-save-writer',
  warm: [['`using (var h = new SaveHandle(...)) { ... }` 블록이 끝나면?', '`h.Dispose()`가 자동으로 불린다. 중간에 예외가 나도 불린다', '`h`가 바로 메모리에서 지워진다', '아무 일도 없다. `Dispose`는 직접 불러야 한다', '`using`은 블록을 나갈 때 `Dispose`를 부르는 `try`/`finally`를 대신 써 주는 문법입니다.']],
  steps: ['이미 정리했으면 바로 끝낸다', '정리했다고 표시한다', '`onClose`를 부른다'],
  code: `public class SaveHandle : IDisposable
{
    private readonly Action onClose;
    private bool disposed;

    public SaveHandle(Action onClose) { this.onClose = onClose; }

    public bool IsOpen => !disposed;

    public void Dispose()
    {
        //{
        if (⟦disposed⟧) ⟦return⟧;
        disposed = ⟦true⟧;
        ⟦onClose⟧();
        //}
    }
}`,
  tests: [
    ['한 번 부르면 한 번 닫힌다', 'int n = 0; var h = new SaveHandle(() => n++); h.Dispose(); return Eq(n, 1);'],
    ['세 번 불러도 한 번만', 'int n = 0; var h = new SaveHandle(() => n++); h.Dispose(); h.Dispose(); h.Dispose(); return Eq(n, 1);'],
    ['IsOpen이 바뀐다', 'var h = new SaveHandle(() => { }); bool before = h.IsOpen; h.Dispose(); return Eq((before, h.IsOpen), (true, false));'],
    ['Dispose 전에는 닫지 않는다', 'int n = 0; var h = new SaveHandle(() => n++); return Eq((n, h.IsOpen), (0, true));'],
    ['using 안에서 미리 불러도 한 번만', 'int n = 0; using (var h = new SaveHandle(() => n++)) { h.Dispose(); } return Eq(n, 1);'],
    ['onClose 안에서 Dispose가 다시 불려도 한 번만', 'int n = 0; SaveHandle h = null; h = new SaveHandle(() => { n++; if (n < 3) h.Dispose(); }); h.Dispose(); return Eq((n, h.IsOpen), (1, false));'],
    ['객체마다 따로', 'int a = 0, b = 0; var x = new SaveHandle(() => a++); var y = new SaveHandle(() => b++); x.Dispose(); return Eq((a, b, y.IsOpen), (1, 0, true));'],
  ] }),

/* ---------- ArrayPool ---------- */
d('b1-rent-clear-return', 'memory', 2, '빌린 배열 쓰기: 필요한 만큼만 지우고, 쓰고, 한 번 돌려주기', '`kinds`에는 0 이상 `kindCount` 미만의 종류 번호가 들어 있습니다(`kindCount`는 1 이상). 서로 다른 종류가 몇 가지인지 돌려주세요. 종류마다 "이미 봤다"를 적어 둘 임시 배열은 `new`로 만들지 말고 `pool.Rent(kindCount)`로 빌립니다.\n\n빌린 배열은 두 가지를 조심해야 합니다. 요청한 것보다 길 수 있고, 전에 쓰던 값이 그대로 남아 있습니다. 그래서 앞의 `kindCount`칸만 쓰고, 쓰기 전에 그 칸들을 0으로 채웁니다. 다 쓰면 `pool.Return`으로 정확히 한 번 돌려주고, 돌려준 뒤에는 그 배열을 읽지 않습니다(돌려준 배열은 곧바로 다른 곳에서 쓰기 때문에 값이 바뀝니다). `kinds`가 비어 있으면 0입니다(이때도 빌렸다면 돌려줍니다).', {
  bridge: 't1-impl-arraypool-pathfinding-scratch',
  warm: [['`pool.Rent(3)`으로 받은 배열에 대해 믿어도 되는 것은?', '길이가 3 이상이라는 것뿐이다', '길이가 정확히 3이다', '모든 칸이 0이다', '풀은 가지고 있던 더 긴 배열을 줄 수 있고, 전에 쓴 값을 지워 주지도 않습니다.']],
  steps: ['`kindCount`칸짜리 배열을 빌린다', '앞의 `kindCount`칸을 0으로 채운다', '`kinds`를 돌며 처음 보는 종류면 표시하고 수를 올린다', '배열을 돌려준 다음 수를 돌려준다'],
  code: `// 배열을 빌려주는 창고. Rent가 주는 배열은 min보다 길 수 있고, 전에 쓰던 값이 남아 있습니다.
// Return으로 돌려준 배열은 곧바로 다른 곳에서 빌려 쓴 것처럼 값이 바뀝니다.
public class IntPool
{
    private int[] spare;
    public int Rented, Returned;
    public int[] LastReturned;

    public int[] Rent(int min)
    {
        Rented++;
        int[] a = spare;
        spare = null;
        if (a == null || a.Length < min)
        {
            a = new int[min + 4];
            for (int i = 0; i < a.Length; i++) a[i] = 7;
        }
        return a;
    }

    public void Return(int[] a)
    {
        Returned++;
        LastReturned = a;
        for (int i = 0; i < a.Length; i++) a[i] = 1;
        spare = a;
    }
}

public static class Kinds
{
    public static int CountDistinct(IntPool pool, int[] kinds, int kindCount)
    {
        //{
        int[] seen = pool.⟦Rent⟧(kindCount);
        for (int i = 0; i < ⟦kindCount⟧; i++) seen[i] = 0;
        int distinct = 0;
        foreach (int k in kinds)
        {
            if (seen[k] ⟦== 0⟧)
            {
                seen[k] = 1;
                distinct++;
            }
        }
        pool.⟦Return⟧(seen);
        return distinct;
        //}
    }
}`,
  unity: '.NET의 `System.Buffers.ArrayPool<T>.Shared`가 이런 창고입니다. `Rent`로 빌리고 `Return`으로 돌려주며, 받은 배열이 요청보다 길 수 있고 값을 지워서 주지 않는다는 점도 같습니다. 실전 문제에서는 중간에 예외가 나도 돌려주어야 하므로 `try`/`finally`의 `finally`에서 `Return`을 부릅니다.',
  tests: [
    ['서로 다른 종류 세기', 'var p = new IntPool(); return Eq(Kinds.CountDistinct(p, new[] { 2, 0, 2, 2, 0 }, 3), 2);'],
    ['남아 있던 값에 속지 않는다', 'var p = new IntPool(); int first = Kinds.CountDistinct(p, new[] { 0, 1, 2, 3 }, 4); int second = Kinds.CountDistinct(p, new[] { 1, 1, 3 }, 4); return Eq((first, second), (4, 2));'],
    ['빌린 것을 정확히 한 번 돌려준다', 'var p = new IntPool(); Kinds.CountDistinct(p, new[] { 0, 1 }, 2); return Eq((p.Rented, p.Returned), (1, 1));'],
    ['돌려준 배열은 빌린 바로 그 배열', 'var p = new IntPool(); var mine = new int[16]; p.Return(mine); Kinds.CountDistinct(p, new[] { 5, 5, 1 }, 6); return Eq((ReferenceEquals(p.LastReturned, mine), p.Rented, p.Returned), (true, 1, 2));'],
    ['빈 입력', 'var p = new IntPool(); int n = Kinds.CountDistinct(p, new int[0], 3); return Eq((n, p.Rented, p.Returned), (0, p.Returned, p.Rented));'],
    ['모두 같은 종류', 'var p = new IntPool(); return Eq(Kinds.CountDistinct(p, new[] { 4, 4, 4, 4 }, 5), 1);'],
  ] }),
];
