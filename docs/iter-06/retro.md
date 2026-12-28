# retro.md · 第 6 轮复盘

## 第 6 轮（2026-12-28）

- **卡在哪 / 怎么解**：要把「维修工更新工单状态」做成真实入口，还得把拒绝口径写死——PRD 只给了提示语（「只能更新自己接的工单」「当前状态不允许该操作」「工单不存在」），没给错误码和判定顺序，而且「归属」和「流转」是两个独立守卫，混在一个 `if` 里容易漏判。解法：领域层 `src/domain/update-policy.ts` 抽出 `isAssignee`（`assigneeId === workerId`）与 `canTransitionStatus`（`UPDATE_TRANSITIONS` 仅 `assigned→processing`、`processing→completed` 两条）及三个错误码常量；用例 `src/use-cases/update-repair-order-status.ts` 按「输入校验（INVALID_INPUT）→ 工单存在（ORDER_NOT_FOUND）→ 归属（NOT_ASSIGNEE）→ 状态流转（INVALID_STATUS_TRANSITION）」固定顺序判，通过后 `repo.update(existing.id, { status: nextStatus })` 写回；闸门把 AC-1.5 续编成 5 段（两个正常更新 + 越权 / 非法流转 / 不存在的工单三个异常），验收测试的前置数据全部由 `submitRepairOrder` / `grabRepairOrder` / `updateRepairOrderStatus` 真实产出，不再用实体仓储手工预置状态。（证据：`docs/iter-06/gate.md` A0 续编说明与 A1、`docs/iter-06/evidence.md` 变异 1~4 段）
- **代价**：更新入口只收 `workerId` 没有角色字段，学生身份直接调用不会被拦（PRD §3「只有维修工能更新工单状态」仍测不到）；更新是「查单 → 校验 → 写回」普通更新，不做条件更新互斥，与并发更新 / 撤销 / 抢单同时到达时可能覆盖（PRD §6 未列，本轮 A2 明确不扩）；脏数据（状态不在枚举内或与 `assigneeId` 矛盾）不会提示「数据异常，请人工核查」；没有按维修工筛选的「我接的单」列表；无人接的 `pending` 单按归属守卫拒绝（「只能更新自己接的工单」），没单列 AC。不这么砍，半天 6 的归属校验判据会被角色 / 并发 / 脏数据扩容挤掉。
- **下轮候选**：工单超时（AC-1.4，半天 7）：待受理超过 48 小时无人抢的工单，查询时按当前时间自动标记「已超时」（不做定时任务）；并把前几轮串成端到端全流程回归——提交 → 抢单 → 更新为处理中 → 更新为已完成（以及撤销、超时、越权被拒），验证换台机器 `pnpm verify` 全绿。
