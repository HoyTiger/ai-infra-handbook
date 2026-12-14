import { defineConfig } from "astro/config";
import starlight from "@astrojs/starlight";
import { existsSync, readFileSync } from "node:fs";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";

const courseFile = new URL("./src/data/course.json", import.meta.url);
const course = existsSync(courseFile)
  ? JSON.parse(readFileSync(courseFile, "utf8"))
  : { modules: [] };

let chapter = 0;
const moduleSidebar = course.modules.map((module) => ({
  label: `第 ${module.number} 篇 · ${module.title}`,
  collapsed: module.number !== "01",
  items: module.lessons.map((lesson) => ({
    label: `${String(++chapter).padStart(2, "0")} · ${lesson.title}`,
    link: `/lessons/${module.id}/${lesson.id}/`,
  })),
}));

const site = process.env.SITE_URL || "https://hoytiger.github.io";
const base = process.env.BASE_PATH && process.env.BASE_PATH !== "/"
  ? process.env.BASE_PATH.replace(/\/$/, "")
  : undefined;
const assetBase = base ?? "";

export default defineConfig({
  site,
  base,
  outDir: process.env.OUT_DIR || "dist",
  integrations: [
    starlight({
      title: "AI Infra 学习手册",
      description:
        "从 Transformer 到 GPU、训练、推理与生产系统的中文 AI Infra 在线手册。",
      defaultLocale: "root",
      locales: {
        root: {
          label: "简体中文",
          lang: "zh-CN",
        },
      },
      customCss: ["./src/styles/custom.css", "./src/styles/handbook.css"],
      components: { Header: "./src/components/TopBar.astro", PageTitle: "./src/components/ChapterTitle.astro" },
      favicon: "/favicon.svg",
      social: [
        {
          icon: "github",
          label: "GitHub",
          href: "https://github.com/HoyTiger/ai-infra-handbook",
        },
      ],
      pagefind: true,
      tableOfContents: {
        minHeadingLevel: 2,
        maxHeadingLevel: 3,
      },
      head: [
        {
          tag: "script",
          attrs: { src: `${assetBase}/progress.js`, defer: true },
        },
      ],
      sidebar: [
        {
          label: "开始阅读",
          items: [
            { label: "首页", link: "/" },
            { label: "全书大纲与学习路线", link: "/roadmap/" },
            { label: "交互实验", link: "/labs/" },
            { label: "项目手册", link: "/projects/" },
            { label: "参考课程", link: "/references/" },
            { label: "开源项目", link: "/repositories/" },
          ],
        },
        ...moduleSidebar,
      ],
      lastUpdated: false,
    }),
  ],
  markdown: {
    remarkPlugins: [remarkMath],
    rehypePlugins: [rehypeKatex],
  },
});
