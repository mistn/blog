# blog11

纯静态 Astro 7 + Tailwind 4 博客，无 React 运行时。中文回复，先给结论。

## 验证

改完必须跑：

- `pnpm lint`
- `pnpm exec astro check`
- `pnpm build`
- 涉及格式时跑 `pnpm format:check`

## 设计

- 版心 768px，中性色；不要新增配色或字体。
- 顶栏 wordmark 用 `src/assets/wordmark-miuarc.svg`，不要改回字体加载。
- 保持 404、归档、搜索、About、评论主题同步的现有行为。

## 仓库

- 不提交构建产物、`docs/preview/`、`node_modules/`。
- 依赖升级小批量做，升级后跑完整验证。
- 提交用 conventional commits；不要 force push，除非明确要求。
- 删除或移动文件前先确认。
