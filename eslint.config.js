import js from "@eslint/js";
import globals from "globals";
import noUnsanitized from "eslint-plugin-no-unsanitized";

export default [
    { ignores: ["node_modules/**", ".netlify/**"] },
    js.configs.recommended,
    {
        files: ["public/JS/**/*.js", "public/JS/**/*.mjs"],
        languageOptions: { sourceType: "module", globals: { ...globals.browser } },
        plugins: { "no-unsanitized": noUnsanitized },
        rules: {
            /* Anti-XSS: proíbe HTML dinâmico inseguro */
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
        files: ["tests/**/*.mjs", "scripts/**/*.mjs", "eslint.config.js"],
        languageOptions: { sourceType: "module", globals: { ...globals.node } },
        rules: { "no-eval": "error", "no-implied-eval": "error", "no-new-func": "error" }
    }
];
