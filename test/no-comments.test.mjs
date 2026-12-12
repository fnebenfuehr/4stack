import assert from "node:assert/strict";
import { test } from "node:test";
import { ESLint } from "eslint";
import { noComments } from "../eslint/no-comments.mjs";

const eslint = new ESLint({
  overrideConfigFile: true,
  overrideConfig: [
    {
      files: ["**/*.jsx"],
      languageOptions: { parserOptions: { ecmaFeatures: { jsx: true } } },
      plugins: { local: { rules: { "no-comments": noComments } } },
      rules: { "local/no-comments": "error" },
    },
  ],
});

const CASES = [
  ["// why: a reason", 0],
  ["// WHY: a reason", 1],
  ["// Why: a reason", 1],
  ["// why:", 1],
  ["// why: see #123", 1],
  ["/* why: this reason\n * keeps going */", 1],
  ["const a = <div>{/* why: rationale */}</div>;", 0],
  ["// TODO: fix this\n//   and this too", 0],
  ["// TODOsomething\n// ordinary", 2],
  ["// TODO: fix\n// ordinary", 1],
  ["const a = 1; // TODO: fix this\n// ordinary", 2],
  ["// TODO(#12): x", 0],
  ["// FIXME: x", 0],
  ["// TODO:", 1],
  ["// eslint gibberish", 1],
  ["// prettier-ignored prose", 1],
  ["// biome-ignored prose", 1],
  ["/* global hostedGlobal:readonly */\nhostedGlobal;", 0],
  ['/* eslint no-console: "off" */', 0],
  ["// eslint-disable-next-line no-console\nconsole.log(1);", 0],
  ["// prettier-ignore\nconst b = 1;", 0],
  ["// @ts-expect-error: reason\nconst c = 1;", 0],
  ["// @ts-expect-error\nconst c = 1;", 1],
  ['/// <reference types="vite/client" />', 0],
  ["// plain", 1],
  ["/** @type {{ port: number }} */\nexport const config = { port: 8080 };", 0],
  ["/* @type {{ port: number }} */\nexport const c2 = { port: 1 };", 1],
  ["/** @type {{ port: number }} trailing prose */", 1],
  ['/* eslint "no-undef": "off" */\nexport const v = hostedGlobal;', 0],
  ["/* global $:readonly */\nexport const w = $;", 0],
  ["/* @type {this is prose} */", 1],
  ["/* @type {number} */\nconst n = 1;", 1],
  ["/** @type {number} */\nconst n2 = 1;", 0],
  ["/** @type this is prose */", 1],
  ["/** @type {number} and prose */", 1],
  ["/** doc */\nconst d = 1;", 1],
  ["// biome-ignore this is just prose", 1],
  ["// c8 ignore this is just prose", 1],
  ["// @type this is just prose", 1],
  ['/** @type {import("prettier").Config} */\nconst e = {};', 0],
  ["// eslint-enable-next-line no-undef", 1],
  ["/* eslint-disable no-console */\nconsole.log(1);\n/* eslint-enable no-console */", 0],
  ["// eslint-disable no-console", 1],
  ["export const x = 1; // TODO: fix this", 1],
  ["/* TODO: fix this\n more */", 1],
  ["// eslint-disable-line no-console", 0],
];

for (const [code, reported] of CASES) {
  test(`${reported} reported in ${JSON.stringify(code)}`, async () => {
    const [result] = await eslint.lintText(`${code}\n`, { filePath: "case.jsx" });
    const fatal = result.messages.filter((message) => message.fatal);
    assert.deepEqual(fatal, []);
    const comments = result.messages.filter((message) => message.ruleId === "local/no-comments");
    assert.equal(comments.length, reported);
  });
}
