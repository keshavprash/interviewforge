import js from "@eslint/js";
import react from "eslint-plugin-react";
import hooks from "eslint-plugin-react-hooks";

export default [
  { ignores: ["dist/**", "node_modules/**"] },
  js.configs.recommended,
  {
    files: ["e2e/**/*.js", "playwright.config.js"],
    languageOptions: { globals: { process: "readonly", Buffer: "readonly" } }
  },
  {
    files: ["**/*.{js,jsx}"],
    plugins: { react, "react-hooks": hooks },
    languageOptions: {
      globals: {
        window: "readonly",
        document: "readonly",
        navigator: "readonly",
        crypto: "readonly",
        localStorage: "readonly",
        Blob: "readonly",
        FormData: "readonly",
        MediaRecorder: "readonly",
        SpeechSynthesisUtterance: "readonly"
      },
      parserOptions: { ecmaFeatures: { jsx: true } }
    },
    rules: {
      "react/react-in-jsx-scope": "off",
      "react/jsx-uses-vars": "error",
      "react-hooks/rules-of-hooks": "error",
      "react-hooks/exhaustive-deps": "warn"
    },
    settings: { react: { version: "detect" } }
  }
];
