'use strict';
/* 중간 단계 문제 2차: 트랙 4(Unity) 실전 문제로 가는 다리. 쉬움 7 · 보통 1 · 어려움 2.
   UnityEngine 없이 채점하므로 MonoBehaviour가 부를 순수 C# 로직만 씁니다. */
const d = (id, unit, level, title, task, o) => ({ id, unit, level, title, task, ...o });

const PROBE = `class Probe : IDisposable
{
    private readonly List<int> log; private readonly int id;
    public Probe(List<int> log, int id) { this.log = log; this.id = id; }
    public void Dispose() { log.Add(id); }
}`;

module.exports = [
/* ---------- t4-impl-scoped-event-channel-subscription-bag (Hard) ---------- */
d('b4-bag-dispose-all', 'cs-event', 1, '구독 가방: 담아 둔 것을 한꺼번에 해지하기',
  '`SubscriptionBag`은 해지할 것(`IDisposable`)을 모아 두는 가방입니다. `DisposeAll()`을 완성하세요. (1) 담긴 것을 넣은 순서대로 하나씩 `Dispose()`합니다. (2) 그다음 가방을 비웁니다. 그래서 `Count`는 0이 되고, `DisposeAll()`을 다시 불러도 같은 것을 두 번 해지하지 않습니다. `Add`와 `Count`는 이미 있습니다.', {
  bridge: 't4-impl-scoped-event-channel-subscription-bag',
  warm: [['가방을 비우지 않고 `DisposeAll()`을 두 번 부르면?', '담긴 것이 모두 두 번씩 해지된다', '두 번째 호출은 저절로 아무 일도 하지 않는다', '컴파일 오류가 난다', '리스트에 그대로 남아 있으니 두 번째 호출도 처음부터 다시 돕니다. 해지한 뒤 비워야 합니다.']],
  steps: ['리스트를 앞에서부터 돈다', '하나씩 `Dispose()`를 부른다', '다 끝나면 리스트를 비운다'],
  code: `public class SubscriptionBag
{
    private readonly List<IDisposable> items = new List<IDisposable>();

    public int Count => items.Count;

    public void Add(IDisposable item) { items.Add(item); }

    public void DisposeAll()
    {
        //{
        foreach (IDisposable item in ⟦items⟧)
            item.⟦Dispose⟧();
        items.⟦Clear⟧();
        //}
    }
}`,
  extra: PROBE,
  tests: [
    ['넣은 순서대로 해지한다', 'var log = new List<int>(); var bag = new SubscriptionBag(); bag.Add(new Probe(log, 1)); bag.Add(new Probe(log, 2)); bag.Add(new Probe(log, 3)); bag.DisposeAll(); return Eq(log, new List<int> { 1, 2, 3 });'],
    ['해지한 뒤에는 비어 있다', 'var log = new List<int>(); var bag = new SubscriptionBag(); bag.Add(new Probe(log, 1)); bag.Add(new Probe(log, 2)); bag.DisposeAll(); return Eq(bag.Count, 0);'],
    ['두 번 불러도 한 번씩만 해지한다', 'var log = new List<int>(); var bag = new SubscriptionBag(); bag.Add(new Probe(log, 1)); bag.Add(new Probe(log, 2)); bag.DisposeAll(); bag.DisposeAll(); return Eq(log, new List<int> { 1, 2 });'],
    ['빈 가방도 문제없다', 'var bag = new SubscriptionBag(); bag.DisposeAll(); return Eq(bag.Count, 0);'],
    ['비운 뒤 새로 담은 것만 다음에 해지한다', 'var log = new List<int>(); var bag = new SubscriptionBag(); bag.Add(new Probe(log, 1)); bag.DisposeAll(); bag.Add(new Probe(log, 2)); bag.DisposeAll(); return Eq(log, new List<int> { 1, 2 });'],
  ] }),

d('b4-publish-snapshot', 'cs-event', 1, '알리는 도중에 구독자가 늘어도 안전하게',
  '`Publish`는 리스트 `handlers`의 함수를 앞에서부터 차례로 부르고, 부른 개수를 돌려줍니다. 불린 함수가 실행 도중에 `handlers` 뒤에 새 함수를 추가할 수 있습니다. 새로 추가된 함수는 이번 `Publish`에서는 부르지 않습니다(다음 `Publish`부터 부릅니다). 그래서 시작할 때의 개수를 먼저 적어 두고 그만큼만 돕니다. 함수가 리스트에서 무언가를 지우는 일은 없습니다.', {
  bridge: 't4-impl-scoped-event-channel-subscription-bag',
  warm: [['`foreach`로 리스트를 도는 중에 그 리스트에 `Add`를 하면?', '다음 항목으로 넘어갈 때 `InvalidOperationException`이 난다', '추가된 항목까지 이어서 돈다', '추가가 조용히 무시된다', '`List<T>`는 `foreach` 도중에 내용이 바뀌면 예외를 던집니다. 번호로 돌면 예외는 없지만 어디까지 돌지를 직접 정해야 합니다.']],
  steps: ['시작할 때의 개수를 변수에 담는다', '0번부터 그 개수만큼만 차례로 부른다', '부른 개수를 돌려준다'],
  code: `public static class Publisher
{
    public static int Publish(List<Action> handlers)
    {
        //{
        int count = ⟦handlers.Count⟧;
        for (int i = 0; i < ⟦count⟧; i++)
            handlers[⟦i⟧]();
        return count;
        //}
    }
}`,
  tests: [
    ['앞에서부터 차례로 부른다', 'var log = new List<int>(); var hs = new List<Action> { () => log.Add(1), () => log.Add(2), () => log.Add(3) }; Publisher.Publish(hs); return Eq(log, new List<int> { 1, 2, 3 });'],
    ['부른 개수를 돌려준다', 'var hs = new List<Action> { () => { }, () => { } }; return Eq(Publisher.Publish(hs), 2);'],
    ['빈 리스트는 0', 'return Eq(Publisher.Publish(new List<Action>()), 0);'],
    ['도중에 추가된 함수는 이번에 부르지 않는다', 'var log = new List<int>(); var hs = new List<Action>(); hs.Add(() => { log.Add(1); hs.Add(() => log.Add(9)); }); int n = Publisher.Publish(hs); if (n != 1) return "돌려준 값 " + n + ", 기대 1"; return Eq(log, new List<int> { 1 });'],
    ['추가된 함수는 다음 Publish부터 부른다', 'var log = new List<int>(); var hs = new List<Action>(); bool added = false; hs.Add(() => { log.Add(1); if (!added) { added = true; hs.Add(() => log.Add(9)); } }); Publisher.Publish(hs); log.Clear(); int n = Publisher.Publish(hs); if (n != 2) return "돌려준 값 " + n + ", 기대 2"; return Eq(log, new List<int> { 1, 9 });'],
  ] }),

/* ---------- t4-impl-ability-executor-anim-events (Hard) ---------- */
d('b4-anim-event-check', 'cs-basic', 1, '이 애니메이션 이벤트를 받아도 되나: 클립과 이름 확인',
  '애니메이션 이벤트가 들어왔을 때 받아들일지 판정합니다. `castingClip`은 지금 시전 중인 스킬의 클립 이름이고, 시전 중이 아니면 `null`입니다. `waitingEvent`는 지금 기다리는 이벤트 이름입니다. 들어온 이벤트는 (`clip`, `eventName`)입니다. 아래 순서로 검사해 처음 걸리는 것을 돌려주세요. (1) 시전 중이 아니면 `NotCasting`. (2) `clip`이 `castingClip`과 다르면 `WrongClip`(이전 스킬의 클립이 뒤늦게 보낸 이벤트). (3) `eventName`이 `waitingEvent`와 다르면 `WrongEvent`. (4) 모두 통과하면 `Accepted`. `clip`과 `eventName`은 `null`이 아닙니다.', {
  bridge: 't4-impl-ability-executor-anim-events',
  warm: [['`SlashClip`을 시전 중인데 `DashClip`의 `Hit` 이벤트가 들어왔습니다. 이름만 보고 받아들이면?', '이전 스킬의 이벤트가 지금 스킬의 판정으로 처리된다', '아무 문제 없다', '컴파일 오류가 난다', '이벤트 이름이 같아도 보낸 클립이 다르면 지금 스킬의 것이 아닙니다. 그래서 클립부터 확인합니다.']],
  steps: ['시전 중이 아니면 `NotCasting`', '클립이 다르면 `WrongClip`', '이벤트 이름이 다르면 `WrongEvent`', '남은 경우는 `Accepted`'],
  code: `public enum EventCheck { Accepted, NotCasting, WrongClip, WrongEvent }

public static class AnimEvents
{
    public static EventCheck Check(string castingClip, string waitingEvent, string clip, string eventName)
    {
        //{
        if (castingClip ⟦== null⟧) return EventCheck.NotCasting;
        if (clip ⟦!=⟧ castingClip) return EventCheck.⟦WrongClip⟧;
        if (eventName != ⟦waitingEvent⟧) return EventCheck.WrongEvent;
        return EventCheck.Accepted;
        //}
    }
}`,
  tests: [
    ['클립과 이름이 모두 맞으면 받는다', 'AnimEvents.Check("SlashClip", "Hit", "SlashClip", "Hit")', 'EventCheck.Accepted'],
    ['시전 중이 아니면 받지 않는다', 'AnimEvents.Check(null, null, "SlashClip", "Hit")', 'EventCheck.NotCasting'],
    ['이전 클립의 이벤트는 이름이 같아도 받지 않는다', 'AnimEvents.Check("SlashClip", "Hit", "DashClip", "Hit")', 'EventCheck.WrongClip'],
    ['클립은 맞지만 다른 단계의 이벤트', 'AnimEvents.Check("SlashClip", "Hit", "SlashClip", "End")', 'EventCheck.WrongEvent'],
    ['둘 다 다르면 클립을 먼저 본다', 'AnimEvents.Check("SlashClip", "Hit", "DashClip", "End")', 'EventCheck.WrongClip'],
  ] }),

d('b4-step-deadline', 'unity-loop', 1, '단계의 기한: 넘었는지와 남은 시간',
  '스킬의 한 단계는 `stepStartMs`(밀리초)에 기다리기 시작했고 `timeoutMs`만큼 기다릴 수 있습니다. 기한은 `stepStartMs + timeoutMs`입니다. (1) `IsTimedOut`: 지금 시각 `nowMs`가 기한을 넘었으면 `true`입니다. 기한과 같은 시각은 넘은 것이 아닙니다. (2) `RemainingMs`: 기한까지 남은 시간입니다. 기한이 지났으면 0입니다. 시각은 인자로만 받고, 안에서 시계를 읽지 않습니다.', {
  bridge: 't4-impl-ability-executor-anim-events',
  warm: [['1000에 시작했고 기다릴 수 있는 시간이 500입니다. 시각 1500에 `IsTimedOut`은?', '`false`', '`true`', '예외가 난다', '기한은 1500이고, 기한과 같은 시각은 아직 넘지 않았습니다. 1501부터 `true`입니다.']],
  steps: ['기한을 구한다: 시작 시각 + 기다릴 수 있는 시간', '`IsTimedOut`: 지금이 기한보다 큰지 본다', '`RemainingMs`: 기한에서 지금을 빼고, 0보다 작으면 0'],
  code: `public static class CastClock
{
    public static bool IsTimedOut(long stepStartMs, long timeoutMs, long nowMs)
    {
        //{
        long deadline = ⟦stepStartMs + timeoutMs⟧;
        return nowMs ⟦>⟧ deadline;
        //}
    }

    public static long RemainingMs(long stepStartMs, long timeoutMs, long nowMs)
    {
        //{
        long left = stepStartMs + timeoutMs ⟦- nowMs⟧;
        return left < 0 ? ⟦0⟧ : left;
        //}
    }
}`,
  tests: [
    ['기한 전', 'CastClock.IsTimedOut(1000L, 500L, 1200L)', 'false'],
    ['기한과 같은 시각은 넘지 않았다', 'CastClock.IsTimedOut(1000L, 500L, 1500L)', 'false'],
    ['기한을 1 넘으면 시간 초과', 'CastClock.IsTimedOut(1000L, 500L, 1501L)', 'true'],
    ['남은 시간', 'CastClock.RemainingMs(1000L, 500L, 1200L)', '300L'],
    ['기한이 지나면 남은 시간은 0', 'CastClock.RemainingMs(1000L, 500L, 1800L)', '0L'],
    ['시작하자마자는 전부 남아 있다', 'CastClock.RemainingMs(1000L, 500L, 1000L)', '500L'],
  ] }),

/* ---------- t4-debug-scriptableobject-shared-runtime-state (Medium) ---------- */
d('b4-elite-drops', 'cs-collection', 1, '같이 쓰는 드롭 목록은 복사해서 고치기',
  '모든 고블린이 리스트 `shared`(기획자가 넣어 둔 드롭 목록) 하나를 같이 봅니다. 한 마리의 드롭 목록을 만들어 돌려주세요. (1) `shared`와 내용이 같은 새 리스트를 만듭니다. (2) `isElite`이면 그 새 리스트 끝에 `"EliteCore"`를 추가합니다. (3) `shared` 자체는 절대 바꾸지 않습니다. 돌려주는 리스트는 `shared`와 다른 객체여야 합니다.', {
  bridge: 't4-debug-scriptableobject-shared-runtime-state',
  warm: [['`var mine = shared; mine.Add("EliteCore");`를 실행하면 `shared`는?', '`shared`에도 `"EliteCore"`가 들어간다', '`shared`는 그대로다', '컴파일 오류가 난다', '`mine = shared`는 리스트를 복사하지 않고 같은 리스트를 가리키게 할 뿐입니다. 이름만 둘이고 리스트는 하나입니다.']],
  steps: ['`shared`의 내용을 담은 새 리스트를 만든다', '엘리트이면 새 리스트에 `"EliteCore"`를 추가한다', '새 리스트를 돌려준다'],
  code: `public static class Drops
{
    public static List<string> Build(List<string> shared, bool isElite)
    {
        //{
        var mine = ⟦new List<string>(shared)⟧;
        if (⟦isElite⟧) mine.⟦Add⟧("EliteCore");
        return ⟦mine⟧;
        //}
    }
}`,
  unity: 'ScriptableObject 에셋의 리스트도 이렇게 같이 쓰입니다. 런타임 코드가 에셋의 리스트에 직접 `Add`하면 그 에셋을 보는 모든 오브젝트에 반영됩니다. 에디터에서는 Play를 멈춘 뒤에도 바뀐 값이 에셋에 남습니다.',
  tests: [
    ['일반 몬스터는 내용이 같다', 'var shared = new List<string> { "Gold" }; return Eq(string.Join(",", Drops.Build(shared, false)), "Gold");'],
    ['엘리트는 끝에 EliteCore가 붙는다', 'var shared = new List<string> { "Gold", "Bone" }; return Eq(string.Join(",", Drops.Build(shared, true)), "Gold,Bone,EliteCore");'],
    ['엘리트를 만들어도 shared는 그대로', 'var shared = new List<string> { "Gold" }; Drops.Build(shared, true); return Eq(string.Join(",", shared), "Gold");'],
    ['엘리트 둘을 만들어도 쌓이지 않는다', 'var shared = new List<string> { "Gold" }; Drops.Build(shared, true); return Eq(string.Join(",", Drops.Build(shared, true)), "Gold,EliteCore");'],
    ['일반 몬스터도 shared와 다른 리스트를 받는다', 'var shared = new List<string> { "Gold" }; return Eq(ReferenceEquals(Drops.Build(shared, false), shared), false);'],
  ] }),

/* ---------- t4-debug-ui-listener-stacking-captured-index (Hard) ---------- */
d('b4-capture-index', 'cs-event', 1, '슬롯마다 제 번호를 기억하는 클릭 함수',
  '슬롯 버튼 `count`개에 달 클릭 함수 목록을 만들어 돌려주세요. `k`번째 함수(0부터)는 부를 때마다 `k`를 돌려줍니다. 주의: `for`문의 변수 `i`는 루프 전체에 하나뿐입니다. 람다가 `i`를 그대로 쓰면 모든 람다가 같은 변수를 보게 되어, 루프가 끝난 뒤에는 전부 `count`를 돌려줍니다. 루프 안에서 새 지역 변수에 복사해 두고 그 변수를 쓰세요. `count`가 0이면 빈 리스트입니다.', {
  bridge: 't4-debug-ui-listener-stacking-captured-index',
  warm: [['`for (int i = 0; i < 3; i++) list.Add(() => i);` 뒤에 `list[0]()`의 값은?', '`3`', '`0`', '`2`', '람다는 값이 아니라 변수 `i`를 잡습니다. 루프가 끝났을 때 `i`는 3이고, 세 람다 모두 그 변수를 읽습니다.']],
  steps: ['빈 리스트를 만든다', '`for`문 안에서 `i`를 새 지역 변수에 복사한다', '그 지역 변수를 돌려주는 람다를 리스트에 넣는다', '리스트를 돌려준다'],
  code: `public static class SlotButtons
{
    public static List<Func<int>> MakeClicks(int count)
    {
        //{
        var clicks = new List<Func<int>>();
        for (int i = 0; i < ⟦count⟧; i++)
        {
            int index = ⟦i⟧;
            clicks.⟦Add⟧(() => ⟦index⟧);
        }
        return clicks;
        //}
    }
}`,
  unity: '`button.onClick.AddListener(() => Use(i))`를 `for`문 안에서 쓸 때 똑같은 일이 생깁니다. `foreach`의 변수는 돌 때마다 새로 만들어져서 이 문제가 없습니다.',
  tests: [
    ['개수만큼 만든다', 'SlotButtons.MakeClicks(4).Count', '4'],
    ['첫 함수는 0', 'SlotButtons.MakeClicks(3)[0]()', '0'],
    ['가운데 함수는 제 번호', 'SlotButtons.MakeClicks(3)[1]()', '1'],
    ['마지막 함수는 count가 아니라 count - 1', 'SlotButtons.MakeClicks(3)[2]()', '2'],
    ['여러 번 불러도 같은 번호', 'var c = SlotButtons.MakeClicks(5); c[3](); return Eq(c[3](), 3);'],
    ['0개면 빈 리스트', 'SlotButtons.MakeClicks(0).Count', '0'],
  ] }),

/* ---------- t4-debug-singleton-reload-quit-domain (Easy) ---------- */
d('b4-single-instance', 'design', 1, '하나만 살아남기: 먼저 온 쪽이 자리를 갖는다',
  '`InstanceSlot`은 "하나뿐이어야 하는 객체"의 자리입니다. `Current`가 지금 자리를 가진 객체이고, 없으면 `null`입니다. (1) `TryClaim(candidate)`: 자리가 비어 있으면 `candidate`가 자리를 갖고 `true`. 이미 자리를 가진 객체가 `candidate` 자신이면 그대로 `true`. 다른 객체가 자리를 갖고 있으면 아무것도 바꾸지 않고 `false`(중복이므로 스스로 없어져야 한다는 뜻). (2) `Release(candidate)`: `candidate`가 지금 자리를 가진 객체일 때만 자리를 비웁니다. 중복이라 밀려난 객체가 `Release`를 불러도 자리는 그대로입니다. `candidate`는 `null`이 아닙니다.', {
  bridge: 't4-debug-singleton-reload-quit-domain',
  warm: [['중복이라 없어지는 객체가 떠나면서 자리를 무조건 `null`로 비우면?', '멀쩡히 살아 있는 원래 객체가 자리를 잃는다', '아무 문제 없다', '원래 객체도 함께 없어진다', '자리의 주인은 원래 객체입니다. 주인이 아닌 쪽이 비우면, 다음에 찾는 코드는 "아무도 없다"고 보고 하나를 더 만들게 됩니다.']],
  steps: ['`TryClaim`: 다른 객체가 자리를 갖고 있으면 `false`', '`TryClaim`: 아니면 `candidate`를 자리에 두고 `true`', '`Release`: 자리의 주인일 때만 `null`로 비운다'],
  code: `public class InstanceSlot
{
    public object Current { get; private set; }

    public bool TryClaim(object candidate)
    {
        //{
        if (Current ⟦!= null⟧ && Current != candidate) return ⟦false⟧;
        Current = ⟦candidate⟧;
        return true;
        //}
    }

    public void Release(object candidate)
    {
        //{
        if (Current ⟦==⟧ candidate) Current = null;
        //}
    }
}`,
  tests: [
    ['처음 온 객체가 자리를 갖는다', 'var slot = new InstanceSlot(); var a = new object(); if (!slot.TryClaim(a)) return "TryClaim이 false"; return Eq(ReferenceEquals(slot.Current, a), true);'],
    ['나중에 온 다른 객체는 거절되고 자리는 그대로', 'var slot = new InstanceSlot(); var a = new object(); var b = new object(); slot.TryClaim(a); if (slot.TryClaim(b)) return "두 번째 객체가 true를 받음"; return Eq(ReferenceEquals(slot.Current, a), true);'],
    ['주인이 다시 불러도 true', 'var slot = new InstanceSlot(); var a = new object(); slot.TryClaim(a); return Eq(slot.TryClaim(a), true);'],
    ['밀려난 객체가 Release해도 자리는 그대로', 'var slot = new InstanceSlot(); var a = new object(); var b = new object(); slot.TryClaim(a); slot.TryClaim(b); slot.Release(b); return Eq(ReferenceEquals(slot.Current, a), true);'],
    ['주인이 Release하면 비고, 다음 객체가 자리를 갖는다', 'var slot = new InstanceSlot(); var a = new object(); var b = new object(); slot.TryClaim(a); slot.Release(a); if (slot.Current != null) return "자리가 비지 않음"; return Eq(slot.TryClaim(b), true);'],
  ] }),

/* ---------- t4-impl-ability-executor-anim-events (Hard) ---------- */
d('b4-step-waiter', 'design', 2, '이벤트를 순서대로 기다리기: 단계마다 새 기한',
  '`StepWaiter`는 이벤트 이름 배열 `events`를 순서대로 기다립니다(하나 이상). 각 단계의 기한은 "그 단계를 기다리기 시작한 시각 + `timeoutMs`"입니다. 첫 단계는 생성자의 `nowMs`에 시작합니다(이미 있습니다). `OnEvent(name, nowMs)`를 완성하세요. 아래 순서로 판정합니다. (1) 이미 끝났거나(`IsDone`) 시간 초과된(`TimedOut`) 뒤에는 `false`. (2) `nowMs`가 기한을 넘었으면 `TimedOut`을 `true`로 바꾸고 `false`. 기한과 같은 시각은 넘은 것이 아닙니다. (3) `name`이 지금 단계의 이름이 아니면 아무것도 바꾸지 않고 `false`. (4) 맞으면 다음 단계로 넘어가고, 새 기한을 `nowMs + timeoutMs`로 잡고 `true`. `nowMs`는 줄어들지 않습니다.', {
  bridge: 't4-impl-ability-executor-anim-events',
  warm: [['기한 길이가 100입니다. 0에 시작해 90에 첫 이벤트를 받았습니다. 둘째 단계의 기한은?', '`190`', '`100`', '`200`', '각 단계의 기한은 그 단계를 기다리기 시작한 시각(앞 이벤트를 받은 90)부터 다시 셉니다.']],
  steps: ['끝났거나 시간 초과된 뒤면 `false`', '기한을 넘었으면 `TimedOut`을 켜고 `false`', '지금 단계의 이름과 다르면 `false`', '단계를 하나 올리고 기한을 새로 잡은 뒤 `true`'],
  code: `public class StepWaiter
{
    private readonly string[] events;
    private readonly long timeoutMs;
    private int step;
    private long deadline;

    public StepWaiter(string[] events, long timeoutMs, long nowMs)
    {
        this.events = events;
        this.timeoutMs = timeoutMs;
        deadline = nowMs + timeoutMs;
    }

    public bool IsDone => step >= events.Length;
    public bool TimedOut { get; private set; }

    public bool OnEvent(string name, long nowMs)
    {
        //{
        if (IsDone || TimedOut) return false;
        if (nowMs ⟦>⟧ deadline)
        {
            TimedOut = ⟦true⟧;
            return false;
        }
        if (name != ⟦events[step]⟧) return false;
        ⟦step++⟧;
        deadline = ⟦nowMs + timeoutMs⟧;
        return true;
        //}
    }
}`,
  tests: [
    ['순서대로 오면 끝난다', 'var w = new StepWaiter(new[] { "Hit", "End" }, 100, 0); bool a = w.OnEvent("Hit", 10); bool b = w.OnEvent("End", 20); if (!a || !b) return "받아들이지 않음: " + a + ", " + b; return Eq(w.IsDone, true);'],
    ['순서가 다른 이벤트는 무시한다', 'var w = new StepWaiter(new[] { "Hit", "End" }, 100, 0); if (w.OnEvent("End", 10)) return "End를 먼저 받아들임"; if (!w.OnEvent("Hit", 20)) return "Hit을 받지 않음"; return Eq(w.IsDone, false);'],
    ['같은 이벤트가 두 번 와도 한 단계만', 'var w = new StepWaiter(new[] { "Hit", "End" }, 100, 0); w.OnEvent("Hit", 10); if (w.OnEvent("Hit", 20)) return "두 번째 Hit을 받아들임"; return Eq(w.IsDone, false);'],
    ['기한과 같은 시각의 이벤트는 받는다', 'var w = new StepWaiter(new[] { "Hit" }, 100, 50); bool ok = w.OnEvent("Hit", 150); if (w.TimedOut) return "시간 초과로 처리됨"; return Eq(ok, true);'],
    ['기한을 넘기면 시간 초과이고 그 뒤로는 받지 않는다', 'var w = new StepWaiter(new[] { "Hit", "End" }, 100, 0); if (w.OnEvent("Hit", 101)) return "늦은 이벤트를 받아들임"; if (!w.TimedOut) return "TimedOut이 false"; return Eq(w.OnEvent("Hit", 101), false);'],
    ['다음 단계의 기한은 앞 이벤트를 받은 시각부터', 'var w = new StepWaiter(new[] { "Hit", "End" }, 100, 0); w.OnEvent("Hit", 90); bool ok = w.OnEvent("End", 180); if (w.TimedOut) return "180을 시간 초과로 처리(기한은 190)"; return Eq(ok && w.IsDone, true);'],
    ['다음 단계의 기한은 "앞 기한 + timeoutMs"가 아니라 "받은 시각 + timeoutMs"', 'var w = new StepWaiter(new[] { "Hit", "End" }, 100, 0); w.OnEvent("Hit", 10); if (w.OnEvent("End", 111)) return "111을 받아들임(기한은 110)"; return Eq(w.TimedOut, true);'],
    ['기한을 넘겼으면 이름이 틀린 이벤트에도 시간 초과가 된다', 'var w = new StepWaiter(new[] { "Hit", "End" }, 100, 0); if (w.OnEvent("End", 101)) return "늦은 이벤트를 받아들임"; return Eq(w.TimedOut, true);'],
    ['다 끝난 뒤에 온 이벤트는 false이고 시간 초과로 바꾸지 않는다', 'var w = new StepWaiter(new[] { "Hit" }, 100, 0); w.OnEvent("Hit", 10); if (w.OnEvent("Hit", 500)) return "끝난 뒤의 이벤트를 받아들임"; return Eq(w.TimedOut, false);'],
  ] }),

/* ---------- t4-impl-scoped-event-channel-subscription-bag (Hard) ---------- */
d('b4-channel-safe-publish', 'cs-event', 3, '이벤트 채널: 알리는 도중의 구독과 해지를 견디기',
  '`Channel`의 세 메서드를 완성하세요. 구독은 리스트 `slots`의 한 칸이고, 칸 번호가 구독 번호입니다. 칸은 지우지 않고, 해지하면 그 칸을 `null`로 바꿉니다(지우면 뒤 칸의 번호가 밀립니다). (1) `Subscribe(handler)`: 맨 뒤에 칸을 추가하고 그 번호를 돌려줍니다. 번호는 0, 1, 2… 순서이고 다시 쓰지 않습니다. 같은 함수를 두 번 구독하면 서로 다른 구독 둘입니다. (2) `Unsubscribe(id)`: 그 구독 하나만 해지합니다. 이미 해지한 번호나 없는 번호(음수 포함)이면 아무 일도 하지 않습니다. (3) `Publish(value)`: 호출을 시작할 때 있던 칸만, 번호 순서대로, 아직 해지되지 않은 것만 부릅니다. 그래서 도중에 해지된 구독은 아직 불리지 않았다면 이번에 부르지 않고, 도중에 새로 구독한 것은 다음 `Publish`부터 부릅니다. (4) `Count`는 해지되지 않은 구독의 수이고, `Publish` 도중에도 바로 바뀝니다. `handler`는 `null`이 아닙니다.', {
  bridge: 't4-impl-scoped-event-channel-subscription-bag',
  warm: [['A, B, C를 번호로 도는 중에 A가 자신을 리스트에서 `RemoveAt`으로 지우면 다음에 불리는 것은?', 'C (B를 건너뛴다)', 'B', 'A가 한 번 더 불린다', '지우면 B가 0번, C가 1번으로 당겨집니다. 루프는 다음 번호인 1번으로 가므로 B를 건너뜁니다. 그래서 지우지 않고 표시만 합니다.']],
  steps: ['`Subscribe`: 칸을 추가하고 수를 늘린 뒤 마지막 번호를 돌려준다', '`Unsubscribe`: 범위 밖이거나 이미 `null`이면 끝낸다', '`Unsubscribe`: 칸을 `null`로 바꾸고 수를 줄인다', '`Publish`: 시작할 때의 칸 수를 적어 둔다', '`Publish`: 그만큼만 돌며 `null`이 아닌 칸을 부른다'],
  code: `public class Channel
{
    private readonly List<Action<int>> slots = new List<Action<int>>();

    public int Count { get; private set; }

    public int Subscribe(Action<int> handler)
    {
        //{
        slots.Add(handler);
        Count++;
        return ⟦slots.Count - 1⟧;
        //}
    }

    public void Unsubscribe(int id)
    {
        //{
        if (id < 0 || id ⟦>=⟧ slots.Count) return;
        if (slots[id] ⟦== null⟧) return;
        slots[id] = ⟦null⟧;
        Count--;
        //}
    }

    public void Publish(int value)
    {
        //{
        int n = ⟦slots.Count⟧;
        for (int i = 0; i < n; i++)
        {
            Action<int> handler = slots[i];
            if (handler ⟦!= null⟧) handler(value);
        }
        //}
    }
}`,
  tests: [
    ['구독한 순서대로 값을 받는다', 'var log = new List<int>(); var ch = new Channel(); ch.Subscribe(v => log.Add(v + 1)); ch.Subscribe(v => log.Add(v + 2)); ch.Subscribe(v => log.Add(v + 3)); ch.Publish(10); return Eq(log, new List<int> { 11, 12, 13 });'],
    ['같은 함수를 두 번 구독하면 구독 둘, 하나만 해지할 수 있다', 'int calls = 0; Action<int> h = v => calls++; var ch = new Channel(); int a = ch.Subscribe(h); int b = ch.Subscribe(h); if (a == b) return "두 구독의 번호가 같음"; ch.Publish(0); if (calls != 2) return "해지 전 호출 " + calls + "번, 기대 2"; ch.Unsubscribe(a); ch.Publish(0); return Eq(calls, 3);'],
    ['두 번 해지하거나 없는 번호를 넘겨도 Count는 한 번만 준다', 'var ch = new Channel(); int a = ch.Subscribe(v => { }); ch.Subscribe(v => { }); ch.Unsubscribe(a); ch.Unsubscribe(a); ch.Unsubscribe(-1); ch.Unsubscribe(2); ch.Unsubscribe(99); return Eq(ch.Count, 1);'],
    ['도중에 해지된 뒤쪽 구독은 이번에 부르지 않는다', 'var log = new List<int>(); var ch = new Channel(); int third = -1; ch.Subscribe(v => { log.Add(1); ch.Unsubscribe(third); }); ch.Subscribe(v => log.Add(2)); third = ch.Subscribe(v => log.Add(3)); ch.Publish(0); return Eq(log, new List<int> { 1, 2 });'],
    ['자신을 해지해도 다음 구독을 건너뛰지 않는다', 'var log = new List<int>(); var ch = new Channel(); int first = -1; first = ch.Subscribe(v => { log.Add(1); ch.Unsubscribe(first); }); ch.Subscribe(v => log.Add(2)); ch.Subscribe(v => log.Add(3)); ch.Publish(0); ch.Publish(0); return Eq(log, new List<int> { 1, 2, 3, 2, 3 });'],
    ['도중에 구독한 것은 다음 Publish부터, Count는 바로 는다', 'var log = new List<int>(); var ch = new Channel(); bool added = false; int countInside = -1; ch.Subscribe(v => { log.Add(1); if (!added) { added = true; ch.Subscribe(x => log.Add(9)); countInside = ch.Count; } }); ch.Publish(0); if (countInside != 2) return "도중의 Count " + countInside + ", 기대 2"; if (log.Count != 1) return "새 구독이 같은 Publish에서 불림"; ch.Publish(0); return Eq(log, new List<int> { 1, 1, 9 });'],
  ] }),

/* ---------- t4-debug-addressables-handle-lifetime (Medium) ---------- */
d('b4-preview-owner', 'memory', 3, '미리보기 핸들의 주인: 빌린 것은 꼭 한 번 반납하기',
  '스킨 미리보기는 초상화를 불러올 때마다 핸들 번호(1 이상, 매번 다른 번호)를 받습니다. 받은 핸들은 다 쓰면 꼭 한 번 반납해야 합니다. 이미 있는 두 메서드를 쓰세요. `ShowPortrait(id)`는 화면의 초상화를 `id`로 바꾸고(`shown`이 `id`가 됩니다), `Release(id)`는 `id`를 반납합니다. 둘 다 부른 순서가 `Log`에 남습니다. `shown`은 화면에 보이는 초상화의 핸들, `latest`는 아직 끝나지 않은 가장 최근 요청이고, 없으면 둘 다 0입니다. (1) `Request(id)`: `id`를 가장 최근 요청으로 기억합니다. 화면은 그대로 둡니다. (2) `Complete(id, succeeded)`: `id`의 로드가 끝났습니다. `id`가 가장 최근 요청이 아니면(버려진 요청) 바로 반납하고 `false`. 가장 최근 요청이면 `latest`를 0으로 바꾸고, 실패했으면 `id`를 반납하고 `false`(보이던 초상화는 그대로), 성공했으면 먼저 `ShowPortrait(id)`로 화면을 바꾸고, 그다음에 이전에 보이던 핸들이 있으면 그것을 반납하고 `true`. 이 순서를 지켜야 합니다. 화면은 이전 그림에서 새 그림으로 서서히 넘어가므로, 새 그림을 띄우는 순간까지 이전 그림이 남아 있어야 합니다. (3) `Close()`: 보이던 핸들이 있으면 반납하고 `shown`을 0으로, `latest`도 0으로 바꿉니다. 그래서 닫은 뒤에 끝난 요청은 버려진 요청으로 처리됩니다. `Close()`를 여러 번 불러도 반납은 한 번입니다. 번호 하나는 `Request` 한 번, 그 뒤 `Complete` 한 번만 받습니다.', {
  bridge: 't4-debug-addressables-handle-lifetime',
  warm: [['기사 초상화가 보이는 중에 마법사를 요청했습니다. 기사의 핸들은 언제 반납하나요?', '마법사의 로드가 성공해 화면이 바뀐 뒤', '마법사를 요청하자마자', '반납하지 않는다', '로딩 중에는 기사가 아직 화면에 보입니다. 먼저 반납하면 보이는 그림이 해제되고, 끝내 반납하지 않으면 메모리에 계속 남습니다.']],
  steps: ['`Request`: 가장 최근 요청으로 기억한다', '`Complete`: 가장 최근 요청이 아니면 반납하고 `false`', '`Complete`: `latest`를 비우고, 실패면 반납하고 `false`', '`Complete`: 성공이면 이전 핸들을 변수에 담아 두고, 화면을 바꾼 다음, 이전 것을 반납하고 `true`', '`Close`: 보이던 것을 반납하고 둘 다 0으로'],
  code: `public class PreviewOwner
{
    private int shown;    // 화면에 보이는 초상화의 핸들. 없으면 0
    private int latest;   // 아직 끝나지 않은 가장 최근 요청. 없으면 0

    public int Shown => shown;
    public List<int> Released { get; } = new List<int>();
    public List<string> Log { get; } = new List<string>();   // 일어난 순서

    private void ShowPortrait(int id) { shown = id; Log.Add("show " + id); }
    private void Release(int id) { Released.Add(id); Log.Add("release " + id); }

    public void Request(int id)
    {
        //{
        latest = ⟦id⟧;
        //}
    }

    public bool Complete(int id, bool succeeded)
    {
        //{
        if (id ⟦!= latest⟧)
        {
            Release(id);
            return false;
        }
        latest = 0;
        if (!succeeded)
        {
            Release(id);
            return false;
        }
        int old = ⟦shown⟧;
        ShowPortrait(id);
        if (old ⟦!= 0⟧) Release(⟦old⟧);
        return true;
        //}
    }

    public void Close()
    {
        //{
        if (shown != 0) Release(⟦shown⟧);
        shown = 0;
        latest = 0;
        //}
    }
}`,
  tests: [
    ['첫 초상화가 뜬다. 반납한 것은 없다', 'var p = new PreviewOwner(); p.Request(1); bool ok = p.Complete(1, true); if (!ok || p.Shown != 1) return "ok=" + ok + ", Shown=" + p.Shown; return Eq(p.Released.Count, 0);'],
    ['로딩 중에는 이전 초상화를 그대로 두고, 바뀐 뒤에 반납한다', 'var p = new PreviewOwner(); p.Request(1); p.Complete(1, true); p.Request(2); if (p.Shown != 1 || p.Released.Count != 0) return "로딩 중에 화면이나 반납 목록이 바뀜"; p.Complete(2, true); if (p.Shown != 2) return "Shown=" + p.Shown; return Eq(p.Released, new List<int> { 1 });'],
    ['새 초상화를 띄운 다음에 이전 것을 반납한다(순서)', 'var p = new PreviewOwner(); p.Request(1); p.Complete(1, true); p.Request(2); p.Complete(2, true); return Eq(string.Join(", ", p.Log), "show 1, show 2, release 1");'],
    ['버려진 요청은 끝나는 즉시 반납하고 화면에 올리지 않는다', 'var p = new PreviewOwner(); p.Request(1); p.Request(2); bool a = p.Complete(1, true); if (a || p.Shown != 0) return "버려진 요청이 화면에 올라감"; p.Complete(2, true); if (p.Shown != 2) return "Shown=" + p.Shown; return Eq(p.Released, new List<int> { 1 });'],
    ['실패하면 그 핸들만 반납하고 보이던 것은 그대로', 'var p = new PreviewOwner(); p.Request(1); p.Complete(1, true); p.Request(2); bool ok = p.Complete(2, false); if (ok || p.Shown != 1) return "ok=" + ok + ", Shown=" + p.Shown; return Eq(p.Released, new List<int> { 2 });'],
    ['Close는 보이던 것을 한 번만 반납한다', 'var p = new PreviewOwner(); p.Request(1); p.Complete(1, true); p.Close(); p.Close(); if (p.Shown != 0) return "Shown=" + p.Shown; return Eq(p.Released, new List<int> { 1 });'],
    ['닫은 뒤에 끝난 요청은 버려진 요청이다', 'var p = new PreviewOwner(); p.Request(1); p.Close(); bool ok = p.Complete(1, true); if (ok || p.Shown != 0) return "닫은 뒤 화면에 올라감"; return Eq(p.Released, new List<int> { 1 });'],
  ] }),
];
