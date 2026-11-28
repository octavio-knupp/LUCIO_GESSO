import js from "@eslint/js";
import globals from "globals";
import noUnsanitized from "eslint-plugin-no-unsanitized";
import tsParser from "@typescript-eslint/parser";

export default [
    { ignores: ["node_modules/**", ".astro/**", "dist/**", ".netlify/**"] },
    js.configs.recommended,
    {
        files: ["src/**/*.ts"],
        languageOptions: { parser: tsParser, sourceType: "module", globals: { ...globals.browser } },
        plugins: { "no-unsanitized": noUnsanitized },
        rules: {
            /* Anti-XSS: proíbe HTML dinâmico inseguro */
            "no-undef": "off", // TypeScript checks names, including DOM types.
            "no-unsanitized/method": "error",
            "no-unsanitized/property": "error",
            "no-eval": "error",
            "no-implied-eval": "error",
            "no-new-func": "error",
            "no-script-url": "error"
        }
    },
    {
        /* testes E2E: parte do código roda dentro da página (page.evaluate) */
        files: ["tests/e2e/**/*.mjs"],
        languageOptions: { globals: { ...globals.browser } }
    },
    {
        files: ["tests/**/*.mjs", "scripts/**/*.mjs", "eslint.config.js", "astro.config.mjs"],
        languageOptions: { sourceType: "module", globals: { ...globals.node } },
        rules: { "no-eval": "error", "no-implied-eval": "error", "no-new-func": "error" }
    }
];
