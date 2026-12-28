# 迭代 6 · 验收证据（evidence.md）

> 红证据、绿证据与反向验证（变异）记录。失败 / 通过输出均为命令原文，不改写。

### 本轮接缝

- **验收层（闸门 A1 已约定）**：`tests/repair-order-update.test.ts` → 走 `src/app.ts` 的 `createApp(':memory:')` 用例入口（`updateRepairOrderStatus({ workerId, orderId, nextStatus })`，复用 `submitRepairOrder` / `grabRepairOrder` 与 `app.dataSource` 实体仓储）。
  - 抓什么：维修工更新工单状态的返回结果（成功；被拒返回错误码 `NOT_ASSIGNEE` +「只能更新自己接的工单」/ `INVALID_STATUS_TRANSITION` +「当前状态不允许该操作」/ `ORDER_NOT_FOUND` +「工单不存在」）；落库的 `status` 推进（`assigned`→`processing`→`completed`）与 `assigneeId` 仍为接单维修工；越权、非法流转、不存在 id 被拒后 `status` / `assigneeId` / 行数不变。
  - 漏什么：不覆盖 CLI 参数解析与退出码；不覆盖学生身份调用更新的角色拦截（无角色字段，A2 已砍）；不覆盖更新并发竞争与脏数据检测（A2 已砍）；不覆盖「我接的单」列表与超时（后续轮次闸门）。
- **单元层（计划）**：`tests/unit/update-policy.test.ts` → `src/domain/update-policy.ts` 的归属判定 `isAssignee`、状态流转判定 `canTransitionStatus` 与错误码 / 提示语常量。
  - 抓什么：仅 `assigned→processing`、`processing→completed` 两条流转允许，跳步 / 倒退 / 改已完成的单 / 原地不动 / `pending` 出发一律不可；只有 `assigneeId` 等于调用者 `workerId` 才是本人接的单（null 不算）；错误码 / 提示语与闸门 A1 一致。
  - 漏什么：不碰数据库，不验证用例层「先判存在、再判归属、再判流转」的组装顺序（由验收测试覆盖）。

### AC-1.5.1 ~ AC-1.5.5 红（首轮，5 条全红）

（下面为命令原文）

```text
RUN  v5.1.2 C:/Users/76891/Documents/SD-Training-G03

 ❯ tests/repair-order-update.test.ts (5 tests | 5 failed) 49ms
   ❯ 维修工更新工单状态（AC-1.5） (5)
     × AC-1.5.1 维修工把自己接的已接单工单更新为处理中 @ac AC-1.5.1 35ms
     × AC-1.5.2 维修工把自己处理中的工单更新为已完成 @ac AC-1.5.2 3ms
     × AC-1.5.3 维修工更新非自己接的工单被拒且数据不变 @ac AC-1.5.3 3ms
     × AC-1.5.4 非法状态流转（跳步 / 倒退 / 改已完成的单）被拒且数据不变 @ac AC-1.5.4 4ms
     × AC-1.5.5 维修工更新不存在的工单被拒且库无变化 @ac AC-1.5.5 2ms

⎯⎯⎯⎯⎯⎯⎯ Failed Tests 5 ⎯⎯⎯⎯⎯⎯⎯

 FAIL  tests/repair-order-update.test.ts > 维修工更新工单状态（AC-1.5） > AC-1.5.1 维修工把自己接的已接单工单更新为处理中 @ac AC-1.5.1
TypeError: app.updateRepairOrderStatus is not a function
 ❯ tests/repair-order-update.test.ts:26:30
     24|     expect(before).not.toBeNull();
     25|
     26|     const result = await app.updateRepairOrderStatus({ workerId: 'W1',…
       |                              ^
     27|
     28|     expect(result.ok).toBe(true);

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/5]⎯

 FAIL  tests/repair-order-update.test.ts > 维修工更新工单状态（AC-1.5） > AC-1.5.2 维修工把自己处理中的工单更新为已完成 @ac AC-1.5.2
TypeError: app.updateRepairOrderStatus is not a function
 ❯ tests/repair-order-update.test.ts:45:23
     43|     if (!submitted.ok) return;
     44|     expect((await app.grabRepairOrder({ workerId: 'W1', orderId: submi…
     45|     expect((await app.updateRepairOrderStatus({ workerId: 'W1', orderI…
       |                       ^
     46|     const repo = app.dataSource.getRepository(RepairOrder);
     47|     const before = await repo.findOneBy({ id: submitted.id });

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[2/5]⎯

 FAIL  tests/repair-order-update.test.ts > 维修工更新工单状态（AC-1.5） > AC-1.5.3 维修工更新非自己接的工单被拒且数据不变 @ac AC-1.5.3
TypeError: app.updateRepairOrderStatus is not a function
 ❯ tests/repair-order-update.test.ts:73:23
     71|     expect((await app.grabRepairOrder({ workerId: 'W1', orderId: e.id …
     72|     expect((await app.grabRepairOrder({ workerId: 'W1', orderId: f.id …
     73|     expect((await app.updateRepairOrderStatus({ workerId: 'W1', orderI…
       |                       ^
     74|
     75|     const r1 = await app.updateRepairOrderStatus({ workerId: 'W2', ord…

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[3/5]⎯

 FAIL  tests/repair-order-update.test.ts > 维修工更新工单状态（AC-1.5） > AC-1.5.4 非法状态流转（跳步 / 倒退 / 改已完成的单）被拒且数据不变 @ac AC-1.5.4
TypeError: app.updateRepairOrderStatus is not a function
 ❯ tests/repair-order-update.test.ts:106:23
    104|     const e2 = await mk('倒退单');
    105|     const e3 = await mk('已完成单');
    106|     expect((await app.updateRepairOrderStatus({ workerId: 'W1', orderI…
       |                       ^
    107|     expect((await app.updateRepairOrderStatus({ workerId: 'W1', orderI…
    108|     expect((await app.updateRepairOrderStatus({ workerId: 'W1', orderI…

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[4/5]⎯

 FAIL  tests/repair-order-update.test.ts > 维修工更新工单状态（AC-1.5） > AC-1.5.5 维修工更新不存在的工单被拒且库无变化 @ac AC-1.5.5
TypeError: app.updateRepairOrderStatus is not a function
 ❯ tests/repair-order-update.test.ts:142:30
    140|     const countBefore = await repo.count();
    141|
    142|     const result = await app.updateRepairOrderStatus({ workerId: 'W1',…
       |                              ^
    143|
    144|     expect(result.ok).toBe(false);

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[5/5]⎯


 Test Files  1 failed (1)
      Tests  5 failed (5)
   Start at  14:08:49
   Duration  547ms (import 70%, transform 17%, tests 12%, worker 1%)
```
<!-- ev AC-1.5.1 red 2026-12-28T14:08 -->
<!-- ev AC-1.5.2 red 2026-12-28T14:08 -->
<!-- ev AC-1.5.3 red 2026-12-28T14:08 -->
<!-- ev AC-1.5.4 red 2026-12-28T14:08 -->
<!-- ev AC-1.5.5 red 2026-12-28T14:08 -->

### unit update-policy.test.ts · 红

```text
RUN  v5.1.2 C:/Users/76891/Documents/SD-Training-G03

 ❯ tests/unit/update-policy.test.ts (0 test)

⎯⎯⎯⎯⎯⎯ Failed Suites 1 ⎯⎯⎯⎯⎯⎯⎯

 FAIL  tests/unit/update-policy.test.ts [ tests/unit/update-policy.test.ts ]
Error: Cannot find module '../../src/domain/update-policy' imported from C:/Users/76891/Documents/SD-Training-G03/tests/unit/update-policy.test.ts
 ❯ tests/unit/update-policy.test.ts:2:1
      1| import { describe, expect, it } from 'vitest';
      2| import {
       | ^
      3|   INVALID_STATUS_TRANSITION_CODE,
      4|   INVALID_STATUS_TRANSITION_MESSAGE,

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/1]⎯


 Test Files  1 failed (1)
      Tests  no tests
   Start at  14:10:56
   Duration  196ms (worker 95%, environment 5%)
```
<!-- ev unit update-policy.test.ts red 2026-12-28T14:10 -->

### unit update-policy.test.ts · 绿

```text
RUN  v5.1.2 C:/Users/76891/Documents/SD-Training-G03

 ✓ tests/unit/update-policy.test.ts (10 tests) 3ms

 Test Files  1 passed (1)
      Tests  10 passed (10)
   Start at  14:11:11
   Duration  212ms (transform 44%, import 43%, worker 7%, tests 6%)
```
<!-- ev unit update-policy.test.ts green 2026-12-28T14:11 -->

### AC-1.5.1 ~ AC-1.5.5 绿

```text
RUN  v5.1.2 C:/Users/76891/Documents/SD-Training-G03

 ✓ tests/repair-order-update.test.ts (5 tests) 49ms

 Test Files  1 passed (1)
      Tests  5 passed (5)
   Start at  14:11:12
   Duration  550ms (import 70%, transform 17%, tests 12%, worker 1%)
```
<!-- ev AC-1.5.1 green 2026-12-28T14:11 -->
<!-- ev AC-1.5.2 green 2026-12-28T14:11 -->
<!-- ev AC-1.5.3 green 2026-12-28T14:11 -->
<!-- ev AC-1.5.4 green 2026-12-28T14:11 -->
<!-- ev AC-1.5.5 green 2026-12-28T14:11 -->

### 变异 1：归属守卫拆掉（`src/use-cases/update-repair-order-status.ts` 的 `if (!isAssignee(existing, workerId))` → `if (false)`）

```text
RUN  v5.1.2 C:/Users/76891/Documents/SD-Training-G03

 ❯ tests/repair-order-update.test.ts (5 tests | 1 failed) 50ms
   ❯ 维修工更新工单状态（AC-1.5） (5)
     ✓ AC-1.5.1 维修工把自己接的已接单工单更新为处理中 @ac AC-1.5.1 28ms
     ✓ AC-1.5.2 维修工把自己处理中的工单更新为已完成 @ac AC-1.5.2 3ms
     × AC-1.5.3 维修工更新非自己接的工单被拒且数据不变 @ac AC-1.5.3 9ms
     ✓ AC-1.5.4 非法状态流转（跳步 / 倒退 / 改已完成的单）被拒且数据不变 @ac AC-1.5.4 6ms
     ✓ AC-1.5.5 维修工更新不存在的工单被拒且库无变化 @ac AC-1.5.5 2ms

 Test Files  1 failed (1)
      Tests  1 failed | 4 passed (5)
   Start at  14:11:48
   Duration  487ms (import 70%, tests 14%, transform 14%, worker 1%)



⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯

 FAIL  tests/repair-order-update.test.ts > 维修工更新工单状态（AC-1.5） > AC-1.5.3 维修工更新非自己接的工单被拒且数据不变 @ac AC-1.5.3
AssertionError: expected true to be false // Object.is equality

- Expected
+ Received

- false
+ true

 ❯ tests/repair-order-update.test.ts:79:20
     77|
     78|     for (const r of [r1, r2]) {
     79|       expect(r.ok).toBe(false);
       |                    ^
     80|       if (r.ok) continue;
     81|       expect(r.code).toBe('NOT_ASSIGNEE');

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/1]⎯
```

<!-- ev AC-1.5.3 mutation 2026-12-28T14:11 -->

### 变异 2：状态流转守卫放宽（`src/domain/update-policy.ts` 的 `canTransitionStatus` 恒 `return true`）

```text
RUN  v5.1.2 C:/Users/76891/Documents/SD-Training-G03

 ❯ tests/repair-order-update.test.ts (5 tests | 1 failed) 53ms
   ❯ 维修工更新工单状态（AC-1.5） (5)
     ✓ AC-1.5.1 维修工把自己接的已接单工单更新为处理中 @ac AC-1.5.1 29ms
     ✓ AC-1.5.2 维修工把自己处理中的工单更新为已完成 @ac AC-1.5.2 4ms
     ✓ AC-1.5.3 维修工更新非自己接的工单被拒且数据不变 @ac AC-1.5.3 5ms
     × AC-1.5.4 非法状态流转（跳步 / 倒退 / 改已完成的单）被拒且数据不变 @ac AC-1.5.4 11ms
     ✓ AC-1.5.5 维修工更新不存在的工单被拒且库无变化 @ac AC-1.5.5 3ms

 Test Files  1 failed (1)
      Tests  1 failed | 4 passed (5)
   Start at  14:11:51
   Duration  534ms (import 72%, tests 14%, transform 13%, worker 1%)



⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯

 FAIL  tests/repair-order-update.test.ts > 维修工更新工单状态（AC-1.5） > AC-1.5.4 非法状态流转（跳步 / 倒退 / 改已完成的单）被拒且数据不变 @ac AC-1.5.4
AssertionError: expected true to be false // Object.is equality

- Expected
+ Received

- false
+ true

 ❯ tests/repair-order-update.test.ts:115:20
    113|
    114|     for (const r of [r1, r2, r3]) {
    115|       expect(r.ok).toBe(false);
       |                    ^
    116|       if (r.ok) continue;
    117|       expect(r.code).toBe('INVALID_STATUS_TRANSITION');

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/1]⎯
```

<!-- ev AC-1.5.4 mutation 2026-12-28T14:11 -->

### 变异 3：状态写回改坏（`await repo.update(existing.id, { status: nextStatus })` → `{ status: existing.status }`）

```text
RUN  v5.1.2 C:/Users/76891/Documents/SD-Training-G03

 ❯ tests/repair-order-update.test.ts (5 tests | 4 failed) 60ms
   ❯ 维修工更新工单状态（AC-1.5） (5)
     × AC-1.5.1 维修工把自己接的已接单工单更新为处理中 @ac AC-1.5.1 38ms
     × AC-1.5.2 维修工把自己处理中的工单更新为已完成 @ac AC-1.5.2 5ms
     × AC-1.5.3 维修工更新非自己接的工单被拒且数据不变 @ac AC-1.5.3 7ms
     × AC-1.5.4 非法状态流转（跳步 / 倒退 / 改已完成的单）被拒且数据不变 @ac AC-1.5.4 5ms
     ✓ AC-1.5.5 维修工更新不存在的工单被拒且库无变化 @ac AC-1.5.5 3ms

 Test Files  1 failed (1)
      Tests  4 failed | 1 passed (5)
   Start at  14:11:52
   Duration  541ms (import 68%, transform 16%, tests 15%, worker 1%)



⎯⎯⎯⎯⎯⎯⎯ Failed Tests 4 ⎯⎯⎯⎯⎯⎯⎯

 FAIL  tests/repair-order-update.test.ts > 维修工更新工单状态（AC-1.5） > AC-1.5.1 维修工把自己接的已接单工单更新为处理中 @ac AC-1.5.1
AssertionError: expected 'assigned' to be 'processing' // Object.is equality

Expected: "processing"
Received: "assigned"

 ❯ tests/repair-order-update.test.ts:31:25
     29|     const row = await repo.findOneBy({ id: submitted.id });
     30|     expect(row).not.toBeNull();
     31|     expect(row!.status).toBe('processing');
       |                         ^
     32|     expect(row!.assigneeId).toBe('W1');
     33|     expect(row!.submitterId).toBe('A');

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/4]⎯

 FAIL  tests/repair-order-update.test.ts > 维修工更新工单状态（AC-1.5） > AC-1.5.2 维修工把自己处理中的工单更新为已完成 @ac AC-1.5.2
AssertionError: expected false to be true // Object.is equality

- Expected
+ Received

- true
+ false

 ❯ tests/repair-order-update.test.ts:52:23
     50|     const result = await app.updateRepairOrderStatus({ workerId: 'W1',…
     51|
     52|     expect(result.ok).toBe(true);
       |                       ^
     53|     const row = await repo.findOneBy({ id: submitted.id });
     54|     expect(row).not.toBeNull();

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[2/4]⎯

 FAIL  tests/repair-order-update.test.ts > 维修工更新工单状态（AC-1.5） > AC-1.5.3 维修工更新非自己接的工单被拒且数据不变 @ac AC-1.5.3
AssertionError: expected 'assigned' to be 'processing' // Object.is equality

Expected: "processing"
Received: "assigned"

 ❯ tests/repair-order-update.test.ts:91:26
     89|     const fRow = await repo.findOneBy({ id: f.id });
     90|     expect(fRow).not.toBeNull();
     91|     expect(fRow!.status).toBe('processing');
       |                          ^
     92|     expect(fRow!.assigneeId).toBe('W1');
     93|   });

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[3/4]⎯

 FAIL  tests/repair-order-update.test.ts > 维修工更新工单状态（AC-1.5） > AC-1.5.4 非法状态流转（跳步 / 倒退 / 改已完成的单）被拒且数据不变 @ac AC-1.5.4
AssertionError: expected false to be true // Object.is equality

- Expected
+ Received

- true
+ false

 ❯ tests/repair-order-update.test.ts:108:110
    106|     expect((await app.updateRepairOrderStatus({ workerId: 'W1', orderI…
    107|     expect((await app.updateRepairOrderStatus({ workerId: 'W1', orderI…
    108|     expect((await app.updateRepairOrderStatus({ workerId: 'W1', orderI…
       |                                                                                                              ^
    109|
    110|     const r1 = await app.updateRepairOrderStatus({ workerId: 'W1', ord…

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[4/4]⎯
```

<!-- ev AC-1.5.1 mutation 2026-12-28T14:11 -->
<!-- ev AC-1.5.2 mutation 2026-12-28T14:11 -->
<!-- ev AC-1.5.3 mutation 2026-12-28T14:11 -->
<!-- ev AC-1.5.4 mutation 2026-12-28T14:11 -->

### 变异 4：「不存在就报错」改成静默成功（`if (!existing)` 分支里的 `return { ok: false, code: ORDER_NOT_FOUND_CODE, message: ORDER_NOT_FOUND_MESSAGE }` → `return { ok: true }`）

```text
RUN  v5.1.2 C:/Users/76891/Documents/SD-Training-G03

 ❯ tests/repair-order-update.test.ts (5 tests | 1 failed) 55ms
   ❯ 维修工更新工单状态（AC-1.5） (5)
     ✓ AC-1.5.1 维修工把自己接的已接单工单更新为处理中 @ac AC-1.5.1 31ms
     ✓ AC-1.5.2 维修工把自己处理中的工单更新为已完成 @ac AC-1.5.2 5ms
     ✓ AC-1.5.3 维修工更新非自己接的工单被拒且数据不变 @ac AC-1.5.3 6ms
     ✓ AC-1.5.4 非法状态流转（跳步 / 倒退 / 改已完成的单）被拒且数据不变 @ac AC-1.5.4 5ms
     × AC-1.5.5 维修工更新不存在的工单被拒且库无变化 @ac AC-1.5.5 6ms

 Test Files  1 failed (1)
      Tests  1 failed | 4 passed (5)
   Start at  14:11:53
   Duration  531ms (import 71%, tests 14%, transform 13%, worker 1%)



⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯

 FAIL  tests/repair-order-update.test.ts > 维修工更新工单状态（AC-1.5） > AC-1.5.5 维修工更新不存在的工单被拒且库无变化 @ac AC-1.5.5
AssertionError: expected true to be false // Object.is equality

- Expected
+ Received

- false
+ true

 ❯ tests/repair-order-update.test.ts:144:23
    142|     const result = await app.updateRepairOrderStatus({ workerId: 'W1',…
    143|
    144|     expect(result.ok).toBe(false);
       |                       ^
    145|     if (result.ok) return;
    146|     expect(result.code).toBe('ORDER_NOT_FOUND');

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/1]⎯
```

<!-- ev AC-1.5.5 mutation 2026-12-28T14:11 -->

说明：变异 1 / 2 各自只打红 AC-1.5.3 / AC-1.5.4，分别对应归属守卫与流转守卫；变异 3 的 A3 预判是 AC-1.5.1、AC-1.5.2 变红，实际 AC-1.5.3、AC-1.5.4 也红了——后两条在准备前置数据时用 `updateRepairOrderStatus` 把单推进到 processing / completed，状态没被真正写回导致前置失败，按实际失败列表如实标记 4 条；变异 4 只打红 AC-1.5.5。

恢复：四处变异均已还原为原实现，`pnpm verify` 全绿（9 个测试文件、43 条测试通过）。

> 关于 `ac-coverage` 的 W3：`cancel-policy.test.ts`、`daily-limit.test.ts`、`data-source.test.ts`、`grab-policy.test.ts` 是前几轮已有的单元测试，其红绿证据分别记录在 `docs/iter-03/evidence.md`、`docs/iter-02/evidence.md`、`docs/iter-05/evidence.md`，本轮未重复粘贴，故 W3 再次提示（非阻断）；本轮新增 `update-policy.test.ts` 的红绿证据见本文件上方。
