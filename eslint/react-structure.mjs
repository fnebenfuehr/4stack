import path from "node:path";

const sharedFolders = ["components", "hooks", "lib"];

const allowedFolders = {
  meta: {
    schema: [
      {
        type: "object",
        properties: {
          sourceRoot: { type: "string" },
          rootFolders: { type: "array", items: { type: "string" } },
          featureFolders: { type: "array", items: { type: "string" } },
        },
        required: ["sourceRoot", "rootFolders", "featureFolders"],
        additionalProperties: false,
      },
    ],
    messages: {
      folder: "Move this file out of '{{folder}}'. Use one of these folders: {{allowed}}.",
      nested: "Move this file out of '{{folder}}'. Keep files directly in '{{parent}}'.",
    },
  },
  create(context) {
    const { sourceRoot, rootFolders, featureFolders } = context.options[0];
    const relative = path.relative(path.resolve(context.cwd, sourceRoot), context.physicalFilename);
    const folders = path.dirname(relative).split(path.sep);
    if (folders[0] === ".") return {};

    const inFeature = folders[0] === "features";
    const featureDepth = folders[2] === "features" ? 4 : 2;
    const depth = inFeature ? featureDepth : 0;
    const [folder, nested, deeper] = folders.slice(depth);
    const allowed = inFeature ? featureFolders : rootFolders;
    if (!allowed.includes(folder)) {
      return {
        Program(node) {
          context.report({
            node,
            messageId: "folder",
            data: { folder: folder ?? path.dirname(relative), allowed: allowed.join(", ") },
          });
        },
      };
    }

    const flat = featureFolders.includes(folder);
    const sharedUi = !inFeature && folder === "components" && nested === "ui";
    if (!flat || !nested || (sharedUi && !deeper)) return {};
    return {
      Program(node) {
        context.report({
          node,
          messageId: "nested",
          data: { folder: sharedUi ? deeper : nested, parent: sharedUi ? "components/ui" : folder },
        });
      },
    };
  },
};

const hookLocation = {
  meta: {
    schema: [{ type: "string" }],
    messages: { location: "Move this use-* file under a hooks folder." },
  },
  create(context) {
    const filename = context.physicalFilename;
    if (!/^use-.+\.tsx?$/.test(path.basename(filename))) return {};
    const root = path.resolve(context.cwd, context.options[0]);
    const folders = path.relative(root, path.dirname(filename)).split(path.sep);
    if (folders.includes("hooks")) return {};
    return {
      Program(node) {
        context.report({ node, messageId: "location" });
      },
    };
  },
};

const typeWrappers = new Set([
  "TSAsExpression",
  "TSInstantiationExpression",
  "TSNonNullExpression",
  "TSSatisfiesExpression",
  "TSTypeAssertion",
]);

const jsxArrowBody = {
  meta: {
    schema: [],
    messages: { nameHandler: "Name this handler above the JSX or outside the component." },
  },
  create(context) {
    return {
      "JSXAttribute > JSXExpressionContainer"(node) {
        let expression = node.expression;
        while (typeWrappers.has(expression.type)) expression = expression.expression;
        if (expression.type === "ArrowFunctionExpression" && expression.body.type === "BlockStatement") {
          context.report({ node: expression.body, messageId: "nameHandler" });
        }
      },
    };
  },
};

const structure = {
  rules: {
    "allowed-folders": allowedFolders,
    "hook-location": hookLocation,
    "jsx-arrow-body": jsxArrowBody,
  },
};

export function reactStructure({
  sourceRoot = "src",
  additionalFolders = [],
  additionalRootFolders = [],
  componentIgnores = [],
} = {}) {
  const featureFolders = [...sharedFolders, ...additionalFolders];
  const rootFolders = [...featureFolders, "features", "routes", ...additionalRootFolders];
  const jsxFiles = [`${sourceRoot}/**/*.{jsx,tsx}`];

  return [
    {
      files: [`${sourceRoot}/**/*.{js,jsx,ts,tsx}`],
      plugins: { structure },
      rules: {
        "structure/allowed-folders": ["error", { sourceRoot, rootFolders, featureFolders }],
        "structure/hook-location": ["error", sourceRoot],
      },
    },
    {
      files: jsxFiles,
      rules: { "structure/jsx-arrow-body": "error" },
    },
    {
      files: jsxFiles,
      ignores: [`${sourceRoot}/components/ui/**`, `${sourceRoot}/routes/**`, ...componentIgnores],
      rules: { "react/no-multi-comp": "error" },
    },
  ];
}
