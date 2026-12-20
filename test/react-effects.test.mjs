import assert from "node:assert/strict";
import { test } from "node:test";
import { ESLint } from "eslint";
import reactHooks from "eslint-plugin-react-hooks";
import tseslint from "typescript-eslint";
import { reactEffects } from "../eslint/index.mjs";

const eslint = new ESLint({
  cwd: import.meta.dirname,
  overrideConfigFile: true,
  overrideConfig: [
    {
      files: ["**/*.{ts,tsx}"],
      languageOptions: { parser: tseslint.parser, parserOptions: { ecmaFeatures: { jsx: true } } },
      plugins: { "react-hooks": reactHooks },
    },
    reactEffects({ sourceRoot: "src" }),
  ],
});

async function ruleIds(code, filePath = "src/view.tsx") {
  const [result] = await eslint.lintText(code, { filePath });
  assert.equal(result.fatalErrorCount, 0);
  return result.messages.map((message) => message.ruleId);
}

test("state derived in an effect is reported", async () => {
  const code = [
    'import { useEffect, useState } from "react";',
    "export function View({ items }: { items: number[] }) {",
    "  const [count, setCount] = useState(0);",
    "  useEffect(() => { setCount(items.length); }, [items]);",
    "  return count;",
    "}",
  ].join("\n");
  const ids = await ruleIds(code);
  assert.ok(ids.includes("react-you-might-not-need-an-effect/no-derived-state"), ids.join(", "));
});

test("an effect that syncs with the outside world passes", async () => {
  const code = [
    'import { useEffect } from "react";',
    "export function View({ title }: { title: string }) {",
    "  useEffect(() => { document.title = title; }, [title]);",
    "  return null;",
    "}",
  ].join("\n");
  assert.deepEqual(await ruleIds(code), []);
});
