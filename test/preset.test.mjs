import assert from "node:assert/strict";
import path from "node:path";
import { test } from "node:test";
import { ESLint } from "eslint";

const fixture = path.join(import.meta.dirname, "fixture");
const eslint = new ESLint({ cwd: fixture });

async function ruleIds(code, fileName = "sample.ts") {
  const [result] = await eslint.lintText(code, { filePath: path.join(fixture, "src", fileName) });
  assert.deepEqual(
    result.messages.filter((message) => message.fatal),
    [],
  );
  return result.messages.map((message) => message.ruleId);
}

test("clean TypeScript passes", async () => {
  assert.deepEqual(await ruleIds("export const total = 1;\n"), []);
});

test("a promise nobody waits for is reported", async () => {
  const code = "async function load() {}\nexport function start() {\n  load();\n}\n";
  assert.deepEqual(await ruleIds(code), ["@typescript-eslint/no-floating-promises"]);
});

test("an async function where a sync one is expected is reported", async () => {
  const code = "export const loaded = [1].every(async (value) => value > 0);\n";
  assert.deepEqual(await ruleIds(code), ["@typescript-eslint/no-misused-promises"]);
});

test("a file over 300 lines is reported, a test file is not", async () => {
  const code = Array.from(
    { length: 301 },
    (_, index) => `export const value${index} = ${index};`,
  ).join("\n");
  assert.deepEqual(await ruleIds(`${code}\n`), ["max-lines"]);
  assert.deepEqual(await ruleIds(`${code}\n`, "sample.test.ts"), []);
});

test("a comment is reported, a why-note is not", async () => {
  assert.deepEqual(await ruleIds("// adds one\nexport const total = 1;\n"), ["local/no-comments"]);
  assert.deepEqual(await ruleIds("// why: the API counts from one\nexport const total = 1;\n"), []);
});

test("source in a folder named build is linted", async () => {
  const code = "// adds one\nexport const total = 1;\n";
  assert.deepEqual(await ruleIds(code, "build/sample.ts"), ["local/no-comments"]);
});

test("a conversion the types make needless is reported", async () => {
  const code = "export const label = (source: { label: string }) => String(source.label);\n";
  assert.deepEqual(await ruleIds(code), ["unicorn/no-useless-coercion"]);
});

test("file names are kebab-case", async () => {
  assert.deepEqual(await ruleIds("export const total = 1;\n", "someFile.ts"), [
    "unicorn/filename-case",
  ]);
});

test("a wrapped function body is reported, a boolean without prefix and .then are not", async () => {
  const wrapped =
    "export function run(ready: boolean, go: () => void) {\n  if (ready) {\n    go();\n    go();\n  }\n}\n";
  assert.deepEqual(await ruleIds(wrapped), ["unicorn/prefer-early-return"]);
  const taste =
    "export const open = true;\nexport const next = (job: Promise<number>) => job.then((value) => value + 1);\n";
  assert.deepEqual(await ruleIds(taste), []);
});
