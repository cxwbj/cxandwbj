# 代码导览图（code-map）· 第 3 组

> 答辩「指认代码」用：按验收标准能指出对应文件；逐轮增量补充实体类清单与表结构。

## 1 骨架（半天 2 开工前搭建，全课只做一次）

```text
<项目根>/
├─ package.json              # 四个脚本：check / lint / test / verify
├─ tsconfig.json             # experimentalDecorators 开启；ESNext + Bundler
├─ vitest.config.ts          # environment: node
├─ .gitignore                # node_modules / dist / *.db / *.db-shm / *.db-wal
├─ src/
│  ├─ entities/              # 带装饰器的实体类：表结构唯一真源（迭代 1：RepairOrder.ts；第 5 轮加可空列 assigneeId；第 6 轮无新增字段；第 7 轮无新增字段）
│  ├─ domain/                # 纯业务规则 + Zod 输入 schema；不 import infra
│  │  ├─ daily-limit.ts      #   每日限额判定（第 1 轮）
│  │  ├─ repair-order.ts     #   提交 / 撤销 / 抢单 / 更新状态的 Zod 输入 schema（第 1 轮、第 3 轮加撤销、第 5 轮加抢单、第 6 轮加更新状态）
│  │  ├─ cancel-policy.ts    #   撤销判定 canCancelOrder：归属 + 仅待受理（第 3 轮）
│  │  ├─ grab-policy.ts      #   抢单判定 canGrabOrder：仅 pending 可抢 + ORDER_ALREADY_TAKEN / ORDER_NOT_FOUND 常量（第 5 轮）
│  │  ├─ update-policy.ts    #   更新状态判定：归属 isAssignee + 流转 canTransitionStatus / UPDATE_TRANSITIONS + 错误码常量（第 6 轮）
│  │  └─ timeout-policy.ts   #   超时判定 isOverdue：仅 pending 且距 submitTime 满 TIMEOUT_HOURS = 48 小时（TIMEOUT_MS）（第 7 轮）
│  ├─ use-cases/             # 用例入口：一个业务动作一个函数；验收测试默认打这一层
│  │  ├─ submit-repair-order.ts  # 提交报修（第 1 轮；第 7 轮支持注入时钟 now 写 submitTime 与算当日窗口）
│  │  ├─ list-repair-orders.ts   # 按提交人列报修单（第 1 轮；第 7 轮查询时按注入时钟算出 overdue，不写库）
│  │  ├─ cancel-repair-order.ts  # 撤销报修：校验→查单→判定→物理删除（第 3 轮）
│  │  ├─ grab-repair-order.ts    # 抢单：校验→查单→判定→条件更新 WHERE status='pending'，affected===1 才算抢到（第 5 轮）
│  │  └─ update-repair-order-status.ts  # 更新工单状态：校验→查单→归属→流转→写回 status（第 6 轮）
│  ├─ infra/
│  │  └─ data-source.ts      # createDataSource()：better-sqlite3 + synchronize: true + dropSchema: false
│  ├─ app.ts                 # 领域服务组装入口 createApp(database, options?)：持 DataSource，支持注入时钟 now?: () => Date（默认 () => new Date()），暴露用例函数（submit / cancel / grab / update / list）与 close()
│  └─ cli.ts                 # 本地工具形态入口：初始化 DataSource，调 use-cases（随迭代增量补充）
├─ tests/
│  ├─ *.test.ts              # 验收测试（随迭代按闸门 A1 的「测试」字段建文件）
│  └─ unit/
│     └─ data-source.test.ts # 单元测试：DataSource 初始化冒烟
└─ docs/                     # 过程文档（grill / iter-NN / trace / defense）
```

**分层硬约束**（详见 `templates/项目骨架与数据设计指南.md` §1）：

| 层 | 放什么 | 不许做什么 |
|---|---|---|
| `entities/` | `@Entity()` 实体类，字段决定表结构 | 不写业务判断；不手写 DDL |
| `domain/` | Zod 输入 schema、不碰 IO 的纯规则 | 不 import `infra/`、`use-cases/` |
| `use-cases/` | 编排一个业务动作：校验 → 领域规则 → 经 `infra` 读写 → 返回结果 | 不碰命令行参数 |
| `infra/` | DataSource 组装与配置 | 不写业务判断 |
| `cli.ts` | 入口：初始化 DataSource、调用用例、翻译退出码 | 不写业务规则，不直接拼 SQL |

**DataSource 配置**（`src/infra/data-source.ts`）：`type: 'better-sqlite3'`，`database` 默认 `':memory:'`（验收测试 `createApp(':memory:')` 用内存真库），`entities: [RepairOrder]`，`synchronize: true` 自动建表/加列，`dropSchema: false`；`app.dataSource` 暴露给测试，用于查库断言（如撤销后按 id 查不到记录）。

## 2 实体类清单（逐轮增量，闸门签字后补）

| 迭代 | 实体类 | 表 | 被哪条 AC 逼出来 | 状态 |
|---|---|---|---|---|
| 1（半天 2） | `src/entities/RepairOrder.ts`：id（integer 自增主键）/ building / room / description / status / submitterId / submitTime（varchar，ISO 时间串） | `repair_orders` | AC-1.1、AC-1.6 | 已建，注册进 `createDataSource().entities`，`synchronize()` 自动建表 |
| 2（半天 3，iter-03） | 无新增实体 / 字段（沿用 `RepairOrder`；撤销只做 `repo.delete(order.id)` 物理删除，不加 status 枚举、不设「已撤销」终态） | `repair_orders`（表结构不变） | AC-1.3.1~AC-1.3.4（只删行不改表） | 表结构未变 |
| 3（半天 5，iter-05） | `src/entities/RepairOrder.ts` 新增字段 `assigneeId`：`@Column('varchar', { length: 64, nullable: true })`，待受理时为 `null`，抢单成功后写入接单维修工 id | `repair_orders`（新增可空列 `assigneeId`） | AC-1.2.1~AC-1.2.4（「绑定该维修工」与「状态 / 绑定不变」） | 无唯一约束、无关联删除（不建维修工表，只存 id 字符串）；仅 `grabRepairOrder` 用例可写；`synchronize()` 自动加列 |
| 4（半天 6，iter-06） | 无新增实体 / 字段（沿用 `RepairOrder` 的 `assigneeId` 与既有状态值 `pending` / `assigned` / `processing` / `completed`；更新状态只 `repo.update(existing.id, { status: nextStatus })` 改 status 列） | `repair_orders`（表结构不变） | AC-1.5.1~AC-1.5.5（「status 变为 processing / completed」与「数据不变」） | 表结构未变；仅 `updateRepairOrderStatus` 用例可改 status（且仅限接单维修工本人、仅两条合法流转） |
| 5（半天 7，iter-07） | 无新增实体 / 字段（沿用 `RepairOrder` 的既有字段；「已超时」只是查询时算出的返回字段 `overdue: boolean`，不落库、不加列，status 仍是 `pending` / `assigned` / `processing` / `completed` 四值） | `repair_orders`（表结构不变） | AC-1.4.1~AC-1.4.4（「显示已超时且查询不写库」「被抢后不再显示已超时」） | 表结构未变；超时不写库、不靠定时任务，由 `listRepairOrdersBySubmitter` 查询时按注入时钟计算 `overdue` |

## 3 关键文件说明（按验收标准指认）

| 验收标准 | 入口 / 编排 | 领域规则 | 输入 schema | 测试 |
|---|---|---|---|---|
| AC-1.1、AC-1.6（半天 2，iter-02） | `src/use-cases/submit-repair-order.ts`（`src/app.ts` 的 `submitRepairOrder`） | `src/domain/daily-limit.ts` | `src/domain/repair-order.ts` 的 `submitRepairOrderInputSchema` | `tests/repair-order-submit.test.ts`；`tests/unit/daily-limit.test.ts` |
| AC-1.3.1~AC-1.3.4（半天 3，iter-03） | `src/use-cases/cancel-repair-order.ts`（`src/app.ts` 的 `cancelRepairOrder`）；列表用 `src/use-cases/list-repair-orders.ts` | `src/domain/cancel-policy.ts` 的 `canCancelOrder`（归属 + 仅 `pending`）与 `CANCEL_NOT_ALLOWED` 常量 | `src/domain/repair-order.ts` 的 `cancelRepairOrderInputSchema`（`studentId`、`orderId` 正整数） | `tests/repair-order-cancel.test.ts`；`tests/unit/cancel-policy.test.ts` |
| AC-1.2.1~AC-1.2.4（半天 5，iter-05） | `src/use-cases/grab-repair-order.ts`（`src/app.ts` 的 `grabRepairOrder`）：预检 `canGrabOrder` 后走事务内条件更新 `WHERE id = :orderId AND status = 'pending'`，`result.affected === 1` 才算抢到 | `src/domain/grab-policy.ts` 的 `canGrabOrder`（仅 `pending` 可抢）、`GRAB_FROM_STATUS` / `GRAB_TO_STATUS`、`ORDER_ALREADY_TAKEN` / `ORDER_NOT_FOUND` 常量与提示语 | `src/domain/repair-order.ts` 的 `grabRepairOrderInputSchema`（`workerId`、`orderId` 正整数） | `tests/repair-order-grab.test.ts`；`tests/unit/grab-policy.test.ts` |
| AC-1.5.1~AC-1.5.5（半天 6，iter-06） | `src/use-cases/update-repair-order-status.ts`（`src/app.ts` 的 `updateRepairOrderStatus`）：按「输入校验 → 查单 → 归属 → 状态流转」固定顺序判，通过后 `repo.update(existing.id, { status: nextStatus })` 写回 | `src/domain/update-policy.ts` 的 `isAssignee`（`assigneeId === workerId`）、`canTransitionStatus` / `UPDATE_TRANSITIONS`（仅 `assigned→processing`、`processing→completed`）、`NOT_ASSIGNEE` / `INVALID_STATUS_TRANSITION` / `ORDER_NOT_FOUND` 常量与提示语 | `src/domain/repair-order.ts` 的 `updateRepairOrderStatusInputSchema`（`workerId`、`orderId` 正整数、`nextStatus` 枚举 `pending` / `assigned` / `processing` / `completed`） | `tests/repair-order-update.test.ts`；`tests/unit/update-policy.test.ts` |
| AC-1.4.1~AC-1.4.4（半天 7，iter-07） | `src/use-cases/list-repair-orders.ts`（`src/app.ts` 的 `listRepairOrdersBySubmitter`）：查询时按注入时钟算 `overdue` 返回、不写库；`src/use-cases/submit-repair-order.ts` 用注入时钟写 `submitTime` 与算当日窗口；`src/app.ts` 的 `createApp(database, { now })` 负责时钟注入 | `src/domain/timeout-policy.ts` 的 `isOverdue`（仅 `status === 'pending'` 且 `now - submitTime >= TIMEOUT_MS`）、`TIMEOUT_HOURS = 48`、`TIMEOUT_MS` | 沿用既有 schema（`submitRepairOrderInputSchema` / `grabRepairOrderInputSchema` / `updateRepairOrderStatusInputSchema` / `cancelRepairOrderInputSchema`）；`overdue` 是查询返回字段，不在输入 schema 内 | `tests/repair-order-timeout.test.ts`；`tests/unit/timeout-policy.test.ts` |

> 撤销成功返回 `{ ok: true }`，被拒返回 `{ ok: false, code: 'CANCEL_NOT_ALLOWED', message: '只能撤销自己待受理的工单' }`；当日限额靠 `submit-repair-order.ts` 按库里现存当日记录现算，物理删除后计数自然回退 1。
>
> 抢单成功返回 `{ ok: true }`，被拒返回 `{ ok: false, code: 'ORDER_ALREADY_TAKEN' | 'ORDER_NOT_FOUND' | 'INVALID_INPUT', message }`（`ORDER_ALREADY_TAKEN` →「工单已被抢走」，`ORDER_NOT_FOUND` →「工单不存在」）；并发互斥靠 SQL 条件更新 `WHERE status = 'pending'` + `affected === 1`，10 个同时抢单恰好 1 个成功。
>
> 更新状态成功返回 `{ ok: true }`，被拒返回 `{ ok: false, code: 'NOT_ASSIGNEE' | 'INVALID_STATUS_TRANSITION' | 'ORDER_NOT_FOUND' | 'INVALID_INPUT', message }`（`NOT_ASSIGNEE` →「只能更新自己接的工单」，`INVALID_STATUS_TRANSITION` →「当前状态不允许该操作」，`ORDER_NOT_FOUND` →「工单不存在」）；判定顺序固定为 输入校验 → 工单存在 → 归属 → 状态流转，无人接的 `pending` 单 `assigneeId` 为 null 按归属守卫拒绝；更新是「先查后写」普通更新，不做条件更新互斥。
>
> 超时口径：「已超时」用列表项 `overdue: boolean` 表示，仅 `status === 'pending'` 且 `now - submitTime >= 48h` 时为 true（恰 48h00m 起显示已超时，47h59m 不超）；超时只在查询时按当前时间计算，不写库、不加列、不做定时任务，单子仍是 `pending`、仍可被抢，被抢后 `overdue` 转 false；`submitTime` 非法按未超时处理；阈值常量 `TIMEOUT_HOURS = 48` 放 `src/domain/timeout-policy.ts`（对应 PRD §4.3 的 `config.timeout.hours` 校准点，本轮不新建 config 文件）。
