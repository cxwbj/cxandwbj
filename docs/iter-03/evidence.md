# 迭代 3 · 验收证据（evidence.md）

> 红证据、绿证据与反向验证（变异）记录。失败 / 通过输出均为命令原文，不改写。

### 本轮接缝

- **验收层（闸门 A1 已约定）**：`tests/repair-order-cancel.test.ts` → 走 `src/app.ts` 的 `createApp(':memory:')` 用例入口（`cancelRepairOrder({ studentId, orderId })`，复用 `submitRepairOrder` / `listRepairOrdersBySubmitter` 与 `app.dataSource` 实体仓储）。
  - 抓什么：撤销的返回结果（成功；被拒返回错误码 `CANCEL_NOT_ALLOWED` 与提示「只能撤销自己待受理的工单」）；工单是否从库中物理删除、被拒时状态与记录是否不变、报修列表是否不再显示、撤销后当日限额名额是否回退。
  - 漏什么：不覆盖 CLI 参数解析与退出码；不覆盖并发抢单、状态更新流转、超时（后续轮次闸门）；不覆盖撤销不存在工单 id 的专门提示（PRD 未约定，不在本轮 A1）。
- **单元层（计划）**：`tests/unit/cancel-policy.test.ts` → `src/domain/cancel-policy.ts` 的撤销判定纯函数。
  - 抓什么：自己的待受理单可撤销；他人单 / 非待受理状态（assigned、processing、completed）一律不可撤销。
  - 漏什么：不碰数据库、不覆盖删除动作本身（由验收测试覆盖）。

### AC-1.3.1 ~ AC-1.3.4 红（首轮，4 条全红）

```text
 RUN  v5.1.2 C:/Users/76891/Documents/SD-Training-G03

 ❯ tests/repair-order-cancel.test.ts (4 tests | 4 failed) 33ms
   ❯ 撤销报修（AC-1.3） (4)
     × AC-1.3.1 学生撤销自己的待受理工单后记录被物理删除且列表不再显示 @ac AC-1.3.1 25ms
     × AC-1.3.2 学生撤销他人的待受理工单被拒且数据不变 @ac AC-1.3.2 4ms
     × AC-1.3.3 学生撤销自己已接单的工单被拒且状态不变 @ac AC-1.3.3 1ms
     × AC-1.3.4 撤销后当日计数回退 1 并释放限额名额 @ac AC-1.3.4 2ms

⎯⎯⎯⎯⎯⎯⎯ Failed Tests 4 ⎯⎯⎯⎯⎯⎯⎯

 FAIL  tests/repair-order-cancel.test.ts > 撤销报修（AC-1.3） > AC-1.3.1 学生撤销自己的待受理工单后记录被物理删除且列表不再显示 @ac AC-1.3.1
TypeError: app.cancelRepairOrder is not a function
 ❯ tests/repair-order-cancel.test.ts:23:30
     21|     if (!first.ok || !second.ok) return;
     22|
     23|     const result = await app.cancelRepairOrder({ studentId: 'A', order…
       |                              ^
     24|
     25|     expect(result.ok).toBe(true);

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/4]⎯

 FAIL  tests/repair-order-cancel.test.ts > 撤销报修（AC-1.3） > AC-1.3.2 学生撤销他人的待受理工单被拒且数据不变 @ac AC-1.3.2
TypeError: app.cancelRepairOrder is not a function
 ❯ tests/repair-order-cancel.test.ts:40:30
     38|     if (!orderA.ok || !orderB.ok) return;
     39|
     40|     const result = await app.cancelRepairOrder({ studentId: 'A', order…
       |                              ^
     41|
     42|     expect(result.ok).toBe(false);

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[2/4]⎯

 FAIL  tests/repair-order-cancel.test.ts > 撤销报修（AC-1.3） > AC-1.3.3 学生撤销自己已接单的工单被拒且状态不变 @ac AC-1.3.3
TypeError: Cannot read properties of undefined (reading 'getRepository')
 ❯ tests/repair-order-cancel.test.ts:55:33
     53|
     54|   it('AC-1.3.3 学生撤销自己已接单的工单被拒且状态不变 @ac AC-1.3.3', async () => {
     55|     const repo = app.dataSource.getRepository(RepairOrder);
       |                                 ^
     56|     const saved = await repo.save(
     57|       repo.create({

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[3/4]⎯

 FAIL  tests/repair-order-cancel.test.ts > 撤销报修（AC-1.3） > AC-1.3.4 撤销后当日计数回退 1 并释放限额名额 @ac AC-1.3.4
TypeError: app.cancelRepairOrder is not a function
 ❯ tests/repair-order-cancel.test.ts:89:31
     87|     if (!first.ok || !second.ok || !third.ok) return;
     88|
     89|     const revoked = await app.cancelRepairOrder({ studentId: 'A', orde…
       |                               ^
     90|     expect(revoked.ok).toBe(true);
     91|

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[4/4]⎯


 Test Files  1 failed (1)
      Tests  4 failed (4)
   Start at  13:28:21
   Duration  412ms (import 80%, tests 12%, transform 7%, worker 1%)
```
<!-- ev AC-1.3.1 red 2026-12-28T13:28 -->
<!-- ev AC-1.3.2 red 2026-12-28T13:28 -->
<!-- ev AC-1.3.3 red 2026-12-28T13:28 -->
<!-- ev AC-1.3.4 red 2026-12-28T13:28 -->

### unit cancel-policy.test.ts · 红

```text
 RUN  v5.1.2 C:/Users/76891/Documents/SD-Training-G03

 ❯ tests/unit/cancel-policy.test.ts (0 test)

⎯⎯⎯⎯⎯⎯⎯ Failed Suites 1 ⎯⎯⎯⎯⎯⎯⎯

 FAIL  tests/unit/cancel-policy.test.ts [ tests/unit/cancel-policy.test.ts ]
Error: Cannot find module '../../src/domain/cancel-policy' imported from C:/Users/76891/Documents/SD-Training-G03/tests/unit/cancel-policy.test.ts
 ❯ tests/unit/cancel-policy.test.ts:2:1
      1| import { describe, expect, it } from 'vitest';
      2| import {
       | ^
      3|   CANCEL_NOT_ALLOWED_CODE,
      4|   CANCEL_NOT_ALLOWED_MESSAGE,

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/1]⎯


 Test Files  1 failed (1)
      Tests  no tests
   Start at  13:31:40
   Duration  184ms (worker 94%, environment 6%)
```
<!-- ev unit cancel-policy.test.ts red 2026-12-28T13:31 -->

### unit cancel-policy.test.ts · 绿

```text
 RUN  v5.1.2 C:/Users/76891/Documents/SD-Training-G03

 ✓ tests/unit/cancel-policy.test.ts (6 tests) 3ms

 Test Files  1 passed (1)
      Tests  6 passed (6)
   Start at  13:31:58
   Duration  195ms (import 45%, transform 43%, worker 7%, tests 6%)
```
<!-- ev unit cancel-policy.test.ts green 2026-12-28T13:31 -->

### AC-1.3.1 ~ AC-1.3.4 绿

```text
 RUN  v5.1.2 C:/Users/76891/Documents/SD-Training-G03

 ✓ tests/repair-order-cancel.test.ts (4 tests) 38ms

 Test Files  1 passed (1)
      Tests  4 passed (4)
   Start at  13:31:59
   Duration  476ms (import 73%, transform 15%, tests 11%, worker 1%)
```
<!-- ev AC-1.3.1 green 2026-12-28T13:31 -->
<!-- ev AC-1.3.2 green 2026-12-28T13:31 -->
<!-- ev AC-1.3.3 green 2026-12-28T13:31 -->
<!-- ev AC-1.3.4 green 2026-12-28T13:31 -->

### 变异 1：状态守卫取反（`src/domain/cancel-policy.ts` 的 `order.status !== 'pending'` → `order.status === 'pending'`）

```text
 RUN  v5.1.2 C:/Users/76891/Documents/SD-Training-G03

 ❯ tests/repair-order-cancel.test.ts (4 tests | 3 failed) 41ms
   ❯ 撤销报修（AC-1.3） (4)
     × AC-1.3.1 学生撤销自己的待受理工单后记录被物理删除且列表不再显示 @ac AC-1.3.1 29ms
     ✓ AC-1.3.2 学生撤销他人的待受理工单被拒且数据不变 @ac AC-1.3.2 4ms
     × AC-1.3.3 学生撤销自己已接单的工单被拒且状态不变 @ac AC-1.3.3 3ms
     × AC-1.3.4 撤销后当日计数回退 1 并释放限额名额 @ac AC-1.3.4 3ms

⎯⎯⎯⎯⎯⎯⎯ Failed Tests 3 ⎯⎯⎯⎯⎯⎯⎯

 FAIL  tests/repair-order-cancel.test.ts > 撤销报修（AC-1.3） > AC-1.3.1 学生撤销自己的待受理工单后记录被物理删除且列表不再显示 @ac AC-1.3.1
AssertionError: expected false to be true // Object.is equality

- Expected
+ Received

- true
+ false

 ❯ tests/repair-order-cancel.test.ts:25:23
     23|     const result = await app.cancelRepairOrder({ studentId: 'A', order…
     24|
     25|     expect(result.ok).toBe(true);
       |                       ^
     26|     const myOrders = await app.listRepairOrdersBySubmitter('A');
     27|     expect(myOrders).toHaveLength(1);

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/3]⎯

 FAIL  tests/repair-order-cancel.test.ts > 撤销报修（AC-1.3） > AC-1.3.3 学生撤销自己已接单的工单被拒且状态不变 @ac AC-1.3.3
AssertionError: expected true to be false // Object.is equality

- Expected
+ Received

- false
+ true

 ❯ tests/repair-order-cancel.test.ts:69:23
     67|     const result = await app.cancelRepairOrder({ studentId: 'A', order…
     68|
     69|     expect(result.ok).toBe(false);
       |                       ^
     70|     if (result.ok) return;
     71|     expect(result.code).toBe('CANCEL_NOT_ALLOWED');

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[2/3]⎯

 FAIL  tests/repair-order-cancel.test.ts > 撤销报修（AC-1.3） > AC-1.3.4 撤销后当日计数回退 1 并释放限额名额 @ac AC-1.3.4
AssertionError: expected false to be true // Object.is equality

- Expected
+ Received

- true
+ false

 ❯ tests/repair-order-cancel.test.ts:90:24
     88|
     89|     const revoked = await app.cancelRepairOrder({ studentId: 'A', orde…
     90|     expect(revoked.ok).toBe(true);
       |                        ^
     91|
     92|     const fourth = await app.submitRepairOrder({ submitterId: 'A', bui…

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[3/3]⎯


 Test Files  1 failed (1)
      Tests  3 failed | 1 passed (4)
   Start at  13:32:15
   Duration  470ms (import 73%, transform 13%, tests 12%, worker 1%)
```
<!-- ev AC-1.3.1 mutation 2026-12-28T13:32 -->
<!-- ev AC-1.3.3 mutation 2026-12-28T13:32 -->
<!-- ev AC-1.3.4 mutation 2026-12-28T13:32 -->

### 变异 2：归属守卫失效（`src/domain/cancel-policy.ts` 的 `if (order.submitterId !== studentId) return false;` → `if (false) return false;`）

```text
 RUN  v5.1.2 C:/Users/76891/Documents/SD-Training-G03

 ❯ tests/repair-order-cancel.test.ts (4 tests | 1 failed) 42ms
   ❯ 撤销报修（AC-1.3） (4)
     ✓ AC-1.3.1 学生撤销自己的待受理工单后记录被物理删除且列表不再显示 @ac AC-1.3.1 27ms
     × AC-1.3.2 学生撤销他人的待受理工单被拒且数据不变 @ac AC-1.3.2 6ms
     ✓ AC-1.3.3 学生撤销自己已接单的工单被拒且状态不变 @ac AC-1.3.3 3ms
     ✓ AC-1.3.4 撤销后当日计数回退 1 并释放限额名额 @ac AC-1.3.4 5ms

⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯

 FAIL  tests/repair-order-cancel.test.ts > 撤销报修（AC-1.3） > AC-1.3.2 学生撤销他人的待受理工单被拒且数据不变 @ac AC-1.3.2
AssertionError: expected true to be false // Object.is equality

- Expected
+ Received

- false
+ true

 ❯ tests/repair-order-cancel.test.ts:42:23
     40|     const result = await app.cancelRepairOrder({ studentId: 'A', order…
     41|
     42|     expect(result.ok).toBe(false);
       |                       ^
     43|     if (result.ok) return;
     44|     expect(result.code).toBe('CANCEL_NOT_ALLOWED');

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/1]⎯


 Test Files  1 failed (1)
      Tests  1 failed | 3 passed (4)
   Start at  13:32:22
   Duration  434ms (import 74%, tests 13%, transform 11%, worker 1%)
```
<!-- ev AC-1.3.2 mutation 2026-12-28T13:32 -->

### 变异 3：物理删除改成软删除（`src/use-cases/cancel-repair-order.ts` 的 `repo.delete(order.id)` → `repo.update(order.id, { status: 'cancelled' })`）

```text
 RUN  v5.1.2 C:/Users/76891/Documents/SD-Training-G03

 ❯ tests/repair-order-cancel.test.ts (4 tests | 2 failed) 44ms
   ❯ 撤销报修（AC-1.3） (4)
     × AC-1.3.1 学生撤销自己的待受理工单后记录被物理删除且列表不再显示 @ac AC-1.3.1 32ms
     ✓ AC-1.3.2 学生撤销他人的待受理工单被拒且数据不变 @ac AC-1.3.2 4ms
     ✓ AC-1.3.3 学生撤销自己已接单的工单被拒且状态不变 @ac AC-1.3.3 2ms
     × AC-1.3.4 撤销后当日计数回退 1 并释放限额名额 @ac AC-1.3.4 5ms

⎯⎯⎯⎯⎯⎯⎯ Failed Tests 2 ⎯⎯⎯⎯⎯⎯⎯

 FAIL  tests/repair-order-cancel.test.ts > 撤销报修（AC-1.3） > AC-1.3.1 学生撤销自己的待受理工单后记录被物理删除且列表不再显示 @ac AC-1.3.1
AssertionError: expected [ RepairOrder{ id: 1, …(6) }, …(1) ] to have a length of 1 but got 2

- Expected
+ Received

- 1
+ 2

 ❯ tests/repair-order-cancel.test.ts:27:22
     25|     expect(result.ok).toBe(true);
     26|     const myOrders = await app.listRepairOrdersBySubmitter('A');
     27|     expect(myOrders).toHaveLength(1);
       |                      ^
     28|     expect(myOrders.map((o) => o.id)).toEqual([first.id]);
     29|     const rows = await app.dataSource.getRepository(RepairOrder).find(…

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/2]⎯

 FAIL  tests/repair-order-cancel.test.ts > 撤销报修（AC-1.3） > AC-1.3.4 撤销后当日计数回退 1 并释放限额名额 @ac AC-1.3.4
AssertionError: expected false to be true // Object.is equality

- Expected
+ Received

- true
+ false

 ❯ tests/repair-order-cancel.test.ts:93:23
     91|
     92|     const fourth = await app.submitRepairOrder({ submitterId: 'A', bui…
     93|     expect(fourth.ok).toBe(true);
       |                       ^
     94|     if (!fourth.ok) return;
     95|

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[2/2]⎯


 Test Files  1 failed (1)
      Tests  2 failed | 2 passed (4)
   Start at  13:32:29
   Duration  471ms (import 74%, tests 13%, transform 12%, worker 1%)
```
<!-- ev AC-1.3.1 mutation 2026-12-28T13:32 -->
<!-- ev AC-1.3.4 mutation 2026-12-28T13:32 -->

恢复：三处变异均已还原为原实现，`pnpm verify` 全绿（5 个测试文件、19 条测试通过）。

> 关于 `ac-coverage` 的 W3：`daily-limit.test.ts` 与 `data-source.test.ts` 是第 2 轮已有的单元测试，其红绿证据记录在 `docs/iter-02/evidence.md`，本轮未重复粘贴，故 W3 再次提示（非阻断）；本轮新增 `cancel-policy.test.ts` 的红绿证据见本文件上方。
