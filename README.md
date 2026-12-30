# SD-Training-G03 · 宿舍报修抢单与进度追踪

> 软件开发项目实训 · 第 3 组：陈旭（`cxwbj`）、王冰杰（`wbj666cx`）
> 仓库：`cxwbj/cxandwbj`（公开）｜需求、过程证据、代码与测试都在仓库内，本地可离线复现

**一句话**：面向学生宿舍场景的报修抢单与进度追踪工具——学生提交报修，维修工并发抢单，维修工更新工单状态，学生可撤销自己「待受理」的工单，待受理超过 48 小时在查询列表时显示「已超时」。

## 1. 项目速览

| 项 | 内容 |
|---|---|
| 交付形态 | 本地领域服务入口 `createApp(database = ':memory:', options?: { now?: () => Date })`（`src/app.ts`）；无 UI、无 HTTP、无登录；底层真实 SQLite（better-sqlite3）+ TypeORM |
| 技术栈 | TypeScript · TypeORM · better-sqlite3 · Zod · Vitest · pnpm |
| 数据模型 | 1 张表 `repair_orders`（8 列：id / building / room / description / status / submitterId / submitTime / assigneeId 可空） |
| 验收范围 | PRD 6 条验收标准（AC-1.1 ~ AC-1.6）→ **19 个可执行验收点**，分 5 轮交付（`iter-02`、`iter-03`、`iter-05`、`iter-06`、`iter-07`） |
| 代码与测试 | `src/` 15 个 TS 文件 / 405 行；`tests/` 12 个测试文件 / 56 条测试（验收 19 + 单元 32 + 非功能 5） |
| 当前验证 | `pnpm verify` **12 个测试文件、56 条测试全绿**；`gate-check`、`plan-check`、五轮 `ac-coverage`、五轮反溯 `--check` 全部通过 |

## 2. 快速开始与复现

环境：Node.js + pnpm（无需数据库服务；本仓库最后在 Node v26.15.1 / pnpm 12.31.0 实测通过）。

```bash
pnpm install
NO_COLOR=1 CI=1 pnpm verify
```

预期输出（与实际一致）：

```text
Test Files  12 passed (12)
     Tests  56 passed (56)
```

其它可复现核对：

| 命令 | 预期 |
|---|---|
| `node tools/gate-check.mjs` | 五轮闸门已批准（iter-02/03/05/06/07，批准人 陈旭），`✅ 通过` |
| `node tools/plan-check.mjs` | PRD 6 条 ↔ 计划一致，`✅ 通过` |
| `node tools/ac-coverage.mjs --iter 7` | AC-1.4 的 4 条全过（其余轮次同理；W2/W3 为旧 unit 文件的非阻断提示） |
| `node tools/trace-status.mjs --iter 7` | 轨迹统计正常、哈希链完整 |
| `node tools/backtrace.mjs --iter 7 --check` | 反溯机械比对通过（五轮相同） |

> 单条 AC 的「改坏一行 → 单跑看红 → 还原看绿」现场演示命令见 [`docs/defense/demo-script.md`](docs/defense/demo-script.md) §2。

## 3. 代码入口与分层

`src/app.ts` 的 `createApp(':memory:', { now })` 组装 5 个用例，暴露 `dataSource`、5 个用例函数与 `close()`；`now` 为可注入时钟（默认 `() => new Date()`），用于跨天计数与 48 小时边界测试。

| 层 | 位置 | 职责 |
|---|---|---|
| 实体 | `src/entities/RepairOrder.ts` | `@Entity('repair_orders')` 8 列，表结构唯一真源 |
| 领域规则 | `src/domain/` | 纯规则 + Zod schema：`daily-limit`、`cancel-policy`、`grab-policy`、`update-policy`、`timeout-policy`、`repair-order` |
| 用例编排 | `src/use-cases/` | `submit-repair-order`、`cancel-repair-order`、`grab-repair-order`、`update-repair-order-status`、`list-repair-orders` |
| 基础设施 | `src/infra/data-source.ts` | better-sqlite3 + TypeORM `synchronize: true` |
| 入口 | `src/app.ts`、`src/cli.ts` | 领域服务组装入口；`cli.ts` 只初始化/销毁 DataSource（无业务 CLI 子命令） |

完整目录分层、分层硬约束与逐轮实体清单见 [`docs/defense/code-map.md`](docs/defense/code-map.md)。

## 4. 验收标准 ↔ 实现 ↔ 测试 ↔ 证据

| AC（PRD §6） | 轮次（分支 / PR） | 验收点 | 实现 | 验收测试（带 `@ac` 标签） | 过程证据 |
|---|---|---|---|---|---|
| AC-1.1 学生提交报修单（正常） | iter-02（PR #1） | 1 | `src/use-cases/submit-repair-order.ts` | `tests/repair-order-submit.test.ts:15` | `docs/iter-02/` |
| AC-1.6 每人每天最多 3 张（边界） | iter-02（PR #1） | 1 | `src/domain/daily-limit.ts` + `submit-repair-order.ts` | `tests/repair-order-submit.test.ts:47` | `docs/iter-02/` |
| AC-1.3 学生撤销待受理工单（正常） | iter-03（PR #2） | AC-1.3.1 ~ 1.3.4（4） | `src/domain/cancel-policy.ts` + `src/use-cases/cancel-repair-order.ts` | `tests/repair-order-cancel.test.ts:16,33,54,82` | `docs/iter-03/` |
| AC-1.2 维修工抢单（并发边界） | iter-05（PR #3） | AC-1.2.1 ~ 1.2.4（4） | `src/domain/grab-policy.ts` + `src/use-cases/grab-repair-order.ts` | `tests/repair-order-grab.test.ts:16,32,60,81` | `docs/iter-05/` |
| AC-1.5 维修工更新非自己接的工单（异常） | iter-06（PR #4） | AC-1.5.1 ~ 1.5.5（5） | `src/domain/update-policy.ts` + `src/use-cases/update-repair-order-status.ts` | `tests/repair-order-update.test.ts:16,40,64,95,135` | `docs/iter-06/` |
| AC-1.4 工单超时判断（边界）+ 端到端回归 | iter-07（PR #5） | AC-1.4.1 ~ 1.4.4（4） | `src/domain/timeout-policy.ts` + `src/use-cases/list-repair-orders.ts` + `src/app.ts` | `tests/repair-order-timeout.test.ts:20,47,78,109` | `docs/iter-07/` |
| PRD §7 非功能（响应 / 1000 条 / 重启持久化 / 跨天 / 隔离） | 2026-12-30 补测（PR #9） | 5 条（不带 `@ac`） | 既有实现（未改 `src/`） | `tests/nonfunctional.test.ts`（5 条） | [`docs/非功能验证.md`](docs/非功能验证.md) |

- 合计：**6 条 AC / 19 个验收点**；19 条验收测试均带 `@ac AC-1.x.y`（`grep -rn "@ac" tests/repair-order-*.test.ts` 可核对）。
- 单元测试 6 文件 32 条（`tests/unit/`）；非功能测试 1 文件 5 条；合计 12 文件 56 条。
- 每轮的验收测试、实现与产物在同一个提交里（没有「只有测试、没有实现」的中间提交）；当轮红→绿原文在 `docs/iter-NN/evidence.md`。
- 历史快照说明：`docs/iter-07/evidence.md` 中的「11 文件 51 条」是 12-28 迭代-07 当时的全量结果；12-30 补 1 文件 5 条非功能测试后为「12 文件 56 条」。

## 5. 过程交付物与证据索引

| 类别 | 位置 | 状态 / 要点 |
|---|---|---|
| 选题说明 | [`docs/选题说明.md`](docs/选题说明.md) | 范围、不做 + 代价、假设与待证实 |
| 盘问记录 | [`docs/grill/`](docs/grill/_sessions.md)（`_sessions.md` + topic 8 轮 + needs 11 轮） | 终判均「通过」；含被推翻的假设（超时定时任务 → 查询时计算）与未决（报修现状待调研、阈值为暂定） |
| PRD | [`docs/需求文档.md`](docs/需求文档.md)（v0.2） | 6 条 AC；§9「砍掉的 + 代价」；§7 非功能；§11 开放问题 |
| 整体迭代计划 | [`docs/整体迭代计划.md`](docs/整体迭代计划.md) | 5 轮纵切片（半天 2/3/5/6/7）与每轮 AC |
| 五轮闸门 | `docs/iter-{02,03,05,06,07}/gate.md` | 每轮 A 区 AI 起草、B 区学生批注、`gate-approval` 学生签字（五轮 by 陈旭，时间见文件尾） |
| 红→绿与变异证据 | `docs/iter-NN/evidence.md` | 每轮红/绿原文 + 变异：iter-02 2 处、iter-03 3 处、iter-05 4 处、iter-06 4 处、iter-07 4 处（共 17 处，均已还原后复跑全绿） |
| 验收记录 | `docs/iter-NN/acceptance-record.md` | 19 行对应 19 个验收点，证据栏指向测试与 evidence；**判定 / 验收员栏为空**（组间互验未开展，见 §6） |
| 抽验单 | `docs/iter-NN/spot-check-*.md` | 5 份机器抽验单，前置核验均 ✓（现场三分钟待答辩） |
| 复盘 | `docs/iter-NN/retro.md` | 5 份，每份「卡在哪 / 代价 / 下轮候选」 |
| 互验记录 | `docs/iter-NN/peer-review.md` | 五轮均如实记「未开展」，未补造验收组 / 对抗条目 / 签字 |
| 反溯 | [`docs/反溯说明.md`](docs/反溯说明.md) + `docs/iter-NN/backtrace/` | 19 条 AC 逐子句 GWT 对照一致；`--check` 五轮 2/2、4/4、4/4、5/5、4/4 |
| 非功能验证 | [`docs/非功能验证.md`](docs/非功能验证.md) + `tests/nonfunctional.test.ts` | 5 条全绿 + 3 处「改坏→看红→还原」反向验证 |
| coding 轨迹 | `docs/trace/iter-{02,03,05,06,07}.jsonl` | 哈希链完整（`node tools/trace-status.mjs`）；每轮含红 / 绿 / 变异 / 验证记录 |
| 个人自述 | [`agent-notes.md`](agent-notes.md) | 陈旭、王冰杰各 5 轮，每轮三行（做了什么 / 错在哪 / 怎么发现） |
| 答辩材料 | `docs/defense/`：`demo-script.md`、`code-map.md`、`group-03-packet.md` | 3 分钟演示脚本、代码导览图、答辩前置单（机器生成；1 处低风险已解释：git 作者为 `cxwbj`） |
| Git 记录 | [`docs/defense/git-record.md`](docs/defense/git-record.md) | PR #1–#10 人工 Merge（不 squash）、五轮分支内提交与复现命令 |

## 6. 如实声明（边界与未做项）

- **没有配置 CI**：仓库无 `.github/`、无 GitHub Actions workflow，`main` 未设分支保护。实际执行的闸门是：本地 `.git/hooks/pre-commit` 跑 `tools/gate-check.mjs` + `tools/plan-check.mjs`，每轮人工跑 `pnpm verify` 与 `node tools/ac-coverage.mjs`；PR #1–#10 均由本组人工点 Merge（不 squash、不 rebase）。早期有直接推 main 的初始化提交；明细见 [`docs/defense/git-record.md`](docs/defense/git-record.md) §5。
- **组间互验（B4）五轮均未开展**：五份 `docs/iter-NN/peer-review.md` 如实记为「未开展」；`acceptance-record.md` 的「判定 / 验收员」栏因此留空，未由本组代签；若后续课堂安排互验，应由另一组验收员填写并签字。
- **PRD §3 权限矩阵中的角色拦截未做**：入口只收 `workerId` / `submitterId`，没有角色字段；已实现的是「按调用者 id 被拒」（AC-1.3.2 / 1.3.3 / 1.5.3）与列表按提交人隔离（§7 安全）。边界见 [`docs/非功能验证.md`](docs/非功能验证.md)。
- **有意砍掉的（代价见各轮 `retro.md`）**：维修工端待抢列表、登录 / 角色表、超时落库与定时任务、状态更新的并发互斥、config 文件（`TIMEOUT_HOURS = 48` 为常量）、业务 CLI 子命令、UI / HTTP。
- **PRD §11 开放问题 #1 未调研**：宿舍报修现状为合理猜测（PRD §1、选题说明 §7 已标「待证实」），不影响代码与验收。
- **阈值均为暂定值**：每人每天 3 张、48 小时、10 人并发（PRD §4.3 / §11）。
- **报告 docx 不入库**：实训报告含个人信息，由学生本人在学习通提交；仓库只放代码与过程文档。
- **文档元数据说明**：`docs/选题说明.md` 与 `docs/需求文档.md` §0 的状态行保留了起草时的「待组员审核」字样，PRD §6 各 AC 的「测试：待填」也是开题模板留空；实际基线为 PRD v0.2 与五轮已签字闸门 A1 的测试映射（本 README §4，`node tools/plan-check.mjs` 通过）。

## 7. 给 AI / 人工审查者的阅读顺序

完整版见 [`docs/审查导览.md`](docs/审查导览.md)（含评分维度 ↔ 证据对照与常见疑问）。最短路径：

1. 按本 README §2 跑 `NO_COLOR=1 CI=1 pnpm verify` → 12 文件 56 条全绿；
2. 读 `docs/需求文档.md` §6 与 `docs/整体迭代计划.md` → 6 条 AC、5 轮排期；
3. 任选一轮 `docs/iter-NN/`：`gate.md`（判据与签字）→ `evidence.md`（红→绿 + 变异）→ `acceptance-record.md` → `retro.md` → `backtrace/` → `peer-review.md`；
4. 读 `agent-notes.md`（两人自述）、`docs/反溯说明.md`、`docs/非功能验证.md`、`docs/defense/`；
5. 对照 [`docs/defense/git-record.md`](docs/defense/git-record.md) 与 `git log` 核对 PR 与提交。
