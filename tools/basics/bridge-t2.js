'use strict';
/* 중간 단계 문제: 트랙 2(C++). 형식은 drills.js와 같고, bridge는 이 문제가 준비시키는 실전 문제의 id입니다. 모두 C++17로 채점합니다. */
const d = (id, unit, level, title, task, o) => ({ id, unit, level, title, task, ...o });

module.exports = [
/* ---------- unique_ptr 팩토리와 소유권 ---------- */
d('b2-factory-base', 'cpp-memory', 2, 'C++: 종류에 맞는 객체를 만들어 기반 클래스 포인터로 돌려주기', '`kind`에 맞는 유닛을 만들어 `std::unique_ptr<Unit>`으로 돌려주는 `MakeUnit`을 만드세요. `UnitKind::Goblin`이면 `Goblin`, `UnitKind::Archer`이면 `Archer`를 만듭니다. 둘 중 어느 것도 아닌 값이면 빈 포인터(`nullptr`)를 돌려줍니다. 돌려받은 쪽이 그 유닛의 주인이 됩니다.', { lang: 'cpp',
  bridge: 't2-impl-unique-ptr-entity-factory',
  warm: [['`std::unique_ptr<Unit>`을 돌려주는 함수에서 `return std::make_unique<Goblin>();`이라고 쓰면? (`Goblin`은 `Unit`을 물려받음)', '`unique_ptr<Unit>`으로 바뀌어 돌려주고, 객체는 그대로 `Goblin`이다', '컴파일 오류가 난다', '`Goblin` 부분이 잘려 `Unit`만 남는다', '파생 클래스의 `unique_ptr`은 기반 클래스의 `unique_ptr`로 옮겨 담을 수 있습니다. 포인터만 바뀌고 객체는 그대로입니다.']],
  steps: ['`switch`로 종류를 나눈다', '종류마다 `std::make_unique`로 만들어 바로 돌려준다', '어느 것도 아니면 `nullptr`을 돌려준다'],
  code: `enum class UnitKind { Goblin, Archer };

struct Unit
{
    static inline int alive = 0;   // 지금 살아 있는 유닛 수
    Unit() { ++alive; }
    virtual ~Unit() { --alive; }
    virtual int Hp() const = 0;
};
struct Goblin : Unit { int Hp() const override { return 30; } };
struct Archer : Unit { int Hp() const override { return 20; } };

std::unique_ptr<Unit> MakeUnit(UnitKind kind)
{
    //{
    switch (kind)
    {
        case UnitKind::Goblin: return std::⟦make_unique⟧<⟦Goblin⟧>();
        case UnitKind::Archer: return std::make_unique<⟦Archer⟧>();
    }
    return ⟦nullptr⟧;
    //}
}`,
  tests: [
    ['고블린 만들기', 'auto u = MakeUnit(UnitKind::Goblin); return Eq(u ? u->Hp() : -1, 30);'],
    ['궁수 만들기', 'auto u = MakeUnit(UnitKind::Archer); return Eq(u ? u->Hp() : -1, 20);'],
    ['실제 타입은 파생 클래스', 'auto u = MakeUnit(UnitKind::Archer); return Eq(dynamic_cast<Archer*>(u.get()) != nullptr, true);'],
    ['모르는 종류는 빈 포인터', 'auto u = MakeUnit(static_cast<UnitKind>(7)); return Eq(u == nullptr, true);'],
    ['주인이 사라지면 유닛도 사라짐', 'int before = Unit::alive; { auto u = MakeUnit(UnitKind::Goblin); if (Unit::alive - before != 1) return Eq(Unit::alive - before, 1); } return Eq(Unit::alive - before, 0);'],
  ] }),

d('b2-take-owner', 'cpp-memory', 3, 'C++: 목록에서 꺼내 소유권 돌려주기', '`bag`은 물건들의 주인입니다. `id`가 같은 물건을 `bag`에서 꺼내 돌려주는 `Take`를 만드세요.\n- 찾으면 그 물건의 `unique_ptr`을 돌려주고, `bag`에서는 그 칸을 지웁니다. 남은 물건의 순서는 그대로입니다. 물건 자체는 지워지지 않고 돌려받은 쪽이 새 주인이 됩니다.\n- 없으면 `nullptr`을 돌려주고 `bag`은 그대로입니다.\n- `bag`에 빈 포인터는 없고 `id`는 겹치지 않습니다.', { lang: 'cpp',
  bridge: 't2-impl-unique-ptr-entity-factory',
  warm: [['`vector` 안의 `unique_ptr`을 다른 `unique_ptr`로 옮기면(`auto p = std::move(v[i]);`) 그 칸은?', '빈 포인터가 든 채로 남는다', '`vector`에서 저절로 지워진다', '꺼낸 객체와 함께 지워진다', '옮겨도 칸은 남습니다. `erase`로 칸을 직접 지워야 합니다.']],
  steps: ['앞에서부터 `id`가 같은 칸을 찾는다', '그 칸의 `unique_ptr`을 `std::move`로 지역 변수에 옮긴다', '비어 버린 칸을 `erase`로 지운다', '옮겨 둔 것을 돌려준다', '끝까지 없으면 `nullptr`'],
  code: `struct Item
{
    static inline int alive = 0;   // 지금 살아 있는 물건 수
    int id;
    explicit Item(int i) : id(i) { ++alive; }
    ~Item() { --alive; }
    Item(const Item&) = delete;
    Item& operator=(const Item&) = delete;
};

std::unique_ptr<Item> Take(std::vector<std::unique_ptr<Item>>& bag, int id)
{
    //{
    for (std::size_t i = 0; i < bag.size(); ++i)
    {
        if (bag[i]->id == id)
        {
            std::unique_ptr<Item> out = std::⟦move⟧(bag[i]);
            bag.⟦erase⟧(⟦bag.begin() + i⟧);
            return out;
        }
    }
    return ⟦nullptr⟧;
    //}
}`,
  extra: `static std::vector<std::unique_ptr<Item>> __Bag(std::initializer_list<int> ids) { std::vector<std::unique_ptr<Item>> v; for (int i : ids) v.push_back(std::make_unique<Item>(i)); return v; }
static std::string __Ids(const std::vector<std::unique_ptr<Item>>& bag) { std::string s; for (const auto& p : bag) s += p ? std::to_string(p->id) : std::string("x"); return s; }`,
  tests: [
    ['꺼낸 물건', 'auto bag = __Bag({ 1, 2, 3 }); auto it = Take(bag, 2); return Eq(it ? it->id : -1, 2);'],
    ['가방에서 칸도 사라짐', 'auto bag = __Bag({ 1, 2, 3 }); auto it = Take(bag, 2); return Eq(__Ids(bag), std::string("13"));'],
    ['없는 물건', 'auto bag = __Bag({ 1, 2, 3 }); auto it = Take(bag, 9); return Eq((it == nullptr ? std::string("null/") : std::string("found/")) + __Ids(bag), std::string("null/123"));'],
    ['꺼낸 물건은 아직 살아 있음', 'int before = Item::alive; auto bag = __Bag({ 1, 2 }); auto it = Take(bag, 1); return Eq(Item::alive - before, 2);'],
    ['새 주인이 사라지면 물건도 사라짐', 'int before = Item::alive; auto bag = __Bag({ 1, 2 }); { auto it = Take(bag, 1); } return Eq(Item::alive - before, 1);'],
    ['마지막 칸 꺼내기', 'auto bag = __Bag({ 4, 5 }); auto it = Take(bag, 5); return Eq(std::to_string(it ? it->id : -1) + "/" + __Ids(bag), std::string("5/4"));'],
  ] }),

/* ---------- 이동만 되는 RAII 핸들 ---------- */
d('b2-move-ctor', 'cpp-memory', 2, 'C++: 복사는 막고 이동만 되는 핸들 (이동 생성자)', '`FileHandle`은 파일 id 하나의 주인입니다. id 0은 "비어 있음"입니다. 소멸자는 이미 있고, id가 0이 아니면 `CloseFile`을 부릅니다. 두 가지를 만드세요.\n- 이동 생성자: `other`의 id를 가져오고 `other`는 비웁니다(id 0). 닫지는 않습니다.\n- `Release()`: 닫지 않고 주인 자리만 내놓습니다. 가지고 있던 id를 돌려주고 자신은 비웁니다.\n\n같은 id가 두 번 닫히면 안 됩니다.', { lang: 'cpp',
  bridge: 't2-impl-raii-texture-handle',
  warm: [['이동 생성자에서 원본의 id를 0으로 바꾸지 않으면?', '두 핸들의 소멸자가 같은 파일을 두 번 닫는다', '컴파일 오류가 난다', '원본의 소멸자는 불리지 않으므로 문제없다', '옮긴 뒤에도 원본의 소멸자는 불립니다. 원본을 비워 두어야 한 번만 닫힙니다.']],
  steps: ['이동 생성자에서 `other`의 id를 내 것으로 가져온다', '`other`의 id를 0으로 만든다', '`Release`는 id를 따로 적어 두고, 자신을 0으로 만든 뒤, 적어 둔 값을 돌려준다'],
  code: `inline int g_closed = 0;                    // CloseFile이 불린 횟수
inline void CloseFile(int) { ++g_closed; }

class FileHandle
{
public:
    explicit FileHandle(int id) : id_(id) {}
    ~FileHandle() { if (id_ != 0) CloseFile(id_); }
    FileHandle(const FileHandle&) = ⟦delete⟧;
    FileHandle& operator=(const FileHandle&) = delete;

    FileHandle(FileHandle&& other) : id_(0)
    {
        //{
        id_ = other.⟦id_⟧;
        other.id_ = ⟦0⟧;
        //}
    }

    int Release()
    {
        //{
        int old = id_;
        id_ = ⟦0⟧;
        return old;
        //}
    }

    int Get() const { return id_; }

private:
    int id_;
};`,
  unity: '실전에서는 이동 생성자에 `noexcept`를 붙입니다. 복사도 되는 타입이라면 `noexcept`가 있어야 `std::vector`가 커질 때 원소를 복사하지 않고 옮깁니다. 이 `FileHandle`처럼 복사가 막힌 타입은 `noexcept`가 없어도 옮겨지지만, 습관으로 붙여 둡니다.',
  tests: [
    ['새 핸들이 id를 가짐', 'FileHandle a(7); FileHandle b(std::move(a)); return Eq(b.Get(), 7);'],
    ['원본은 비어 있음', 'FileHandle a(7); FileHandle b(std::move(a)); return Eq(a.Get(), 0);'],
    ['옮겨도 한 번만 닫힘', 'int before = g_closed; { FileHandle a(7); FileHandle b(std::move(a)); } return Eq(g_closed - before, 1);'],
    ['빈 핸들을 옮기면 닫을 것이 없음', 'int before = g_closed; { FileHandle a(0); FileHandle b(std::move(a)); } return Eq(g_closed - before, 0);'],
    ['Release는 id를 돌려주고 비움', 'FileHandle a(5); int id = a.Release(); return Eq(id * 10 + a.Get(), 50);'],
    ['Release한 것은 닫지 않음', 'int before = g_closed; { FileHandle a(5); a.Release(); } return Eq(g_closed - before, 0);'],
  ] }),

d('b2-move-assign', 'cpp-memory', 3, 'C++: 이동 대입에서 옛 것을 닫고 새것 넘겨받기', '`FileHandle`은 파일 id 하나의 주인이고 id 0은 "비어 있음"입니다. 생성자, 소멸자, 이동 생성자는 이미 있습니다. 두 가지를 만드세요.\n- `Reset(id)`: 지금 가진 id가 0이 아니면 `CloseFile`로 닫고, `id`를 새로 가집니다. 인자를 주지 않으면 0(비어 있음)이 됩니다. 지금 가진 것과 같은 id는 들어오지 않습니다.\n- 이동 대입 `a = std::move(b)`: `a`가 가지고 있던 것을 **그 자리에서** 닫고, `b`의 id를 가져오고, `b`는 비웁니다. 자기 자신을 대입하면 아무것도 하지 않습니다. 어느 경우든 `*this`를 돌려줍니다.', { lang: 'cpp',
  bridge: 't2-impl-raii-texture-handle',
  warm: [['`a = std::move(b)`에서 `a`가 가지고 있던 파일 id를 그냥 덮어쓰면?', '그 파일을 닫을 방법이 사라져 닫히지 않은 채 남는다', '`a`의 소멸자가 나중에 알아서 닫아 준다', '컴파일 오류가 난다', '소멸자는 그때 가지고 있는 id만 닫습니다. 덮어쓰기 전에 옛 것을 닫아야 합니다.']],
  steps: ['`Reset`은 가진 것이 있으면 닫는다', '새 id를 적는다', '이동 대입은 자기 자신인지 먼저 확인한다', '`Reset`으로 옛 것을 닫으면서 `other`의 id를 가져온다', '`other`를 비우고 `*this`를 돌려준다'],
  code: `inline std::vector<int> g_closedIds;        // 닫힌 id가 닫힌 순서대로 쌓입니다
inline void CloseFile(int id) { g_closedIds.push_back(id); }

class FileHandle
{
public:
    explicit FileHandle(int id = 0) : id_(id) {}
    ~FileHandle() { if (id_ != 0) CloseFile(id_); }
    FileHandle(const FileHandle&) = delete;
    FileHandle& operator=(const FileHandle&) = delete;
    FileHandle(FileHandle&& other) : id_(other.id_) { other.id_ = 0; }

    void Reset(int id = 0)
    {
        //{
        if (id_ ⟦!= 0⟧) CloseFile(id_);
        id_ = ⟦id⟧;
        //}
    }

    FileHandle& operator=(FileHandle&& other)
    {
        //{
        if (⟦this != &other⟧)
        {
            ⟦Reset⟧(other.id_);
            other.id_ = ⟦0⟧;
        }
        return *this;
        //}
    }

    int Get() const { return id_; }

private:
    int id_;
};`,
  unity: '실전에서는 이동 생성자와 이동 대입 연산자에 `noexcept`를 붙입니다. 복사도 되는 타입이라면 이동 생성자에 `noexcept`가 있어야 `std::vector`가 커질 때 원소를 복사하지 않고 옮깁니다. 이 `FileHandle`처럼 복사가 막힌 타입은 `noexcept`가 없어도 옮겨지지만, 습관으로 붙여 둡니다.',
  extra: 'static std::string __Closed(std::size_t from) { std::string s; for (std::size_t i = from; i < g_closedIds.size(); ++i) s += std::to_string(g_closedIds[i]) + " "; return s; }',
  tests: [
    ['Reset은 옛 것을 닫고 새것을 가짐', 'std::size_t n = g_closedIds.size(); FileHandle a(3); a.Reset(4); return Eq(std::to_string(a.Get()) + "/" + __Closed(n), std::string("4/3 "));'],
    ['빈 핸들의 Reset은 닫지 않음', 'std::size_t n = g_closedIds.size(); FileHandle a; a.Reset(); a.Reset(6); return Eq(std::to_string(a.Get()) + "/" + __Closed(n), std::string("6/"));'],
    ['대입받는 쪽의 옛 것을 그 자리에서 닫음', 'std::size_t n = g_closedIds.size(); FileHandle a(1), b(2); a = std::move(b); return Eq(__Closed(n), std::string("1 "));'],
    ['소유권이 넘어가고 원본은 비어 있음', 'FileHandle a(1), b(2); a = std::move(b); return Eq(a.Get() * 10 + b.Get(), 20);'],
    ['끝나면 모두 한 번씩만 닫힘', 'std::size_t n = g_closedIds.size(); { FileHandle a(1), b(2); a = std::move(b); } return Eq(__Closed(n), std::string("1 2 "));'],
    ['자기 자신을 대입', 'std::size_t n = g_closedIds.size(); FileHandle a(5); FileHandle& same = a; a = std::move(same); return Eq(std::to_string(a.Get()) + "/" + __Closed(n), std::string("5/"));'],
  ] }),

/* ---------- shared_ptr 순환과 weak_ptr ---------- */
d('b2-weak-target', 'cpp-memory', 2, 'C++: 붙잡지 않고 지켜보기만 하는 대상 (weak_ptr)', '몬스터는 공격할 대상을 `target`으로 기억합니다. `target`은 대상을 붙잡지 않는 `std::weak_ptr`이라, 대상이 사라지는 것을 막지 않습니다. `Attack(attacker)`를 만드세요.\n- 대상이 살아 있으면 대상의 `hp`를 10 줄이고, 줄인 뒤의 `hp`를 돌려줍니다. 대상의 `hp`는 10 이상입니다.\n- 대상을 정한 적이 없거나 대상이 이미 사라졌으면 아무것도 하지 않고 -1을 돌려줍니다.\n\n빈 `shared_ptr`에 `->`를 쓰면 프로그램이 그 자리에서 멈추고 뒤의 테스트 결과가 나오지 않습니다. 쓰기 전에 비었는지 확인하세요.', { lang: 'cpp',
  bridge: 't2-debug-shared-ptr-cycle',
  warm: [['`weak_ptr`이 가리키던 객체가 이미 사라진 뒤 `lock()`을 부르면?', '빈 `shared_ptr`을 돌려준다', '예외를 던진다', '사라진 객체를 가리키는 `shared_ptr`을 돌려준다', '`lock()`은 객체가 살아 있을 때만 그 객체를 붙잡은 `shared_ptr`을 주고, 아니면 빈 것을 줍니다. 그래서 쓰기 전에 비었는지 확인합니다.']],
  steps: ['`lock()`으로 `shared_ptr`을 얻는다', '비어 있으면 -1을 돌려준다', '대상의 `hp`를 10 줄이고 그 값을 돌려준다'],
  code: `struct Monster
{
    static inline int alive = 0;   // 지금 살아 있는 몬스터 수
    int hp;
    ⟦std::weak_ptr⟧<Monster> target;
    explicit Monster(int h) : hp(h) { ++alive; }
    ~Monster() { --alive; }
};

int Attack(Monster& attacker)
{
    //{
    std::shared_ptr<Monster> t = attacker.target.⟦lock⟧();
    if (⟦!t⟧) return -1;
    t->hp ⟦-= 10⟧;
    return t->hp;
    //}
}`,
  tests: [
    ['살아 있는 대상 공격', 'auto a = std::make_shared<Monster>(100); auto b = std::make_shared<Monster>(50); a->target = b; return Eq(Attack(*a), 40);'],
    ['두 번 공격하면 대상의 체력이 20 줄어 있음', 'auto a = std::make_shared<Monster>(100); auto b = std::make_shared<Monster>(50); a->target = b; Attack(*a); Attack(*a); return Eq(b->hp, 30);'],
    ['대상을 바꾸면 새 대상만 맞음', 'auto a = std::make_shared<Monster>(100); auto b = std::make_shared<Monster>(50); auto c = std::make_shared<Monster>(70); a->target = b; Attack(*a); a->target = c; int r = Attack(*a); return Eq(std::to_string(r) + "/" + std::to_string(b->hp) + "/" + std::to_string(c->hp), std::string("60/40/60"));'],
    ['(참고) 서로 대상으로 삼아도 끝나면 모두 사라짐', 'int before = Monster::alive; { auto a = std::make_shared<Monster>(100); auto b = std::make_shared<Monster>(50); a->target = b; b->target = a; Attack(*a); Attack(*b); } return Eq(Monster::alive - before, 0);'],
    ['대상을 정한 적 없음', 'auto a = std::make_shared<Monster>(100); return Eq(Attack(*a), -1);'],
    ['대상이 먼저 사라짐', 'auto a = std::make_shared<Monster>(100); auto b = std::make_shared<Monster>(50); a->target = b; b.reset(); return Eq(Attack(*a), -1);'],
  ] }),

/* ---------- 슬라이싱 ---------- */
d('b2-no-slicing', 'cpp-memory', 2, 'C++: 파생 객체가 잘리지 않게 참조로 받기', '`Bullet`의 피해는 10이고, 이를 물려받은 `Missile`의 피해는 40입니다. 파생 객체를 기반 클래스 **값**으로 받으면 기반 부분만 복사되어 `Missile`도 10으로 계산됩니다(슬라이싱). 그래서 참조로 받습니다.\n- `AfterArmor(bullet, armor)`: `bullet.Damage() - armor`를 돌려주되, 0보다 작으면 0입니다.\n- `TotalDamage(bullets, armor)`: 목록의 탄환마다 `AfterArmor`를 구해 모두 더합니다. 탄환마다 따로 0에서 막은 뒤에 더합니다. 빈 목록이면 0입니다. 목록에 빈 포인터는 없습니다.', { lang: 'cpp',
  bridge: 't2-debug-slicing-virtual-destructor',
  warm: [['복사를 막지 않은 `Bullet`(피해 10)과 이를 물려받은 `Missile`(피해 40)이 있습니다. `int Hit(Bullet b)`에 `Missile`을 넘기면 안에서 `b.Damage()`는?', '`10`', '`40`', '`50`', '값으로 받으면 `Bullet` 부분만 복사된 새 `Bullet`이 만들어집니다. 그 객체의 `Damage()`는 10입니다.']],
  steps: ['참조로 받은 탄환의 `Damage()`에서 방어력을 뺀다', '0보다 작으면 0을 돌려준다', '목록을 참조로 돌면서 `*b`를 `AfterArmor`에 넘겨 더한다'],
  code: `struct Bullet
{
    Bullet() = default;
    ⟦virtual⟧ ~Bullet() = default;
    Bullet(const Bullet&) = ⟦delete⟧;             // 복사를 막으면 값으로 받는 코드는 컴파일되지 않습니다
    Bullet& operator=(const Bullet&) = delete;
    virtual int Damage() const { return 10; }
};
struct Missile : Bullet { int Damage() const override { return 40; } };

int AfterArmor(⟦const Bullet&⟧ bullet, int armor)
{
    //{
    int damage = bullet.⟦Damage()⟧ - armor;
    return damage > 0 ? damage : 0;
    //}
}

int TotalDamage(const std::vector<std::unique_ptr<Bullet>>& bullets, int armor)
{
    //{
    int total = 0;
    for (⟦const auto&⟧ b : bullets)
        total += AfterArmor(⟦*b⟧, armor);
    return total;
    //}
}`,
  extra: 'static std::vector<std::unique_ptr<Bullet>> __Mixed() { std::vector<std::unique_ptr<Bullet>> v; v.push_back(std::make_unique<Bullet>()); v.push_back(std::make_unique<Missile>()); v.push_back(std::make_unique<Missile>()); return v; }',
  tests: [
    ['미사일은 미사일의 피해로 계산', 'Missile m; return Eq(AfterArmor(m, 15), 25);'],
    ['기본 탄환', 'Bullet b; return Eq(AfterArmor(b, 3), 7);'],
    ['방어력이 더 크면 0', 'Bullet b; return Eq(AfterArmor(b, 15), 0);'],
    ['섞인 목록은 탄환마다 0에서 막고 더함', 'auto v = __Mixed(); return Eq(TotalDamage(v, 15), 50);'],
    ['방어력이 없을 때의 합', 'auto v = __Mixed(); return Eq(TotalDamage(v, 0), 90);'],
    ['빈 목록', 'std::vector<std::unique_ptr<Bullet>> v; return Eq(TotalDamage(v, 5), 0);'],
  ] }),

/* ---------- 세대 번호 핸들 ---------- */
d('b2-slot-find', 'cpp', 2, 'C++: 세대 번호로 옛 핸들 걸러 내기', '적은 `slots`의 칸에 들어 있고, 다른 코드는 포인터 대신 `Handle`(칸 번호 `index` + 세대 `generation`)을 기억합니다. 칸의 적이 지워질 때마다 그 칸의 세대가 1씩 올라가므로, 세대가 다르면 "내가 기억하던 적이 아니다"라는 뜻입니다. `Find`를 만드세요.\n- `h.index`가 0보다 작거나 칸 수 이상이면 `nullptr`.\n- 그 칸이 비어 있으면(`alive`가 `false`) `nullptr`.\n- 그 칸의 `generation`이 `h.generation`과 다르면 `nullptr`.\n- 모두 통과하면 그 칸의 `hp`를 가리키는 포인터를 돌려줍니다.', { lang: 'cpp',
  bridge: 't2-impl-generation-slot-map',
  warm: [['죽은 적이 쓰던 3번 칸에 새 적이 들어왔습니다. 칸 번호 3만 기억하던 포탑은?', '새 적을 예전 적으로 잘못 안다', '칸이 비었다고 판단한다', '범위를 벗어나 프로그램이 멈춘다', '번호는 여전히 유효한 칸을 가리키므로 오류 없이 다른 적을 건드립니다. 그래서 세대 번호를 함께 확인합니다.']],
  steps: ['칸 번호가 범위 안인지 먼저 확인한다', '그 칸을 참조로 잡는다', '비어 있거나 세대가 다르면 `nullptr`', '`hp`의 주소를 돌려준다'],
  code: `struct Handle { int index = -1; int generation = 0; };
struct Slot { int hp = 0; int generation = 1; bool alive = false; };

int* Find(std::vector<Slot>& slots, Handle h)
{
    //{
    if (h.index < 0 || h.index ⟦>=⟧ static_cast<int>(slots.size())) return nullptr;
    Slot& s = slots[⟦h.index⟧];
    if (!s.⟦alive⟧ || s.generation ⟦!=⟧ h.generation) return ⟦nullptr⟧;
    return &s.hp;
    //}
}`,
  extra: 'static std::vector<Slot> __Slots() { return { Slot{ 30, 1, true }, Slot{ 50, 3, true }, Slot{ 70, 2, false } }; }',
  tests: [
    ['맞는 핸들', 'auto s = __Slots(); int* p = Find(s, Handle{ 1, 3 }); return Eq(p ? *p : -1, 50);'],
    ['돌려받은 포인터로 고치면 칸이 바뀜', 'auto s = __Slots(); int* p = Find(s, Handle{ 0, 1 }); if (p) *p -= 10; return Eq(s[0].hp, 20);'],
    ['세대가 다른 옛 핸들', 'auto s = __Slots(); return Eq(Find(s, Handle{ 1, 2 }) == nullptr, true);'],
    ['세대는 같지만 비어 있는 칸', 'auto s = __Slots(); return Eq(Find(s, Handle{ 2, 2 }) == nullptr, true);'],
    ['범위 밖의 칸 번호', 'auto s = __Slots(); return Eq(Find(s, Handle{ 3, 1 }) == nullptr && Find(s, Handle{}) == nullptr, true);'],
    ['칸 수를 넘는 번호 (지워진 칸의 내용이 메모리에 남아 있어도)', 'std::vector<Slot> s; s.reserve(4); s.push_back(Slot{ 30, 1, true }); s.push_back(Slot{ 99, 1, true }); s.pop_back(); return Eq(Find(s, Handle{ 1, 1 }) == nullptr, true);'],
  ] }),

d('b2-slot-reuse', 'cpp', 3, 'C++: 빈 칸을 다시 쓰고 지울 때 세대 올리기', '적은 `slots`의 칸에 들어 있고 `Handle`은 칸 번호와 세대를 기억합니다. 두 함수를 만드세요.\n- `Spawn(slots, hp)`: 비어 있는 칸(`alive`가 `false`) 가운데 번호가 가장 작은 칸을 다시 씁니다. 빈 칸이 없으면 끝에 새 칸(`Slot{}`, 세대 1)을 붙입니다. 그 칸에 `hp`를 넣고 `alive`를 `true`로 만든 뒤 `{칸 번호, 그 칸의 세대}`를 돌려줍니다. 세대는 바꾸지 않습니다.\n- `Remove(slots, h)`: `h.index`가 범위 밖이거나, 그 칸이 비어 있거나, 세대가 `h.generation`과 다르면 아무것도 바꾸지 않고 `false`를 돌려줍니다. 아니면 `alive`를 `false`로 만들고 그 칸의 세대를 1 올린 뒤 `true`를 돌려줍니다.', { lang: 'cpp',
  bridge: 't2-impl-generation-slot-map',
  warm: [['칸의 적을 지울 때 세대를 올려 두면, 그 적을 가리키던 옛 핸들은?', '세대가 맞지 않아 더는 통하지 않는다', '같은 칸에 새로 들어온 적을 가리키게 된다', '핸들 안의 세대도 함께 올라간다', '핸들은 만들 때의 세대를 복사해 들고 있을 뿐입니다. 칸의 세대만 올라가므로 옛 핸들은 걸러집니다.']],
  steps: ['앞에서부터 비어 있는 칸을 찾는다', '없으면 끝에 새 칸을 붙인다', '`hp`와 `alive`를 채우고 칸 번호와 세대로 핸들을 만든다', '`Remove`는 범위, 비어 있는지, 세대를 차례로 확인한다', '칸을 비우고 세대를 1 올린다'],
  code: `struct Handle { int index = -1; int generation = 0; };
struct Slot { int hp = 0; int generation = 1; bool alive = false; };

Handle Spawn(std::vector<Slot>& slots, int hp)
{
    //{
    int index = 0;
    while (index < static_cast<int>(slots.size()) && slots[index].⟦alive⟧) ++index;
    if (index == static_cast<int>(slots.size())) slots.⟦push_back⟧(Slot{});
    slots[index].hp = hp;
    slots[index].alive = true;
    return Handle{ index, slots[index].⟦generation⟧ };
    //}
}

bool Remove(std::vector<Slot>& slots, Handle h)
{
    //{
    if (h.index < 0 || h.index >= static_cast<int>(slots.size())) return false;
    Slot& s = slots[h.index];
    if (!s.alive || s.generation ⟦!=⟧ h.generation) return false;
    s.alive = ⟦false⟧;
    ⟦++s.generation⟧;
    return true;
    //}
}`,
  tests: [
    ['첫 스폰은 0번 칸, 세대 1', 'std::vector<Slot> s; Handle h = Spawn(s, 30); return Eq(h.index == 0 && h.generation == 1 && s.size() == 1 && s[0].alive && s[0].hp == 30, true);'],
    ['빈 칸이 없으면 새 칸', 'std::vector<Slot> s; Spawn(s, 30); Handle h = Spawn(s, 40); return Eq(h.index * 10 + static_cast<int>(s.size()), 12);'],
    ['지운 칸을 다시 쓰고 세대는 올라가 있음', 'std::vector<Slot> s; Handle a = Spawn(s, 10); Spawn(s, 20); bool removed = Remove(s, a); Handle c = Spawn(s, 99); return Eq(removed && c.index == 0 && c.generation == 2 && s.size() == 2 && s[0].hp == 99, true);'],
    ['비어 있는 칸은 세대가 같아도 지울 수 없음', 'std::vector<Slot> s{ Slot{ 70, 2, false } }; bool r = Remove(s, Handle{ 0, 2 }); return Eq(!r && s[0].generation == 2, true);'],
    ['같은 핸들이나 범위 밖의 핸들로는 지울 수 없음', 'std::vector<Slot> s; Handle a = Spawn(s, 10); bool first = Remove(s, a); bool second = Remove(s, a); bool outside = Remove(s, Handle{}) || Remove(s, Handle{ 5, 2 }); return Eq(first && !second && !outside && s.size() == 1 && s[0].generation == 2, true);'],
    ['옛 핸들로 새 적을 지울 수 없음', 'std::vector<Slot> s; Handle a = Spawn(s, 10); Remove(s, a); Spawn(s, 99); bool again = Remove(s, a); return Eq(!again && s.size() == 1 && s[0].alive && s[0].hp == 99, true);'],
    ['칸 수를 넘는 번호로는 지울 수 없음', 'std::vector<Slot> s; s.reserve(4); s.push_back(Slot{ 30, 1, true }); s.push_back(Slot{ 99, 1, true }); s.pop_back(); return Eq(Remove(s, Handle{ 1, 1 }), false);'],
  ] }),

/* ---------- string_view ---------- */
d('b2-sv-split', 'cpp', 2, 'C++: 복사 없이 구분자에서 둘로 나누기 (string_view)', '`std::string_view`는 글자를 복사하지 않고 "어디부터 몇 글자"만 기억하는 타입입니다. `text`를 **처음 나오는** `sep`에서 둘로 나누는 `SplitOnce`를 만드세요.\n- `sep`가 있으면 그 앞부분을 `left`에, 뒷부분을 `right`에 넣고 `true`를 돌려줍니다. `sep` 자신은 어느 쪽에도 들어가지 않습니다. 앞이나 뒤가 비어 있으면 빈 `string_view`입니다.\n- `sep`가 없으면 `left`와 `right`를 건드리지 않고 `false`를 돌려줍니다.\n- `left`와 `right`는 `text`가 가리키던 글자들을 그대로 가리켜야 합니다.', { lang: 'cpp',
  bridge: 't2-impl-string-view-config-tokenizer',
  warm: [['`std::string_view`의 `substr`은 글자를 복사하나요?', '아니요. 같은 글자들의 일부를 가리키는 새 `string_view`를 돌려준다', '네. 새 `std::string`을 만들어 돌려준다', '원본 `string_view`를 잘라 원본이 짧아진다', '`string_view`의 `substr`은 시작 위치와 길이만 바꾼 새 `string_view`입니다. 복사도 할당도 없습니다.']],
  steps: ['`find`로 구분자의 위치를 찾는다', '없으면(`npos`) `false`', '앞부분은 0부터 그 위치까지', '뒷부분은 그 위치 다음부터 끝까지'],
  code: `#include <string_view>

bool SplitOnce(std::string_view text, char sep, std::string_view& left, std::string_view& right)
{
    //{
    const std::size_t pos = text.⟦find⟧(sep);
    if (pos == std::string_view::⟦npos⟧) return false;
    left = text.substr(0, ⟦pos⟧);
    right = text.substr(⟦pos + 1⟧);
    return true;
    //}
}`,
  extra: 'static std::string __Split(std::string_view text) { std::string_view l = "keep", r = "keep"; bool ok = SplitOnce(text, \'=\', l, r); return std::string(l) + "|" + std::string(r) + "|" + (ok ? "T" : "F"); }',
  tests: [
    ['키와 값', 'return Eq(__Split("fov=90"), std::string("fov|90|T"));'],
    ['처음 나오는 구분자에서만 나눔', 'return Eq(__Split("a=b=c"), std::string("a|b=c|T"));'],
    ['구분자가 없으면 그대로 둠', 'return Eq(__Split("novalue"), std::string("keep|keep|F"));'],
    ['앞이 비어 있음', 'return Eq(__Split("=x"), std::string("|x|T"));'],
    ['뒤가 비어 있음', 'return Eq(__Split("k="), std::string("k||T"));'],
    ['원본 글자를 그대로 가리킴', 'std::string src = "name=orc"; std::string_view l, r; SplitOnce(src, \'=\', l, r); return Eq(l.data() == src.data() && r.data() == src.data() + 5 && r.size() == 3, true);'],
  ] }),

d('b2-sv-trim', 'cpp', 2, 'C++: 복사 없이 양쪽 공백 걷어 내기 (string_view)', '`s`의 앞뒤에 붙은 공백(`\' \'`)과 탭(`\'\\t\'`)을 뺀 부분을 `std::string_view`로 돌려주는 `Trim`을 만드세요.\n- 가운데에 있는 공백은 그대로 둡니다.\n- 공백과 탭뿐이거나 빈 문자열이면 길이 0인 `string_view`를 돌려줍니다.\n- 글자를 복사하지 않습니다. 결과는 `s`가 가리키던 글자들의 일부를 가리킵니다.\n\n`substr`은 시작 위치가 길이보다 크면 예외(`std::out_of_range`)를 던집니다.', { lang: 'cpp',
  bridge: 't2-impl-string-view-config-tokenizer',
  warm: [['공백 세 칸뿐인 `string_view`에서 `find_first_not_of(" ")`가 돌려주는 값은?', '`std::string_view::npos`', '`0`', '`3`', '공백이 아닌 글자가 하나도 없으면 "못 찾음"을 뜻하는 `npos`를 돌려줍니다. 이 경우를 먼저 처리하지 않으면 `substr`이 예외를 던집니다.']],
  steps: ['공백이나 탭이 아닌 첫 글자의 위치를 찾는다', '없으면 빈 `string_view`를 돌려준다', '공백이나 탭이 아닌 마지막 글자의 위치를 찾는다', '첫 위치부터 마지막 위치까지를 `substr`로 돌려준다'],
  code: `#include <string_view>

std::string_view Trim(std::string_view s)
{
    //{
    const std::size_t first = s.⟦find_first_not_of⟧(" \\t");
    if (first == std::string_view::⟦npos⟧) return s.substr(0, 0);
    const std::size_t last = s.⟦find_last_not_of⟧(" \\t");
    return s.substr(first, ⟦last - first + 1⟧);
    //}
}`,
  tests: [
    ['양쪽 공백', 'return Eq(std::string(Trim("  fov ")), std::string("fov"));'],
    ['탭도 걷어 내고 가운데 공백은 둠', 'return Eq(std::string(Trim("\\tx y\\t ")), std::string("x y"));'],
    ['걷어 낼 것이 없음', 'return Eq(std::string(Trim("on")), std::string("on"));'],
    ['공백뿐', 'try { return Eq(static_cast<int>(Trim("   ").size()), 0); } catch (const std::out_of_range&) { return std::string("substr이 std::out_of_range 예외를 던졌습니다. 공백이 아닌 글자가 없을 때(npos)를 먼저 처리했나요?"); }'],
    ['빈 문자열', 'try { return Eq(static_cast<int>(Trim("").size()), 0); } catch (const std::out_of_range&) { return std::string("substr이 std::out_of_range 예외를 던졌습니다. 공백이 아닌 글자가 없을 때(npos)를 먼저 처리했나요?"); }'],
    ['원본 글자를 그대로 가리킴', 'std::string src = "  hp  "; std::string_view r = Trim(src); return Eq(r.data() == src.data() + 2 && r.size() == 2, true);'],
  ] }),
];
