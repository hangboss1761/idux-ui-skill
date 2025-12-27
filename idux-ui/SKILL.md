---
name: idux-ui
description: 在使用 iDux UI 组件库开发 Web App 时，提供专业开发指导。
---
# idux-ui Skill

为 AI Agent 提供 iDux UI 组件库的专业开发指导，包含完整文档、API 说明和示例代码。

## 内容覆盖

| 类型 | 说明 |
|------|------|
| Global Docs | 快速开始、主题定制、国际化、FAQ 等全局文档 |
| Components | Button、Table、Form 等基础 UI 组件 |
| Pro Components | Pro-Table、Pro-Form 等高级业务组件 |
| CDK | 组件开发工具包 |

## 目录结构

```
idux-ui/
├── SKILL.md          # 说明文件
├── llms.txt          # 内容索引（AI Agent 首选入口）
├── references/       # 文档与示例代码
│   ├── global/       # 全局文档
│   ├── components/   # 基础组件
│   ├── pro/          # Pro 组件
│   └── cdk/          # CDK 工具包
└── scripts/          # 文档同步脚本
```

## 使用方式

### 1. 查阅文档

打开 `llms.txt` 浏览索引，按需查阅 `references/` 下的文档和示例。

### 2. 更新文档

```bash
# 更新最新文档（默认 main 分支）
npx tsx scripts/pull-docs.ts && npx tsx scripts/gen-llms-text.ts

# 更新特定版本
npx tsx scripts/pull-docs.ts --url=https://github.com/IDuxFE/idux/archive/refs/heads/v2.zip
npx tsx scripts/gen-llms-text.ts

# 使用本地 zip 文件
npx tsx scripts/pull-docs.ts --url=/path/to/idux.zip
npx tsx scripts/gen-llms-text.ts
```

## 脚本说明

### pull-docs.ts
从 iDux 仓库提取文档和示例至 `references/` 目录。

| 参数 | 说明 |
|------|------|
| `--url` | zip 文件地址（默认：Vue3 main 分支） |
| `--url=本地路径` | 使用本地 zip 文件测试 |

**处理规则**：
- 提取中文文档（`*.zh.md`）
- 自动清理旧文件
- 路径映射：
  - `packages/site/src/docs/*.zh.md` → `references/global/`
  - `packages/{components,pro,cdk}/*/docs/` → `references/{components,pro,cdk}/`
  - `packages/{components,pro,cdk}/*/demo/` → `references/{components,pro,cdk}/`

### gen-llms-text.ts
扫描 `references/` 目录生成 `llms.txt` 索引文件，按类型分类展示可用内容。

## 故障排查

| 问题 | 解决方案 |
|------|----------|
| 下载失败 | 检查网络连接和 GitHub 可访问性 |
| references 为空 | 确认 zip URL 正确，查看控制台错误 |
| 索引生成失败 | 确保先运行 `pull-docs.ts`，检查目录结构 |