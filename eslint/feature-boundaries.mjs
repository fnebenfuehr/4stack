export function featureBoundaries(
  plugin,
  {
    sourceRoot = "src",
    app = `${sourceRoot}/routes/**`,
    feature = `${sourceRoot}/features/*/**`,
    shared = ["components", "hooks", "lib", "utils"].map((folder) => `${sourceRoot}/${folder}/**`),
    tsconfig = "tsconfig.json",
  } = {},
) {
  return {
    files: [`${sourceRoot}/**/*.{ts,tsx}`],
    plugins: { boundaries: plugin },
    settings: {
      "boundaries/elements": [
        { type: "app", pattern: app },
        { type: "feature", pattern: feature, capture: ["feature"] },
        { type: "shared", pattern: shared },
      ],
      "boundaries/ignore": ["**/*.test.*", "**/*.spec.*"],
      "import/resolver": { typescript: { alwaysTryTypes: true, project: tsconfig } },
    },
    rules: {
      "boundaries/dependencies": [
        "error",
        {
          default: "disallow",
          policies: [
            {
              from: { element: { type: "app" } },
              allow: { to: { element: { types: { anyOf: ["app", "feature", "shared"] } } } },
            },
            {
              from: { element: { type: "feature" } },
              allow: {
                to: [
                  { element: { type: "shared" } },
                  {
                    element: {
                      type: "feature",
                      captured: { feature: "{{from.element.captured.feature}}" },
                    },
                  },
                ],
              },
            },
            {
              from: { element: { type: "shared" } },
              allow: { to: { element: { type: "shared" } } },
            },
          ],
        },
      ],
    },
  };
}
