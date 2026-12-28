# agent-notes · 每人一份

> 放仓库根目录 `agent-notes.md`，**每人一份**（2 人组 = 2 份或 1 个文件里 2 人各一段、都署名）。
> 按轮追加，不覆盖上一轮。这是**个人系数 0.8–1.2 的依据**，也是防"1 人干 1 人签"的第三道约束。
> **写不出"它错在哪"的人，基本没自己跑过**——这三行故意逼出真实参与。

---

## 第 2 轮 · 陈旭

1. **我让 agent 做了什么**：让 pi 用 `/gate 2` 起草迭代 2 的判据闸门（AC-1.1 学生提交报修、AC-1.6 每天最多 3 张）。
2. **它错在哪**：把判据写成了 Web 接口 `POST /api/repair-orders`（201/400）和"已登录"，跟 PRD §8 的本地 CLI / 领域服务、无登录对不上；A3 的变异也改不到会让 AC 变红的逻辑，还顺手把学生审核的 B 区填了。
3. **我怎么发现的**：拿 PRD §8 交付形态逐条对照 `docs/iter-02/gate.md` 的 A1，看到 Then 绑了 HTTP 状态码；再看 A3 发现改的是注释/无关表达式，B 区也不是我们写的，于是改写 A1/A3、重写 B 区后再签字（证据：`docs/iter-02/gate.md:31-47`、`docs/iter-02/gate.md:101-130`）。

---

## 第 2 轮 · 王冰杰

1. **我让 agent 做了什么**：按已签字的 gate.md 先写 AC-1.1 / AC-1.6 的验收测试和每日限额单元测试，看到红后再写实现到绿。
2. **它错在哪**：搭骨架时的 `tests/unit/data-source.test.ts` 直接写完就跑绿，没有先红证据，`ac-coverage` 因此报 W3；AC-1.1 第一次红也只是"找不到入口模块"，不是业务规则不成立。
3. **我怎么发现的**：跑 `node tools/ac-coverage.mjs --iter 2` 看到 `⚠ W3 unit 测试 data-source.test.ts 缺红/绿证据`，翻 `docs/iter-02/evidence.md` 确认该文件是半天 2 建骨架时写的；把 AC-1.1 红 → 实现 → AC-1.6 真业务红（第 4 张被放行）后逐条留证（证据：`docs/iter-02/evidence.md` 底部说明、`tests/repair-order-submit.test.ts:47`）。

---

## 第 3 轮 · 陈旭

1. **我让 agent 做了什么**：我先拍板把 PRD §11 #2 的撤销口径定成「物理删除 + 当日计数减 1」，让 agent 同步回写 PRD §4.1/§4.2/§10/§11 并起草第 3 轮闸门 `docs/iter-03/gate.md`（AC-1.3 续编成 AC-1.3.1~1.3.4）；签字后再让它写 `tests/repair-order-cancel.test.ts` 看红、实现 `cancelRepairOrder` 到绿并跑 3 处变异。
2. **它错在哪**：起草闸门时顺手把 B 区也预填成了占位（`#### B-AC-1.3.1（待学生填写）` 和三条「已核对，无改动（时间待填）」），等于 AI 替学生写审核痕迹；A3 变异 1 只预判了 AC-1.3.1 / 1.3.3 变红，实际跑出来 AC-1.3.4 也一起红（撤销被拒导致计数回退不了）。
3. **我怎么发现的**：对照模板「B 区由学生逐条批注、AI 不许填」把 B 区清成格式提示，自己逐条核对、填 B1/B2 后再 `approve.mjs 3 --by 陈旭` 签字（`h:de4aa88152b3e684`）；跑变异 1 看到 3 条失败，回头在 `docs/iter-03/evidence.md` 的变异 1 段落如实标了 AC-1.3.1/1.3.3/1.3.4，没按 A3 的预判只标两条（证据：`docs/iter-03/gate.md:134-148`、`docs/iter-03/gate.md:179`、`docs/iter-03/evidence.md` 变异 1 段）。

---

## 第 3 轮 · 王冰杰

1. **我让 agent 做了什么**：按签字的 AC-1.3.1~1.3.4 写撤销判定单元测试 `tests/unit/cancel-policy.test.ts`（自己的待受理可撤；他人单 / assigned / processing / completed 不可撤）和验收测试 `tests/repair-order-cancel.test.ts`，先红后绿；再按 A3 做 3 处变异、还原后重跑 `pnpm verify`。
2. **它错在哪**：`pnpm verify` 全绿后它以为 `ac-coverage` 也就全绿了，结果 W3 仍报 `daily-limit.test.ts`、`data-source.test.ts` 缺红/绿证据——那是第 2 轮的旧 unit 文件，本轮没重复粘贴，差点被当成"本轮证据缺失"去补；另外变异 3（`repo.delete` 改软删除）里 AC-1.3.4 红在「补交第 4 张被拒」（`tests/repair-order-cancel.test.ts:93`），不是直接断言计数，不逐条看输出会误以为 AC-1.3.4 没变红。
3. **我怎么发现的**：跑 `node tools/ac-coverage.mjs --iter 3` 看到 W2/W3 的提示，翻 `docs/iter-02/evidence.md` 确认旧文件已有证据，在 `docs/iter-03/evidence.md` 末尾写明原因；逐条看变异输出（`docs/iter-03/evidence.md` 变异 1~3 段），确认每条 AC 至少被一处变异打红后才提交（证据：`docs/iter-03/evidence.md` 底部说明、`tests/unit/cancel-policy.test.ts:14`）。

---

## 第 5 轮 · 陈旭

1. **我让 agent 做了什么**：让 agent 起草第 5 轮闸门 `docs/iter-05/gate.md`（AC-1.2 续编成 AC-1.2.1~1.2.4：正常抢单 / 10 人并发 / 后到者被拒 / 非待受理被拒）；我在 PowerShell 跑 `node tools/approve.mjs 5 --by 陈旭` 被「B 区未审完」拦下后，逐条核对补填 B 区再签字（`h:17ede5d39705bb75`）。
2. **它错在哪**：A3 只写了 3 条变异，其中变异 1（去掉条件更新的 `status = :pending`）和变异 2（`affected === 1` 放宽成 `>= 0`）都只作用在 SQL 条件更新上，而 AC-1.2.3 / AC-1.2.4 的顺序拒绝在 `canGrabOrder` 预检就返回了——跑出来只有 AC-1.2.2 变红，AC-1.2.4 一条变异都没打红，A3 的覆盖面不够。
3. **我怎么发现的**：逐条看变异输出的失败列表（变异 1 / 2 只有 1 failed，都是 AC-1.2.2），确认 AC-1.2.4 没被打红后补了变异 4（把 `canGrabOrder` 改成恒 true + 条件更新只按 id）才让 AC-1.2.2 / 1.2.3 / 1.2.4 一起变红，并在 evidence.md 里写明原因（证据：`docs/iter-05/gate.md:112-114`、`docs/iter-05/evidence.md` 变异 1~4 段）。

---

## 第 5 轮 · 王冰杰

1. **我让 agent 做了什么**：按签字的 AC-1.2.1~1.2.4 先写抢单判定单元测试 `tests/unit/grab-policy.test.ts` 和验收测试 `tests/repair-order-grab.test.ts`，先红后绿；再写 `src/domain/grab-policy.ts` 与 `src/use-cases/grab-repair-order.ts`（条件更新落库），跑 4 处变异并还原后重跑 `pnpm verify`。
2. **它错在哪**：`pnpm verify` 全绿后跑 `node tools/ac-coverage.mjs --iter 5` 仍报 W3 提示 `cancel-policy.test.ts`、`daily-limit.test.ts`、`data-source.test.ts` 缺红/绿证据，差点被当成"本轮证据缺失"去补；另外单元测试的"红"只是 `Cannot find module '../../src/domain/grab-policy'`（缺文件），不是业务规则不成立。
3. **我怎么发现的**：跑 `ac-coverage --iter 5` 看 W3 名单，翻 `docs/iter-02/evidence.md`、`docs/iter-03/evidence.md` 确认是前几轮的旧 unit 文件，在 `docs/iter-05/evidence.md` 末尾写明原因；单元测试留了模块缺失红 → 实现后 5 条绿两次输出，验收测试红绿与变异输出逐条核对（证据：`docs/iter-05/evidence.md` 底部说明、`tests/unit/grab-policy.test.ts:15`）。

---

## 第 6 轮 · 陈旭

1. **我让 agent 做了什么**：让 agent 起草第 6 轮闸门 `docs/iter-06/gate.md`（AC-1.5 续编成 AC-1.5.1~1.5.5：两个正常更新 + 越权 / 非法流转 / 不存在的工单三个异常）；我逐条核对五条确认无改动后在 B 区填好并签字（`h:c183d99abb0b39db`）；签字后让它按 TDD 先写验收测试和单元测试看红，再写 `src/domain/update-policy.ts` 与 `src/use-cases/update-repair-order-status.ts` 到绿，并做 4 处变异。
2. **它错在哪**：A 区自己定了一套 PRD 没写死的口径——自造 `NOT_ASSIGNEE` / `INVALID_STATUS_TRANSITION` 两个业务错误码、「存在 → 归属 → 流转」的判定顺序、无人接的 `pending` 单按「非自己接的单」拒绝；A3 变异 3（状态写回改成 `{ status: existing.status }`）只预判 AC-1.5.1 / 1.5.2 变红，实际跑出来 AC-1.5.3 / 1.5.4 也红了（这两条准备前置数据时用 `updateRepairOrderStatus` 把单推进到 processing / completed，状态没写回导致前置失败）。
3. **我怎么发现的**：把 A1 每条 Then 的提示语与 PRD §3 权限矩阵、§4.2 异常表（更新 id 不存在 / 非法状态流转）、§10 术语表逐字对照后，在 B2 里把这套口径记为「AI 最可能脑补的一处」并要求提示语逐字一致，签字哈希校验通过；跑变异 3 看到 `4 failed | 1 passed`，按实际失败列表在 evidence.md 如实标了 AC-1.5.1~1.5.4 四条 mutation 并写明原因（证据：`docs/iter-06/gate.md:161-164`、`docs/iter-06/gate.md:195`、`docs/iter-06/evidence.md` 变异 3 段）。

---

## 第 6 轮 · 王冰杰

1. **我让 agent 做了什么**：按签字的 AC-1.5.1~1.5.5 先写单元测试 `tests/unit/update-policy.test.ts`（归属 `isAssignee`、合法 / 非法流转 `canTransitionStatus`、错误码与提示语常量）和验收测试 `tests/repair-order-update.test.ts`，先红后绿；再用脚本 `run-mutation.mjs` 依次做 4 处变异（每处自动还原并打印 `restored: true`），还原后重跑 `pnpm verify`。
2. **它错在哪**：单元测试的「红」只是 `Cannot find module '../../src/domain/update-policy'`（缺文件），不是业务规则不成立；变异 1 / 2 各只打红 1 条 AC（AC-1.5.3 / AC-1.5.4），而变异 3 连带打红 4 条——验收测试准备前置数据时直接调被测入口，把「写回坏掉」的故障放大到了别的用例里，只看单条失败不看原因会以为归属 / 流转断言也错在写回上。
3. **我怎么发现的**：逐条看 4 份变异输出（`1 failed | 4 passed`、`1 failed | 4 passed`、`4 failed | 1 passed`、`1 failed | 4 passed`），确认 5 条 AC 每条至少被一处变异打红（AC-1.5.1 / 1.5.2 只靠变异 3），与 A3 预判不一致处按实际标注并在 evidence.md 说明段写明；再跑 `ac-coverage --iter 6` 看到 W2 / W3 名单里多了上一轮新增的 `grab-policy.test.ts`，确认全是旧 unit 文件后在 evidence.md 末尾补脚注（证据：`docs/iter-06/evidence.md` 变异 1~4 段与底部说明、`tests/unit/update-policy.test.ts:14`）。

---

## 第 7 轮 · 陈旭

1. **我让 agent 做了什么**：让 agent 起草第 7 轮闸门 `docs/iter-07/gate.md`（AC-1.4 续编成 AC-1.4.1~1.4.4：47h59m/48h 边界且不写库、超时单仍可被抢并走完处理中→已完成、非待受理旧单不超时带对照、端到端全流程回归）；我把 B 区内容核对后确认无改动，让它填 B 区并跑 `node tools/approve.mjs 7 --by 陈旭` 签字（`h:21b37abc2acfc993`）；签字后按 TDD 先写验收测试看红，再写单元测试和实现到绿，并做 4 处变异。
2. **它错在哪**：A 区自造了一套 PRD 没写死的口径——列表项加 `overdue: boolean` 字段、边界定成「≥ 48 小时」（恰 48h00m 起超时，47h59m 不超时）、限定只有 `status === 'pending'` 才可能超时、给 `createApp` 加可注入时钟 `now?: () => Date`、把阈值落成常量 `TIMEOUT_HOURS = 48` 而不新建 config 文件；而且验收测试首轮 4 条全红里，AC-1.4.4 不是超时标记失败，而是先在 `submitTime` 处红——`createApp` 还没接注入时钟，`submitRepairOrder` 仍写真实时间（`06:31:48Z` 而非 T0 `02:00:00Z`）。
3. **我怎么发现的**：把 A1 每条 Then 与 PRD §4.2 异常表、§4.3 48 小时（暂定）、§7 时间（47h59m 仍待受理、48h 起显示已超时，可注入时钟测）、§10 术语表「已超时」（不是写库终态、不是定时任务改的）逐条对照后，在 B2 里把这套口径记为「AI 最可能脑补的一处」，并确认 A2 写明了不新建 config、不写库、不做定时任务、脏数据评估后仍不做这几处取舍，签字哈希校验通过；跑验收测试看到 4 failed，逐条看失败原因后把「前三条 `overdue` 为 undefined、第四条 `submitTime` 是真实时间」如实写进 evidence.md 红段说明（证据：`docs/iter-07/gate.md:150-153`、`docs/iter-07/gate.md:184`、`docs/iter-07/evidence.md` 首红段说明）。

---

## 第 7 轮 · 王冰杰

1. **我让 agent 做了什么**：按签字的 AC-1.4.1~1.4.4 先写单元测试 `tests/unit/timeout-policy.test.ts`（`TIMEOUT_HOURS` / `TIMEOUT_MS`、47h59m false / 48h 整 true、非 pending 即使 72h 也 false、非法 `submitTime` 按未超时）和验收测试 `tests/repair-order-timeout.test.ts`，先红后绿（验收首轮 4 条全红，单元测试先报 `Cannot find module '../../src/domain/timeout-policy'`）；再写 `src/domain/timeout-policy.ts`，改 `list-repair-orders.ts`（查询时算 `overdue`）、`submit-repair-order.ts`（用注入时钟）与 `app.ts`（`createApp(database, { now })`），用 `run-mutation-timeout.mjs` 做 4 处变异、每处自动还原 `restored: true` 后重跑 `pnpm verify`。
2. **它错在哪**：4 处变异结果虽都与 A3 预判一致，但变异 3（`overdue: false`）和变异 4（`now` 改成 `new Date()`）都打红 AC-1.4.1 / 1.4.2 / 1.4.3 却都没打红 AC-1.4.4——因为 AC-1.4.4 只断言 `overdue=false`，恒 false 或真实时间（距离 T0 约 4.5 小时 < 48h）算出来恰好也是 false，不是这条断言失效；另外 `ac-coverage --iter 7` 的 W3 名单里多了上一轮新增的 `update-policy.test.ts`，而 `data-source.test.ts` 在 iter-02 建骨架时就写明是直接跑通、没有红证据。
3. **我怎么发现的**：逐条看 4 份变异输出（`1 failed | 3 passed`、`3 failed | 1 passed` ×3），确认 4 条 AC 每条至少被一处变异打红（AC-1.4.4 由变异 2 打红），并在 evidence.md 说明段写明变异 3 / 4 为何没打红 AC-1.4.4；跑 `node tools/ac-coverage.mjs --iter 7` 看 4 条 AC 全绿、W2/W3 全是旧 unit 文件，翻 `docs/iter-02~06/evidence.md` 核对各自证据位置后在 evidence.md 末尾补脚注（含 `data-source.test.ts` 见 iter-02 末尾说明）（证据：`docs/iter-07/evidence.md` 变异 1~4 段与底部脚注、`tests/unit/timeout-policy.test.ts:6`）。

---

## 示例（照着写，别抄）

```
## 第 2 轮 · 张三
1. 我让 agent 按 AC-2.1 写"重复提交返回 409"的 handler 和测试。
2. 它把 409 写成了 400，且没写幂等键校验。
3. 我跑 ac-coverage 时 C3 那条一直红，打开 tests/submit.test.ts:34 才发现断言写的是 400，回头看 gate A1 才知道该是 409。
```

---

## 三条禁忌

1. **不写"AI 很好用 / 帮我写完了"**——没有信息量。
2. **不写别人的错**——只写自己这轮实际遇到的。
3. **不空着**——空着比写错更糟：前置单会标红"自述记录只有 1 份"。

## 教师怎么用

- 与 `docs/trace/iter-N.jsonl` 交叉看：自述说"它错了"但轨迹里零纠偏 → 答辩现场问。
- 只有一人交 → 个人系数向 0.8 靠；另一人虽非主力但写有具体纠偏 → 可上浮到 1.1–1.2。
