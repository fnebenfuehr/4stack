export function featureBoundaries(
  plugin,
  {
    sourceRoot = "src",
    app = `${sourceRoot}/routes/**`,
    feature = `${sourceRoot}/features/*/**`,
    shared = ["components", "hooks", "lib"].map((folder) => `${sourceRoot}/${folder}/**`),
    tsconfig = "tsconfig.json",
  } = {},
) {
  const subfeature = feature.replace(/\/\*\/\*\*$/, "/*/features/*/**");
  const subfeatureElements =
    subfeature === feature ? [] : [{ type: "subfeature", pattern: subfeature, capture: ["feature", "subfeature"] }];
  return {
    files: [`${sourceRoot}/**/*.{ts,tsx}`],
    plugins: { boundaries: plugin },
    settings: {
      "boundaries/elements": [
        { type: "app", pattern: app },
        ...subfeatureElements,
        { type: "feature", pattern: feature, capture: ["feature"] },
        { type: "shared", pattern: shared },
      ],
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
              from: { element: { types: { anyOf: ["feature", "subfeature"] } } },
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
              from: { element: { type: "feature" } },
              allow: {
                to: {
                  element: {
                    type: "subfeature",
                    captured: { feature: "{{from.element.captured.feature}}" },
                  },
                },
              },
            },
            {
              from: { element: { type: "subfeature" } },
              allow: {
                to: {
                  element: {
                    type: "subfeature",
                    captured: {
                      feature: "{{from.element.captured.feature}}",
                      subfeature: "{{from.element.captured.subfeature}}",
                    },
                  },
                },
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
