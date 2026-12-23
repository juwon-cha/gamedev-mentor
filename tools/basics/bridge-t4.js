'use strict';
/* 중간 단계 문제: 트랙 4(Unity) 실전 문제로 가는 다리. 형식은 drills.js와 같고, bridge에 실전 문제 id를 적습니다.
   UnityEngine 없이 채점하므로 MonoBehaviour가 부를 순수 C# 로직만 씁니다. */
const d = (id, unit, level, title, task, o) => ({ id, unit, level, title, task, ...o });
const throws = (stmt, ex) => `try { ${stmt} } catch (${ex}) { return null; } return "예외가 나지 않았습니다";`;

module.exports = [
/* ---------- t4-impl-ability-cooldown-humble-object ---------- */
d('b4-cooldown-progress', 'cs-class', 2, '쿨다운 UI에 넣을 진행률과 잘못된 값 막기',
  '스킬 쿨다운 `SkillCooldown`의 세 곳을 완성하세요. (1) 생성자: `duration`(쿨다운 길이, 초)이 0 이하이면 `ArgumentOutOfRangeException`을 던지고, 아니면 `Duration`에 담습니다. 만든 직후 `Remaining`(남은 시간)은 0입니다. (2) `Tick(dt)`: `dt`가 0 이하이면 아무것도 바꾸지 않습니다. 아니면 `Remaining`을 `dt`만큼 줄이되 0 아래로 내려가지 않게 합니다. (3) `Progress01`: `1 - Remaining / Duration`입니다. 쓴 직후 0, 준비되면 1입니다. `Start()`는 이미 있습니다.', {
  bridge: 't4-impl-ability-cooldown-humble-object',
  warm: [['쿨다운 4초 중 1초가 지났습니다(남은 시간 3초). `1 - Remaining / Duration`은?', '`0.25`', '`0.75`', '`3`', '3 / 4 = 0.75가 남은 비율이고, 1에서 빼면 지나간 비율 0.25입니다.']],
  steps: ['생성자: 0 이하이면 예외를 던지고, 아니면 `Duration`에 담는다', '`Tick`: `dt`가 0 이하이면 바로 끝낸다', '`Tick`: 남은 시간을 줄이고 0보다 작아지지 않게 한다', '`Progress01`: 1에서 남은 비율을 뺀다'],
  code: `public class SkillCooldown
{
    public float Duration { get; }
    public float Remaining { get; private set; }

    public SkillCooldown(float duration)
    {
        //{
        if (duration ⟦<=⟧ 0f) throw new ⟦ArgumentOutOfRangeException⟧(nameof(duration));
        Duration = duration;
        //}
    }

    public void Start() { Remaining = Duration; }

    public void Tick(float dt)
    {
        //{
        if (dt ⟦<= 0f⟧) return;
        Remaining = MathF.Max(⟦0f⟧, Remaining - dt);
        //}
    }

    public float Progress01
    {
        get
        {
            //{
            return ⟦1f - Remaining / Duration⟧;
            //}
        }
    }
}`,
  unity: '이 클래스는 UnityEngine을 몰라도 됩니다. `MonoBehaviour`의 `Update`에서 `Tick(Time.deltaTime)`을 부르고 `Progress01`을 화면에 넘기기만 합니다.',
  tests: [
    ['만든 직후에는 진행률 1', 'new SkillCooldown(2f).Progress01', '1f'],
    ['쓴 직후에는 진행률 0', 'var c = new SkillCooldown(2f); c.Start(); return Eq(c.Progress01, 0f);'],
    ['4초 중 1초가 지나면 0.25', 'var c = new SkillCooldown(4f); c.Start(); c.Tick(1f); return Eq(c.Progress01, 0.25f);'],
    ['음수 dt는 무시', 'var c = new SkillCooldown(2f); c.Start(); c.Tick(-1f); return Eq(c.Remaining, 2f);'],
    ['넘게 흘러도 남은 시간은 0', 'var c = new SkillCooldown(2f); c.Start(); c.Tick(10f); return Eq(c.Remaining, 0f);'],
    ['길이 0은 예외', throws('new SkillCooldown(0f);', 'ArgumentOutOfRangeException')]] }),

/* ---------- t4-impl-jump-buffer-coyote-time ---------- */
d('b4-coyote-timer', 'input', 2, '코요테 타임: 발판을 벗어난 직후에도 점프 허용',
  '코요테 타임은 발판에서 떨어진 뒤에도 잠깐은 땅에 있는 것처럼 봐주는 시간입니다. `Step`은 스텝마다 한 번 불리고, 지금 점프해도 되면 `true`를 돌려줍니다. `sinceGround`는 "마지막으로 땅에 있던 스텝 뒤로 흐른 시간"입니다. 순서를 지키세요. (1) `sinceGround`에 `dt`를 더한다. (2) `grounded`이면 `sinceGround`를 0으로 만든다. (3) `sinceGround`가 `window` 이하이면 `true`(같을 때도 `true`), 아니면 `false`. 한 번도 땅에 있던 적이 없으면 `false`여야 합니다. 그래서 처음 값이 0이 아니라 무한대입니다.', {
  bridge: 't4-impl-jump-buffer-coyote-time',
  warm: [['`window`가 0.25초입니다. 땅에 있던 스텝 뒤로 공중 스텝이 0.125초씩 두 번 지났습니다. 점프해도 되나요?', '된다. 흐른 시간 0.25초는 `window` 이하이다', '안 된다. 공중에 있으면 항상 안 된다', '안 된다. 0.25초는 0.25초보다 작지 않다', '경계를 포함(`<=`)하므로 정확히 0.25초까지는 허용합니다.']],
  steps: ['`sinceGround`에 `dt`를 더한다', '땅에 있으면 `sinceGround`를 0으로 만든다', '`sinceGround`가 `window` 이하인지 돌려준다'],
  code: `public class CoyoteTimer
{
    private readonly float window;
    private float sinceGround = float.PositiveInfinity;   // 아직 땅에 있던 적이 없다

    public CoyoteTimer(float window) { this.window = window; }

    public bool Step(float dt, bool grounded)
    {
        //{
        sinceGround ⟦+= dt⟧;
        if (⟦grounded⟧) sinceGround = ⟦0f⟧;
        return sinceGround ⟦<=⟧ window;
        //}
    }
}`,
  tests: [
    ['땅에 있으면 가능', 'var c = new CoyoteTimer(0.25f); return Eq(c.Step(0.125f, true), true);'],
    ['떨어진 직후에는 가능', 'var c = new CoyoteTimer(0.25f); c.Step(0.125f, true); return Eq(c.Step(0.125f, false), true);'],
    ['정확히 window만큼 지났을 때도 가능', 'var c = new CoyoteTimer(0.25f); c.Step(0.125f, true); c.Step(0.125f, false); return Eq(c.Step(0.125f, false), true);'],
    ['window를 넘으면 불가', 'var c = new CoyoteTimer(0.25f); c.Step(0.125f, true); c.Step(0.125f, false); c.Step(0.125f, false); return Eq(c.Step(0.125f, false), false);'],
    ['땅에 있던 적이 없으면 불가', 'var c = new CoyoteTimer(0.25f); return Eq(c.Step(0.125f, false), false);'],
    ['다시 땅에 닿으면 처음부터', 'var c = new CoyoteTimer(0.25f); c.Step(0.125f, true); for (int i = 0; i < 4; i++) c.Step(0.125f, false); c.Step(0.125f, true); return Eq(c.Step(0.125f, false), true);']] }),

d('b4-coyote-jump-once', 'input', 3, '코요테 점프는 한 번만: 뛰면 기록 지우기',
  '`Step`은 스텝마다 한 번 불리고, 이 스텝에 점프가 시작되면 `true`를 돌려줍니다. 순서를 지키세요. (1) `sinceGround`(마지막으로 땅에 있던 스텝 뒤로 흐른 시간)에 `dt`를 더한다. (2) `grounded`이면 0으로 만든다. (3) `jumpPressed`가 `false`이면 `false`. (4) `sinceGround`가 `window`보다 크면 `false`(같으면 점프). (5) 점프한다: `sinceGround`를 다시 무한대("기록 없음")로 바꾸고 `true`. 기록을 지우지 않으면 공중에서 같은 유예 시간으로 한 번 더 뛸 수 있습니다.', {
  bridge: 't4-impl-jump-buffer-coyote-time',
  warm: [['점프한 뒤에 지면 기록을 지우지 않으면 어떤 일이 생기나요?', '유예 시간 안에 다시 누르면 공중에서 한 번 더 뛴다', '다음부터 땅에서도 점프가 안 된다', '아무 문제도 없다', '기록이 아직 `window` 안이라 "방금 땅에 있었다"고 계속 판단합니다.']],
  steps: ['기록에 `dt`를 더하고, 땅에 있으면 0으로 만든다', '버튼을 누르지 않았으면 `false`', '기록이 `window`를 넘었으면 `false`', '기록을 무한대로 지우고 `true`'],
  code: `public class CoyoteJump
{
    private readonly float window;
    private float sinceGround = float.PositiveInfinity;   // 기록 없음

    public CoyoteJump(float window) { this.window = window; }

    public bool Step(float dt, bool grounded, bool jumpPressed)
    {
        //{
        sinceGround += dt;
        if (grounded) sinceGround = ⟦0f⟧;
        if (⟦!jumpPressed⟧) return false;
        if (sinceGround ⟦>⟧ window) return false;
        sinceGround = ⟦float.PositiveInfinity⟧;
        return true;
        //}
    }
}`,
  tests: [
    ['땅에서 누르면 점프', 'var j = new CoyoteJump(0.25f); return Eq(j.Step(0.125f, true, true), true);'],
    ['누르지 않으면 점프 없음', 'var j = new CoyoteJump(0.25f); return Eq(j.Step(0.125f, true, false), false);'],
    ['떨어진 직후에 눌러도 점프', 'var j = new CoyoteJump(0.25f); j.Step(0.125f, true, false); j.Step(0.125f, false, false); return Eq(j.Step(0.125f, false, true), true);'],
    ['유예 시간이 지나면 점프 없음', 'var j = new CoyoteJump(0.25f); j.Step(0.125f, true, false); j.Step(0.125f, false, false); j.Step(0.125f, false, false); return Eq(j.Step(0.125f, false, true), false);'],
    ['뛴 뒤 공중에서 또 누르면 점프 없음', 'var j = new CoyoteJump(0.25f); j.Step(0.125f, true, true); return Eq(j.Step(0.125f, false, true), false);'],
    ['착지하면 다시 점프', 'var j = new CoyoteJump(0.25f); j.Step(0.125f, true, true); j.Step(0.125f, false, false); return Eq(j.Step(0.125f, true, true), true);']] }),

/* ---------- t4-impl-fixed-timestep-accumulator ---------- */
d('b4-fixed-step-clock', 'unity-loop', 3, '고정 스텝 시계: 스텝 수와 보간 비율 alpha',
  '프레임 시간이 들쭉날쭉해도 시뮬레이션은 항상 같은 길이(`step`)로 나눠 돌리는 시계입니다. 시간은 모두 정수 마이크로초(1초 = 1,000,000)입니다. `Advance(delta)`: (1) `delta`와 `maxDelta` 중 작은 값을 `pending`(아직 스텝으로 쓰지 않은 시간)에 더합니다. 잘려 나간 시간은 버리고 나중에 따라잡지 않습니다. (2) `pending`이 `step` 이상인 동안 `step`을 빼고 스텝 수를 1 늘립니다. (3) 이번 호출에서 돌린 스텝 수를 돌려줍니다. `Alpha`는 `pending / step`을 `double`로 계산한 값입니다(0 이상 1 미만). 화면에 그릴 때 직전 스텝과 마지막 스텝 사이 어디쯤인지를 뜻합니다. `delta`는 0 이상, `step`은 1 이상, `maxDelta`는 `step` 이상으로 들어옵니다.', {
  bridge: 't4-impl-fixed-timestep-accumulator',
  warm: [['`step`이 20,000이고 `pending`이 0일 때 `Advance(50000)`을 부르면? (`maxDelta`는 충분히 큼)', '2를 돌려주고 `pending`은 10,000', '2를 돌려주고 `pending`은 0', '3을 돌려주고 `pending`은 0', '20,000을 두 번 빼면 10,000이 남습니다. 남은 시간은 버리지 않고 다음 프레임으로 넘깁니다.']],
  steps: ['`delta`를 `maxDelta`로 자른 값을 `pending`에 더한다', '`pending`이 `step` 이상인 동안 `step`을 빼며 센다', '센 값을 돌려준다', '`Alpha`: 나누기 전에 `double`로 바꾼다'],
  code: `public class FixedClock
{
    private readonly long step, maxDelta;
    private long pending;   // 아직 스텝으로 쓰지 않은 시간

    public FixedClock(long step, long maxDelta) { this.step = step; this.maxDelta = maxDelta; }

    public int Advance(long delta)
    {
        //{
        pending += ⟦Math.Min(delta, maxDelta)⟧;
        int steps = 0;
        while (pending ⟦>=⟧ step)
        {
            pending ⟦-= step⟧;
            steps++;
        }
        return steps;
        //}
    }

    public double Alpha
    {
        get
        {
            //{
            return ⟦(double)pending⟧ / step;
            //}
        }
    }
}`,
  unity: 'Unity에서는 고정 스텝의 길이가 `Time.fixedDeltaTime`이고, 한 프레임에 더하는 시간의 상한이 `Time.maximumDeltaTime`입니다.',
  tests: [
    ['스텝보다 짧은 프레임은 0번', 'new FixedClock(20000, 100000).Advance(5000)', '0'],
    ['남은 시간은 다음 프레임으로', 'var c = new FixedClock(20000, 100000); c.Advance(15000); return Eq(c.Advance(5000), 1);'],
    ['긴 프레임은 여러 스텝', 'new FixedClock(20000, 100000).Advance(50000)', '2'],
    ['남은 시간의 비율이 alpha', 'var c = new FixedClock(20000, 100000); c.Advance(50000); return Eq((float)c.Alpha, 0.5f);'],
    ['정확히 한 스텝이면 1번, alpha는 0', 'var c = new FixedClock(20000, 100000); if (c.Advance(20000) != 1) return "스텝 수가 1이 아닙니다"; return Eq((float)c.Alpha, 0f);'],
    ['너무 긴 프레임은 잘라 내고 따라잡지 않음', 'var c = new FixedClock(20000, 100000); if (c.Advance(1000000) != 5) return "첫 프레임의 스텝 수가 5가 아닙니다"; return Eq(c.Advance(20000), 1);']] }),

/* ---------- t4-impl-skill-definition-runtime-state ---------- */
d('b4-damage-table-copy', 'cs-class', 2, '바뀌지 않는 정의: 배열을 복사해 두기',
  '레벨별 피해량 표 `DamageTable`을 완성하세요. 만든 뒤에는 값이 절대 바뀌지 않아야 합니다. (1) 생성자: 받은 배열 `source`를 그대로 들고 있지 말고 복사해서 담습니다. 배열은 참조 타입이라, 그대로 담으면 밖에서 원본을 고칠 때 표도 같이 바뀝니다. `source`는 `null`이 아니고 한 칸 이상입니다. (2) `GetDamage(level)`: 레벨은 1부터 셉니다. `source[0]`이 레벨 1의 피해량입니다. `level`이 1보다 작거나 `MaxLevel`보다 크면 `ArgumentOutOfRangeException`을 던집니다.', {
  bridge: 't4-impl-skill-definition-runtime-state',
  warm: [['`int[] a = { 10, 20 }; int[] b = a; a[0] = 99;` 뒤에 `b[0]`은?', '`99`', '`10`', '`0`', '`b = a`는 배열을 복사하지 않고 같은 배열을 가리킵니다.']],
  steps: ['생성자: 배열을 복사해 담는다', '`GetDamage`: 범위 밖이면 예외를 던진다', '레벨에서 1을 뺀 번호의 값을 돌려준다'],
  code: `public class DamageTable
{
    private readonly int[] damageByLevel;
    public int MaxLevel => damageByLevel.Length;

    public DamageTable(int[] source)
    {
        //{
        damageByLevel = ⟦(int[])source.Clone()⟧;
        //}
    }

    public int GetDamage(int level)
    {
        //{
        if (level < ⟦1⟧ || level > ⟦MaxLevel⟧) throw new ArgumentOutOfRangeException(nameof(level));
        return damageByLevel[⟦level - 1⟧];
        //}
    }
}`,
  tests: [
    ['레벨 1은 첫 칸', 'new DamageTable(new[] { 10, 20, 30 }).GetDamage(1)', '10'],
    ['최대 레벨은 마지막 칸', 'new DamageTable(new[] { 10, 20, 30 }).GetDamage(3)', '30'],
    ['원본 배열을 고쳐도 그대로', 'var src = new[] { 10, 20, 30 }; var t = new DamageTable(src); src[0] = 999; return Eq(t.GetDamage(1), 10);'],
    ['레벨 0은 예외', throws('new DamageTable(new[] { 10, 20, 30 }).GetDamage(0);', 'ArgumentOutOfRangeException')],
    ['최대 레벨보다 크면 예외', throws('new DamageTable(new[] { 10, 20, 30 }).GetDamage(4);', 'ArgumentOutOfRangeException')]] }),

d('b4-skill-state-shared-def', 'design', 3, '같이 쓰는 정의와 시전자마다 하나인 상태',
  '`SkillDef`(정의)는 여러 시전자가 함께 쓰고 바뀌지 않습니다. `SkillState`(상태)는 시전자마다 하나씩 만들며, 레벨과 남은 충전 횟수만 가집니다. `SkillState`를 완성하세요. (1) 생성자: `Level`은 1, `Charges`는 `def.MaxCharges`로 시작합니다. (2) `TryLevelUp()`: `Level`이 `def.MaxLevel`보다 작으면 1 올리고 `true`, 아니면 아무것도 바꾸지 않고 `false`. (3) `TryUse(out int damage)`: 충전이 남아 있으면 1 줄이고 `damage`에 지금의 `Damage`를 담아 `true`. 없으면 `damage`는 0, `false`. `Damage`(= `def.DamagePerLevel * Level`)는 이미 있습니다. 정의에는 아무것도 쓰지 않습니다.', {
  bridge: 't4-impl-skill-definition-runtime-state',
  warm: [['레벨을 `SkillDef`에 저장하면 어떤 일이 생기나요?', '한 시전자가 레벨을 올리면 같은 정의를 쓰는 모두의 레벨이 오른다', '레벨이 저장되지 않는다', '시전자마다 레벨이 따로 저장된다', '정의 객체는 하나뿐이고 모두가 그것을 가리킵니다. 시전자마다 다른 값은 상태에 둡니다.']],
  steps: ['생성자: 정의를 기억하고 레벨 1, 충전은 최대로', '`TryLevelUp`: 최대 레벨이면 `false`, 아니면 올리고 `true`', '`TryUse`: 먼저 `damage`를 0으로 둔다', '충전이 없으면 `false`, 있으면 줄이고 피해량을 담아 `true`'],
  code: `public class SkillDef   // 정의: 모두가 함께 쓴다. 만든 뒤에는 바뀌지 않는다.
{
    public int MaxCharges { get; }
    public int MaxLevel { get; }
    public int DamagePerLevel { get; }

    public SkillDef(int maxCharges, int maxLevel, int damagePerLevel)
    {
        MaxCharges = maxCharges;
        MaxLevel = maxLevel;
        DamagePerLevel = damagePerLevel;
    }
}

public class SkillState   // 상태: 시전자마다 하나
{
    private readonly SkillDef def;
    public int Level { get; private set; }
    public int Charges { get; private set; }
    public int Damage => def.DamagePerLevel * Level;

    public SkillState(SkillDef def)
    {
        //{
        this.def = def;
        Level = ⟦1⟧;
        Charges = ⟦def.MaxCharges⟧;
        //}
    }

    public bool TryLevelUp()
    {
        //{
        if (Level ⟦>=⟧ def.MaxLevel) return false;
        Level++;
        return true;
        //}
    }

    public bool TryUse(out int damage)
    {
        //{
        damage = 0;
        if (Charges ⟦<= 0⟧) return false;
        Charges--;
        damage = ⟦Damage⟧;
        return true;
        //}
    }
}`,
  unity: 'Unity에서는 정의를 `ScriptableObject` 에셋으로 두는 일이 많습니다. 에셋은 그것을 참조하는 모두가 함께 쓰므로, 실행 중에 바뀌는 값은 이렇게 따로 만든 상태 객체에 둡니다.',
  tests: [
    ['시작은 레벨 1, 충전 최대', 'var s = new SkillState(new SkillDef(2, 3, 10)); return Eq(s.Level * 100 + s.Charges, 102);'],
    ['레벨을 올려도 다른 시전자는 그대로', 'var def = new SkillDef(2, 3, 10); var a = new SkillState(def); var b = new SkillState(def); a.TryLevelUp(); return Eq(a.Damage * 100 + b.Damage, 2010);'],
    ['최대 레벨에서는 오르지 않음', 'var s = new SkillState(new SkillDef(2, 2, 10)); s.TryLevelUp(); if (s.TryLevelUp()) return "최대 레벨인데 true를 돌려줌"; return Eq(s.Level, 2);'],
    ['쓰면 지금 레벨의 피해량', 'var s = new SkillState(new SkillDef(2, 3, 10)); s.TryLevelUp(); s.TryUse(out int dmg); return Eq(dmg, 20);'],
    ['충전이 없으면 false, 피해량 0', 'var s = new SkillState(new SkillDef(1, 3, 10)); s.TryUse(out int first); bool ok = s.TryUse(out int dmg); if (ok) return "충전이 없는데 true를 돌려줌"; return Eq(dmg, 0);'],
    ['충전도 시전자마다 따로', 'var def = new SkillDef(2, 3, 10); var a = new SkillState(def); var b = new SkillState(def); a.TryUse(out int x); return Eq(a.Charges * 10 + b.Charges, 12);']] }),

/* ---------- t4-impl-inventory-presenter-mvp ---------- */
d('b4-slot-label', 'cs-basic', 2, '슬롯에 보여 줄 글자 만들기',
  '인벤토리 슬롯에 쓸 글자를 만드세요. 개수가 1이면 이름만(`"Potion"`), 2 이상 99 이하이면 이름 뒤에 ` x개수`(`"Potion x12"`), 100 이상이면 `"Potion x99+"`입니다. `x` 앞에는 빈칸이 하나 있습니다. `count`는 1 이상으로 들어옵니다.', {
  bridge: 't4-impl-inventory-presenter-mvp',
  warm: [['`"Potion" + " x" + 12`의 결과는?', '`"Potion x12"`', '컴파일 오류', '`"Potion x" 12`', '문자열에 숫자를 `+`로 붙이면 숫자가 글자로 바뀌어 이어집니다.']],
  steps: ['1개이면 이름만 돌려준다', '100개 이상이면 `x99+`를 붙인다', '나머지는 ` x`와 개수를 붙인다'],
  code: `public static class SlotText
{
    public static string Label(string name, int count)
    {
        //{
        if (count ⟦== 1⟧) return name;
        if (count ⟦>= 100⟧) return name + ⟦" x99+"⟧;
        return name + " x" + ⟦count⟧;
        //}
    }
}`,
  tests: [
    ['한 개는 이름만', 'SlotText.Label("Potion", 1)', '"Potion"'],
    ['두 개부터 개수 표시', 'SlotText.Label("Potion", 2)', '"Potion x2"'],
    ['99개까지는 그대로', 'SlotText.Label("Arrow", 99)', '"Arrow x99"'],
    ['100개는 99+', 'SlotText.Label("Arrow", 100)', '"Arrow x99+"'],
    ['아주 많아도 99+', 'SlotText.Label("Gold", 1203)', '"Gold x99+"']] }),

d('b4-gold-presenter', 'cs-event', 3, '프레젠터: 모델이 바뀌면 뷰에 알리고, 끝나면 구독 해지',
  '프레젠터는 모델(데이터)과 뷰(화면) 사이에서 "무엇을 언제 그릴지"를 정하는 클래스입니다. `GoldPresenter`를 완성하세요. (1) 생성자: `model.Changed`를 구독하고, 처음 화면을 한 번 그립니다. (2) `Refresh()`: `view.ShowGold`를 한 번 부릅니다. 글자는 골드 뒤에 빈칸 하나와 `G`를 붙인 것입니다(예: `"50 G"`). (3) 모델이 바뀔 때마다 `Refresh`가 한 번씩 불려야 합니다. (4) `Dispose()`: 구독을 해지합니다. 그 뒤에는 모델이 바뀌어도 뷰를 부르지 않습니다. `Dispose`를 두 번 불러도 문제가 없어야 합니다.', {
  bridge: 't4-impl-inventory-presenter-mvp',
  warm: [['화면을 닫았는데 `model.Changed -= Refresh;`를 하지 않으면?', '모델이 바뀔 때마다 닫힌 화면의 `Refresh`가 계속 불린다', '모델이 더는 바뀌지 않는다', '자동으로 해지된다', '이벤트는 구독자를 계속 붙잡고 있습니다. 구독한 쪽이 직접 해지해야 합니다.']],
  steps: ['생성자: 모델과 뷰를 기억한다', '`Changed`에 `Refresh`를 더하고 한 번 그린다', '`Refresh`: 글자를 만들어 뷰에 넘긴다', '`Dispose`: `Changed`에서 `Refresh`를 뺀다'],
  code: `public class GoldModel
{
    public int Gold { get; private set; }
    public event Action Changed;
    public bool HasSubscribers => Changed != null;

    public void Add(int amount)
    {
        Gold += amount;
        Changed?.Invoke();
    }
}

public interface IGoldView
{
    void ShowGold(string text);
}

public class GoldPresenter : IDisposable
{
    private readonly GoldModel model;
    private readonly IGoldView view;

    public GoldPresenter(GoldModel model, IGoldView view)
    {
        //{
        this.model = model;
        this.view = view;
        model.Changed ⟦+=⟧ Refresh;
        ⟦Refresh⟧();
        //}
    }

    private void Refresh()
    {
        //{
        view.⟦ShowGold⟧(model.Gold + ⟦" G"⟧);
        //}
    }

    public void Dispose()
    {
        //{
        model.Changed ⟦-=⟧ Refresh;
        //}
    }
}`,
  extra: `class FakeGoldView : IGoldView
{
    public List<string> Calls = new List<string>();
    public void ShowGold(string text) { Calls.Add(text); }
    public string Log => string.Join("|", Calls);
}`,
  unity: '실제 게임에서는 `MonoBehaviour`가 `IGoldView`를 구현해 받은 글자를 화면에 넣고, 화면 오브젝트가 파괴될 때(`OnDestroy`) 프레젠터의 `Dispose()`를 부릅니다.',
  tests: [
    ['만들 때 한 번 그린다', 'var m = new GoldModel(); var v = new FakeGoldView(); var p = new GoldPresenter(m, v); return Eq(v.Log, "0 G");'],
    ['골드가 바뀌면 다시 그린다', 'var m = new GoldModel(); var v = new FakeGoldView(); var p = new GoldPresenter(m, v); m.Add(50); return Eq(v.Log, "0 G|50 G");'],
    ['바뀔 때마다 한 번씩', 'var m = new GoldModel(); var v = new FakeGoldView(); var p = new GoldPresenter(m, v); m.Add(50); m.Add(20); return Eq(v.Log, "0 G|50 G|70 G");'],
    ['Dispose 뒤에는 그리지 않는다', 'var m = new GoldModel(); var v = new FakeGoldView(); var p = new GoldPresenter(m, v); p.Dispose(); m.Add(5); return Eq(v.Log, "0 G");'],
    ['Dispose 뒤에는 구독이 남지 않는다', 'var m = new GoldModel(); var v = new FakeGoldView(); var p = new GoldPresenter(m, v); if (!m.HasSubscribers) return "생성자에서 구독하지 않았습니다"; p.Dispose(); return Eq(m.HasSubscribers, false);'],
    ['Dispose를 두 번 불러도 안전', 'var m = new GoldModel(); var v = new FakeGoldView(); var p = new GoldPresenter(m, v); p.Dispose(); p.Dispose(); m.Add(5); return Eq(v.Log, "0 G");']] }),

/* ---------- t4-impl-save-versioned-migration ---------- */
d('b4-save-version-check', 'save', 2, '세이브 버전 판정: 옛 파일, 지금 파일, 미래 파일, 깨진 파일',
  '세이브 파일에 적힌 버전 번호를 보고 어떻게 다룰지 정하세요. `version`의 타입 `int?`는 "값이 없을 수도 있는 정수"이고, 없으면 `null`입니다. 지금 버전은 `Latest`(3)입니다. 규칙: (1) `null`이면 버전 1로 봅니다(출시 때는 버전을 적지 않았습니다). (2) 1보다 작으면 `Corrupt`(깨진 파일). (3) `Latest`보다 크면 `Future`(더 새 게임이 쓴 파일. 건드리지 않습니다). (4) `Latest`와 같으면 `Current`. (5) 나머지(1 이상 `Latest` 미만)는 `NeedsMigration`(새 형식으로 올려야 함).', {
  bridge: 't4-impl-save-versioned-migration',
  warm: [['`int? v = null; int x = v ?? 1;` 뒤에 `x`는?', '`1`', '`0`', '`null`', '`??`는 왼쪽이 `null`일 때 오른쪽 값을 씁니다.']],
  steps: ['`null`이면 1로 바꾼다', '1보다 작으면 `Corrupt`', '`Latest`보다 크면 `Future`', '같으면 `Current`, 아니면 `NeedsMigration`'],
  code: `public enum SaveKind { Current, NeedsMigration, Future, Corrupt }

public static class SaveVersion
{
    public const int Latest = 3;

    public static SaveKind Classify(int? version)
    {
        //{
        int v = version ?? ⟦1⟧;
        if (v ⟦< 1⟧) return SaveKind.Corrupt;
        if (v ⟦>⟧ Latest) return SaveKind.⟦Future⟧;
        return v == Latest ? SaveKind.Current : SaveKind.⟦NeedsMigration⟧;
        //}
    }
}`,
  tests: [
    ['버전이 없으면 버전 1: 올려야 함', 'SaveVersion.Classify(null)', 'SaveKind.NeedsMigration'],
    ['버전 2도 올려야 함', 'SaveVersion.Classify(2)', 'SaveKind.NeedsMigration'],
    ['지금 버전', 'SaveVersion.Classify(3)', 'SaveKind.Current'],
    ['더 새 버전은 미래 파일', 'SaveVersion.Classify(4)', 'SaveKind.Future'],
    ['0은 깨진 파일', 'SaveVersion.Classify(0)', 'SaveKind.Corrupt'],
    ['음수도 깨진 파일', 'SaveVersion.Classify(-2)', 'SaveKind.Corrupt']] }),

d('b4-items-to-stacks', 'save', 3, '옛 세이브의 아이템 목록을 (id, 개수) 묶음으로',
  '옛 세이브는 아이템을 `{ "potion", "sword", "potion" }`처럼 하나씩 적었습니다. 새 형식은 같은 id를 하나로 합쳐 개수를 셉니다. `items`를 차례로 읽어 `ids`와 `counts`를 채우세요. 두 리스트는 빈 채로 들어오고, `ids[i]`의 개수가 `counts[i]`입니다. id의 순서는 **처음 나온 순서**입니다. 같은 id가 떨어져서 다시 나와도 합칩니다. 위 예의 결과는 `ids = { "potion", "sword" }`, `counts = { 2, 1 }`입니다. 이미 나온 id인지는 리스트를 처음부터 훑지 말고 사전(`Dictionary`)에 "id → 몇 번 칸인지"를 적어 두고 찾으세요.', {
  bridge: 't4-impl-save-versioned-migration',
  warm: [['`{ "sword", "potion", "sword" }`의 결과에서 `ids`는?', '`{ "sword", "potion" }`', '`{ "potion", "sword" }`', '`{ "sword", "potion", "sword" }`', '처음 나온 순서를 지키고 같은 id는 한 번만 넣습니다.']],
  steps: ['"id → 칸 번호" 사전을 만든다', '이미 있는 id이면 그 칸의 개수를 1 늘린다', '처음 보는 id이면 칸 번호를 사전에 적는다', '`ids`에 id를, `counts`에 1을 넣는다'],
  code: `public static class SaveUpgrade
{
    public static void ToStacks(string[] items, List<string> ids, List<int> counts)
    {
        //{
        var indexOf = new Dictionary<string, int>();
        foreach (string item in items)
        {
            if (indexOf.⟦TryGetValue⟧(item, out int i))
            {
                counts[i]⟦++⟧;
            }
            else
            {
                indexOf[item] = ⟦ids.Count⟧;
                ids.Add(item);
                counts.Add(⟦1⟧);
            }
        }
        //}
    }
}`,
  extra: `static class StackText
{
    public static string Run(params string[] items)
    {
        var ids = new List<string>(); var counts = new List<int>();
        SaveUpgrade.ToStacks(items, ids, counts);
        return string.Join(",", ids) + " / " + string.Join(",", counts);
    }
}`,
  tests: [
    ['같은 id는 합친다', 'StackText.Run("potion", "sword", "potion")', '"potion,sword / 2,1"'],
    ['처음 나온 순서를 지킨다', 'StackText.Run("sword", "potion", "sword")', '"sword,potion / 2,1"'],
    ['떨어져서 여러 번 나와도 합친다', 'StackText.Run("a", "b", "a", "c", "b", "a")', '"a,b,c / 3,2,1"'],
    ['모두 같은 id', 'StackText.Run("gem", "gem", "gem")', '"gem / 3"'],
    ['빈 목록', 'StackText.Run()', '" / "']] }),
];
