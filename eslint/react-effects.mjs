import effects from "eslint-plugin-react-you-might-not-need-an-effect";

const PLUGIN = "react-you-might-not-need-an-effect";

// why: listed by hand and the plugin pinned exactly, so a new rule in an update never turns the lint red by itself
const RULES = [
  "no-derived-state",
  "no-chain-state-updates",
  "no-event-handler",
  "no-adjust-state-on-prop-change",
  "no-reset-all-state-on-prop-change",
  "no-pass-live-state-to-parent",
  "no-pass-data-to-parent",
  "no-external-store-subscription",
  "no-initialize-state",
];

// why: the app registers `react-hooks` itself (like `react` for reactStructure); its rule is not in the plugin's recommended set
export function reactEffects({ sourceRoot = "src" } = {}) {
  return {
    files: [`${sourceRoot}/**/*.{ts,tsx}`],
    plugins: { [PLUGIN]: effects },
    rules: {
      "react-hooks/no-deriving-state-in-effects": "error",
      ...Object.fromEntries(RULES.map((name) => [`${PLUGIN}/${name}`, "error"])),
    },
  };
}
