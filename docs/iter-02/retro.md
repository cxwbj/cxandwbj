# retro.md · 第 2 轮复盘

## 第 2 轮（2026-12-28）

- **卡在哪 / 怎么解**：pi 起草的 `docs/iter-02/gate.md` 把 AC-1.1 / AC-1.6 写成 Web 接口（`POST /api/repair-orders`、201/400）和"已登录"，与 PRD §8 的本地 CLI / 领域服务形态冲突；A3 两条变异改不到会变红的逻辑，且代填了 B 区。解法：A1 改回用例入口（`createApp(':memory:')` 的 `submitRepairOrder`），A3 换成两处单点变异（`>=`→`>` 变红 AC-1.6、`'pending'`→`'assigned'` 变红 AC-1.1），B 区清空重写后由学生重新签字。（证据：`docs/iter-02/gate.md:31-47`、`docs/iter-02/evidence.md` 变异两段）
- **代价**：本轮没做 CLI 参数解析与退出码（Node 26 不能直接跑带装饰器的 TS，`src/cli.ts` 只留骨架），也不碰并发抢单 / 撤销 / 超时。不砍的话半天 2 的垂直切片做不完，会把 AC-1.1/AC-1.6 的验证时间挤掉。
- **下轮候选**：PRD §11 开放问题 #2 撤销口径（物理删除 + 当日计数减 1 还是「已撤销」终态）必须在迭代 2 闸门（`/gate 3`）前定。
