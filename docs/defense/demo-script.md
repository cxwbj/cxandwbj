# 3 分钟演示脚本（demo-script）· 第 3 组

- 组别：第 3 组（陈旭 `cxwbj`、王冰杰 `wbj666cx`）
- 选题：宿舍报修抢单与进度追踪工具
- 演示形态：本地领域服务入口 `createApp(':memory:', { now })`（`src/app.ts`），底层真实 SQLite 内存库，1 张表 `repair_orders`；无 UI、无登录、无 HTTP 接口
- 覆盖范围：6 条验收标准、19 个验收点 —— AC-1.1（1）、AC-1.6（1）、AC-1.3（4）、AC-1.2（4）、AC-1.5（5）、AC-1.4（4）
- 配套材料：`docs/defense/code-map.md`（指认代码用）、`docs/iter-0N/acceptance-record.md`、`docs/defense/group-03-packet.md`（教师前置单）、`docs/defense/git-record.md`（Git 记录与 PR 明细）

> 只演已签字的 6 条 AC，不演计划外内容：没有业务 CLI 子命令（`src/cli.ts` 只初始化/销毁 DataSource）、没有维修工端待抢列表、没有登录/角色表、没有定时任务、超时不落库。

## 0. 上场前 30 秒自检

- [ ] 终端在仓库根目录 `SD-Training-G03`，分支 `main`，`git status --short` 无输出
- [ ] 先跑一遍 `NO_COLOR=1 CI=1 pnpm verify` 预热：12 个测试文件、56 条测试全绿（约 3 秒；其中验收测试 5 个文件 19 条、非功能验证 1 个文件 5 条）
- [ ] 记住三个数：6 条 AC / 19 个验收点 / 5 个用例入口（submit、cancel、grab、update、list）
- [ ] 表 `repair_orders` 共 8 列：id、building、room、description、status、submitterId、submitTime、assigneeId（可空）

## 1. 3 分钟主线（按验收标准走）

| 时间 | 动作 / 命令 | 讲稿（照着说） | 对应 AC |
|---|---|---|---|
| 0:00–0:20 | 不跑命令，指 `code-map.md` 分层图 | 「第 3 组，选题宿舍报修抢单与进度追踪。交付形态是本地领域服务：`createApp(':memory:', { now })` 组装 5 个用例，底层是真实 SQLite 内存库，领域规则在 `domain/`、用例编排在 `use-cases/`。下面按 6 条验收标准走 19 个验收点。」 | — |
| 0:20–0:40 | `NO_COLOR=1 CI=1 pnpm verify` | 「全量 12 个测试文件 56 条全绿：tsc 类型检查 + 更严格的 lint + 单元测试 + 验收测试 + 非功能验证。验收测试 5 个文件正好 19 条，后面逐条对应。」 | 全部 |
| 0:40–0:55 | 指 `src/use-cases/submit-repair-order.ts:39`、`src/domain/daily-limit.ts:5` | 「AC-1.1 与 AC-1.6 提交和限额：第 3 张提交成功，返回新工单 id，入库 `status='pending'`；当日已满 3 张后第 4 张被拒，返回 `DAILY_LIMIT_EXCEEDED` 和提示『今日报修已达上限（每天最多 3 张）』，拒绝发生在写库之前，库里无新增、当日计数仍为 3。」 | AC-1.1、AC-1.6 |
| 0:55–1:15 | 指 `src/domain/cancel-policy.ts:10-11`、`src/use-cases/cancel-repair-order.ts:32` | 「AC-1.3 撤销：守卫只有两条——本人（`submitterId === studentId`）且待受理（`status === 'pending'`）；成功走 `repo.delete` 物理删除，列表不再显示，当日计数是现算的所以自然回退 1、释放一个限额名额。撤销他人的待受理单、或撤销自己已接单的，都返回 `CANCEL_NOT_ALLOWED` 和提示『只能撤销自己待受理的工单』，库里数据不动。」 | AC-1.3.1~AC-1.3.4 |
| 1:15–1:40 | 指 `src/use-cases/grab-repair-order.ts:46-53`（重点 `:48` 与 `:50`） | 「AC-1.2 抢单：并发互斥靠一条条件更新 `UPDATE ... WHERE id = :orderId AND status = 'pending'`，只有 `result.affected === 1` 才算抢到；10 个维修工同时抢同一张单，恰好 1 人成功、其余 9 人返回 `ORDER_ALREADY_TAKEN` 和提示『工单已被抢走』。已接单、处理中、已完成的单在预检 `canGrabOrder` 就被拒；抢到的单 `status='assigned'`、`assigneeId` 绑定该维修工。」 | AC-1.2.1~AC-1.2.4 |
| 1:40–2:05 | 指 `src/use-cases/update-repair-order-status.ts:38-51`、`src/domain/update-policy.ts:1-4` | 「AC-1.5 进度更新：判定顺序固定为 输入校验 → 工单存在 → 归属 → 状态流转。不是接单本人被拒 `NOT_ASSIGNEE`『只能更新自己接的工单』；跳步、倒退、改已完成的单被拒 `INVALID_STATUS_TRANSITION`『当前状态不允许该操作』；工单不存在被拒 `ORDER_NOT_FOUND`『工单不存在』。合法流转只有两条：`assigned→processing`、`processing→completed`。」 | AC-1.5.1~AC-1.5.5 |
| 2:05–2:30 | 指 `src/domain/timeout-policy.ts:5-6`、`src/use-cases/list-repair-orders.ts:16`、`src/app.ts:33-36` | 「AC-1.4 超时：`overdue` 只是列表查询时算出来的返回字段，仅当 `status === 'pending'` 且当前时间距 `submitTime` 满 48 小时才为 true（47h59m 不算、48h 整算）；只在查询时算，不写库、不加列、不做定时任务，超时单仍是 pending、仍可被抢，被抢后 `overdue` 转 false；时钟通过 `createApp` 的 `now` 注入，验收测试用固定时钟卡边界。AC-1.4.4 是端到端回归：提交→撤销→抢单→越权被拒→处理中→已完成。」 | AC-1.4.1~AC-1.4.4 |
| 2:30–3:00 | 收起终端，指 `code-map.md` | 「取舍收尾：这一版砍掉了维修工端待抢列表（只有按提交人查列表）、登录与角色表（身份由调用传入的 id 表示）、超时落库与定时任务（阈值是 `TIMEOUT_HOURS = 48` 常量，没建 config 文件）、状态更新的并发互斥（先查后写，只有抢单做了条件更新）；代价是真正多人上线前要补入口和鉴权。交给下一个人一句话：最容易坏的是 `grab-repair-order.ts:48` 的 `status = 'pending'` 条件和 `:50` 的 `affected === 1`，少任何一处并发抢单就会有多人成功。」 | — |

## 2. 教师抽一条 AC：现场红→绿（4 分）

说明：每轮只在轮末推送一次（如 `f16a3aa iter-07: 完成第 7 轮产物`，验收测试与实现在同一个提交里），仓库没有「只有测试、没有实现」的中间提交；当轮首跑红证据原文在 `docs/iter-NN/evidence.md`。现场按抽验单的「现场三分钟」做：**改坏关键一行 → 单跑该 AC 看红 → 还原 → 再跑看绿**，改哪一行由我们说。

| 抽到的 AC | 单跑命令（仓库根目录） | 改坏这一行（from → to） | 预期变红 | 还原 |
|---|---|---|---|---|
| AC-1.1（前置单建议抽验） | `NO_COLOR=1 CI=1 pnpm exec vitest run tests/repair-order-submit.test.ts -t "AC-1.1 学生"` | `src/use-cases/submit-repair-order.ts:39`：`status: 'pending',` → `status: 'assigned',` | 1 failed：AC-1.1 断言 `created.status === 'pending'` 红 | `git checkout -- src/use-cases/submit-repair-order.ts` |
| AC-1.6 | `NO_COLOR=1 CI=1 pnpm exec vitest run tests/repair-order-submit.test.ts -t "AC-1.6"` | `src/domain/daily-limit.ts:5`：`>= DAILY_ORDER_LIMIT` → `> DAILY_ORDER_LIMIT` | 1 failed：第 4 张被放行（`expected true to be false`） | `git checkout -- src/domain/daily-limit.ts` |
| AC-1.3.x | `NO_COLOR=1 CI=1 pnpm exec vitest run tests/repair-order-cancel.test.ts`（或加 `-t "AC-1.3.1"`） | `src/domain/cancel-policy.ts:11`：`!== 'pending'` → `=== 'pending'` | 3 failed：AC-1.3.1、AC-1.3.3、AC-1.3.4 红 | `git checkout -- src/domain/cancel-policy.ts` |
| AC-1.2.x | `NO_COLOR=1 CI=1 pnpm exec vitest run tests/repair-order-grab.test.ts`（或加 `-t "AC-1.2.2"`） | `src/use-cases/grab-repair-order.ts:50`：`result.affected === 1` → `result.affected >= 0` | 1 failed：AC-1.2.2 红，10 人全成功（`to have a length of 1 but got 10`） | `git checkout -- src/use-cases/grab-repair-order.ts` |
| AC-1.5.x | `NO_COLOR=1 CI=1 pnpm exec vitest run tests/repair-order-update.test.ts`（或加 `-t "AC-1.5.3"`） | `src/use-cases/update-repair-order-status.ts:41`：`if (!isAssignee(existing, workerId))` → `if (false)` | 1 failed：AC-1.5.3 红，越权被放行 | `git checkout -- src/use-cases/update-repair-order-status.ts` |
| AC-1.4.x | `NO_COLOR=1 CI=1 pnpm exec vitest run tests/repair-order-timeout.test.ts`（或加 `-t "AC-1.4.1"`） | `src/domain/timeout-policy.ts:6`：`>= TIMEOUT_MS` → `> TIMEOUT_MS` | 1 failed：AC-1.4.1 红，48h00m 不显示已超时 | `git checkout -- src/domain/timeout-policy.ts` |

同组其他序号的备用改法（都能在对应 `docs/iter-NN/evidence.md` 变异段找到原文）：

- AC-1.4.2 / 1.4.3 / 1.4.4：`src/domain/timeout-policy.ts:5` `if (order.status !== 'pending') return false;` → `if (false) return false;`（3 failed）；或 `src/use-cases/list-repair-orders.ts:16` `overdue: isOverdue(order, now)` → `overdue: false`（打红 AC-1.4.1/1.4.2/1.4.3）
- AC-1.2.1 / 1.2.3：`src/use-cases/grab-repair-order.ts:46` `.set({ status: GRAB_TO_STATUS, assigneeId: workerId })` → `.set({ status: GRAB_TO_STATUS })`（3 failed）
- AC-1.5.1 / 1.5.2：`src/use-cases/update-repair-order-status.ts:51` `{ status: nextStatus }` → `{ status: existing.status }`（4 failed）；AC-1.5.4：`src/domain/update-policy.ts:20` 整行改成 `return true;`；AC-1.5.5：`update-repair-order-status.ts:39` 的 `return { ok: false, code: ORDER_NOT_FOUND_CODE, message: ORDER_NOT_FOUND_MESSAGE };` → `return { ok: true };`
- AC-1.3.2：`src/domain/cancel-policy.ts:10` `if (order.submitterId !== studentId) return false;` → `if (false) return false;`（1 failed）；AC-1.3.1 也可改 `src/use-cases/cancel-repair-order.ts:32` `repo.delete(order.id)` → `repo.update(order.id, { status: 'cancelled' })`（2 failed）

红→绿收尾：还原后先 `git status --short` 确认无改动，再跑一次 `NO_COLOR=1 CI=1 pnpm verify`（12 文件 56 条绿），并确认别把改坏的行 commit 进去。

## 3. 被拒判定与取舍速答（3 分）

| AC | 被拒时返回（code + message） | 判定依据（文件:行） |
|---|---|---|
| AC-1.6 | `DAILY_LIMIT_EXCEEDED` +「今日报修已达上限（每天最多 3 张）」 | `src/domain/daily-limit.ts:5`：当日该学生记录数 `>= 3`；先判限额再写库 |
| AC-1.3.x | `CANCEL_NOT_ALLOWED` +「只能撤销自己待受理的工单」 | `src/domain/cancel-policy.ts:10-11`：非本人或非 `pending` 一律拒；成功才 `repo.delete`（`cancel-repair-order.ts:32`） |
| AC-1.2.x | `ORDER_ALREADY_TAKEN` +「工单已被抢走」；不存在时 `ORDER_NOT_FOUND` +「工单不存在」 | 预检 `src/domain/grab-policy.ts:11` 仅 `pending` 可抢；并发兜底 `src/use-cases/grab-repair-order.ts:48` 条件更新 + `:50` `affected === 1` |
| AC-1.5.x | `NOT_ASSIGNEE` +「只能更新自己接的工单」；`INVALID_STATUS_TRANSITION` +「当前状态不允许该操作」；`ORDER_NOT_FOUND` +「工单不存在」 | 判定顺序：`update-repair-order-status.ts:38`（存在）→ `:41`（归属 `update-policy.ts:15-17`）→ `:44`（流转 `update-policy.ts:1-4, 19-21`） |
| AC-1.4.x | 无被拒场景（超时只是查询返回字段 `overdue`） | `src/domain/timeout-policy.ts:5-6`：仅 `pending` 且 `now - submitTime >= TIMEOUT_MS`（`TIMEOUT_HOURS = 48`）；`list-repair-orders.ts:16` 查询时算、不写库 |

**砍掉了什么、谁受影响（被问「取舍」时）**

- 砍掉：维修工端待抢列表、登录/角色表、超时落库与定时任务、状态更新的并发互斥、配置文件（超时阈值用常量 `TIMEOUT_HOURS = 48`）
- 受影响的人：以后接入真实多用户时，维修工看不到可抢列表、身份需调用方保证、同一工单并发更新状态没有条件更新兜底
- 为什么这么砍：每条 AC 只逼出当前必须做的；没被 AC 逼出来的（列表、角色、定时任务、config）不提前设计

**交给接手人的一句话（被问「哪里最容易坏」时）**

- `src/use-cases/grab-repair-order.ts:48-50`：`status = 'pending'` 条件更新和 `affected === 1` 任何一处被改松，并发抢单就会多人成功（10 并发那条验收测试会红）
- 其次：`src/domain/timeout-policy.ts:5` 的 `status !== 'pending'` 守卫，拆掉会把已接单 / 处理中 / 已完成的旧单也标成已超时

## 4. 附录：指认代码行速查（3 分）

| 主题 | 入口 / 编排 | 领域规则 | 测试 |
|---|---|---|---|
| 提交与限额 | `src/use-cases/submit-repair-order.ts:25-44`（`:39` 初始 `pending`，`:40` 注入时钟写 `submitTime`） | `src/domain/daily-limit.ts:1-14` | `tests/repair-order-submit.test.ts:15,47` |
| 撤销 | `src/use-cases/cancel-repair-order.ts:29-32`（`:32` 物理删除） | `src/domain/cancel-policy.ts:9-13` | `tests/repair-order-cancel.test.ts:16,33,54,82` |
| 并发抢单 | `src/use-cases/grab-repair-order.ts:40-53`（`:48` 条件更新，`:50` `affected === 1`） | `src/domain/grab-policy.ts:1-12` | `tests/repair-order-grab.test.ts:16,32,60,81` |
| 更新状态 | `src/use-cases/update-repair-order-status.ts:37-51` | `src/domain/update-policy.ts:1-21` | `tests/repair-order-update.test.ts:16,40,64,95,135` |
| 超时与端到端 | `src/use-cases/list-repair-orders.ts:16`、`src/app.ts:33-36`（注入时钟 `now`） | `src/domain/timeout-policy.ts:1-7` | `tests/repair-order-timeout.test.ts:20,47,78,109` |

- 实体与表：`src/entities/RepairOrder.ts`（`@Entity('repair_orders')`，8 列）；`src/infra/data-source.ts`（`better-sqlite3`、`synchronize: true`、`dropSchema: false`）
- 输入校验：`src/domain/repair-order.ts`（Zod schema；不合法统一返回 `INVALID_INPUT`，不落库）

## 5. 可能被问到的问题（现场速答）

- **前置单唯一低风险项「陈旭、王冰杰 在 git 里没有匹配到提交」**：`README.md` 组成员写的是 `陈旭（cxwbj）`、`王冰杰（wbj666cx）`，git 提交作者用的是账号代号 `cxwbj`，所以前置单按中文名匹配不到；现场可用 `git log --format="%h %an %s" | head` 核对；两人各轮的 agent 自述在 `agent-notes.md` 按轮署名。
- **有没有界面 / CLI 可点**：没有。PRD 定的交付形态是本地 CLI / 领域服务；当前对外入口是 `src/app.ts` 的 `createApp`（5 个用例函数 + `dataSource` + `close`），`src/cli.ts` 只初始化/销毁 DataSource，演示和验收都通过 `createApp(':memory:', { now })` 跑。
- **超时为什么不做定时任务 / 不改 status**：验收判据只要列表里显示「已超时」，查询时按注入时钟算 `overdue` 即可；不写库就不存在定时任务和脏数据，被抢后自然不再超时。
