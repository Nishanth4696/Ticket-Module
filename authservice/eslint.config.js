import js from "@eslint/js";
import jsdoc from "eslint-plugin-jsdoc";
import globals from "globals";

export default [
  js.configs.recommended,

  {
    files: ["src/**/*.js"],

    languageOptions: {
      ecmaVersion: "latest",
      sourceType: "module",
      globals: {
        ...globals.node, // ✅ Adds Node globals (process, __dirname, etc.)
      },
    },

    plugins: {
      jsdoc,
    },

    rules: {
      "no-unused-vars": ["error", { argsIgnorePattern: "^_" }],
      "no-unreachable": "error",
      "no-unused-expressions": "error",
      "no-console": "warn",

      "jsdoc/require-jsdoc": [
        "error",
        {
          publicOnly: true,
          require: {
            FunctionDeclaration: true,
            MethodDefinition: true,
            ClassDeclaration: true,
            ArrowFunctionExpression: true,
          },
        },
      ],

      "jsdoc/require-param": "error",
      "jsdoc/require-returns": "error",
      "jsdoc/require-description": "error",
      "jsdoc/check-alignment": "error",
      "jsdoc/check-indentation": "error",
    },
  },
];
