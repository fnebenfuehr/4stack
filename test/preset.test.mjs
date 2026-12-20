import assert from "node:assert/strict";
import path from "node:path";
import { test } from "node:test";
import { ESLint } from "eslint";
import { absoluteImportsOnly, nameAllowList } from "../eslint/index.mjs";

const fixture = path.join(import.meta.dirname, "fixture");
const eslint = new ESLint({ cwd: fixture });
const withAbsoluteImports = new ESLint({
  cwd: fixture,
  overrideConfig: [{ files: ["src/**"], ...absoluteImportsOnly }],
});

async function ruleIds(code, fileName = "sample.ts", linter = eslint) {
  const [result] = await linter.lintText(code, { filePath: path.join(fixture, "src", fileName) });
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

test("an async function as a JSX event handler passes", async () => {
  const code = "async function save() {}\nexport const button = <button onClick={save} />;\n";
  assert.deepEqual(await ruleIds(code, "view.tsx"), []);
});

test("the promise rules do not apply to test files", async () => {
  const code = "async function load() {}\nexport function start() {\n  load();\n}\n";
  assert.deepEqual(await ruleIds(code, "sample.test.ts"), []);
});

test("the preset does not make ESLint lint non-JavaScript test files", async () => {
  const config = await eslint.calculateConfigForFile(path.join(fixture, "src", "sample.test.css"));
  assert.equal(config, undefined);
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

const DISABLED_RULE = "@typescript-eslint/no-explicit-any";
const DISABLES = [
  (reason) => `// eslint-disable-next-line ${DISABLED_RULE}${reason}\nexport const value: any = 1;\n`,
  (reason) => `export const value: any = 1; // eslint-disable-line ${DISABLED_RULE}${reason}\n`,
  (reason) =>
    `/* eslint-disable ${DISABLED_RULE}${reason} */\nexport const value: any = 1;\n/* eslint-enable ${DISABLED_RULE} */\n`,
];

for (const disable of DISABLES) {
  test(`a disable without a reason is reported, with one it passes: ${JSON.stringify(disable(""))}`, async () => {
    assert.deepEqual(await ruleIds(disable("")), [
      "@eslint-community/eslint-comments/require-description",
    ]);
    assert.deepEqual(await ruleIds(disable(" -- the library types this as any")), []);
  });
}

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

const BRANCHING_HOOK = `type Step = {
  kind: "timed" | "reps" | "rest";
  isPaused: boolean;
  isMax: boolean;
  isLast: boolean;
  elapsed: number;
  target: number;
  autoAdvance: boolean;
  holdStartedAt: number | null;
};

export function usePrimaryAction(step: Step | null, isOnline: boolean) {
  if (!step) return "start";
  if (step.isPaused) return "resume";
  if (step.kind === "rest") {
    if (step.elapsed >= step.target && step.autoAdvance) return "next";
    return step.elapsed >= step.target ? "continue" : "skip";
  }
  if (step.kind === "timed") {
    if (step.isMax && step.holdStartedAt === null) return "hold";
    if (step.isMax) return "stop";
    if (step.elapsed < step.target) return "pause";
    if (step.autoAdvance && !step.isLast) return "next";
  }
  if (step.isLast && !isOnline) return "retry";
  if (step.isLast) return "finish";
  return isOnline || step.kind === "reps" ? "done" : "wait";
}
`;

const MARKUP_COMPONENT = `type Session = { title?: string; steps?: string[]; note: string | null };

export function SessionCard({ session, compact = false }: { session?: Session; compact?: boolean }) {
  const steps = session?.steps ?? [];
  return (
    <section>
      <h2>{session?.title ?? "Session"}</h2>
      {!compact && <p>{session?.note ?? "No note"}</p>}
      {steps.length > 0 && <p>{steps.join(", ")}</p>}
    </section>
  );
}
`;

test("a function with more than 15 paths is reported, a test file is not", async () => {
  assert.deepEqual(await ruleIds(BRANCHING_HOOK), ["complexity"]);
  assert.deepEqual(await ruleIds(BRANCHING_HOOK, "sample.test.ts"), []);
});

test("a component with a default prop, ?., ?? and && in its markup passes", async () => {
  assert.deepEqual(await ruleIds(MARKUP_COMPONENT, "view.tsx"), []);
});

const RELATIVE_IMPORTS = [
  'import { total } from "./total";\nexport const sum = total + 1;\n',
  'import { total } from "../total";\nexport const sum = total + 1;\n',
  'import { total } from "..";\nexport const sum = total + 1;\n',
  'import "./styles.css";\n',
  'export * from "./total";\n',
  'export { total } from "./total";\n',
];

for (const code of RELATIVE_IMPORTS) {
  test(`absolute imports only: ${JSON.stringify(code)} is reported`, async () => {
    const reported = await ruleIds(code, "sample.ts", withAbsoluteImports);
    assert.deepEqual(reported, ["no-restricted-imports"]);
  });
}

test("absolute imports only: an alias, a package and a test file's alias pass", async () => {
  const code =
    'import { total } from "@/total";\nimport path from "node:path";\nexport const sum = [total, path];\n';
  assert.deepEqual(await ruleIds(code, "sample.ts", withAbsoluteImports), []);
  assert.deepEqual(await ruleIds(code, "sample.test.ts", withAbsoluteImports), []);
});

test("absolute imports only: a test file is not exempt", async () => {
  const code = 'import { total } from "./total";\nexport const sum = total + 1;\n';
  const reported = await ruleIds(code, "sample.test.ts", withAbsoluteImports);
  assert.deepEqual(reported, ["no-restricted-imports"]);
});

test("relative imports pass where a project has not applied the rule", async () => {
  const code = 'import { total } from "./total";\nexport const sum = total + 1;\n';
  assert.deepEqual(await ruleIds(code), []);
});

test("a project adds a short name to the allowed ones without losing the preset's", async () => {
  const withProjectName = new ESLint({
    cwd: fixture,
    overrideConfig: [
      {
        rules: {
          "unicorn/name-replacements": ["error", { allowList: { ...nameAllowList, Doc: true } }],
        },
      },
    ],
  });
  const code = "export type Doc = { props: number };\nexport const args = 1;\n";
  assert.deepEqual(await ruleIds(code), ["unicorn/name-replacements"]);
  assert.deepEqual(await ruleIds(code, "sample.ts", withProjectName), []);
});

test("a ternary inside a ternary is reported, a single one passes", async () => {
  const nested = 'export const label = (a: boolean, b: boolean) => (a ? "x" : b ? "y" : "z");\n';
  assert.deepEqual(await ruleIds(nested), ["no-nested-ternary"]);
  const single = 'export const label = (a: boolean) => (a ? "x" : "y");\n';
  assert.deepEqual(await ruleIds(single), []);
});
