# 迭代 5 · 验收证据（evidence.md）

> 红证据、绿证据与反向验证（变异）记录。失败 / 通过输出均为命令原文，不改写。

### 本轮接缝

- **验收层（闸门 A1 已约定）**：`tests/repair-order-grab.test.ts` → 走 `src/app.ts` 的 `createApp(':memory:')` 用例入口（`grabRepairOrder({ workerId, orderId })`，复用 `submitRepairOrder` 与 `app.dataSource` 实体仓储）。
  - 抓什么：抢单返回结果（成功；被拒返回错误码 `ORDER_ALREADY_TAKEN` 与提示「工单已被抢走」）；10 人并发用 `Promise.all` 同时抢同一张单的结果分布（恰好 1 成功、9 被拒）与最终落库的 `status` / `assigneeId`；后到者与处理中 / 已完成单被拒后数据不变。
  - 漏什么：不覆盖 CLI 参数解析与退出码；不覆盖抢不存在 / 已被撤销工单 id 的提示、脏数据检测（PRD §6 未列，不在本轮 A1）；不覆盖状态更新与超时（后续轮次闸门）。
- **单元层（计划）**：`tests/unit/grab-policy.test.ts` → `src/domain/grab-policy.ts` 的抢单状态判定纯函数。
  - 抓什么：只有 `pending` 可抢；`assigned` / `processing` / `completed` 一律不可抢；错误码 / 提示语 / 状态常量与闸门 A1 一致。
  - 漏什么：不碰数据库，不验证并发互斥本身（由验收测试 AC-1.2.2 用真库覆盖）。

### AC-1.2.1 ~ AC-1.2.4 红（首轮，4 条全红）

```text
 RUN  v5.1.2 C:/Users/76891/Documents/SD-Training-G03

 ❯ tests/repair-order-grab.test.ts (4 tests | 4 failed) 40ms
   ❯ 维修工抢单（AC-1.2） (4)
     × AC-1.2.1 维修工抢待受理工单成功后状态变为已接单并绑定该维修工 @ac AC-1.2.1 31ms
     × AC-1.2.2 10 个维修工并发抢同一张单恰好 1 人成功 9 人被拒 @ac AC-1.2.2 3ms
     × AC-1.2.3 后到的维修工抢已被抢走的工单被拒且数据不变 @ac AC-1.2.3 2ms
     × AC-1.2.4 抢处理中或已完成的工单被拒且数据不变 @ac AC-1.2.4 2ms

⎯⎯⎯⎯⎯⎯⎯ Failed Tests 4 ⎯⎯⎯⎯⎯⎯⎯

 FAIL  tests/repair-order-grab.test.ts > 维修工抢单（AC-1.2） > AC-1.2.1 维修工抢待受理工单成功后状态变为已接单并绑定该维修工 @ac AC-1.2.1
TypeError: app.grabRepairOrder is not a function
 ❯ tests/repair-order-grab.test.ts:21:30
     19|     if (!submitted.ok) return;
     20|
     21|     const result = await app.grabRepairOrder({ workerId: 'W1', orderId…
       |                              ^
     22|
     23|     expect(result.ok).toBe(true);

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/4]⎯

 FAIL  tests/repair-order-grab.test.ts > 维修工抢单（AC-1.2） > AC-1.2.2 10 个维修工并发抢同一张单恰好 1 人成功 9 人被拒 @ac AC-1.2.2
TypeError: app.grabRepairOrder is not a function
 ❯ tests/repair-order-grab.test.ts:39:37
     37|     const workers = Array.from({ length: 10 }, (_, i) => `W${i + 1}`);
     38|     const results = await Promise.all(
     39|       workers.map((workerId) => app.grabRepairOrder({ workerId, orderI…
       |                                     ^
     40|     );
     41|
 ❯ tests/repair-order-grab.test.ts:39:15

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[2/4]⎯

 FAIL  tests/repair-order-grab.test.ts > 维修工抢单（AC-1.2） > AC-1.2.3 后到的维修工抢已被抢走的工单被拒且数据不变 @ac AC-1.2.3
TypeError: app.grabRepairOrder is not a function
 ❯ tests/repair-order-grab.test.ts:65:31
     63|     if (!submitted.ok) return;
     64|
     65|     const grabbed = await app.grabRepairOrder({ workerId: 'W1', orderI…
       |                               ^
     66|     expect(grabbed.ok).toBe(true);
     67|

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[3/4]⎯

 FAIL  tests/repair-order-grab.test.ts > 维修工抢单（AC-1.2） > AC-1.2.4 抢处理中或已完成的工单被拒且数据不变 @ac AC-1.2.4
TypeError: app.grabRepairOrder is not a function
 ❯ tests/repair-order-grab.test.ts:94:26
     92|     const completed = await repo.save(repo.create({ ...base, descripti…
     93|
     94|     const r1 = await app.grabRepairOrder({ workerId: 'W2', orderId: pr…
       |                          ^
     95|     const r2 = await app.grabRepairOrder({ workerId: 'W2', orderId: co…
     96|

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[4/4]⎯


 Test Files  1 failed (1)
      Tests  4 failed (4)
   Start at  13:49:14
   Duration  511ms (import 72%, transform 16%, tests 11%, worker 1%)
```
<!-- ev AC-1.2.1 red 2026-12-28T13:49 -->
<!-- ev AC-1.2.2 red 2026-12-28T13:49 -->
<!-- ev AC-1.2.3 red 2026-12-28T13:49 -->
<!-- ev AC-1.2.4 red 2026-12-28T13:49 -->

### unit grab-policy.test.ts · 红

```text

 RUN  v5.1.2 C:/Users/76891/Documents/SD-Training-G03

 ❯ tests/unit/grab-policy.test.ts (0 test)

⎯⎯⎯⎯⎯⎯ Failed Suites 1 ⎯⎯⎯⎯⎯⎯⎯

 FAIL  tests/unit/grab-policy.test.ts [ tests/unit/grab-policy.test.ts ]
Error: Cannot find module '../../src/domain/grab-policy' imported from C:/Users/76891/Documents/SD-Training-G03/tests/unit/grab-policy.test.ts
 ❯ tests/unit/grab-policy.test.ts:2:1
      1| import { describe, expect, it } from 'vitest';
      2| import {
       | ^
      3|   GRAB_FROM_STATUS,
      4|   GRAB_TO_STATUS,

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/1]⎯


 Test Files  1 failed (1)
      Tests  no tests
   Start at  13:55:04
   Duration  188ms (worker 95%, environment 5%)
```

<!-- ev unit grab-policy.test.ts red 2026-12-28T13:55 -->

### unit grab-policy.test.ts · 绿

```text

 RUN  v5.1.2 C:/Users/76891/Documents/SD-Training-G03

 ✓ tests/unit/grab-policy.test.ts (5 tests) 3ms

 Test Files  1 passed (1)
      Tests  5 passed (5)
   Start at  13:55:28
   Duration  227ms (import 44%, transform 43%, worker 8%, tests 5%)
```

<!-- ev unit grab-policy.test.ts green 2026-12-28T13:55 -->

### AC-1.2.1 ~ AC-1.2.4 绿

```text

 RUN  v5.1.2 C:/Users/76891/Documents/SD-Training-G03

 ✓ tests/repair-order-grab.test.ts (4 tests) 51ms

 Test Files  1 passed (1)
      Tests  4 passed (4)
   Start at  13:55:29
   Duration  559ms (import 70%, transform 16%, tests 12%, worker 1%)
```

<!-- ev AC-1.2.1 green 2026-12-28T13:55 -->
<!-- ev AC-1.2.2 green 2026-12-28T13:55 -->
<!-- ev AC-1.2.3 green 2026-12-28T13:55 -->
<!-- ev AC-1.2.4 green 2026-12-28T13:55 -->

### 变异 1：条件更新去掉状态守卫（`src/use-cases/grab-repair-order.ts` 删掉 `.andWhere('status = :pending', { pending: GRAB_FROM_STATUS })`，只按 id 更新）

```text

 RUN  v5.1.2 C:/Users/76891/Documents/SD-Training-G03

 ❯ tests/repair-order-grab.test.ts (4 tests | 1 failed) 50ms
   ❯ 维修工抢单（AC-1.2） (4)
     ✓ AC-1.2.1 维修工抢待受理工单成功后状态变为已接单并绑定该维修工 @ac AC-1.2.1 31ms
     × AC-1.2.2 10 个维修工并发抢同一张单恰好 1 人成功 9 人被拒 @ac AC-1.2.2 11ms
     ✓ AC-1.2.3 后到的维修工抢已被抢走的工单被拒且数据不变 @ac AC-1.2.3 4ms
     ✓ AC-1.2.4 抢处理中或已完成的工单被拒且数据不变 @ac AC-1.2.4 2ms

⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯

 FAIL  tests/repair-order-grab.test.ts > 维修工抢单（AC-1.2） > AC-1.2.2 10 个维修工并发抢同一张单恰好 1 人成功 9 人被拒 @ac AC-1.2.2
AssertionError: expected [ { ok: true }, { ok: true }, …(8) ] to have a length of 1 but got 10

- Expected
+ Received

- 1
+ 10

 ❯ tests/repair-order-grab.test.ts:43:21
     41|
     42|     const winners = results.filter((r) => r.ok);
     43|     expect(winners).toHaveLength(1);
       |                     ^
     44|     const rejected = results.filter((r) => !r.ok);
     45|     expect(rejected).toHaveLength(9);

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/1]⎯


 Test Files  1 failed (1)
      Tests  1 failed | 3 passed (4)
   Start at  13:55:42
   Duration  532ms (import 73%, tests 13%, transform 13%, worker 1%)
```

<!-- ev AC-1.2.2 mutation 2026-12-28T13:55 -->

### 变异 2：影响行数判断放宽（`if (result.affected === 1)` → `if (result.affected >= 0)`）

```text

 RUN  v5.1.2 C:/Users/76891/Documents/SD-Training-G03

 ❯ tests/repair-order-grab.test.ts (4 tests | 1 failed) 43ms
   ❯ 维修工抢单（AC-1.2） (4)
     ✓ AC-1.2.1 维修工抢待受理工单成功后状态变为已接单并绑定该维修工 @ac AC-1.2.1 27ms
     × AC-1.2.2 10 个维修工并发抢同一张单恰好 1 人成功 9 人被拒 @ac AC-1.2.2 10ms
     ✓ AC-1.2.3 后到的维修工抢已被抢走的工单被拒且数据不变 @ac AC-1.2.3 2ms
     ✓ AC-1.2.4 抢处理中或已完成的工单被拒且数据不变 @ac AC-1.2.4 2ms

⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯

 FAIL  tests/repair-order-grab.test.ts > 维修工抢单（AC-1.2） > AC-1.2.2 10 个维修工并发抢同一张单恰好 1 人成功 9 人被拒 @ac AC-1.2.2
AssertionError: expected [ { ok: true }, { ok: true }, …(8) ] to have a length of 1 but got 10

- Expected
+ Received

- 1
+ 10

 ❯ tests/repair-order-grab.test.ts:43:21
     41|
     42|     const winners = results.filter((r) => r.ok);
     43|     expect(winners).toHaveLength(1);
       |                     ^
     44|     const rejected = results.filter((r) => !r.ok);
     45|     expect(rejected).toHaveLength(9);

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/1]⎯


 Test Files  1 failed (1)
      Tests  1 failed | 3 passed (4)
   Start at  13:55:50
   Duration  457ms (import 72%, transform 14%, tests 13%, worker 1%)
```

<!-- ev AC-1.2.2 mutation 2026-12-28T13:55 -->

### 变异 3：绑定维修工丢失（`.set({ status: GRAB_TO_STATUS, assigneeId: workerId })` → `.set({ status: GRAB_TO_STATUS })`）

```text

 RUN  v5.1.2 C:/Users/76891/Documents/SD-Training-G03

 ❯ tests/repair-order-grab.test.ts (4 tests | 3 failed) 60ms
   ❯ 维修工抢单（AC-1.2） (4)
     × AC-1.2.1 维修工抢待受理工单成功后状态变为已接单并绑定该维修工 @ac AC-1.2.1 43ms
     × AC-1.2.2 10 个维修工并发抢同一张单恰好 1 人成功 9 人被拒 @ac AC-1.2.2 9ms
     × AC-1.2.3 后到的维修工抢已被抢走的工单被拒且数据不变 @ac AC-1.2.3 3ms
     ✓ AC-1.2.4 抢处理中或已完成的工单被拒且数据不变 @ac AC-1.2.4 3ms

⎯⎯⎯⎯⎯⎯⎯ Failed Tests 3 ⎯⎯⎯⎯⎯⎯⎯

 FAIL  tests/repair-order-grab.test.ts > 维修工抢单（AC-1.2） > AC-1.2.1 维修工抢待受理工单成功后状态变为已接单并绑定该维修工 @ac AC-1.2.1
AssertionError: expected null to be 'W1' // Object.is equality

- Expected:
"W1"

+ Received:
null

 ❯ tests/repair-order-grab.test.ts:28:29
     26|     expect(row).not.toBeNull();
     27|     expect(row!.status).toBe('assigned');
     28|     expect(row!.assigneeId).toBe('W1');
       |                             ^
     29|     expect(row!.submitterId).toBe('A');
     30|   });

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/3]⎯

 FAIL  tests/repair-order-grab.test.ts > 维修工抢单（AC-1.2） > AC-1.2.2 10 个维修工并发抢同一张单恰好 1 人成功 9 人被拒 @ac AC-1.2.2
AssertionError: expected null to be 'W1' // Object.is equality

- Expected:
"W1"

+ Received:
null

 ❯ tests/repair-order-grab.test.ts:57:29
     55|     expect(row).not.toBeNull();
     56|     expect(row!.status).toBe('assigned');
     57|     expect(row!.assigneeId).toBe(winnerId);
       |                             ^
     58|   });
     59|

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[2/3]⎯

 FAIL  tests/repair-order-grab.test.ts > 维修工抢单（AC-1.2） > AC-1.2.3 后到的维修工抢已被抢走的工单被拒且数据不变 @ac AC-1.2.3
AssertionError: expected null to be 'W1' // Object.is equality

- Expected:
"W1"

+ Received:
null

 ❯ tests/repair-order-grab.test.ts:78:29
     76|     expect(row).not.toBeNull();
     77|     expect(row!.status).toBe('assigned');
     78|     expect(row!.assigneeId).toBe('W1');
       |                             ^
     79|   });
     80|

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[3/3]⎯


 Test Files  1 failed (1)
      Tests  3 failed | 1 passed (4)
   Start at  13:55:58
   Duration  563ms (import 71%, tests 15%, transform 13%, worker 1%)
```

<!-- ev AC-1.2.1 mutation 2026-12-28T13:55 -->
<!-- ev AC-1.2.2 mutation 2026-12-28T13:55 -->
<!-- ev AC-1.2.3 mutation 2026-12-28T13:55 -->

### 变异 4（补充）：两处状态守卫一起拆掉（`src/domain/grab-policy.ts` 的 `canGrabOrder` 恒为 true + 条件更新只按 id）——确认 AC-1.2.4 也能被打红

```text

 RUN  v5.1.2 C:/Users/76891/Documents/SD-Training-G03

 ❯ tests/repair-order-grab.test.ts (4 tests | 3 failed) 44ms
   ❯ 维修工抢单（AC-1.2） (4)
     ✓ AC-1.2.1 维修工抢待受理工单成功后状态变为已接单并绑定该维修工 @ac AC-1.2.1 28ms
     × AC-1.2.2 10 个维修工并发抢同一张单恰好 1 人成功 9 人被拒 @ac AC-1.2.2 9ms
     × AC-1.2.3 后到的维修工抢已被抢走的工单被拒且数据不变 @ac AC-1.2.3 4ms
     × AC-1.2.4 抢处理中或已完成的工单被拒且数据不变 @ac AC-1.2.4 2ms

⎯⎯⎯⎯⎯⎯⎯ Failed Tests 3 ⎯⎯⎯⎯⎯⎯⎯

 FAIL  tests/repair-order-grab.test.ts > 维修工抢单（AC-1.2） > AC-1.2.2 10 个维修工并发抢同一张单恰好 1 人成功 9 人被拒 @ac AC-1.2.2
AssertionError: expected [ { ok: true }, { ok: true }, …(8) ] to have a length of 1 but got 10

- Expected
+ Received

- 1
+ 10

 ❯ tests/repair-order-grab.test.ts:43:21
     41|
     42|     const winners = results.filter((r) => r.ok);
     43|     expect(winners).toHaveLength(1);
       |                     ^
     44|     const rejected = results.filter((r) => !r.ok);
     45|     expect(rejected).toHaveLength(9);

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/3]⎯

 FAIL  tests/repair-order-grab.test.ts > 维修工抢单（AC-1.2） > AC-1.2.3 后到的维修工抢已被抢走的工单被拒且数据不变 @ac AC-1.2.3
AssertionError: expected true to be false // Object.is equality

- Expected
+ Received

- false
+ true

 ❯ tests/repair-order-grab.test.ts:70:21
     68|     const late = await app.grabRepairOrder({ workerId: 'W2', orderId: …
     69|
     70|     expect(late.ok).toBe(false);
       |                     ^
     71|     if (late.ok) return;
     72|     expect(late.code).toBe('ORDER_ALREADY_TAKEN');

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[2/3]⎯

 FAIL  tests/repair-order-grab.test.ts > 维修工抢单（AC-1.2） > AC-1.2.4 抢处理中或已完成的工单被拒且数据不变 @ac AC-1.2.4
AssertionError: expected true to be false // Object.is equality

- Expected
+ Received

- false
+ true

 ❯ tests/repair-order-grab.test.ts:98:20
     96|
     97|     for (const r of [r1, r2]) {
     98|       expect(r.ok).toBe(false);
       |                    ^
     99|       if (r.ok) continue;
    100|       expect(r.code).toBe('ORDER_ALREADY_TAKEN');

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[3/3]⎯


 Test Files  1 failed (1)
      Tests  3 failed | 1 passed (4)
   Start at  13:56:21
   Duration  460ms (import 74%, tests 13%, transform 12%, worker 1%)
```

<!-- ev AC-1.2.2 mutation 2026-12-28T13:56 -->
<!-- ev AC-1.2.3 mutation 2026-12-28T13:56 -->
<!-- ev AC-1.2.4 mutation 2026-12-28T13:56 -->

说明：变异 1 / 2 只打红 AC-1.2.2——AC-1.2.3 / AC-1.2.4 的顺序拒绝走 `canGrabOrder` 预检，SQL 条件更新只在并发窗口里兜底；故补变异 4 把两处状态守卫一起拆掉，确认 AC-1.2.4 的断言真的在测状态守卫。

恢复：四处变异均已还原为原实现，`pnpm verify` 全绿（7 个测试文件、28 条测试通过）。

> 关于 `ac-coverage` 的 W3：`cancel-policy.test.ts`、`daily-limit.test.ts`、`data-source.test.ts` 是前几轮已有的单元测试，其红绿证据分别记录在 `docs/iter-03/evidence.md`、`docs/iter-02/evidence.md`，本轮未重复粘贴，故 W3 再次提示（非阻断）；本轮新增 `grab-policy.test.ts` 的红绿证据见本文件上方。
