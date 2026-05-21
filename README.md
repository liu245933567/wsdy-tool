# 山有扶苏 WDT

> 一款专注于修改某道游戏数据的工具

## 环境配置

- 安装 node >= 22
- 安装 pnpm >= 11

## Monorepo 结构

- `apps/web` — 前端 + Electron（`@wdt/web`）
- `apps/server` — Fastify + tRPC（`@wdt/server`）
- `apps/docs` — VitePress 文档（`@wdt/docs`）
- `packages/*` — 共享库（`@wdt/schema`、`@wdt/wd-utils`、`@wdt/db` 等）
- 根目录 `migrations/`、`data/`、`tmx/` — 共享数据资产

## 启动命令

```bash
pnpm install

# 启动网页 + 后端
pnpm dev

# 仅启动网页
pnpm web:dev

# 启动桌面应用
pnpm electron:dev

# 打包桌面应用
pnpm electron:build

# 文档
pnpm docs:dev
```

https://gitee.com/Liu-Yonghui/wdsy-tool/releases/download/latest/wdsy-tool_2.0.0-rc.4.exe

https://wdt.oneddd.com/app/releases/download/latest/latest.yml
