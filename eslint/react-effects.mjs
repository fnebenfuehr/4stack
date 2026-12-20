import effects from "eslint-plugin-react-you-might-not-need-an-effect";

const PLUGIN = "react-you-might-not-need-an-effect";

// why: the app registers `react-hooks` itself (like `react` for reactStructure); its rule is not in the plugin's recommended set
export function reactEffects({ sourceRoot = "src" } = {}) {
  return {
    files: [`${sourceRoot}/**/*.{ts,tsx}`],
    plugins: { [PLUGIN]: effects },
    rules: {
      "react-hooks/no-deriving-state-in-effects": "error",
      ...Object.fromEntries(Object.keys(effects.rules).map((name) => [`${PLUGIN}/${name}`, "error"])),
    },
  };
}
