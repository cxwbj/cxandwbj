# Git 记录（git-record）· 第 3 组

> 附录 F 的仓库文件。数据取自 `git log` 与 GitHub API，截至 PR #10 合并（`main @ a520648`，2026-12-30 16:05 +0800）。
> 此后新增的提交（含本次重写 README 与新增 `docs/审查导览.md` 的 PR）用文末复现命令查看。

- 仓库：`cxwbj/cxandwbj`（公开），默认分支 `main`
- 提交作者：`cxwbj <768919886@qq.com>`（中文名与 git 作者不一致的核对办法见 `demo-script.md` §5）
- 合并方式：PR 均由本组人工点 Merge 生成 merge commit（不 squash、不 rebase）
- 标签（tag）：无

## 1 PR #1–#10（全部已合并，按合并时间）

| PR | 分支 | 分支头提交 | 合并提交 | 合并时间（+0800） | 标题 |
|---|---|---|---|---|---|
| #1 | `iter-02` | `b3ddcfc` | `73bb1a3` | 2026-12-28 13:04 | iter-02: 半天2 骨架与迭代2 闸门，AC-1.1 / AC-1.6 闭环 |
| #2 | `iter-03` | `b509cf3` | `138612c` | 2026-12-28 13:38 | 迭代 3（半天 3）：学生撤销自己的待受理工单（AC-1.3） |
| #3 | `iter-05` | `f534b30` | `a4662f3` | 2026-12-28 14:02 | 迭代 5（半天 5）：维修工并发抢单互斥（AC-1.2） |
| #4 | `iter-06` | `7cc59b7` | `afa2012` | 2026-12-28 14:22 | 迭代 6（半天 6）：维修工更新工单状态的归属校验（AC-1.5） |
| #5 | `iter-07` | `f16a3aa` | `6c31a3e` | 2026-12-28 14:47 | 迭代 7（半天 7）：工单超时标记与端到端整合（AC-1.4） |
| #6 | `defense/group-03` | `dc0805e` | `2609bd7` | 2026-12-28 15:25 | 答辩材料（C2/C4）：3 分钟演示脚本与答辩前置单 |
| #7 | `docs/peer-review` | `14cb59f` | `9a1abff` | 2026-12-28 19:36 | docs(peer-review): 补五轮 peer-review.md，如实注明组间互验未开展 |
| #8 | `docs/backtrace-review` | `7c84cc8` | `85e086a` | 2026-12-30 15:19 | docs(backtrace): 补五轮反溯产物（19 条 AC 判定一致）并修正实现文件收集 |
| #9 | `test/nfr-verify` | `b7460d2` | `def0088` | 2026-12-30 15:48 | test(nfr): 补 PRD §7 非功能验证（5 条） |
| #10 | `docs/git-record` | `8d76bd4` | `a520648` | 2026-12-30 16:05 | docs(defense): 补 Git 记录（PR #1–#9 与提交明细，如实注明未配 CI） |

其中 PR #1–#5 为五轮迭代（迭代编号沿课程半天号：iter-02、iter-03、iter-05、iter-06、iter-07）；#6–#10 为答辩材料与补测/补记。

## 2 五轮迭代的轮末提交

每轮的验收测试、实现与产物在同一个提交里（仓库没有「只有测试、没有实现」的中间提交）；当轮红→绿原文在 `docs/iter-NN/evidence.md`。

| 轮次 | 分支 | 分支内提交（旧 → 新） | 轮末提交 | 提交时间（+0800） |
|---|---|---|---|---|
| iter-02 | `iter-02` | `3b732a4` 骨架与迭代2 闸门 → `6a1fae8` 轮末产物 → `9e253cd` 补记 ac-coverage 复核 → `b3ddcfc` 修正 PRD §11 闸门编号笔误 | `6a1fae8` | 2026-12-28 12:47 |
| iter-03 | `iter-03` | `200c044` PRD 定稿撤销口径 → `f5da1ef` 撤销实现 → `b509cf3` 轮末产物 | `b509cf3` | 2026-12-28 13:37 |
| iter-05 | `iter-05` | `f534b30` 轮末产物 | `f534b30` | 2026-12-28 14:00 |
| iter-06 | `iter-06` | `7cc59b7` 轮末产物 | `7cc59b7` | 2026-12-28 14:17 |
| iter-07 | `iter-07` | `f16a3aa` 轮末产物 | `f16a3aa` | 2026-12-28 14:39 |

## 3 补充提交（文档/测试，非迭代）

| PR | 提交 | 提交时间（+0800） | 提交说明 |
|---|---|---|---|
| #6 | `dc0805e` | 2026-12-28 14:59 | docs(defense): 第 3 组答辩演示脚本与答辩前置单（C2/C4） |
| #7 | `14cb59f` | 2026-12-28 19:32 | docs(peer-review): 补五轮 peer-review.md，如实注明组间互验未开展 |
| #8 | `7c84cc8` | 2026-12-30 15:14 | docs(backtrace): 补五轮反溯产物（19 条 AC 判定一致）并修正实现文件收集 |
| #9 | `b7460d2` | 2026-12-30 15:45 | test(nfr): 补 PRD §7 非功能验证（5 条：响应/1000 条/重启持久化/跨天/隔离） |
| #10 | `8d76bd4` | 2026-12-30 15:59 | docs(defense): 补 Git 记录（PR #1–#9 与提交明细，如实注明未配 CI） |

## 4 直接推到 main 的提交（未走 PR，如实列出）

| 提交 | 时间（+0800） | 说明 |
|---|---|---|
| `ac5db84` | 2026-12-27 21:18 | Initial commit |
| `7af1a14`、`fb0af28`、`a7e4c08`、`f17856e` | 2026-12-28 09:51–10:17 | 初始化仓库骨架、记录组员名单、合并远端初始提交 |
| `d7f4921` | 2026-12-28 10:20 | 选题说明初稿（宿舍报修工单）与 README 成员信息 |
| `273a555` | 2026-12-28 11:16 | docs(grill): 第 3 组 topic 盘问记录（判定：通过） |
| `ad80c58` | 2026-12-28 12:02 | docs(grill): 第 3 组 needs 盘问记录（判定：通过） |
| `e14c3eb` | 2026-12-28 12:04 | PRD 与整体迭代计划初稿（6 条 AC 排入 5 轮） |
| `0eddc4b`、`1a86be6`、`613c864` | 2026-12-28 13:12–13:17 | PR #1 合并后补推的 iter-02 轨迹记录更新与冲突标记修复 |

## 5 闸门的实际执行方式（如实）

- **没有配置 CI**：仓库无 `.github/` 目录、无 GitHub Actions workflow（API `GET /repos/cxwbj/cxandwbj/actions/workflows` 返回 `total_count: 0`）；抽查提交的 check-runs 均为 0；`main` 未设置分支保护。因此远端没有「CI 三闸」（gate / plan / verify）在跑，早期也有直接推 main 的提交（见 §4）。
- **实际跑过的闸门**：
  - 本地 `.git/hooks/pre-commit`：每次 `git commit` 前自动跑 `tools/gate-check.mjs`（本轮批准签字是否有效、有无未签字代码）与 `tools/plan-check.mjs`（PRD ↔ 整体迭代计划一致）；
  - `pnpm verify`（`tsc --noEmit` + lint + `vitest run`）：每轮人工跑，结果记在 `docs/trace/iter-N.jsonl` 的 verify 行；最终 12 文件 56 条全绿（单元 32 + 验收 19 + 非功能 5）；
  - `node tools/ac-coverage.mjs`：五轮全绿（仅 W2/W3 非阻断提示）。
- **PR 合并**：#1–#10 全部由本组在 GitHub 上人工点 Merge（不 squash），合并提交见 §1。

## 6 复现命令

```bash
git log --first-parent --oneline main      # main 的合并链（含 merge commit）
git log --graph --oneline --decorate main  # 完整分支图
git log --no-merges --format='%h %ad %an | %s' --date=format:'%Y-%m-%d %H:%M' main
```

## 7 截图说明（对应附录 F）

- 无界面截图：交付形态为本地领域服务 `createApp`（`src/app.ts`），无 UI、无 HTTP 接口。
- Git 记录截图、红→绿终端截图待现场补；红→绿现场步骤见 `docs/defense/demo-script.md` §2（改坏关键一行 → 单跑该 AC 看红 → 还原 → 看绿）。
