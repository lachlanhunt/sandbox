import globals from "globals";
import pluginJs from "@eslint/js";
import { defineConfig } from "eslint/config";
import { configs as tseslintConfigs } from "typescript-eslint";
import { importX } from "eslint-plugin-import-x";
import { createTypeScriptImportResolver } from "eslint-import-resolver-typescript";
import eslintConfigPrettier from "eslint-config-prettier";

export default defineConfig(
    { files: ["**/*.{js,mjs,cjs,ts}"] },
    {
        languageOptions: {
            globals: globals.node,
            parserOptions: {
                projectService: true,
                tsconfigRootDir: import.meta.dirname,
            },
        },
    },
    pluginJs.configs.recommended,
    // tseslintConfigs.recommended,
    tseslintConfigs.recommendedTypeChecked,
    // tseslintConfigs.strict,
    // tseslintConfigs.strictTypeChecked,
    {
        rules: {
            "@typescript-eslint/no-unnecessary-condition": ["error", { allowConstantLoopConditions: true }],
        },
    },
    // tseslintConfigs.stylistic,
    tseslintConfigs.stylisticTypeChecked,
    {
        rules: {
            "@typescript-eslint/consistent-type-definitions": "off",
        },
    },

    importX.flatConfigs.recommended,
    importX.flatConfigs.typescript,
    {
        settings: {
            "import-x/resolver-next": [createTypeScriptImportResolver({ alwaysTryTypes: true })],
        },
    },
    {
        files: ["**/*.test.ts"],
        rules: {
            "@typescript-eslint/no-unsafe-assignment": "off",
        },
    },
    eslintConfigPrettier,
);
