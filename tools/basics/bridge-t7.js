'use strict';
/* 중간 단계 문제: 트랙 7(CS 기초) 실전 문제로 가는 다리. 형식은 drills.js와 같고, bridge에 실전 문제 id를 적습니다. */
const d = (id, unit, level, title, task, o) => ({ id, unit, level, title, task, ...o });
const throws = (stmt, ex) => `try { ${stmt} } catch (${ex}) { return null; } return "예외가 나지 않았습니다";`;

module.exports = [
/* ---------- t7-tutor-bits-status-flags ---------- */
d('b7-flags-add-remove', 'cs-basic', 2, '비트 플래그: 켜기, 끄기, 검사하기',
  '버프 네 가지를 비트 하나씩에 담았습니다. 비트는 0 또는 1인 한 자리이고, 1이면 "켜짐"입니다. 네 메서드를 비트 연산으로 완성하세요. `Add`: `buffs`에 든 비트를 모두 켠 값(이미 켜져 있으면 그대로). `Remove`: `buffs`에 든 비트를 모두 끈 값(이미 꺼져 있으면 그대로). `HasAny`: `mask`에 든 비트 중 하나라도 켜져 있으면 `true`. `HasAll`: `mask`에 든 비트가 전부 켜져 있어야 `true`. `current`는 바꾸지 않고 새 값을 돌려줍니다.', {
  bridge: 't7-tutor-bits-status-flags',
  warm: [['`0b0101 & ~0b0100`의 결과는? (`~`는 모든 비트를 뒤집습니다)', '`0b0001`', '`0b0101`', '`0b0100`', '`~0b0100`은 그 자리만 0인 값이고, `&`를 하면 그 자리만 꺼집니다.']],
  steps: ['`Add`: `|`(둘 중 하나라도 1이면 1)로 합친다', '`Remove`: 끌 비트를 `~`로 뒤집고 `&`(둘 다 1일 때만 1)를 한다', '`HasAny`: `&`의 결과가 0이 아닌지 본다', '`HasAll`: `&`의 결과가 `mask`와 같은지 본다'],
  code: `[Flags]
public enum Buff : byte
{
    None    = 0,
    Haste   = 1 << 0,   // 0b0001
    Shield  = 1 << 1,   // 0b0010
    Regen   = 1 << 2,   // 0b0100
    Stealth = 1 << 3,   // 0b1000
}

public static class BuffBits
{
    public static Buff Add(Buff current, Buff buffs)
    {
        //{
        return current ⟦|⟧ buffs;
        //}
    }

    public static Buff Remove(Buff current, Buff buffs)
    {
        //{
        return current ⟦& ~⟧buffs;
        //}
    }

    public static bool HasAny(Buff current, Buff mask)
    {
        //{
        return (current ⟦&⟧ mask) ⟦!= 0⟧;
        //}
    }

    public static bool HasAll(Buff current, Buff mask)
    {
        //{
        return (current & mask) ⟦== mask⟧;
        //}
    }
}`,
  tests: [
    ['두 개를 켠다', '(int)BuffBits.Add(Buff.Haste, Buff.Shield)', '3'],
    ['여러 개를 한꺼번에 끈다', '(int)BuffBits.Remove(Buff.Haste | Buff.Shield | Buff.Regen, Buff.Haste | Buff.Regen)', '2'],
    ['꺼져 있는 것을 꺼도 그대로', '(int)BuffBits.Remove(Buff.Haste, Buff.Shield | Buff.Regen)', '1'],
    ['하나만 겹치면 HasAny는 true, HasAll은 false', 'if (!BuffBits.HasAny(Buff.Haste | Buff.Stealth, Buff.Haste | Buff.Shield)) return "HasAny가 false를 돌려줌"; return Eq(BuffBits.HasAll(Buff.Haste | Buff.Stealth, Buff.Haste | Buff.Shield), false);'],
    ['겹치는 것이 없으면 HasAny는 false', 'BuffBits.HasAny(Buff.Haste | Buff.Stealth, Buff.Shield | Buff.Regen)', 'false'],
    ['전부 켜져 있으면 HasAll은 true', 'BuffBits.HasAll(Buff.Haste | Buff.Shield | Buff.Stealth, Buff.Haste | Buff.Shield)', 'true']] }),

d('b7-bit-index', 'cs-basic', 2, 'n번 비트 켜기와 켜진 비트 세기',
  '도감의 해금 여부를 `int` 하나에 담습니다. `index`번 항목을 해금했으면 `index`번 비트가 1입니다(0번이 가장 낮은 자리). `Unlock`: `index`번 비트를 켠 값을 돌려줍니다(이미 켜져 있으면 그대로). `IsUnlocked`: `index`번 비트가 켜져 있으면 `true`. `Count`: 켜진 비트의 개수. `index`는 0 이상 30 이하이고 `mask`는 0 이상입니다. `Count`는 가장 낮은 비트를 보고 오른쪽으로 한 칸씩 밀기를 `mask`가 0이 될 때까지 되풀이하세요.', {
  bridge: 't7-tutor-bits-status-flags',
  warm: [['`1 << 3`의 값은?', '`8`', '`3`', '`6`', '1을 왼쪽으로 세 칸 밀면 0b1000, 곧 8입니다.']],
  steps: ['`Unlock`: `1 << index`를 `|`로 합친다', '`IsUnlocked`: `1 << index`와 `&`한 결과가 0이 아닌지 본다', '`Count`: `mask & 1`(가장 낮은 비트)을 더한다', '`mask`를 오른쪽으로 한 칸 밀고, 0이 될 때까지 되풀이한다'],
  code: `public static class Codex
{
    public static int Unlock(int mask, int index)
    {
        //{
        return mask ⟦|⟧ (⟦1 << index⟧);
        //}
    }

    public static bool IsUnlocked(int mask, int index)
    {
        //{
        return (mask ⟦&⟧ (1 << index)) != 0;
        //}
    }

    public static int Count(int mask)
    {
        //{
        int count = 0;
        while (mask != 0)
        {
            count += mask ⟦& 1⟧;
            mask ⟦>>= 1⟧;
        }
        return count;
        //}
    }
}`,
  tests: [
    ['3번을 켜면 8', 'Codex.Unlock(0, 3)', '8'],
    ['이미 켜진 번호는 그대로', 'Codex.Unlock(8, 3)', '8'],
    ['다른 번호는 건드리지 않는다', 'Codex.Unlock(0b0101, 1)', '0b0111'],
    ['켜진 번호 검사', 'Codex.IsUnlocked(0b1010, 1)', 'true'],
    ['꺼진 번호 검사', 'Codex.IsUnlocked(0b1010, 2)', 'false'],
    ['켜진 비트 세기', 'Codex.Count(0b1011_0001) * 10 + Codex.Count(0) + Codex.Count(1 << 30)', '41']] }),

/* ---------- t7-impl-bit-pack-unit-header ---------- */
d('b7-pack-two-fields', 'cs-basic', 2, '두 값을 정수 하나에 담기: 시프트와 마스크',
  '타일 하나의 종류(`kind`, 0~15)와 높이(`height`, 0~63)를 `uint` 하나에 담습니다. `kind`는 비트 0~3(4비트), `height`는 비트 4~9(6비트)에 둡니다. `Pack`: 두 값을 그 자리에 넣은 값을 돌려줍니다(두 값은 항상 범위 안입니다). `GetKind`, `GetHeight`: 그 필드만 꺼냅니다. `packed`의 다른 자리(다른 필드, 10번 비트부터 위쪽)에 무엇이 들어 있어도 결과가 달라지면 안 됩니다. 마스크는 "남길 자리만 1인 값"입니다.', {
  bridge: 't7-impl-bit-pack-unit-header',
  warm: [['`height`가 3일 때 `3 << 4`의 값은?', '`48`', '`12`', '`7`', '왼쪽으로 네 칸 밀면 16배가 됩니다. 3 × 16 = 48.']],
  steps: ['`Pack`: `height`를 왼쪽으로 4칸 밀어 `kind`와 `|`로 합친다', '`GetKind`: 아래 4비트만 남긴다', '`GetHeight`: 오른쪽으로 4칸 민다', '밀고 난 뒤 아래 6비트만 남긴다'],
  code: `public static class TileBits
{
    private const int HeightShift = 4;
    private const uint KindMask = 0xF;      // 0b1111 (4비트)
    private const uint HeightMask = 0x3F;   // 0b11_1111 (6비트)

    public static uint Pack(int kind, int height)
    {
        //{
        return (uint)kind ⟦|⟧ ((uint)height ⟦<< HeightShift⟧);
        //}
    }

    public static int GetKind(uint packed)
    {
        //{
        return (int)(packed ⟦& KindMask⟧);
        //}
    }

    public static int GetHeight(uint packed)
    {
        //{
        return (int)((packed ⟦>> HeightShift⟧) ⟦& HeightMask⟧);
        //}
    }
}`,
  tests: [
    ['종류 5, 높이 3을 담으면 53', '(int)TileBits.Pack(5, 3)', '53'],
    ['둘 다 최댓값이면 1023', '(int)TileBits.Pack(15, 63)', '1023'],
    ['종류 꺼내기', 'TileBits.GetKind(TileBits.Pack(5, 3))', '5'],
    ['높이 꺼내기', 'TileBits.GetHeight(TileBits.Pack(5, 3))', '3'],
    ['높이가 가득 차 있어도 종류는 그대로', 'TileBits.GetKind(TileBits.Pack(9, 63))', '9'],
    ['위쪽 비트가 켜져 있어도 높이는 그대로', 'TileBits.GetHeight(0xFFFFFC35u)', '3']] }),

d('b7-replace-field', 'cs-basic', 3, '한 필드만 바꾸기: 지우고 넣기',
  '`packed`에는 종류(비트 0~3)와 높이(비트 4~9, 값 0~63)가 들어 있고, 10번 비트부터 위쪽에는 다른 값이 들어 있을 수 있습니다. `WithHeight`는 높이만 `height`로 바꾼 새 값을 돌려줍니다. 나머지 비트는 위쪽 비트까지 모두 그대로 둡니다. `height`가 0보다 작거나 63보다 크면 `ArgumentOutOfRangeException`을 던집니다. 순서: 높이 자리를 먼저 0으로 지우고, 그다음 새 값을 그 자리에 넣습니다.', {
  bridge: 't7-impl-bit-pack-unit-header',
  warm: [['지우지 않고 새 높이를 `|`로만 넣으면?', '예전 높이의 1인 비트가 남아 두 값이 섞인다', '항상 새 값으로 바뀐다', '종류가 지워진다', '`|`는 비트를 켜기만 하고 끄지 못합니다. 높이를 낮출 수 없게 됩니다.']],
  steps: ['범위 밖이면 예외를 던진다', '높이 자리만 1인 마스크를 만들어 `~`로 뒤집는다', '`&`로 높이 자리를 지운다', '새 높이를 왼쪽으로 밀어 `|`로 넣는다'],
  code: `public static class TileEdit
{
    private const int HeightShift = 4;
    private const uint HeightMask = 0x3F;   // 0b11_1111 (6비트)

    public static uint WithHeight(uint packed, int height)
    {
        //{
        if (height < 0 || height ⟦> 63⟧) throw new ArgumentOutOfRangeException(nameof(height));
        uint cleared = packed ⟦& ~⟧(HeightMask ⟦<< HeightShift⟧);
        return cleared ⟦|⟧ ((uint)height << HeightShift);
        //}
    }
}`,
  tests: [
    ['높이 3을 10으로', '(int)TileEdit.WithHeight(53u, 10)', '165'],
    ['높이를 낮출 수도 있다', '(int)TileEdit.WithHeight(1023u, 0)', '15'],
    ['최댓값 63', '(int)TileEdit.WithHeight(5u, 63)', '1013'],
    ['위쪽 비트는 그대로', 'TileEdit.WithHeight(0xFFFFFC35u, 1)', '0xFFFFFC15u'],
    ['64는 예외', throws('TileEdit.WithHeight(53u, 64);', 'ArgumentOutOfRangeException')],
    ['음수는 예외', throws('TileEdit.WithHeight(53u, -1);', 'ArgumentOutOfRangeException')]] }),

/* ---------- t7-impl-lru-asset-cache ---------- */
d('b7-recent-list', 'cs-collection', 2, '최근에 쓴 순서 기억하기: 넘치면 가장 오래된 것부터',
  '최근에 쓴 키를 `capacity`개까지만 기억합니다. 리스트 `keys`는 앞이 가장 최근입니다. `Touch(key)`는 그 키를 "방금 썼다"고 기록합니다. (1) 이미 있는 키이면 맨 앞으로 옮깁니다. 아무것도 밀려나지 않습니다. (2) 없는 키이고 이미 `capacity`개가 들어 있으면, 맨 뒤(가장 오래 안 쓴 키)를 빼고 나서 새 키를 맨 앞에 넣습니다. (3) 돌려주는 값은 밀려난 키이고, 밀려난 것이 없으면 -1입니다. 키는 0 이상, `capacity`는 1 이상입니다. 이 방식은 리스트를 훑으므로 키가 많으면 느립니다. 여기서는 규칙만 익힙니다.', {
  bridge: 't7-impl-lru-asset-cache',
  warm: [['용량 3에 1, 2, 3을 차례로 쓰고 1을 다시 쓴 뒤 4를 쓰면 밀려나는 키는?', '`2`', '`1`', '`3`', '1은 방금 다시 써서 가장 최근이 됐습니다. 가장 오래 안 쓴 것은 2입니다.']],
  steps: ['리스트에서 키를 뺀다(없던 키이면 아무 일도 없다)', '그래도 가득 차 있으면 맨 뒤를 빼서 기억한다', '키를 맨 앞에 넣는다', '밀려난 키(없으면 -1)를 돌려준다'],
  code: `public class RecentKeys
{
    private readonly int capacity;
    private readonly List<int> keys = new List<int>();   // 앞이 가장 최근

    public RecentKeys(int capacity) { this.capacity = capacity; }

    public List<int> Keys => new List<int>(keys);

    public int Touch(int key)
    {
        //{
        keys.⟦Remove⟧(key);   // 없던 키이면 아무 일도 일어나지 않는다
        int evicted = -1;
        if (keys.Count ⟦>=⟧ capacity)   // 있던 키는 방금 빠졌으므로 여기서는 가득 차 있을 수 없다
        {
            evicted = keys[⟦keys.Count - 1⟧];
            keys.RemoveAt(keys.Count - 1);
        }
        keys.Insert(⟦0⟧, key);
        return evicted;
        //}
    }
}`,
  tests: [
    ['앞이 가장 최근', 'var r = new RecentKeys(3); r.Touch(1); r.Touch(2); r.Touch(3); return Eq(r.Keys, new List<int> { 3, 2, 1 });'],
    ['다시 쓰면 맨 앞으로', 'var r = new RecentKeys(3); r.Touch(1); r.Touch(2); r.Touch(3); r.Touch(1); return Eq(r.Keys, new List<int> { 1, 3, 2 });'],
    ['넘치면 가장 오래된 키가 밀려난다', 'var r = new RecentKeys(3); r.Touch(1); r.Touch(2); r.Touch(3); return Eq(r.Touch(4), 1);'],
    ['다시 쓴 키는 살아남는다', 'var r = new RecentKeys(3); r.Touch(1); r.Touch(2); r.Touch(3); r.Touch(1); if (r.Touch(4) != 2) return "밀려난 키가 2가 아닙니다"; return Eq(r.Keys, new List<int> { 4, 1, 3 });'],
    ['있는 키를 쓰면 아무것도 밀려나지 않는다', 'var r = new RecentKeys(2); r.Touch(1); r.Touch(2); if (r.Touch(1) != -1) return "-1을 돌려주지 않았습니다"; return Eq(r.Keys, new List<int> { 1, 2 });'],
    ['자리가 남으면 -1', 'var r = new RecentKeys(2); return Eq(r.Touch(7), -1);']] }),

d('b7-lru-linked', 'cs-collection', 3, '훑지 않는 LRU 캐시: 사전과 연결 리스트로 Put 만들기',
  'LRU 캐시는 가득 차면 가장 오래 쓰지 않은 항목부터 버리는 캐시입니다. 리스트를 훑지 않도록 두 가지를 함께 씁니다. 연결 리스트 `order`는 쓴 순서를 담고(앞이 가장 최근), 사전 `map`은 "키 → 그 키의 노드"를 담습니다. 노드는 연결 리스트의 한 칸입니다. 노드를 알면 `order.Remove(node)`로 훑지 않고 바로 뺄 수 있습니다. `Put`을 완성하세요. (1) 있는 키이면 값만 바꾸고 그 노드를 맨 앞으로 옮깁니다. 아무것도 버리지 않습니다. (2) 없는 키이면, 이미 `capacity`개일 때 맨 뒤 항목을 `order`와 `map` 양쪽에서 뺍니다. (3) 그다음 새 항목을 맨 앞에 넣고 `map`에도 적습니다. `capacity`는 1 이상입니다. `Count`, `KeysByRecency()`(최근 순서대로 키를 이은 글자), `ValueOf(key)`(값을 읽기만 함. 없으면 -1)는 이미 있고 순서를 바꾸지 않습니다.', {
  bridge: 't7-impl-lru-asset-cache',
  warm: [['맨 뒤 항목을 `order`에서만 빼고 `map`에서는 빼지 않으면?', '버린 키가 아직 있는 것처럼 찾아지고 개수도 줄지 않는다', '아무 문제도 없다', '컴파일 오류가 난다', '두 자료구조는 항상 같은 항목들을 담고 있어야 합니다. 사전에 남은 노드는 이미 리스트에서 빠진 것이라, 다시 빼려 하면 예외가 납니다.']],
  steps: ['사전에서 노드를 찾는다', '있는 키이면 값을 바꾸고, 노드를 빼서 맨 앞에 다시 넣은 뒤 끝낸다', '가득 찼으면 맨 뒤 노드를 `order`와 `map`에서 뺀다', '새 항목을 맨 앞에 넣고 그 노드를 `map`에 적는다'],
  code: `public class Entry
{
    public string Key;
    public int Value;
}

public class IconCache
{
    private readonly int capacity;
    private readonly Dictionary<string, LinkedListNode<Entry>> map = new Dictionary<string, LinkedListNode<Entry>>();
    private readonly LinkedList<Entry> order = new LinkedList<Entry>();   // 앞이 가장 최근

    public IconCache(int capacity) { this.capacity = capacity; }

    public int Count => map.Count;

    // 값을 읽기만 한다. 순서는 바꾸지 않는다. 없으면 -1.
    public int ValueOf(string key) => map.TryGetValue(key, out LinkedListNode<Entry> n) ? n.Value.Value : -1;

    public string KeysByRecency()
    {
        var names = new List<string>();
        foreach (Entry e in order) names.Add(e.Key);
        return string.Join(",", names);
    }

    public void Put(string key, int value)
    {
        //{
        if (map.⟦TryGetValue⟧(key, out LinkedListNode<Entry> node))
        {
            node.Value.Value = value;
            order.Remove(node);
            order.⟦AddFirst⟧(node);
            return;
        }
        if (map.Count ⟦>=⟧ capacity)
        {
            LinkedListNode<Entry> last = order.⟦Last⟧;
            order.RemoveLast();
            map.⟦Remove⟧(last.Value.Key);
        }
        map[key] = order.AddFirst(new Entry { Key = key, Value = value });
        //}
    }
}`,
  tests: [
    ['넣은 값을 읽을 수 있다', 'var c = new IconCache(2); c.Put("a", 1); return Eq(c.KeysByRecency() + "=" + c.ValueOf("a") + " " + c.Count, "a=1 1");'],
    ['앞이 가장 최근', 'var c = new IconCache(3); c.Put("a", 1); c.Put("b", 2); c.Put("c", 3); return Eq(c.KeysByRecency(), "c,b,a");'],
    ['넘치면 가장 오래된 항목을 양쪽에서 버린다', 'var c = new IconCache(2); c.Put("a", 1); c.Put("b", 2); c.Put("c", 3); return Eq(c.KeysByRecency() + " " + c.Count + " " + c.ValueOf("a"), "c,b 2 -1");'],
    ['있는 키에 넣으면 값만 바뀌고 아무것도 버리지 않는다', 'var c = new IconCache(2); c.Put("a", 1); c.Put("b", 2); c.Put("a", 9); return Eq(c.KeysByRecency() + "=" + c.ValueOf("a") + " " + c.Count, "a,b=9 2");'],
    ['다시 넣은 키는 살아남는다', 'var c = new IconCache(2); c.Put("a", 1); c.Put("b", 2); c.Put("a", 9); c.Put("c", 3); return Eq(c.KeysByRecency() + " " + c.ValueOf("b"), "c,a -1");'],
    ['용량 1이면 넣을 때마다 바뀐다', 'var c = new IconCache(1); c.Put("a", 1); c.Put("b", 2); c.Put("a", 3); return Eq(c.KeysByRecency() + "=" + c.ValueOf("a") + " " + c.Count, "a=3 1");']] }),

/* ---------- t7-impl-token-bucket-rate-limiter ---------- */
d('b7-token-refill', 'net', 3, '토큰 버킷: 시간이 지난 만큼만 채우기',
  '채팅 도배를 막는 토큰 버킷입니다. 메시지 하나에 토큰 하나를 쓰고, 토큰은 `intervalMs`마다 1개씩 차며 `capacity`개를 넘지 않습니다. 시각 0에 가득 찬 채로 시작합니다. `origin`은 "아직 토큰으로 바꾸지 않은 시간이 시작된 시각"입니다. `Refill(nowMs)` 규칙: (1) `(nowMs - origin) / intervalMs`(정수 나눗셈, 내림)개를 더합니다. (2) `origin`은 **더한 개수 × intervalMs**만큼만 앞으로 옮깁니다. 남은 자투리 시간은 다음 계산에 이어집니다. (3) 그 결과 토큰이 `capacity` 이상이면 `capacity`로 맞추고 `origin`을 `nowMs`로 옮깁니다. 가득 차 있던 동안의 시간은 쌓이지 않습니다. `TryTake(nowMs)`: 먼저 `Refill`을 하고, 토큰이 있으면 하나 쓰고 `true`, 없으면 `false`. `nowMs`는 0 이상이고 뒤로 가지 않습니다.', {
  bridge: 't7-impl-token-bucket-rate-limiter',
  warm: [['간격이 1000ms입니다. 시각 0에 토큰을 다 썼고 시각 1500에 채웠습니다. `origin`을 1500으로 옮기면 시각 2000에는?', '새 토큰이 차지 않는다. 500ms를 잃어버렸다', '토큰이 1개 찬다', '토큰이 2개 찬다', '1500에 1개를 더하고 `origin`을 1000으로만 옮겨야 2000에 다음 1개가 찹니다.']],
  steps: ['`TryTake`: 먼저 채우고, 토큰이 없으면 `false`', '있으면 하나 줄이고 `true`', '`Refill`: 지난 시간을 간격으로 나눠 더할 개수를 구한다', '더하면 가득 차는 경우: `capacity`로 맞추고 `origin`을 지금으로 옮긴 뒤 끝낸다', '아니면 더하고 `origin`을 더한 개수 × 간격만큼 옮긴다'],
  code: `public class ChatBucket
{
    private readonly int capacity;
    private readonly long intervalMs;
    private int tokens;
    private long origin;   // 아직 토큰으로 바꾸지 않은 시간이 시작된 시각

    public ChatBucket(int capacity, long intervalMs)
    {
        this.capacity = capacity;
        this.intervalMs = intervalMs;
        tokens = capacity;
        origin = 0;
    }

    public int Tokens(long nowMs)
    {
        Refill(nowMs);
        return tokens;
    }

    public bool TryTake(long nowMs)
    {
        //{
        Refill(nowMs);
        if (tokens ⟦<= 0⟧) return false;
        tokens--;
        return true;
        //}
    }

    private void Refill(long nowMs)
    {
        //{
        long added = (nowMs - origin) ⟦/ intervalMs⟧;
        if (tokens + added ⟦>=⟧ capacity)   // int로 바꾸기 전에 long인 채로 비교한다
        {
            tokens = capacity;
            origin = ⟦nowMs⟧;
            return;
        }
        tokens += (int)added;
        origin += ⟦added * intervalMs⟧;
        //}
    }
}`,
  tests: [
    ['가득 찬 채로 시작', 'new ChatBucket(3, 1000).Tokens(0)', '3'],
    ['다 쓰면 거절', 'var b = new ChatBucket(3, 1000); b.TryTake(0); b.TryTake(0); if (!b.TryTake(0)) return "세 번째가 거절됨"; return Eq(b.TryTake(0), false);'],
    ['1.5초 뒤에는 1개', 'var b = new ChatBucket(3, 1000); b.TryTake(0); b.TryTake(0); b.TryTake(0); return Eq(b.Tokens(1500), 1);'],
    ['자투리 시간은 다음으로 이어진다', 'var b = new ChatBucket(3, 1000); b.TryTake(0); b.TryTake(0); b.TryTake(0); b.TryTake(1500); return Eq(b.Tokens(2000), 1);'],
    ['오래 기다려도 용량까지만', 'var b = new ChatBucket(3, 1000); b.TryTake(0); return Eq(b.Tokens(60000), 3);'],
    ['가득 차 있던 시간은 쌓이지 않는다', 'var b = new ChatBucket(3, 1000); b.TryTake(5500); return Eq(b.Tokens(6000), 2);']] }),

/* ---------- t7-impl-refcounted-audio-bank ---------- */
d('b7-refcount', 'memory', 2, '참조 수 세기: 처음 빌릴 때 올리고 마지막이 놓을 때 내리기',
  '여러 화면이 같은 사운드 묶음을 나눠 씁니다. 이름마다 "지금 몇 곳이 쓰는지"(참조 수)를 세세요. `Acquire(name)`: 참조 수를 1 늘립니다. 0에서 1이 됐을 때만 `true`("지금 실제로 불러와야 한다")를 돌려줍니다. `Release(name)`: 참조 수를 1 줄입니다. 1에서 0이 됐을 때만 `true`("지금 실제로 해제해야 한다")를 돌려주고, 그 이름을 사전에서 지웁니다. 참조 수가 0인 이름을 `Release`하면 아무것도 바꾸지 않고 `false`입니다(음수가 되면 안 됩니다). `Count(name)`은 이미 있습니다.', {
  bridge: 't7-impl-refcounted-audio-bank',
  warm: [['두 화면이 같은 묶음을 빌렸고 한 화면이 닫혔습니다. 이때 묶음을 해제하면?', '아직 쓰는 화면이 해제된 묶음을 쓰게 된다', '메모리가 절약되고 문제는 없다', '자동으로 다시 불러와진다', '마지막 사용자가 놓을 때까지 기다려야 합니다. 그래서 수를 셉니다.']],
  steps: ['`Acquire`: 지금 수를 읽고 1 늘려 적는다', '읽은 수가 0이었으면 `true`', '`Release`: 수가 0이면 `false`', '수가 1이면 사전에서 지우고 `true`', '아니면 1 줄여 적고 `false`'],
  code: `public class BankCounter
{
    private readonly Dictionary<string, int> counts = new Dictionary<string, int>();

    public int Count(string name) => counts.TryGetValue(name, out int c) ? c : 0;

    public bool Acquire(string name)
    {
        //{
        int count = Count(name);
        counts[name] = ⟦count + 1⟧;
        return count ⟦== 0⟧;
        //}
    }

    public bool Release(string name)
    {
        //{
        int count = Count(name);
        if (count ⟦== 0⟧) return false;
        if (count == 1)
        {
            counts.⟦Remove⟧(name);
            return true;
        }
        counts[name] = ⟦count - 1⟧;
        return false;
        //}
    }
}`,
  tests: [
    ['처음 빌리면 true', 'new BankCounter().Acquire("bgm")', 'true'],
    ['두 번째부터는 false, 수는 2', 'var c = new BankCounter(); c.Acquire("bgm"); if (c.Acquire("bgm")) return "두 번째인데 true를 돌려줌"; return Eq(c.Count("bgm"), 2);'],
    ['아직 쓰는 곳이 있으면 false', 'var c = new BankCounter(); c.Acquire("bgm"); c.Acquire("bgm"); if (c.Release("bgm")) return "한 곳이 남았는데 true를 돌려줌"; return Eq(c.Count("bgm"), 1);'],
    ['마지막이 놓으면 true', 'var c = new BankCounter(); c.Acquire("bgm"); c.Acquire("bgm"); c.Release("bgm"); return Eq(c.Release("bgm"), true);'],
    ['빌린 적 없는 이름을 놓아도 수는 0', 'var c = new BankCounter(); if (c.Release("sfx")) return "true를 돌려줌"; if (c.Count("sfx") != 0) return "수가 0이 아닙니다"; return Eq(c.Acquire("sfx"), true);'],
    ['다 놓은 뒤 다시 빌리면 true', 'var c = new BankCounter(); c.Acquire("bgm"); c.Release("bgm"); c.Release("bgm"); return Eq(c.Acquire("bgm"), true);']] }),

d('b7-lease-once', 'memory', 2, '빌린 것은 한 번만 반납: 두 번 불러도 안전한 Dispose',
  '`Lease`는 "빌린 것 하나"를 뜻하는 객체입니다. `Dispose()`가 반납입니다. (1) 첫 `Dispose()`만 `onRelease`를 한 번 부릅니다. 두 번째부터는 아무것도 하지 않고 예외도 던지지 않습니다. (2) `Handle`: 반납 전에는 생성자에서 받은 `handle`을 돌려주고, 반납한 뒤에는 `ObjectDisposedException`을 던집니다. 반납을 두 번 세면 다른 곳이 아직 쓰는 자원이 먼저 해제되므로, "이미 반납했는지"를 기억해 둡니다.', {
  bridge: 't7-impl-refcounted-audio-bank',
  warm: [['`using (var lease = new Lease(...)) { }` 블록이 끝나면?', '`lease.Dispose()`가 자동으로 불린다', '아무 일도 일어나지 않는다', '`lease`가 `null`이 된다', '`using`은 블록을 나갈 때 `Dispose()`를 불러 줍니다. 예외로 나갈 때도 불립니다.']],
  steps: ['`Handle`: 반납했으면 예외를 던지고, 아니면 값을 돌려준다', '`Dispose`: 이미 반납했으면 바로 끝낸다', '반납했다고 적는다', '`onRelease`를 부른다'],
  code: `public class Lease : IDisposable
{
    private readonly int handle;
    private readonly Action onRelease;
    private bool released;

    public Lease(int handle, Action onRelease)
    {
        this.handle = handle;
        this.onRelease = onRelease;
    }

    public int Handle
    {
        get
        {
            //{
            if (released) throw new ⟦ObjectDisposedException⟧(nameof(Lease));
            return handle;
            //}
        }
    }

    public void Dispose()
    {
        //{
        if (⟦released⟧) return;
        released = true;
        ⟦onRelease⟧();
        //}
    }
}`,
  tests: [
    ['반납 전에는 핸들을 읽을 수 있고 콜백은 불리지 않는다', 'int n = 0; var l = new Lease(7, () => n++); return Eq(l.Handle * 10 + n, 70);'],
    ['반납하면 콜백을 한 번 부른다', 'int n = 0; var l = new Lease(7, () => n++); l.Dispose(); return Eq(n, 1);'],
    ['두 번 반납해도 콜백은 한 번', 'int n = 0; var l = new Lease(7, () => n++); l.Dispose(); l.Dispose(); return Eq(n, 1);'],
    ['반납한 뒤 핸들을 읽으면 예외', 'var l = new Lease(7, () => { }); l.Dispose(); ' + throws('int h = l.Handle;', 'ObjectDisposedException')],
    ['using 블록이 끝나면 반납된다', 'int n = 0; using (var l = new Lease(7, () => n++)) { } return Eq(n, 1);'],
    ['임대마다 따로 센다', 'int n = 0; var a = new Lease(1, () => n++); var b = new Lease(2, () => n++); a.Dispose(); a.Dispose(); if (n != 1) return "a를 두 번 반납하자 콜백이 " + n + "번 불림"; b.Dispose(); return Eq(n, 2);']] }),

/* ---------- t7-debug-integer-pitfalls-combat-math ---------- */
d('b7-int-pitfalls', 'debug', 2, '정수 계산의 함정 세 가지: 나눗셈 순서, 넘침, 부호 없는 뺄셈',
  '예외 없이 틀린 값이 나오는 정수 계산 세 가지를 바르게 쓰세요. 모두 정수 연산만 씁니다(`float`, `double` 금지). `ExpPercent(exp, need)`: `exp × 100 ÷ need`를 소수점 아래 버림으로. `0 ≤ exp ≤ need`, `1 ≤ need ≤ 2,000,000,000`. `Reward(baseGold, bonusPercent)`: `baseGold × bonusPercent ÷ 100`을 버림으로. 결과가 `int.MaxValue`(2,147,483,647)보다 크면 `int.MaxValue`를 돌려줍니다. `baseGold`는 0~2,000,000,000, `bonusPercent`는 0~1000. `Remaining(readyAt, now)`: 남은 시간 `readyAt - now`. `now`가 `readyAt` 이상이면 0. `uint`는 0 이상만 담는 정수이고, `long`은 `int`보다 훨씬 큰 수까지 담는 정수입니다.', {
  bridge: 't7-debug-integer-pitfalls-combat-math',
  warm: [['`int exp = 50, need = 200;`일 때 `exp / need * 100`은?', '`0`', '`25`', '`0.25`', '50 / 200이 먼저 계산되어 0이 되고, 0 × 100은 0입니다. 곱셈을 먼저 해야 합니다.']],
  steps: ['`ExpPercent`: `long`으로 바꿔 100을 먼저 곱하고 나서 나눈다', '`Reward`: `long`으로 바꿔 곱하고 나눈다', '결과가 `int.MaxValue`보다 크면 `int.MaxValue`', '`Remaining`: 빼기 전에 `now`가 `readyAt` 이상인지 본다'],
  code: `public static class SafeMath
{
    public static int ExpPercent(int exp, int need)
    {
        //{
        return (int)(⟦(long)exp * 100⟧ / need);
        //}
    }

    public static int Reward(int baseGold, int bonusPercent)
    {
        //{
        long scaled = ⟦(long)baseGold⟧ * bonusPercent / 100;
        if (scaled > ⟦int.MaxValue⟧) return int.MaxValue;
        return (int)scaled;
        //}
    }

    public static uint Remaining(uint readyAt, uint now)
    {
        //{
        if (now ⟦>=⟧ readyAt) return 0;
        return ⟦readyAt - now⟧;
        //}
    }
}`,
  tests: [
    ['경험치 50 / 200은 25%', 'SafeMath.ExpPercent(50, 200)', '25'],
    ['큰 수에서도 75%', 'SafeMath.ExpPercent(1500000000, 2000000000)', '75'],
    ['큰 보상도 정확히', 'SafeMath.Reward(25000000, 200)', '50000000'],
    ['int를 넘으면 int.MaxValue', 'SafeMath.Reward(2000000000, 1000)', 'int.MaxValue'],
    ['남은 시간', 'SafeMath.Remaining(1000u, 400u)', '600u'],
    ['이미 지났으면 0', 'SafeMath.Remaining(5000u, 5040u)', '0u']] }),
];
