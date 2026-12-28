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
│  ├─ entities/              # 带装饰器的实体类：表结构唯一真源（迭代 1：RepairOrder.ts）
│  ├─ domain/                # 纯业务规则 + Zod 输入 schema；不 import infra（daily-limit.ts、repair-order.ts）
│  ├─ use-cases/             # 用例入口：一个业务动作一个函数；验收测试默认打这一层（submit-repair-order.ts、list-repair-orders.ts）
│  ├─ infra/
│  │  └─ data-source.ts      # createDataSource()：better-sqlite3 + synchronize: true + dropSchema: false
│  ├─ app.ts                 # 领域服务组装入口 createApp(database)：持 DataSource，暴露用例函数与 close()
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

## 2 实体类清单（逐轮增量，闸门签字后补）

| 迭代 | 实体类 | 表 | 被哪条 AC 逼出来 | 状态 |
|---|---|---|---|---|
| 1（半天 2） | `src/entities/RepairOrder.ts`：id（integer 自增主键）/ building / room / description / status / submitterId / submitTime（varchar，ISO 时间串） | `repair_orders` | AC-1.1、AC-1.6 | 已建，注册进 `createDataSource().entities`，`synchronize()` 自动建表 |
