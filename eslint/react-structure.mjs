import path from "node:path";

const sharedFolders = ["components", "hooks", "lib"];

const allowedFolders = {
  meta: {
    schema: [
      {
        type: "object",
        properties: {
          sourceRoot: { type: "string" },
          uiFolder: { type: "string" },
          rootFolders: { type: "array", items: { type: "string" } },
          featureFolders: { type: "array", items: { type: "string" } },
        },
        required: ["sourceRoot", "uiFolder", "rootFolders", "featureFolders"],
        additionalProperties: false,
      },
    ],
    messages: {
      folder: "Move this file out of '{{folder}}'. Use one of these folders: {{allowed}}.",
      nested: "Move this file out of '{{folder}}'. Keep files directly in '{{parent}}'.",
    },
  },
  create(context) {
    const { sourceRoot, uiFolder, rootFolders, featureFolders } = context.options[0];
    const ui = uiFolder.split("/");
    const relative = path.relative(path.resolve(context.cwd, sourceRoot), context.physicalFilename);
    const folders = path.dirname(relative).split(path.sep);
    if (folders[0] === ".") return {};

    const inFeature = folders[0] === "features";
    const featureDepth = folders[2] === "features" ? 4 : 2;
    const depth = inFeature ? featureDepth : 0;
    const [folder, nested] = folders.slice(depth);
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
    const sharedUi = !inFeature && ui.every((part, index) => folders[index] === part);
    const inside = folders[ui.length];
    if (!flat || !nested || (sharedUi && !inside)) return {};
    return {
      Program(node) {
        context.report({
          node,
          messageId: "nested",
          data: { folder: sharedUi ? inside : nested, parent: sharedUi ? uiFolder : folder },
        });
      },
    };
  },
};

const HOOK_NAME = /^use[A-Z]/;

function exportedHookNames(node) {
  const { declaration, specifiers } = node;
  // why: a re-export names a hook that lives elsewhere, where it is checked
  if (node.source) return [];
  const names = [];
  if (declaration?.type === "FunctionDeclaration" && declaration.id) names.push(declaration.id);
  if (declaration?.type === "VariableDeclaration") {
    for (const { id } of declaration.declarations) if (id.type === "Identifier") names.push(id);
  }
  for (const { exported } of specifiers) names.push(exported);
  return names.filter(({ name }) => HOOK_NAME.test(name ?? ""));
}

const hookLocation = {
  meta: {
    schema: [
      {
        type: "object",
        properties: { sourceRoot: { type: "string" }, uiFolder: { type: "string" } },
        required: ["sourceRoot", "uiFolder"],
        additionalProperties: false,
      },
    ],
    messages: {
      location: "Move this use-* file under a hooks folder.",
      exported: "Move '{{name}}' into a hooks folder. Hooks are exported only from there.",
    },
  },
  create(context) {
    const filename = context.physicalFilename;
    const { sourceRoot, uiFolder } = context.options[0];
    const root = path.resolve(context.cwd, sourceRoot);
    const folders = path.relative(root, path.dirname(filename)).split(path.sep);
    // why: shadcn code in the ui folder exports its own hooks (useFormField, useSidebar)
    const inUi = uiFolder.split("/").every((part, index) => folders[index] === part);
    if (folders.includes("hooks") || inUi) return {};
    return {
      Program(node) {
        if (/^use-.+\.tsx?$/.test(path.basename(filename))) context.report({ node, messageId: "location" });
      },
      ExportDefaultDeclaration({ declaration }) {
        if (declaration.type === "FunctionDeclaration" && HOOK_NAME.test(declaration.id?.name ?? "")) {
          context.report({ node: declaration.id, messageId: "exported", data: { name: declaration.id.name } });
        }
      },
      ExportNamedDeclaration(node) {
        for (const id of exportedHookNames(node)) {
          context.report({ node: id, messageId: "exported", data: { name: id.name } });
        }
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
  uiFolder = "components/ui",
} = {}) {
  const featureFolders = [...sharedFolders, ...additionalFolders];
  const rootFolders = [...featureFolders, "features", "routes", ...additionalRootFolders];
  const jsxFiles = [`${sourceRoot}/**/*.{jsx,tsx}`];

  return [
    {
      files: [`${sourceRoot}/**/*.{js,jsx,ts,tsx}`],
      plugins: { structure },
      rules: {
        "structure/allowed-folders": ["error", { sourceRoot, uiFolder, rootFolders, featureFolders }],
        "structure/hook-location": ["error", { sourceRoot, uiFolder }],
      },
    },
    {
      files: jsxFiles,
      rules: { "structure/jsx-arrow-body": "error" },
    },
    {
      files: jsxFiles,
      ignores: [`${sourceRoot}/${uiFolder}/**`, `${sourceRoot}/routes/**`, ...componentIgnores],
      rules: { "react/no-multi-comp": "error" },
    },
  ];
}
