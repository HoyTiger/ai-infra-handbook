# AI Infra 学习手册

基于 Astro 与 Starlight 构建的中文 AI Infra 在线手册。包含 40 节课程、章节图、源码阅读、自测、学习进度、交互实验和项目清单。

## 本地运行

项目已配置 npm 国内镜像 `.npmrc`：

```bash
npm install
npm run dev
```

默认开发地址为 `http://localhost:4321`。

## 构建

```bash
npm run build
npm run preview
```

构建前会自动执行 `scripts/generate-course.mjs`，从 `source/data.js` 与 `source/book-content.js` 生成 40 个 MDX 课程页面和 Pagefind 搜索索引。

## 内容结构

完整章节正文放在 `source/chapters/<module-id>/<lesson-id>.mdx`。重新构建时会自动套用统一的章节信息、自测和进度组件。没有独立正文的章节继续从课程数据生成。请勿直接编辑自动生成的 `src/content/docs/lessons/`。

- `source/data.js`：课程、项目、课程来源与 GitHub 项目元数据。
- `source/book-content.js`：章节图、专属课程图和源码透视。
- `scripts/generate-course.mjs`：课程页面生成器。
- `src/components/`：图表、源码、自测、进度、实验与项目组件。
- `src/content/docs/`：首页、学习路线和固定页面。

## 部署到 GitHub Pages

仓库使用 `main` 分支下的 `/docs` 目录发布：

```bash
npm run build:pages
git add docs
git commit -m "Update GitHub Pages build"
git push
```

`build:pages` 会使用 `/ai-infra-handbook/` 作为资源根路径，并把静态站点复制到 `docs/`。GitHub Pages 无需运行服务端。
