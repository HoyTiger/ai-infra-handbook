import { cpSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { spawnSync } from "node:child_process";

const root = process.cwd();
const result = spawnSync("npm", ["run", "build"], {
  cwd: root,
  env: {
    ...process.env,
    SITE_URL: "https://hoytiger.github.io",
    BASE_PATH: "/ai-infra-handbook",
  },
  stdio: "inherit",
});

if (result.status !== 0) process.exit(result.status ?? 1);

const dist = resolve(root, "dist");
const docs = resolve(root, "docs");
rmSync(docs, { recursive: true, force: true });
mkdirSync(docs, { recursive: true });
cpSync(dist, docs, { recursive: true });
writeFileSync(resolve(docs, ".nojekyll"), "");

console.log("GitHub Pages 静态站点已生成到 docs/。");
