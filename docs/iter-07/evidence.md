# 迭代 7 · 验收证据（evidence.md）

> 红证据、绿证据与反向验证（变异）记录。失败 / 通过输出均为命令原文，不改写。

### 本轮接缝

- **验收层（闸门 A1 已约定）**：`tests/repair-order-timeout.test.ts` → 走 `src/app.ts` 的 `createApp(':memory:', { now })` 注入时钟，用例入口（`submitRepairOrder` / `cancelRepairOrder` / `grabRepairOrder` / `updateRepairOrderStatus` / `listRepairOrdersBySubmitter` 与 `app.dataSource` 实体仓储）。
  - 抓什么：列表返回项中查询时算出的 `overdue`（47h59m 为 false、48h 整为 true；仅 `status === 'pending'` 才可能超时，已接单 / 处理中 / 已完成即使 72h 也为 false）；已超时的待受理单仍可被抢并走完 processing → completed，被抢后 `overdue` 转 false；查询只算不落库（库行仍 `pending` / `assigneeId` 为 null）；端到端全流程回归（提交 → 撤销 → 抢单 → 越权被拒 `NOT_ASSIGNEE` +「只能更新自己接的工单」→ 处理中 → 已完成，列表只剩未撤销的单、`submitTime` 仍为注入时钟 T0）。
  - 漏什么：不覆盖维修工视角「待受理列表 / 我接的单」查询入口（A2 已砍）；不覆盖运行时配置读取（A2 已砍，阈值用 `TIMEOUT_HOURS = 48` 常量）；不覆盖定时任务 / 把已超时写库（A2 已砍，口径为查询时按当前时间判断）；不覆盖脏数据检测（A2 评估后仍不做）；不覆盖学生调用更新状态入口的角色拦截（沿用 iter-06 口径，无角色字段）；不覆盖 CLI 参数解析与退出码。
- **单元层（计划）**：`tests/unit/timeout-policy.test.ts` → `src/domain/timeout-policy.ts` 的 `isOverdue`、`TIMEOUT_HOURS`、`TIMEOUT_MS`。
  - 抓什么：阈值常量为 48 小时；`isOverdue` 在 47h59m 为 false、48h 起为 true；非 `pending` 一律 false；非法 `submitTime` 按未超时处理等。
  - 漏什么：不碰数据库，不验证用例层 `listRepairOrdersBySubmitter` 如何把 `now` 传进来并拼出 `overdue` 字段（由验收测试覆盖）。

### AC-1.4.1 ~ AC-1.4.4 红（首轮，4 条全红）

（下面为命令原文）

```text

 RUN  v5.1.2 C:/Users/76891/Documents/SD-Training-G03

 ❯ tests/repair-order-timeout.test.ts (4 tests | 4 failed) 54ms
   ❯ 工单超时与端到端整合（AC-1.4） (4)
     × AC-1.4.1 待受理 47h59m 不显示已超时、48h 起显示已超时且不写库 @ac AC-1.4.1 32ms
     × AC-1.4.2 已超时的待受理单仍可被抢并走完处理中→已完成，被抢后不再显示已超时 @ac AC-1.4.2 3ms
     × AC-1.4.3 非待受理（已接单 / 处理中 / 已完成）的旧单不显示已超时 @ac AC-1.4.3 13ms
     × AC-1.4.4 端到端全流程回归：提交→撤销→抢单→越权被拒→处理中→已完成 @ac AC-1.4.4 5ms

⎯⎯⎯⎯⎯⎯⎯ Failed Tests 4 ⎯⎯⎯⎯⎯⎯⎯

 FAIL  tests/repair-order-timeout.test.ts > 工单超时与端到端整合（AC-1.4） > AC-1.4.1 待受理 47h59m 不显示已超时、48h 起显示已超时且不写库 @ac AC-1.4.1
AssertionError: expected undefined to be false // Object.is equality

- Expected:
false

+ Received:
undefined

 ❯ tests/repair-order-timeout.test.ts:27:33
     25|     const atSubmit = await app.listRepairOrdersBySubmitter('A');
     26|     expect(atSubmit).toHaveLength(1);
     27|     expect(atSubmit[0].overdue).toBe(false);
       |                                 ^
     28|
     29|     now = new Date(t0 + 47 * HOUR_MS + 59 * 60 * 1000);

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/4]⎯

 FAIL  tests/repair-order-timeout.test.ts > 工单超时与端到端整合（AC-1.4） > AC-1.4.2 已超时的待受理单仍可被抢并走完处理中→已完成，被抢后不再显示已超时 @ac AC-1.4.2
AssertionError: expected undefined to be true // Object.is equality

- Expected:
true

+ Received:
undefined

 ❯ tests/repair-order-timeout.test.ts:55:35
     53|
     54|     const beforeGrab = await app.listRepairOrdersBySubmitter('A');
     55|     expect(beforeGrab[0].overdue).toBe(true);
       |                                   ^
     56|
     57|     expect((await app.grabRepairOrder({ workerId: 'W1', orderId: submi…

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[2/4]⎯

 FAIL  tests/repair-order-timeout.test.ts > 工单超时与端到端整合（AC-1.4） > AC-1.4.3 非待受理（已接单 / 处理中 / 已完成）的旧单不显示已超时 @ac AC-1.4.3
AssertionError: expected [ [ 1, 'assigned', undefined ], …(2) ] to deeply equal [ [ 1, 'assigned', false ], …(2) ]

- Expected
+ Received

  [
    [
      1,
      "assigned",
-     false,
+     undefined,
    ],
    [
      2,
      "processing",
-     false,
+     undefined,
    ],
    [
      3,
      "completed",
-     false,
+     undefined,
    ],
  ]

 ❯ tests/repair-order-timeout.test.ts:95:61
     93|     const ordersA = await app.listRepairOrdersBySubmitter('A');
     94|     expect(ordersA).toHaveLength(3);
     95|     expect(ordersA.map((o) => [o.id, o.status, o.overdue])).toEqual([
       |                                                             ^
     96|       [e1.id, 'assigned', false],
     97|       [e2.id, 'processing', false],

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[3/4]⎯

 FAIL  tests/repair-order-timeout.test.ts > 工单超时与端到端整合（AC-1.4） > AC-1.4.4 端到端全流程回归：提交→撤销→抢单→越权被拒→处理中→已完成 @ac AC-1.4.4
AssertionError: expected '2026-12-28T06:31:48.352Z' to be '2026-12-28T02:00:00.000Z' // Object.is equality

Expected: "2026-12-28T02:00:00.000Z"
Received: "2026-12-28T06:31:48.352Z"

 ❯ tests/repair-order-timeout.test.ts:134:34
    132|     expect(orders[0].status).toBe('completed');
    133|     expect(orders[0].assigneeId).toBe('W1');
    134|     expect(orders[0].submitTime).toBe(t0Iso);
       |                                  ^
    135|     expect(orders[0].overdue).toBe(false);
    136|   });

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[4/4]⎯


 Test Files  1 failed (1)
      Tests  4 failed (4)
   Start at  14:31:47
   Duration  606ms (import 71%, transform 16%, tests 12%, worker 1%)
```
<!-- ev AC-1.4.1 red 2026-12-28T14:31 -->
<!-- ev AC-1.4.2 red 2026-12-28T14:31 -->
<!-- ev AC-1.4.3 red 2026-12-28T14:31 -->
<!-- ev AC-1.4.4 red 2026-12-28T14:31 -->

说明：首轮红中 AC-1.4.1、AC-1.4.2、AC-1.4.3 都是列表返回项还没有 `overdue` 字段（`undefined`）；AC-1.4.4 先在 `submitTime` 断言处红——`createApp` 尚未接收注入时钟，`submitRepairOrder` 仍用真实时间写库（`2026-12-28T06:31:48.352Z`），与注入时钟 T0（本地 10:00，即 `02:00:00.000Z`）不符，实现时一并改为用注入的 `now()`。

### unit timeout-policy.test.ts · 红

```text
RUN  v5.1.2 C:/Users/76891/Documents/SD-Training-G03

 ❯ tests/unit/timeout-policy.test.ts (0 test)

⎯⎯⎯⎯⎯⎯⎯ Failed Suites 1 ⎯⎯⎯⎯⎯⎯⎯

 FAIL  tests/unit/timeout-policy.test.ts [ tests/unit/timeout-policy.test.ts ]
Error: Cannot find module '../../src/domain/timeout-policy' imported from C:/Users/76891/Documents/SD-Training-G03/tests/unit/timeout-policy.test.ts
 ❯ tests/unit/timeout-policy.test.ts:2:1
      1| import { describe, expect, it } from 'vitest';
      2| import { TIMEOUT_HOURS, TIMEOUT_MS, isOverdue } from '../../src/domain…
       | ^
      3|
      4| const HOUR_MS = 60 * 60 * 1000;

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/1]⎯


 Test Files  1 failed (1)
      Tests  no tests
   Start at  14:32:37
   Duration  236ms (worker 97%, environment 3%)
```
<!-- ev unit timeout-policy.test.ts red 2026-12-28T14:32 -->

### unit timeout-policy.test.ts · 绿

```text
RUN  v5.1.2 C:/Users/76891/Documents/SD-Training-G03

 ✓ tests/unit/timeout-policy.test.ts (4 tests) 4ms

 Test Files  1 passed (1)
      Tests  4 passed (4)
   Start at  14:33:02
   Duration  241ms (transform 44%, import 43%, tests 7%, worker 6%)
```
<!-- ev unit timeout-policy.test.ts green 2026-12-28T14:33 -->

### AC-1.4.1 ~ AC-1.4.4 绿

```text
RUN  v5.1.2 C:/Users/76891/Documents/SD-Training-G03

 ✓ tests/repair-order-timeout.test.ts (4 tests) 55ms

 Test Files  1 passed (1)
      Tests  4 passed (4)
   Start at  14:33:03
   Duration  610ms (import 71%, transform 16%, tests 12%, worker 1%)
```
<!-- ev AC-1.4.1 green 2026-12-28T14:33 -->
<!-- ev AC-1.4.2 green 2026-12-28T14:33 -->
<!-- ev AC-1.4.3 green 2026-12-28T14:33 -->
<!-- ev AC-1.4.4 green 2026-12-28T14:33 -->

### 全量回归 pnpm verify · 绿（11 个测试文件、51 条测试）

```text
$ pnpm check && pnpm lint && pnpm test
$ tsc --noEmit
$ tsc --noEmit --noUnusedLocals --noUnusedParameters
$ vitest run

 RUN  v5.1.2 C:/Users/76891/Documents/SD-Training-G03

 ✓ tests/unit/daily-limit.test.ts (6 tests) 7ms
 ✓ tests/unit/update-policy.test.ts (10 tests) 8ms
 ✓ tests/unit/cancel-policy.test.ts (6 tests) 5ms
 ✓ tests/unit/timeout-policy.test.ts (4 tests) 6ms
 ✓ tests/unit/grab-policy.test.ts (5 tests) 7ms
 ✓ tests/unit/data-source.test.ts (1 test) 31ms
 ✓ tests/repair-order-submit.test.ts (2 tests) 62ms
 ✓ tests/repair-order-grab.test.ts (4 tests) 74ms
 ✓ tests/repair-order-cancel.test.ts (4 tests) 77ms
 ✓ tests/repair-order-update.test.ts (5 tests) 86ms
 ✓ tests/repair-order-timeout.test.ts (4 tests) 78ms

 Test Files  11 passed (11)
      Tests  51 passed (51)
   Start at  14:33:07
   Duration  870ms (import 81%, tests 12%, transform 4%, worker 3%)
```

### 变异 1：48 小时边界改错（`src/domain/timeout-policy.ts` 的 `isOverdue` 里 `>= TIMEOUT_MS` → `> TIMEOUT_MS`）

```text
RUN  v5.1.2 C:/Users/76891/Documents/SD-Training-G03

 ❯ tests/repair-order-timeout.test.ts (4 tests | 1 failed) 63ms
   ❯ 工单超时与端到端整合（AC-1.4） (4)
     × AC-1.4.1 待受理 47h59m 不显示已超时、48h 起显示已超时且不写库 @ac AC-1.4.1 40ms
     ✓ AC-1.4.2 已超时的待受理单仍可被抢并走完处理中→已完成，被抢后不再显示已超时 @ac AC-1.4.2 10ms
     ✓ AC-1.4.3 非待受理（已接单 / 处理中 / 已完成）的旧单不显示已超时 @ac AC-1.4.3 8ms
     ✓ AC-1.4.4 端到端全流程回归：提交→撤销→抢单→越权被拒→处理中→已完成 @ac AC-1.4.4 5ms

 Test Files  1 failed (1)
      Tests  1 failed | 3 passed (4)
   Start at  14:33:30
   Duration  561ms (import 71%, tests 16%, transform 13%, worker 1%)



⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯

 FAIL  tests/repair-order-timeout.test.ts > 工单超时与端到端整合（AC-1.4） > AC-1.4.1 待受理 47h59m 不显示已超时、48h 起显示已超时且不写库 @ac AC-1.4.1
AssertionError: expected false to be true // Object.is equality

- Expected
+ Received

- true
+ false

 ❯ tests/repair-order-timeout.test.ts:36:30
     34|     const at48h = await app.listRepairOrdersBySubmitter('A');
     35|     expect(at48h[0].id).toBe(submitted.id);
     36|     expect(at48h[0].overdue).toBe(true);
       |                              ^
     37|     expect(at48h[0].status).toBe('pending');
     38|     expect(at48h[0].assigneeId).toBeNull();

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/1]⎯
```
<!-- ev AC-1.4.1 mutation 2026-12-28T14:33 -->

### 变异 2：拆掉「只对 status='pending' 标超时」（`src/domain/timeout-policy.ts` 里 `if (order.status !== 'pending') return false;` → `if (false) return false;`）

```text
RUN  v5.1.2 C:/Users/76891/Documents/SD-Training-G03

 ❯ tests/repair-order-timeout.test.ts (4 tests | 3 failed) 59ms
   ❯ 工单超时与端到端整合（AC-1.4） (4)
     ✓ AC-1.4.1 待受理 47h59m 不显示已超时、48h 起显示已超时且不写库 @ac AC-1.4.1 32ms
     × AC-1.4.2 已超时的待受理单仍可被抢并走完处理中→已完成，被抢后不再显示已超时 @ac AC-1.4.2 8ms
     × AC-1.4.3 非待受理（已接单 / 处理中 / 已完成）的旧单不显示已超时 @ac AC-1.4.3 12ms
     × AC-1.4.4 端到端全流程回归：提交→撤销→抢单→越权被拒→处理中→已完成 @ac AC-1.4.4 6ms

 Test Files  1 failed (1)
      Tests  3 failed | 1 passed (4)
   Start at  14:33:34
   Duration  563ms (import 68%, transform 16%, tests 15%, worker 1%)



⎯⎯⎯⎯⎯⎯⎯ Failed Tests 3 ⎯⎯⎯⎯⎯⎯⎯

 FAIL  tests/repair-order-timeout.test.ts > 工单超时与端到端整合（AC-1.4） > AC-1.4.2 已超时的待受理单仍可被抢并走完处理中→已完成，被抢后不再显示已超时 @ac AC-1.4.2
AssertionError: expected true to be false // Object.is equality

- Expected
+ Received

- false
+ true

 ❯ tests/repair-order-timeout.test.ts:61:33
     59|     expect(assigned[0].status).toBe('assigned');
     60|     expect(assigned[0].assigneeId).toBe('W1');
     61|     expect(assigned[0].overdue).toBe(false);
       |                                 ^
     62|
     63|     expect((await app.updateRepairOrderStatus({ workerId: 'W1', orderI…

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/3]⎯

 FAIL  tests/repair-order-timeout.test.ts > 工单超时与端到端整合（AC-1.4） > AC-1.4.3 非待受理（已接单 / 处理中 / 已完成）的旧单不显示已超时 @ac AC-1.4.3
AssertionError: expected [ [ 1, 'assigned', true ], …(2) ] to deeply equal [ [ 1, 'assigned', false ], …(2) ]

- Expected
+ Received

  [
    [
      1,
      "assigned",
-     false,
+     true,
    ],
    [
      2,
      "processing",
-     false,
+     true,
    ],
    [
      3,
      "completed",
-     false,
+     true,
    ],
  ]

 ❯ tests/repair-order-timeout.test.ts:95:61
     93|     const ordersA = await app.listRepairOrdersBySubmitter('A');
     94|     expect(ordersA).toHaveLength(3);
     95|     expect(ordersA.map((o) => [o.id, o.status, o.overdue])).toEqual([
       |                                                             ^
     96|       [e1.id, 'assigned', false],
     97|       [e2.id, 'processing', false],

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[2/3]⎯

 FAIL  tests/repair-order-timeout.test.ts > 工单超时与端到端整合（AC-1.4） > AC-1.4.4 端到端全流程回归：提交→撤销→抢单→越权被拒→处理中→已完成 @ac AC-1.4.4
AssertionError: expected true to be false // Object.is equality

- Expected
+ Received

- false
+ true

 ❯ tests/repair-order-timeout.test.ts:135:31
    133|     expect(orders[0].assigneeId).toBe('W1');
    134|     expect(orders[0].submitTime).toBe(t0Iso);
    135|     expect(orders[0].overdue).toBe(false);
       |                               ^
    136|   });
    137| });

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[3/3]⎯
```
<!-- ev AC-1.4.2 mutation 2026-12-28T14:33 -->
<!-- ev AC-1.4.3 mutation 2026-12-28T14:33 -->
<!-- ev AC-1.4.4 mutation 2026-12-28T14:33 -->

### 变异 3：把列表里的超时标记关掉（`src/use-cases/list-repair-orders.ts` 里的 `overdue: isOverdue(order, now)` → `overdue: false`）

```text
RUN  v5.1.2 C:/Users/76891/Documents/SD-Training-G03

 ❯ tests/repair-order-timeout.test.ts (4 tests | 3 failed) 60ms
   ❯ 工单超时与端到端整合（AC-1.4） (4)
     × AC-1.4.1 待受理 47h59m 不显示已超时、48h 起显示已超时且不写库 @ac AC-1.4.1 39ms
     × AC-1.4.2 已超时的待受理单仍可被抢并走完处理中→已完成，被抢后不再显示已超时 @ac AC-1.4.2 5ms
     × AC-1.4.3 非待受理（已接单 / 处理中 / 已完成）的旧单不显示已超时 @ac AC-1.4.3 11ms
     ✓ AC-1.4.4 端到端全流程回归：提交→撤销→抢单→越权被拒→处理中→已完成 @ac AC-1.4.4 4ms

 Test Files  1 failed (1)
      Tests  3 failed | 1 passed (4)
   Start at  14:33:37
   Duration  596ms (import 70%, transform 15%, tests 14%, worker 1%)



⎯⎯⎯⎯⎯⎯⎯ Failed Tests 3 ⎯⎯⎯⎯⎯⎯⎯

 FAIL  tests/repair-order-timeout.test.ts > 工单超时与端到端整合（AC-1.4） > AC-1.4.1 待受理 47h59m 不显示已超时、48h 起显示已超时且不写库 @ac AC-1.4.1
AssertionError: expected false to be true // Object.is equality

- Expected
+ Received

- true
+ false

 ❯ tests/repair-order-timeout.test.ts:36:30
     34|     const at48h = await app.listRepairOrdersBySubmitter('A');
     35|     expect(at48h[0].id).toBe(submitted.id);
     36|     expect(at48h[0].overdue).toBe(true);
       |                              ^
     37|     expect(at48h[0].status).toBe('pending');
     38|     expect(at48h[0].assigneeId).toBeNull();

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/3]⎯

 FAIL  tests/repair-order-timeout.test.ts > 工单超时与端到端整合（AC-1.4） > AC-1.4.2 已超时的待受理单仍可被抢并走完处理中→已完成，被抢后不再显示已超时 @ac AC-1.4.2
AssertionError: expected false to be true // Object.is equality

- Expected
+ Received

- true
+ false

 ❯ tests/repair-order-timeout.test.ts:55:35
     53|
     54|     const beforeGrab = await app.listRepairOrdersBySubmitter('A');
     55|     expect(beforeGrab[0].overdue).toBe(true);
       |                                   ^
     56|
     57|     expect((await app.grabRepairOrder({ workerId: 'W1', orderId: submi…

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[2/3]⎯

 FAIL  tests/repair-order-timeout.test.ts > 工单超时与端到端整合（AC-1.4） > AC-1.4.3 非待受理（已接单 / 处理中 / 已完成）的旧单不显示已超时 @ac AC-1.4.3
AssertionError: expected false to be true // Object.is equality

- Expected
+ Received

- true
+ false

 ❯ tests/repair-order-timeout.test.ts:106:32
    104|     expect(ordersB[0].id).toBe(d.id);
    105|     expect(ordersB[0].status).toBe('pending');
    106|     expect(ordersB[0].overdue).toBe(true);
       |                                ^
    107|   });
    108|

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[3/3]⎯
```
<!-- ev AC-1.4.1 mutation 2026-12-28T14:33 -->
<!-- ev AC-1.4.2 mutation 2026-12-28T14:33 -->
<!-- ev AC-1.4.3 mutation 2026-12-28T14:33 -->

### 变异 4：把时钟注入绕开（`src/use-cases/list-repair-orders.ts` 里算超时用的 `now` 改成 `new Date()`，即 `overdue: isOverdue(order, now)` → `overdue: isOverdue(order, new Date())`）

```text
RUN  v5.1.2 C:/Users/76891/Documents/SD-Training-G03

 ❯ tests/repair-order-timeout.test.ts (4 tests | 3 failed) 57ms
   ❯ 工单超时与端到端整合（AC-1.4） (4)
     × AC-1.4.1 待受理 47h59m 不显示已超时、48h 起显示已超时且不写库 @ac AC-1.4.1 37ms
     × AC-1.4.2 已超时的待受理单仍可被抢并走完处理中→已完成，被抢后不再显示已超时 @ac AC-1.4.2 3ms
     × AC-1.4.3 非待受理（已接单 / 处理中 / 已完成）的旧单不显示已超时 @ac AC-1.4.3 11ms
     ✓ AC-1.4.4 端到端全流程回归：提交→撤销→抢单→越权被拒→处理中→已完成 @ac AC-1.4.4 4ms

 Test Files  1 failed (1)
      Tests  3 failed | 1 passed (4)
   Start at  14:33:41
   Duration  578ms (import 72%, tests 14%, transform 13%, worker 1%)



⎯⎯⎯⎯⎯⎯⎯ Failed Tests 3 ⎯⎯⎯⎯⎯⎯⎯

 FAIL  tests/repair-order-timeout.test.ts > 工单超时与端到端整合（AC-1.4） > AC-1.4.1 待受理 47h59m 不显示已超时、48h 起显示已超时且不写库 @ac AC-1.4.1
AssertionError: expected false to be true // Object.is equality

- Expected
+ Received

- true
+ false

 ❯ tests/repair-order-timeout.test.ts:36:30
     34|     const at48h = await app.listRepairOrdersBySubmitter('A');
     35|     expect(at48h[0].id).toBe(submitted.id);
     36|     expect(at48h[0].overdue).toBe(true);
       |                              ^
     37|     expect(at48h[0].status).toBe('pending');
     38|     expect(at48h[0].assigneeId).toBeNull();

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/3]⎯

 FAIL  tests/repair-order-timeout.test.ts > 工单超时与端到端整合（AC-1.4） > AC-1.4.2 已超时的待受理单仍可被抢并走完处理中→已完成，被抢后不再显示已超时 @ac AC-1.4.2
AssertionError: expected false to be true // Object.is equality

- Expected
+ Received

- true
+ false

 ❯ tests/repair-order-timeout.test.ts:55:35
     53|
     54|     const beforeGrab = await app.listRepairOrdersBySubmitter('A');
     55|     expect(beforeGrab[0].overdue).toBe(true);
       |                                   ^
     56|
     57|     expect((await app.grabRepairOrder({ workerId: 'W1', orderId: submi…

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[2/3]⎯

 FAIL  tests/repair-order-timeout.test.ts > 工单超时与端到端整合（AC-1.4） > AC-1.4.3 非待受理（已接单 / 处理中 / 已完成）的旧单不显示已超时 @ac AC-1.4.3
AssertionError: expected false to be true // Object.is equality

- Expected
+ Received

- true
+ false

 ❯ tests/repair-order-timeout.test.ts:106:32
    104|     expect(ordersB[0].id).toBe(d.id);
    105|     expect(ordersB[0].status).toBe('pending');
    106|     expect(ordersB[0].overdue).toBe(true);
       |                                ^
    107|   });
    108|

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[3/3]⎯
```
<!-- ev AC-1.4.1 mutation 2026-12-28T14:33 -->
<!-- ev AC-1.4.2 mutation 2026-12-28T14:33 -->
<!-- ev AC-1.4.3 mutation 2026-12-28T14:33 -->

说明：四处变异结果与 A3 预判完全一致。变异 1 只打红 AC-1.4.1（48h00m 的断言在 36 行；47h59m 本就为 false 仍绿）；变异 2 打红 AC-1.4.2、AC-1.4.3、AC-1.4.4（被抢 / 处理中 / 已完成 / 越权回归后的单仍被标超时）；变异 3 打红 AC-1.4.1、AC-1.4.2、AC-1.4.3（所有要求 `overdue=true` 的断言都红），AC-1.4.4 只断言 `overdue=false` 故仍绿；变异 4 打红 AC-1.4.1、AC-1.4.2、AC-1.4.3（超时判断落回真实时间 2026-12-28 14:33 左右，距注入提交时刻 T0=10:00 仅约 4.5 小时 < 48h，待受理旧单不再显示超时），AC-1.4.4 期望 `overdue=false` 恰好与真实时间算出的 false 相同仍绿。

恢复：四处变异均已还原为原实现（脚本每次输出 `restored: true`），还原后 `pnpm verify` 全绿（11 个测试文件、51 条测试通过，14:33）。

> 关于 `ac-coverage` 的 W3：`cancel-policy.test.ts`、`daily-limit.test.ts`、`data-source.test.ts`、`grab-policy.test.ts`、`update-policy.test.ts` 是前几轮已有的单元测试，其红绿证据分别记录在 `docs/iter-03/evidence.md`（cancel-policy）、`docs/iter-02/evidence.md`（daily-limit）、`docs/iter-05/evidence.md`（grab-policy）、`docs/iter-06/evidence.md`（update-policy），本轮未重复粘贴，故 W3 再次提示（非阻断）；其中 `data-source.test.ts` 是半天 2 搭骨架时的 DataSource 初始化冒烟测试，建骨架时直接跑通、没有红证据（说明见 `docs/iter-02/evidence.md` 末尾）；本轮新增 `timeout-policy.test.ts` 的红绿证据见本文件上方。


