import js from "@eslint/js";

const browser = {
  window: "readonly", document: "readonly", console: "readonly", localStorage: "readonly",
  URL: "readonly", history: "readonly", structuredClone: "readonly", FormData: "readonly", URLSearchParams: "readonly", fetch: "readonly", setTimeout: "readonly", clearTimeout: "readonly"
};
const rules = {
  "no-console": "off",
  "no-unused-vars": ["warn", { argsIgnorePattern: "^_", varsIgnorePattern: "^_" }],
  "no-undef": "error",
  eqeqeq: ["warn", "always"],
  curly: ["warn", "all"]
};

export default [
  { ignores: ["dist/**", "node_modules/**"] },
  js.configs.recommended,
  { files: ["src/**/*.js"], languageOptions: { ecmaVersion: "latest", sourceType: "module", globals: browser }, rules },
  { files: ["*.js", "*.mjs", "scripts/**/*.mjs"], languageOptions: { ecmaVersion: "latest", sourceType: "module", globals: { process: "readonly", console: "readonly" } }, rules }
];
