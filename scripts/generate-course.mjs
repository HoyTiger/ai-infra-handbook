import vm from "node:vm";
import {
  existsSync,
  mkdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { dirname, resolve } from "node:path";

const root = process.cwd();
const sourceRoot = resolve(root, "source");
const contentRoot = resolve(root, "src/content/docs");
const lessonRoot = resolve(contentRoot, "lessons");
const dataRoot = resolve(root, "src/data");

function loadWindowScript(file) {
  const context = { window: {} };
  vm.createContext(context);
  vm.runInContext(readFileSync(file, "utf8"), context, { filename: file });
  return context.window;
}

const data = loadWindowScript(resolve(sourceRoot, "data.js")).INFRA_DATA;
const book = loadWindowScript(resolve(sourceRoot, "book-content.js")).INFRA_BOOK;
const course = {
  ...data,
  figures: book.figures,
  lessonFigures: book.lessonFigures,
  codeLenses: book.codeLenses,
};

mkdirSync(dataRoot, { recursive: true });
writeFileSync(resolve(dataRoot, "course.json"), JSON.stringify(course, null, 2));

if (existsSync(lessonRoot)) rmSync(lessonRoot, { recursive: true, force: true });

const yamlString = (value) => JSON.stringify(String(value));

function richText(value) {
  const escaped = String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
  return escaped.replace(/`([^`]+)`/g, "<code>$1</code>");
}

function componentImports() {
  return [
    'import LessonMeta from "../../../../components/LessonMeta.astro";',
    'import SourceStrip from "../../../../components/SourceStrip.astro";',
    'import LessonFigure from "../../../../components/LessonFigure.astro";',
    'import LearningObjectives from "../../../../components/LearningObjectives.astro";',
    'import FormulaCard from "../../../../components/FormulaCard.astro";',
    'import TakeawayCard from "../../../../components/TakeawayCard.astro";',
    'import CodeLens from "../../../../components/CodeLens.astro";',
    'import RelatedRepositories from "../../../../components/RelatedRepositories.astro";',
    'import PracticeCard from "../../../../components/PracticeCard.astro";',
    'import LessonQuiz from "../../../../components/LessonQuiz.astro";',
    'import LessonComplete from "../../../../components/LessonComplete.astro";',
  ].join("\n");
}

function lessonBody(lessonKey, lesson) {
  const manuscript = resolve(sourceRoot, "chapters", `${lessonKey}.mdx`);
  if (existsSync(manuscript)) return readFileSync(manuscript, "utf8").trim();

  const sections = lesson.sections
    .map(
      (section) => `
## ${section.heading}

${section.body.map((paragraph) => richText(paragraph)).join("\n\n")}
`,
    )
    .join("");

  return `<LessonFigure lessonKey=${yamlString(lessonKey)} />

## 本章目标

<LearningObjectives items={${JSON.stringify(lesson.objectives)}} />
${sections}
## 关键公式

<FormulaCard
  label=${yamlString(lesson.formula.label)}
  expression=${yamlString(lesson.formula.expression)}
  note=${yamlString(lesson.formula.note)}
/>

<TakeawayCard text=${yamlString(lesson.takeaway)} />

## 源码透镜

<CodeLens lessonKey=${yamlString(lessonKey)} />

## 相关开源项目

<RelatedRepositories lessonKey=${yamlString(lessonKey)} />

## 动手验证

<PracticeCard lessonKey=${yamlString(lessonKey)} text=${yamlString(lesson.practice)} />`;

}

function lessonPage(module, lesson) {
  const lessonKey = `${module.id}/${lesson.id}`;
  return `---
title: ${yamlString(lesson.title)}
description: ${yamlString(lesson.summary)}
tableOfContents:
  minHeadingLevel: 2
  maxHeadingLevel: 3
---

${componentImports()}

<LessonMeta
  moduleNumber=${yamlString(module.number)}
  moduleTitle=${yamlString(module.title)}
  time={${lesson.time}}
  lessonKey=${yamlString(lessonKey)}
/>

<SourceStrip lessonKey=${yamlString(lessonKey)} />

${lessonBody(lessonKey, lesson)}

## 知识自测

<LessonQuiz lessonKey=${yamlString(lessonKey)} />

<LessonComplete lessonKey=${yamlString(lessonKey)} />
`;
}

for (const module of data.modules) {
  const moduleDir = resolve(lessonRoot, module.id);
  mkdirSync(moduleDir, { recursive: true });
  module.lessons.forEach((lesson) => {
    writeFileSync(
      resolve(moduleDir, `${lesson.id}.mdx`),
      lessonPage(module, lesson),
    );
  });
}

console.log(
  `Generated ${data.modules.reduce(
    (total, module) => total + module.lessons.length,
    0,
  )} lesson pages.`,
);
