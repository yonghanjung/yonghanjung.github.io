#!/usr/bin/env node
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";

const git = (...args) => execFileSync("git", args, { encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
const files = git("diff", "--cached", "--name-only", "--diff-filter=ACMR", "-z").split("\0").filter(Boolean);

// A damaged local installation can exit successfully without running Prettier.
const expected = JSON.parse(readFileSync("package.json", "utf8")).devDependencies.prettier;
const prettier = await import("prettier").catch(() => null);
if (!prettier?.version || prettier.version !== expected) {
  console.error("Run npm ci to restore the project's pinned version of Prettier.");
  process.exit(1);
}

for (const file of files) {
  const options = await prettier.resolveConfig(file);
  const info = await prettier.getFileInfo(file, { ignorePath: [".gitignore", ".prettierignore"], plugins: options?.plugins });
  if (info.ignored || !info.inferredParser) continue;

  // Check the index without changing the working tree or staging unrelated edits.
  const source = git("show", `:${file}`);
  if (!(await prettier.check(source, { ...options, filepath: file }))) {
    console.error(`Prettier found formatting issues in ${file}. Format the file and stage the intended changes again.`);
    process.exitCode = 1;
  }
}
