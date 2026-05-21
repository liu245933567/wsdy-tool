---
title: 下载与使用
outline: deep
---

# 下载与使用

## Windows 端

::: info
仅限 Win10 及以上版本使用
:::

<a :href="`https://wdt.oneddd.com/app/releases/download/latest/wdsy-tool_${$frontmatter.version}.exe`">点击下载桌面端</a>

## Docker 部署

[Docker Hub](https://hub.docker.com/repository/docker/xiyouhehua/wdsy-tool)

```bash
docker run -d \
  -p 3001:3001 \
  -v ./data:/app/data \
  xiyouhehua/wdsy-tool:latest
```

## 使用说明


