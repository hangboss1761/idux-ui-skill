# iDux UI Skills

让 AI Agent 精通 iDux UI 组件库的 Skill，通过提供完整的组件文档、API 说明和示例代码，帮助 AI Agent 更好地理解和使用 iDux UI 进行开发。

## 为什么需要这个 Skill？

[iDux UI](https://github.com/IDuxFE/idux) 是一个优秀的 Vue 3 组件库，但 AI Agent 并不够解它的 API 和用法。通过这个 Skill：

- **无需手动查阅文档**：AI Agent 可以直接获取准确的组件使用方法和示例
- **提升开发效率**：AI 能够快速生成符合 iDux UI 规范的代码
- **减少错误率**：基于官方文档和示例，避免常见的使用错误
- **支持完整生态**：覆盖基础组件、Pro 组件、CDK 和全局配置

## 对比 RAG/MCP 方案的优缺点

| 特性 | RAG 方案 | MCP 方案 | Skill 方案（本仓库） |
|------|----------|----------|---------------------|
| **实现方式** | 向量数据库 + 相似度检索 | MCP 服务 + 工具调用 | 本地文档 + AI 读取 |
| **数据新鲜度** | ❌ 依赖训练数据更新周期 | ✅ 可实时快速更新数据 | ✅ 可实时快速更新数据 |
| **信息准确性** | ⚠️ 相似度匹配，可能信息不全 | ✅ 精确匹配且完整 | ✅ 精确匹配且完整 |
| **响应速度** | ⚠️ 向量检索耗时（秒级） | ✅ 本地缓存，毫秒级 | ✅ 直接文件读取，极快 |
| **维护成本** | 🔴 高（需维护向量数据库） | 🟡 中（需维护 MCP 服务） | 🟢 低（偶尔更新文档） |
| **版本控制** | ❌ 不支持 | ✅ 支持多版本切换 | ⚠️ 需手动更新到不同版本的文档 |
| **部署模式** | 🔴 一般为集中式服务 | 🟢 本地/云端灵活部署 | 🟢 仅本地部署 |

最大的好处是：准确、节省Token、维护成本极低。

> 同样你也可以参考这个项目的思路，去构建任何同类型的专业知识库。

## 安装方式

将整个 `idux-ui` skill 目录复制到你项目的 `.claude/skills/` 目录下即可

## 使用方式

直接在对话中告诉 AI Agent 使用 iDux UI 即可：

```
使用 idux-ui skill 开发一个用户管理页面，需要包含表格和表单
```

或是配置提示词到你的全局rules中：`当需要使用idux-ui 组件时，请通过 idux-ui skill 去学习如何使用它`

AI Agent 会自动查阅 skill 中的文档，为你生成符合 iDux UI 规范的代码。

---

## 更新文档

当 iDux UI 发布新版本时，可以更新 skill 中的文档， 你可以选择手动执行或者让AI Agent 帮你完成：

```bash
# 更新到最新版本
npx tsx scripts/pull-docs.ts && npx tsx scripts/gen-llms-text.ts

# 或更新到特定版本
npx tsx scripts/pull-docs.ts --url=https://github.com/IDuxFE/idux/archive/refs/heads/v2.zip
npx tsx scripts/gen-llms-text.ts
```


## 本地体验

在当前仓库的 example 目录下体验使用 idux-ui skill 开发应用：

```bash
# 设置软链接, 配置 claude code 使用 idux-ui skill，仅windows用户需要执行，需要管理员权限
node setup-skill.mjs

cd example
pnpm install
pnpm dev
```

然后打开 Claude Code，输入：

```bash
> 使用 idux-ui skill 开发一个用户管理页面，需要包含表格和表单,代码写入 ./example/src/Demo.vue 文件中

⏺ 我来帮你开发一个包含表格和表单的用户管理页面。首先让我查看 Table 和 Form 组件的文档：
...
⏺ Bash(find ./idux-ui-skills/idux-ui/references/components/table -name "*.vue" | head -10)
  ⎿  ./idux-ui-skills/idux-ui/references/components/table/demo/Server.vue
     ./idux-ui-skills/idux-ui/references/components/table/demo/HeadGroup.vue
     ./idux-ui-skills/idux-ui/references/components/table/demo/Bordered.vue
     … +7 lines (ctrl+o to expand)

⏺ Read(idux-ui/references/components/modal/demo/Basic.vue)
  ⎿  Read 15 lines

⏺ Read(idux-ui/references/components/table/demo/Basic.vue)
  ⎿  Read 90 lines

⏺ Bash(ls ./idux-ui-skills/idux-ui/references/components/popconfirm/demo/*.vue | head -5)
  ⎿  ./idux-ui-skills/idux-ui/references/components/popconfirm/demo/Basic.vue
     ./idux-ui-skills/idux-ui/references/components/popconfirm/demo/Content.vue
     ./idux-ui-skills/idux-ui/references/components/popconfirm/demo/Placement.vue
     ./idux-ui-skills/idux-ui/references/components/popconfirm/demo/Trigger.vue

⏺ Read(idux-ui/references/components/popconfirm/demo/Basic.vue)

...

 现在我来创建一个完整的用户管理页面：

⏺ Write(example/src/Demo.vue)
  ⎿  Wrote 279 lines to example/src/Demo.vue
       1 <template>
       2   <div class="user-management">
       3     <div class="header">
       4       <h1>用户管理</h1>
       5       <IxSpace>
       6         <IxInput
       7           v-model:value="searchKeyword"
       8           placeholder="搜索用户名或邮箱..."
       9           prefix="search"
      10           @input="handleSearch"
     … +269 lines (ctrl+o to expand)

⏺ 我已经创建了一个完整的用户管理页面。这个页面使用了以下 iDux UI 组件：

  使用的组件：
  - IxTable - 数据表格，展示用户列表
  - IxForm - 表单容器，用于添加/编辑用户
  - IxInput - 输入框（用户名、邮箱、手机号、搜索框）
  - IxButton - 按钮（添加、编辑、删除、提交）
  - IxModal - 模态框，用于表单展示
  - IxSelect - 下拉选择（角色选择）
  - IxRadio / IxRadioGroup - 单选框（状态选择）
  - IxTag - 标签，展示用户状态
  - IxPopconfirm - 气泡确认框，删除确认
  - IxSpace - 间距布局组件
...
> 有一些ts类型错误,分析原因并修复他们
  ⎿  Found 2 new diagnostic issues in 1 file (ctrl+o to expand)

⏺ 让我读取文件查看具体的错误位置：

⏺ Read(example/src/Demo.vue)
  ⎿  Read 10 lines

⏺ 让我查看 iDux Table 组件的类型定义来修复这些错误：

⏺ Read(idux-ui/references/components/table/docs/Api.zh.md)
  ⎿  Read 100 lines

⏺ Bash(grep -n "scroll" ./idux-ui-skills/idux-ui/references/components/table/docs/Api.zh.md | head -20)
  ⎿  24:| `scroll` | 表格滚动配置项，可以指定滚动区域的宽、高, 参见[TableScroll](#TableScroll) | `TableScroll` | - | - | - |
     25:| `scrollToTopOnChange` | 是否在表格的分页、筛选、排序信息改变后滚动到顶部 | `boolean` | `true` | ✅ | - |
     30:| `virtual` | 是否开启纵向虚拟滚动 | `boolean` | `false` | - | 需要设置 `scroll.height` |
     … +3 lines (ctrl+o to expand)

⏺ Bash(grep -A 10 "#### TableScroll" ./idux-ui-skills/idux-ui/references/components/table/docs/Api.zh.md)
  ⎿  #### TableScroll

     | 名称 | 说明 | 类型  | 默认值 | 全局配置 | 备注 |
     … +8 lines (ctrl+o to expand)

⏺ 现在我明白问题了，让我修复这两个类型错误：

⏺ Update(example/src/Demo.vue)
  ⎿  Added 1 line, removed 1

⏺ Update(example/src/Demo.vue)
  ⎿  Added 1 line, removed 1

⏺ 已修复两个 TypeScript 类型错误：

  错误 1 - Line 21: scroll 属性错误
  - 原因: iDux 的 TableScroll 类型不支持 x 属性，只支持 width、height 和 fullHeight
  - 修复: 将 :scroll="{ x: 800 }" 改为 :scroll="{ width: 800 }"

  错误 2 - Line 153: 隐式 any 类型
  - 原因: customCell 回调函数的参数解构 { value } 没有明确类型，TypeScript 隐式推断为 any
  - 修复: 添加明确的类型注解 { value: string }

  现在代码应该没有 TypeScript 类型错误了。
```

效果图：![效果图：](./assets/image.png)
