export { featureBoundaries } from "./feature-boundaries.mjs";
export { reactEffects } from "./react-effects.mjs";
export { reactStructure } from "./react-structure.mjs";

import eslintComments from "@eslint-community/eslint-plugin-eslint-comments";
import js from "@eslint/js";
import unicorn from "eslint-plugin-unicorn";
import tseslint from "typescript-eslint";
import { noComments } from "./no-comments.mjs";

const TEST_FILES = ["**/*.test.*", "**/*.spec.*"];
const TYPESCRIPT_FILES = ["**/*.{ts,tsx,mts,cts}"];

export const nameAllowList = {
  props: true,
  Props: true,
  ctx: true,
  args: true,
  Args: true,
  ref: true,
  Ref: true,
  refs: true,
  Refs: true,
  env: true,
  Env: true,
  prev: true,
  params: true,
  Params: true,
  param: true,
  Param: true,
  obj: true,
  fn: true,
  i: true,
  utils: true,
};

export const absoluteImportsOnly = {
  rules: {
    "no-restricted-imports": [
      "error",
      {
        patterns: [
          {
            regex: String.raw`^\.\.?(/|$)`,
            message: "Import through the project's alias (for example @/), not a relative path.",
          },
        ],
      },
    ],
  },
};

export default [
  { ignores: ["dist/**", "build/**", "coverage/**"] },

  js.configs.recommended,
  ...tseslint.configs.strict,
  {
    rules: {
      "@typescript-eslint/no-unused-vars": [
        "error",
        { argsIgnorePattern: "^_", varsIgnorePattern: "^_" },
      ],
      "no-duplicate-imports": ["error", { includeExports: false }],
    },
  },
  {
    files: TYPESCRIPT_FILES,
    languageOptions: { parserOptions: { projectService: true } },
  },
  {
    files: TYPESCRIPT_FILES,
    ignores: TEST_FILES,
    rules: {
      "@typescript-eslint/no-floating-promises": "error",
      "@typescript-eslint/no-misused-promises": [
        "error",
        { checksVoidReturn: { attributes: false } },
      ],
      complexity: ["error", { max: 15 }],
    },
  },

  unicorn.configs.recommended,
  {
    rules: {
      "unicorn/name-replacements": ["error", { allowList: nameAllowList }],
      "unicorn/no-array-reduce": "off",
      "unicorn/text-encoding-identifier-case": ["error", { withDash: true }],
      // why: it allows one parenthesized level and Prettier removes the parentheses, so the two fight; core `no-nested-ternary` below has no such exemption
      "unicorn/no-nested-ternary": "off",
      // why: a nested ternary hides a decision table; name a helper, use early returns or a lookup instead
      "no-nested-ternary": "error",
      // why: React, the DOM and most backends use null explicitly
      "unicorn/no-null": "off",
      // why: a boolean prefix and await over .then are judged in review, not by lint
      "unicorn/consistent-boolean-name": "off",
      "unicorn/prefer-await": "off",
      "unicorn/filename-case": ["error", { cases: { kebabCase: true } }],
      // TODO: unicorn 64–79 added these to `recommended` and they are not judged yet
      //   (no-non-function-verb-prefix only reports once type information is on);
      //   adopt or drop each one deliberately.
      "unicorn/consistent-conditional-object-spread": "off",
      "unicorn/max-nested-calls": "off",
      "unicorn/new-for-builtins": "off",
      "unicorn/no-asterisk-prefix-in-documentation-comments": "off",
      "unicorn/no-break-in-nested-loop": "off",
      "unicorn/no-declarations-before-early-exit": "off",
      "unicorn/no-non-function-verb-prefix": "off",
      "unicorn/no-optional-chaining-on-undeclared-variable": "off",
      "unicorn/no-return-array-push": "off",
      "unicorn/no-top-level-assignment-in-function": "off",
      "unicorn/no-unnecessary-array-flat-map": "off",
      "unicorn/no-unnecessary-global-this": "off",
      "unicorn/no-unnecessary-parameters": "off",
      "unicorn/no-unreadable-for-of-expression": "off",
      "unicorn/numeric-separators-style": "off",
      "unicorn/prefer-array-from-map": "off",
      "unicorn/prefer-combined-guards": "off",
      "unicorn/prefer-continue": "off",
      "unicorn/prefer-default-parameters": "off",
      "unicorn/prefer-else-if": "off",
      "unicorn/prefer-global-number-constants": "off",
      "unicorn/prefer-group-by": "off",
      "unicorn/prefer-number-coercion": "off",
      "unicorn/prefer-promise-with-resolvers": "off",
      "unicorn/prefer-simple-condition-first": "off",
      "unicorn/prefer-smaller-scope": "off",
      "unicorn/prefer-split-limit": "off",
      "unicorn/prefer-string-repeat": "off",
      "unicorn/prefer-ternary": "off",
      "unicorn/prefer-unicode-code-point-escapes": "off",
      "unicorn/single-line-block-comment-style": "off",
    },
  },

  {
    ignores: TEST_FILES,
    rules: {
      "max-lines": ["error", { max: 300, skipBlankLines: true, skipComments: true }],
    },
  },
  {
    plugins: { local: { rules: { "no-comments": noComments } } },
    rules: { "local/no-comments": "error" },
  },
  {
    plugins: { "@eslint-community/eslint-comments": eslintComments },
    rules: {
      "@eslint-community/eslint-comments/require-description": [
        "error",
        { ignore: ["eslint", "eslint-enable", "eslint-env", "exported", "global", "globals"] },
      ],
    },
  },
];
