const js = require("@eslint/js");
const globals = require("globals");

module.exports = [
  { ignores: ["dist/**", "node_modules/**"] },
  {
    files: ["litter-map.js"],
    languageOptions: {
      sourceType: "script",
      globals: {
        ...globals.browser,
        L: "readonly",
        firebase: "readonly",
        db: "readonly",
        initBackend: "readonly",
      },
    },
    rules: {
      ...js.configs.recommended.rules,
      // Top-level functions are called from inline HTML event handlers
      "no-unused-vars": ["error", {
        vars: "local",
        args: "after-used",
        ignoreRestSiblings: true,
      }],
    },
  },
  {
    files: ["backend/*.js"],
    languageOptions: {
      sourceType: "script",
      globals: {
        ...globals.browser,
        firebase: "readonly",
        CFG: "readonly",
        uid: "readonly",
        handleFirestoreSnapshot: "readonly",
      },
    },
    rules: {
      ...js.configs.recommended.rules,
      "no-unused-vars": ["error", { vars: "local", args: "after-used", ignoreRestSiblings: true }],
    },
  },
  {
    files: ["build.js"],
    languageOptions: {
      sourceType: "commonjs",
      globals: { ...globals.node },
    },
    rules: { ...js.configs.recommended.rules },
  },
];
