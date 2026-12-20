import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { test } from "node:test";
import { fixupPluginRules } from "@eslint/compat";
import { ESLint } from "eslint";
import boundaries from "eslint-plugin-boundaries";
import react from "eslint-plugin-react";
import tseslint from "typescript-eslint";
import { featureBoundaries, reactStructure } from "../eslint/index.mjs";

const parser = {
  files: ["**/*.{tsx,ts}"],
  languageOptions: { parser: tseslint.parser, parserOptions: { ecmaFeatures: { jsx: true } } },
  plugins: { react: fixupPluginRules(react) },
};

function linter(cwd, ...config) {
  return new ESLint({ cwd, overrideConfigFile: true, overrideConfig: [parser, ...config] });
}

async function ruleIds(eslint, filePath, code = "export const total = 1;") {
  const [result] = await eslint.lintText(code, { filePath });
  assert.equal(result.fatalErrorCount, 0);
  return result.messages.map((message) => message.ruleId);
}

test("restricts layers and allows same-feature and shared imports", async (context) => {
  const cwd = mkdtempSync(path.join(os.tmpdir(), "4stack-boundaries-"));
  context.after(() => rmSync(cwd, { force: true, recursive: true }));
  symlinkSync(path.resolve(import.meta.dirname, "../node_modules"), path.join(cwd, "node_modules"));
  const timer = "domains/a/features/timer/lib/value.ts";
  const sibling = "domains/a/features/results/lib/value.ts";
  const files = ["screens/home.ts", "domains/a/item.ts", "domains/a/peer.ts", "domains/b/item.ts", "common/value.ts", timer, sibling];
  for (const file of files) {
    const target = path.join(cwd, "app", file);
    mkdirSync(path.dirname(target), { recursive: true });
    writeFileSync(target, "export const total = 1;");
  }
  writeFileSync(path.join(cwd, "tsconfig.json"), "{}");
  const eslint = linter(cwd, featureBoundaries(boundaries, {
    sourceRoot: "app",
    app: "app/screens/**",
    feature: "app/domains/*/**",
    shared: "app/common/**",
    tsconfig: path.join(cwd, "tsconfig.json"),
  }));
  assert.deepEqual(await ruleIds(eslint, "app/domains/a/item.ts",
    'import "./peer"; import "../../common/value"; import "../b/item";'),
    ["boundaries/dependencies"]);
  assert.deepEqual(await ruleIds(eslint, "app/screens/home.ts", 'import "../domains/a/item";'), []);
  assert.deepEqual(await ruleIds(eslint, "app/common/value.ts", 'import "../domains/a/item";'), [
    "boundaries/dependencies",
  ]);
  assert.deepEqual(await ruleIds(eslint, "app/domains/a/item.ts",
    'import "./features/timer/lib/value";'), []);
  assert.deepEqual(await ruleIds(eslint, "app/screens/home.ts",
    'import "../domains/a/features/timer/lib/value";'), ["boundaries/dependencies"]);
  assert.deepEqual(await ruleIds(eslint, `app/${sibling}`,
    'import "../../timer/lib/value";'), ["boundaries/dependencies"]);
});

test("only the parent and the sub-feature itself can import a sub-feature", async (context) => {
  const cwd = mkdtempSync(path.join(os.tmpdir(), "4stack-subfeature-"));
  context.after(() => rmSync(cwd, { force: true, recursive: true }));
  symlinkSync(path.resolve(import.meta.dirname, "../node_modules"), path.join(cwd, "node_modules"));
  const app = "src/routes/home.ts";
  const shared = "src/lib/value.ts";
  const parent = "src/features/run/components/page.ts";
  const other = "src/features/plan/lib/value.ts";
  const sub = "src/features/run/features/timer/hooks/use-timer.ts";
  const peer = "src/features/run/features/timer/lib/value.ts";
  const sibling = "src/features/run/features/results/lib/value.test.ts";
  const otherSub = "src/features/plan/features/timer/lib/value.ts";
  for (const file of [app, shared, parent, other, sub, peer, sibling, otherSub]) {
    const target = path.join(cwd, file);
    mkdirSync(path.dirname(target), { recursive: true });
    writeFileSync(target, "export const total = 1;");
  }
  writeFileSync(path.join(cwd, "tsconfig.json"), "{}");

  const eslint = linter(cwd, featureBoundaries(boundaries, { tsconfig: path.join(cwd, "tsconfig.json") }));
  const cases = [
    [parent, "../features/timer/hooks/use-timer", []],
    [peer, "../hooks/use-timer", []],
    [sub, "../../../components/page", []],
    [sub, "../../../../../lib/value", []],
    [app, "../features/run/features/timer/hooks/use-timer", ["boundaries/dependencies"]],
    [shared, "../features/run/features/timer/hooks/use-timer", ["boundaries/dependencies"]],
    [other, "../../run/features/timer/hooks/use-timer", ["boundaries/dependencies"]],
    [sibling, "../../timer/hooks/use-timer", ["boundaries/dependencies"]],
    [otherSub, "../../../../run/features/timer/hooks/use-timer", ["boundaries/dependencies"]],
  ];
  for (const [file, dependency, expected] of cases) {
    assert.deepEqual(await ruleIds(eslint, file, `import "${dependency}";`), expected, `${file} → ${dependency}`);
  }
});

test("enforces flat folders with one level of sub-features", async () => {
  const eslint = linter(import.meta.dirname, ...reactStructure({
    additionalFolders: ["model"],
    additionalRootFolders: ["test"],
  }));
  const allowed = [
    "src/index.ts",
    "src/components/ui/button.tsx",
    "src/lib/format.test.ts",
    "src/features/run/hooks/use-timer.ts",
    "src/features/run/model/value.ts",
    "src/features/run/features/timer/lib/clock.test.ts",
    "src/routes/run/history/index.tsx",
    "src/test/value.ts",
  ];
  const forbidden = [
    "src/misc/value.ts",
    "src/utils/value.ts",
    "src/helpers/value.ts",
    "src/hooks/internal/use-timer.ts",
    "src/lib/internal/value.ts",
    "src/components/ai-elements/value.tsx",
    "src/components/ui/internal/value.tsx",
    "src/features/run/value.ts",
    "src/features/run/helpers/value.ts",
    "src/features/run/utils/value.ts",
    "src/features/run/components/clock/value.ts",
    "src/features/run/components/ui/value.tsx",
    "src/features/run/features/timer/index.ts",
    "src/features/run/features/timer/lib/internal/value.ts",
    "src/features/run/features/timer/features/countdown/lib/value.ts",
  ];
  for (const file of allowed) assert.deepEqual(await ruleIds(eslint, file), [], file);
  for (const file of forbidden) {
    assert.deepEqual(await ruleIds(eslint, file), ["structure/allowed-folders"], file);
  }
});

test("requires use-* TypeScript files to live under hooks", async () => {
  const eslint = linter(import.meta.dirname, ...reactStructure());
  assert.deepEqual(await ruleIds(eslint, "src/components/use-scroll.tsx"), ["structure/hook-location"]);
  assert.deepEqual(await ruleIds(eslint, "src/features/run/hooks/use-scroll.ts"), []);
  const monorepo = linter(import.meta.dirname, ...reactStructure({ sourceRoot: "packages/hooks/src" }));
  assert.deepEqual(await ruleIds(monorepo, "packages/hooks/src/components/use-scroll.ts"), [
    "structure/hook-location",
  ]);
  assert.deepEqual(await ruleIds(monorepo, "packages/hooks/src/features/run/hooks/use-scroll.ts"), []);
});

test("requires a named handler for block-bodied JSX arrows", async () => {
  const eslint = linter(import.meta.dirname, ...reactStructure());
  const file = "src/components/button.tsx";
  assert.deepEqual(await ruleIds(eslint, file,
    "export const button = <button onClick={() => { save(); close(); }} />;"), [
    "structure/jsx-arrow-body",
  ]);
  assert.deepEqual(await ruleIds(eslint, file, "export const button = <button onClick={() => save()} />;"), []);
  assert.deepEqual(await ruleIds(eslint, file,
    "export const button = <button onClick={(() => { save(); close(); }) as () => void} />;"), [
    "structure/jsx-arrow-body",
  ]);
  assert.deepEqual(await ruleIds(eslint, file,
    "export const button = <button onClick={delegate(() => { save(); close(); })} />;"), []);
});

test("names module-level functions that return JSX in PascalCase", async () => {
  const eslint = linter(import.meta.dirname, ...reactStructure());
  const file = "src/components/value.tsx";
  const bad = [
    "function tileValue() { return <b />; }",
    "export function tileValue({ a }) { if (a) return <b />; return null; }",
    "const tileValue = () => <b />;",
    "export const tileValue = function () { return a ? <b /> : null; };",
    "export const tileValue = (a) => a && <b />;",
    "export default function tileValue() { return <></>; }",
  ];
  for (const code of bad) {
    assert.deepEqual(await ruleIds(eslint, file, code), ["structure/component-name"], code);
  }
  const fine = [
    "function TileValue() { return <b />; }",
    "export const TileValue = () => <b />;",
    "function label() { return 'x'; }",
    "export const items = () => [1].map((n) => <b key={n} />);",
    "function pick() { const render = () => <b />; return render; }",
    "export function build() { return { render: () => <b /> }; }",
    "function useThing() { return 1; }",
  ];
  for (const code of fine) {
    assert.deepEqual(await ruleIds(eslint, file, code), [], code);
  }
});

test("reports multiple JSX components outside configurable exemptions", async () => {
  const eslint = linter(import.meta.dirname, ...reactStructure({
    componentIgnores: ["src/components/generated/**"],
  }));
  const code = "export function First() { return <div />; } export function Second() { return <div />; }";
  assert.deepEqual(await ruleIds(eslint, "src/components/multiple.tsx", code), ["react/no-multi-comp"]);
  assert.deepEqual(await ruleIds(eslint, "src/routes/home.tsx", code), ["react/no-multi-comp"]);
  assert.deepEqual(await ruleIds(eslint, "src/components/ui/button.tsx", code), []);
  assert.deepEqual(await ruleIds(eslint, "src/components/generated/parts.tsx", code), [
    "structure/allowed-folders",
  ]);
});

test("exported use* functions live in a hooks folder", async () => {
  const eslint = linter(import.meta.dirname, ...reactStructure());
  const hook = {
    declared: "export function useTimer() { return 1; }",
    arrow: "export const useTimer = () => 1;",
    listed: "const useTimer = () => 1; export { useTimer };",
  };
  for (const code of Object.values(hook)) {
    assert.deepEqual(await ruleIds(eslint, "src/features/run/hooks/use-timer.ts", code), [], code);
    assert.deepEqual(await ruleIds(eslint, "src/lib/timer.ts", code), ["structure/hook-location"], code);
  }
  assert.deepEqual(await ruleIds(eslint, "src/lib/timer.ts", "export const user = 1; export function useless() {}"), []);
  assert.deepEqual(await ruleIds(eslint, "src/lib/timer.ts", "function useTimer() { return 1; } export const timer = useTimer;"), []);
});

test("hook exports: re-exports, default exports and shadcn ui are handled", async () => {
  const eslint = linter(import.meta.dirname, ...reactStructure());
  assert.deepEqual(await ruleIds(eslint, "src/lib/index.ts", 'export { useTimer } from "../hooks/use-timer";'), []);
  assert.deepEqual(await ruleIds(eslint, "src/lib/index.ts", 'export * from "../hooks/use-timer";'), []);
  assert.deepEqual(await ruleIds(eslint, "src/lib/timer.ts", "export default function useTimer() { return 1; }"), ["structure/hook-location"]);
  assert.deepEqual(await ruleIds(eslint, "src/hooks/use-timer.ts", "export default function useTimer() { return 1; }"), []);
  assert.deepEqual(await ruleIds(eslint, "src/components/ui/form.tsx", "export function useFormField() { return 1; }"), []);
});


test("uiFolder moves the shadcn exemptions in all three rules", async () => {
  const eslint = linter(import.meta.dirname, ...reactStructure({ uiFolder: "components/shadcn" }));
  const two = "export function A() { return <a />; } export function B() { return <b />; }";
  assert.deepEqual(await ruleIds(eslint, "src/components/shadcn/button.tsx", two), []);
  assert.deepEqual(await ruleIds(eslint, "src/components/shadcn/form.tsx", "export function useFormField() { return 1; }"), []);
  assert.deepEqual(await ruleIds(eslint, "src/components/shadcn/inner/value.ts"), ["structure/allowed-folders"]);
  const hook = "export function useFormField() { return 1; }";
  // why: with another uiFolder, components/ui is an ordinary nested folder again
  assert.deepEqual(await ruleIds(eslint, "src/components/ui/button.tsx", two), ["structure/allowed-folders", "react/no-multi-comp"]);
  assert.deepEqual(await ruleIds(eslint, "src/components/ui/value.ts"), ["structure/allowed-folders"]);
  assert.deepEqual(await ruleIds(eslint, "src/components/ui/form.tsx", hook), ["structure/allowed-folders", "structure/hook-location"]);
});
