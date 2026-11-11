import js from "@eslint/js";
import stylistic from "@stylistic/eslint-plugin";
import prettier from "eslint-config-prettier";
import importPlugin from "eslint-plugin-import";
import jsxA11y from "eslint-plugin-jsx-a11y";
import react from "eslint-plugin-react";
import reactHooks from "eslint-plugin-react-hooks";
import reactRefresh from "eslint-plugin-react-refresh";
import unusedImports from "eslint-plugin-unused-imports";
import tseslint from "typescript-eslint";

export default tseslint.config(
  {
    ignores: ["dist/**", "build/**", "storybook-static/**", ".react-router/**", "node_modules/**"],
  },

  js.configs.recommended,
  ...tseslint.configs.recommended,
  prettier,

  {
    // Style rules are errors, not warnings, so they hold for people and AI agents alike
    // (`npm run lint` allows zero warnings). ESLint 9 deprecated its built-in formatting rules;
    // the @stylistic versions are the maintained replacements.
    files: ["**/*.{js,jsx,ts,tsx}"],
    plugins: { "@stylistic": stylistic },
    rules: {
      curly: ["error", "all"],
      "@stylistic/brace-style": ["error", "1tbs", { allowSingleLine: false }],
      "nonblock-statement-body-position": ["error", "below"],
      "@stylistic/lines-between-class-members": [
        "error",
        "always",
        { exceptAfterSingleLine: true },
      ],
      "@stylistic/padding-line-between-statements": [
        "error",
        { blankLine: "always", prev: "import", next: "*" },
        { blankLine: "any", prev: "import", next: "import" },
        { blankLine: "always", prev: "*", next: "return" },
        { blankLine: "always", prev: "*", next: "export" },
        { blankLine: "always", prev: "export", next: "*" },
        {
          blankLine: "always",
          prev: ["const", "let", "var"],
          next: ["block-like", "if", "for", "while", "switch", "try"],
        },
        {
          blankLine: "always",
          prev: ["if", "for", "while", "switch", "try"],
          next: ["if", "for", "while", "switch", "try"],
        },
        {
          blankLine: "any",
          prev: ["const", "let", "var"],
          next: ["const", "let", "var"],
        },
      ],
    },
  },

  {
    // vanilla-extract styles: one CSS property per line, even when the object would fit on one.
    files: ["**/*.css.ts"],
    rules: {
      "@stylistic/object-curly-newline": [
        "error",
        { ObjectExpression: { minProperties: 1, consistent: true } },
      ],
      "@stylistic/object-property-newline": ["error", { allowAllPropertiesOnSameLine: false }],
    },
  },

  {
    files: ["**/*.{ts,tsx}"],

    plugins: {
      react,
      "react-hooks": reactHooks,
      "jsx-a11y": jsxA11y,
      import: importPlugin,
      "unused-imports": unusedImports,
      "react-refresh": reactRefresh,
    },

    languageOptions: {
      parserOptions: {
        ecmaFeatures: {
          jsx: true,
        },
      },
    },

    settings: {
      react: {
        version: "detect",
      },
      "import/resolver": {
        typescript: true,
      },
    },

    rules: {
      ...react.configs.recommended.rules,
      ...react.configs["jsx-runtime"].rules,
      ...reactHooks.configs.recommended.rules,
      ...jsxA11y.configs.recommended.rules,

      "react-refresh/only-export-components": ["warn", { allowConstantExport: true }],

      "@typescript-eslint/consistent-type-imports": ["warn", { prefer: "type-imports" }],
      "react/jsx-no-leaked-render": "warn",
      "react/no-array-index-key": "warn",
      "react/no-unstable-nested-components": ["warn", { allowAsProps: true }],

      "unused-imports/no-unused-imports": "error",
      "unused-imports/no-unused-vars": [
        "warn",
        {
          vars: "all",
          varsIgnorePattern: "^_",
          args: "after-used",
          argsIgnorePattern: "^_",
        },
      ],

      "import/order": [
        "warn",
        {
          groups: [
            "builtin",
            "external",
            "internal",
            ["parent", "sibling", "index"],
            "object",
            "type",
          ],
          "newlines-between": "always",
          alphabetize: {
            order: "asc",
            caseInsensitive: true,
          },
        },
      ],
      "import/newline-after-import": ["warn", { count: 1 }],

      "react/prop-types": "off",
    },
  },

  {
    files: ["app/root.tsx", "app/routes/**/*.{ts,tsx}"],
    rules: {
      "react-refresh/only-export-components": [
        "warn",
        {
          allowConstantExport: true,
          allowExportNames: [
            "action",
            "clientAction",
            "clientLoader",
            "ErrorBoundary",
            "headers",
            "HydrateFallback",
            "Layout",
            "links",
            "loader",
            "meta",
            "shouldRevalidate",
          ],
        },
      ],
    },
  },
);
