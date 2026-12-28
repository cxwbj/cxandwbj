# 迭代 2 · 验收证据（evidence.md）

> 红证据、绿证据与反向验证（变异）记录。失败 / 通过输出均为命令原文，不改写。

### 本轮接缝

- **验收层（闸门 A1 已约定）**：`tests/repair-order-submit.test.ts` → 走 `src/app.ts` 的 `createApp(':memory:')` 用例入口（`submitRepairOrder` / `listRepairOrdersBySubmitter`）。
  - 抓什么：提交报修的返回结果（成功返回新工单 id；被拒返回错误码 `DAILY_LIMIT_EXCEEDED` 与提示语）与库内工单行（状态、归属、提交时间、当日条数）。
  - 漏什么：不覆盖 CLI 参数解析与退出码；不覆盖并发抢单、状态更新、撤销、超时（后续轮次闸门）。
- **单元层**：`tests/unit/daily-limit.test.ts` → `src/domain/daily-limit.ts` 对外承诺的常量与纯函数。
  - 抓什么：每日上限 3 张的边界判断（已提交 2 张放行、已提交 3 张达上限）与本地自然日时间窗 [当日 0 点, 次日 0 点) 及跨月边界。
  - 漏什么：不碰数据库、不覆盖提交用例的入库路径（由验收测试覆盖）。

### AC-1.1 学生提交报修单 · 红

```text
 RUN  v5.1.2 C:/Users/76891/Documents/SD-Training-G03

 ❯ tests/repair-order-submit.test.ts (0 test)

⎯⎯⎯⎯⎯⎯⎯ Failed Suites 1 ⎯⎯⎯⎯⎯⎯⎯

 FAIL  tests/repair-order-submit.test.ts [ tests/repair-order-submit.test.ts ]
Error: Cannot find module '../src/app' imported from C:/Users/76891/Documents/SD-Training-G03/tests/repair-order-submit.test.ts
 ❯ tests/repair-order-submit.test.ts:2:1
      1| import { afterEach, beforeEach, describe, expect, it } from 'vitest';
      2| import { createApp, type App } from '../src/app';
       | ^
      3|
      4| describe('提交报修（AC-1.1 / AC-1.6）', () => {

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/1]⎯


 Test Files  1 failed (1)
      Tests  no tests
   Start at  12:44:39
   Duration  188ms (worker 93%, environment 7%)
```
<!-- ev AC-1.1 red 2026-12-28T12:44 -->

### AC-1.1 学生提交报修单 · 绿

```text
 RUN  v5.1.2 C:/Users/76891/Documents/SD-Training-G03

 ✓ tests/repair-order-submit.test.ts (1 test) 32ms

 Test Files  1 passed (1)
      Tests  1 passed (1)
   Start at  12:44:53
   Duration  508ms (import 74%, transform 16%, tests 9%, worker 1%)
```
<!-- ev AC-1.1 green 2026-12-28T12:44 -->

### unit daily-limit.test.ts · 红

```text
 RUN  v5.1.2 C:/Users/76891/Documents/SD-Training-G03

 ❯ tests/unit/daily-limit.test.ts (0 test)

⎯⎯⎯⎯⎯⎯⎯ Failed Suites 1 ⎯⎯⎯⎯⎯⎯⎯

 FAIL  tests/unit/daily-limit.test.ts [ tests/unit/daily-limit.test.ts ]
Error: Cannot find module '../../src/domain/daily-limit' imported from C:/Users/76891/Documents/SD-Training-G03/tests/unit/daily-limit.test.ts
 ❯ tests/unit/daily-limit.test.ts:2:1
      1| import { describe, expect, it } from 'vitest';
      2| import {
       | ^
      3|   DAILY_LIMIT_MESSAGE,
      4|   DAILY_ORDER_LIMIT,

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/1]⎯


 Test Files  1 failed (1)
      Tests  no tests
   Start at  12:45:03
   Duration  216ms (worker 95%, environment 5%)
```
<!-- ev unit daily-limit.test.ts red 2026-12-28T12:45 -->

### unit daily-limit.test.ts · 绿

```text
 RUN  v5.1.2 C:/Users/76891/Documents/SD-Training-G03

 ✓ tests/unit/daily-limit.test.ts (6 tests) 4ms

 Test Files  1 passed (1)
      Tests  6 passed (6)
   Start at  12:45:10
   Duration  185ms (import 44%, transform 42%, tests 8%, worker 6%)
```
<!-- ev unit daily-limit.test.ts green 2026-12-28T12:45 -->

### AC-1.6 每人每天最多 3 张报修单 · 红

```text
 RUN  v5.1.2 C:/Users/76891/Documents/SD-Training-G03

 ❯ tests/repair-order-submit.test.ts (2 tests | 1 failed) 34ms
   ❯ 提交报修（AC-1.1 / AC-1.6） (2)
     ✓ AC-1.1 学生当日第 3 张报修单提交成功并以待受理状态入库 @ac AC-1.1 27ms
     × AC-1.6 当日已提交 3 张后提交第 4 张被拒且库内无新增 @ac AC-1.6 6ms

⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯

 FAIL  tests/repair-order-submit.test.ts > 提交报修（AC-1.1 / AC-1.6） > AC-1.6 当日已提交 3 张后提交第 4 张被拒且库内无新增 @ac AC-1.6
AssertionError: expected true to be false // Object.is equality

- Expected
+ Received

- false
+ true

 ❯ tests/repair-order-submit.test.ts:55:23
     53|     const result = await app.submitRepairOrder({ submitterId: 'A', bui…
     54|
     55|     expect(result.ok).toBe(false);
       |                       ^
     56|     if (result.ok) return;
     57|     expect(result.code).toBe('DAILY_LIMIT_EXCEEDED');

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/1]⎯


 Test Files  1 failed (1)
      Tests  1 failed | 1 passed (2)
   Start at  12:45:20
   Duration  457ms (import 76%, transform 12%, tests 11%, worker 1%)
```
<!-- ev AC-1.6 red 2026-12-28T12:45 -->

### AC-1.6 每人每天最多 3 张报修单 · 绿（与 AC-1.1 同文件，两条同时通过）

```text
 RUN  v5.1.2 C:/Users/76891/Documents/SD-Training-G03

 ✓ tests/repair-order-submit.test.ts (2 tests) 39ms

 Test Files  1 passed (1)
      Tests  2 passed (2)
   Start at  12:45:30
   Duration  490ms (import 75%, transform 12%, tests 11%, worker 1%)
```
<!-- ev AC-1.6 green 2026-12-28T12:45 -->

### AC-1.6 · 变异 src/domain/daily-limit.ts:5（>= → >）

```text
[1m[30m[46m RUN [49m[39m[22m [36mv5.1.2 [39m[90mC:/Users/76891/Documents/SD-Training-G03[39m

 [31m❯[39m tests/repair-order-submit.test.ts [2m([22m[2m2 tests[22m[2m | [22m[31m1 failed[39m[2m)[22m[32m 38[2mms[22m[39m
   [31m❯[39m 提交报修（AC-1.1 / AC-1.6） [2m(2)[22m
     [32m✓[39m AC-1.1 学生当日第 3 张报修单提交成功并以待受理状态入库 @ac AC-1.1[32m 28[2mms[22m[39m
[31m     [31m×[31m AC-1.6 当日已提交 3 张后提交第 4 张被拒且库内无新增 @ac AC-1.6[39m[32m 9[2mms[22m[39m

[2m Test Files [22m [1m[31m1 failed[39m[22m[90m (1)[39m
[2m      Tests [22m [1m[31m1 failed[39m[22m[2m | [22m[1m[32m1 passed[39m[22m[90m (2)[39m
[2m   Start at [22m 12:45:41
[2m   Duration [22m 485ms[2m (import 77%, tests 11%, transform 11%, worker 1%)[22m



[31m⎯⎯⎯⎯⎯⎯⎯[39m[1m[41m Failed Tests 1 [49m[22m[31m⎯⎯⎯⎯⎯⎯⎯[39m

[41m[1m FAIL [22m[49m tests/repair-order-submit.test.ts[2m > [22m提交报修（AC-1.1 / AC-1.6）[2m > [22mAC-1.6 当日已提交 3 张后提交第 4 张被拒且库内无新增 @ac AC-1.6
[31m[1mAssertionError[22m: expected true to be false // Object.is equality[39m

[32m- Expected[39m
[31m+ Received[39m

[32m- false[39m
[31m+ true[39m

[36m [2m❯[22m tests/repair-order-submit.test.ts:[2m55:23[22m[39m
    [90m 53|[39m     const result = await app.submitRepairOrder({ submitterId: 'A', bui…
    [90m 54|[39m
    [90m 55|[39m     [34mexpect[39m(result[33m.[39mok)[33m.[39m[34mtoBe[39m([35mfalse[39m)[33m;[39m
    [90m   |[39m                       [31m^[39m
    [90m 56|[39m     [35mif[39m (result[33m.[39mok) [35mreturn[39m[33m;[39m
    [90m 57|[39m     [34mexpect[39m(result[33m.[39mcode)[33m.[39m[34mtoBe[39m([32m'DAILY_LIMIT_EXCEEDED'[39m)[33m;[39m

[31m[2m⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/1]⎯[22m[39m
```
<!-- ev AC-1.6 mutation 2026-12-28T04:45 -->

### AC-1.1 · 变异 src/use-cases/submit-repair-order.ts:38（'pending' → 'assigned'）

按闸门 A3：把新建工单时的初始状态 `'pending'` 改成 `'assigned'`，AC-1.1 对 status="pending" 的断言应变红。

```text
 RUN  v5.1.2 C:/Users/76891/Documents/SD-Training-G03

 ❯ tests/repair-order-submit.test.ts (2 tests | 1 failed) 34ms
   ❯ 提交报修（AC-1.1 / AC-1.6） (2)
     × AC-1.1 学生当日第 3 张报修单提交成功并以待受理状态入库 @ac AC-1.1 29ms
     ✓ AC-1.6 当日已提交 3 张后提交第 4 张被拒且库内无新增 @ac AC-1.6 3ms

⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯

 FAIL  tests/repair-order-submit.test.ts > 提交报修（AC-1.1 / AC-1.6） > AC-1.1 学生当日第 3 张报修单提交成功并以待受理状态入库 @ac AC-1.1
AssertionError: expected 'assigned' to be 'pending' // Object.is equality

Expected: "pending"
Received: "assigned"

 ❯ tests/repair-order-submit.test.ts:35:29
     33|     const created = myOrders.find((o) => o.id === result.id);
     34|     expect(created).toBeDefined();
     35|     expect(created!.status).toBe('pending');
       |                             ^
     36|     expect(created!.submitterId).toBe('A');
     37|     expect(created!.building).toBe('1');

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/1]⎯


 Test Files  1 failed (1)
      Tests  1 failed | 1 passed (2)
   Start at  12:45:51
   Duration  433ms (import 75%, transform 12%, tests 11%, worker 2%)
```

已改回 `'pending'` 并复跑确认恢复绿（见下方 verify 绿）。
<!-- ev AC-1.1 mutation 2026-12-28T12:45 -->

> 说明：`tests/unit/data-source.test.ts` 是半天 2 搭骨架时的 DataSource 初始化冒烟测试（建骨架时与 `src/infra/data-source.ts` 一同写入并直接跑通，早于本轮证据流程），没有红证据，ac-coverage 的 W3 警告如实保留。
