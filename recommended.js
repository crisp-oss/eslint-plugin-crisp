import globals from "globals";
import pluginJSDoc from "eslint-plugin-jsdoc";
import pluginJSONC from "eslint-plugin-jsonc";
import * as parserJSONC from "jsonc-eslint-parser";

const MAX_LINE_LENGTH = 100;

export default function configRecommended(pluginCrisp) {
  return [
    pluginJSDoc.configs["flat/recommended"],

    {
      files: [
        "*.js", "**/*.js"
      ],

      languageOptions: {
        ecmaVersion: 2020,

        globals: {
          ...globals.browser,
          ...globals.node
        }
      },

      plugins: {
        jsdoc: pluginJSDoc,
        crisp: pluginCrisp
      },

      settings: {
        jsdoc: {
          tagNamePreference: {
            returns: "return"
          },

          preferredTypes: {
            Array: "array",
            Integer: "number"
          }
        }
      },

      rules: {
        // General JS rules
        "array-callback-return": ["error", { checkForEach: true }],
        "arrow-parens": ["error", "always"],
        "brace-style": [
          "error",
          "1tbs",

          {
            "allowSingleLine": true
          }
        ],
        "comma-dangle": ["error", "never"],
        "comma-style": ["error", "last"],
        "curly": "error",
        "default-param-last": "error",
        "default-case-last": "error",
        "dot-notation": "error",
        "eqeqeq": "error",
        "eol-last": "error",
        "for-direction": "error",
        "function-paren-newline": ["error", "consistent"],
        "indent": [
          "error",
          2,

          {
            "SwitchCase": 1,
            "FunctionDeclaration": {
              "parameters": "off"
            },
            "FunctionExpression": {
              "parameters": "off"
            },
            "CallExpression": {
              "arguments": "off"
            },
            "VariableDeclarator": 1,
            "outerIIFEBody": 0,
            "ArrayExpression": "first",
            "ObjectExpression": "first",
            "ImportDeclaration": "first",
            "flatTernaryExpressions": false,
            "ignoredNodes": [
              "BinaryExpression",
              "ConditionalExpression",
              // 'crisp/if-condition-style' formats the condition inside 'if (...)'. \
              //   'indent' still checks the code inside '{ ... }'.
              "IfStatement > *.test",
              "IfStatement > *.test *",
              "VariableDeclarator > CallExpression",
              "CallExpression > ArrayExpression"
            ]
          }
        ],
        "key-spacing": ["error", { "beforeColon": false, "afterColon": true }],
        "keyword-spacing": "error",
        "linebreak-style": ["error", "unix"],
        "max-len": ["error", {
          "code": MAX_LINE_LENGTH,
          "ignorePattern": "^\\s*(?:\\/\\*\\*|\\*) @(?:import|typedef|property)"
        }],
        "no-console": "warn",
        "no-debugger": "warn",
        "no-eval": "error",
        "no-magic-numbers": [
          "error",

          {
            "ignore": [-1, 0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 100],
            "ignoreArrayIndexes": true,
            "ignoreDefaultValues": true
          }
        ],
        "no-multi-str": "error",
        "no-multi-spaces": "error",
        "no-mixed-spaces-and-tabs": "error",
        "no-tabs": "error",
        "no-trailing-spaces": "error",
        "no-undef": "error",
        "no-unused-vars": "warn",
        "no-unsafe-optional-chaining": "error",
        "object-curly-newline": [
          "error",

          {
            "multiline": true, "consistent": true
          }
        ],
        "object-curly-spacing": ["error", "always"],
        "object-shorthand": ["error", "never"],
        "padded-blocks": ["error", "never"],
        "padding-line-between-statements": [
          "error",

          { "blankLine": "always", "prev": "let", "next": "*" },
          { "blankLine": "any", "prev": "let", "next": "let" },
          { "blankLine": "always", "prev": "const", "next": "*" },
          { "blankLine": "any", "prev": "const", "next": "const" },
          { "blankLine": "always", "prev": "block-like", "next": "*" },
          { "blankLine": "always", "prev": "*", "next": "break" },
          { "blankLine": "any", "prev": "empty", "next": "break" },
          { "blankLine": "always", "prev": "*", "next": "block-like" },
          { "blankLine": "any", "prev": "case", "next": "case" },
          { "blankLine": "always", "prev": "continue", "next": "*" },
          { "blankLine": "always", "prev": "break", "next": "*" }
        ],
        "prefer-object-spread": "error",
        "quotes": [
          "error",
          "double",

          {
            "avoidEscape": true, "allowTemplateLiterals": true
          }
        ],
        "quote-props": ["error", "as-needed"],
        "semi": ["error", "always"],
        "semi-style": ["error", "last"],
        "space-before-blocks": "error",
        "space-in-parens": ["error", "never"],
        "space-infix-ops": "error",

        // Crisp JS rules
        "crisp/align-comments": "error",
        "crisp/consecutive-line-comments": "error",
        "crisp/arrow-block-newline": "error",
        "crisp/assignment-parenthesis": "error",
        "crisp/const": "error",
        "crisp/constructor-variables": "error",
        "crisp/enforce-optional": "error",
        "crisp/explicit-promise-return": "error",
        "crisp/header-check": "error",
        "crisp/header-comments-check": "error",
        "crisp/if-condition-style": [
          "error",

          {
            "maxLength": MAX_LINE_LENGTH
          }
        ],
        "crisp/local-function-prefix": "error",
        "crisp/logger-arguments": "error",
        "crisp/methods-naming": "error",
        "crisp/methods-ordering": "error",
        "crisp/multiline-comment-end-backslash": "error",
        "crisp/newline-after-switch-case": "error",
        "crisp/no-async": "error",
        "crisp/no-camel-case": "error",
        "crisp/no-early-return": "error",
        "crisp/no-extra-line-within-function": "error",
        "crisp/no-init-before-promise-chain": "error",
        "crisp/no-inline-function-in-ternary": "error",
        "crisp/no-multiline-chained-declarations": "error",
        "crisp/no-nested-promises": [
          "error",

          {
            "allowMaxLines": 3
          }
        ],
        "crisp/no-var-in-blocks": "error",
        "crisp/object-multiline": "error",
        "crisp/no-short-parameters": [
          "error",

          {
            "exceptions": ["_", "$"]
          }
        ],
        "crisp/one-space-after-operator": [
          "error",

          {
            "checkColon": false
          }
        ],
        "crisp/optional-arguments-comments": "error",
        "crisp/private-methods-order": "error",
        "crisp/promise-all-naming": "error",
        "crisp/promise-chain-style": "error",
        "crisp/regex-in-constructor": "error",
        "crisp/ternary-operator-style": "error",
        "crisp/ternary-parenthesis": "error",
        "crisp/time-constant-comment": "error",
        "crisp/constants-comments": "error",
        "crisp/contextual-comment-ratio": "error",
        "crisp/contextual-comment-syntax": "error",
        "crisp/two-lines-between-class-members": "error",
        "crisp/types-block-order": "error",
        "crisp/variable-names": "error",

        // General JSDoc rules
        "jsdoc/no-undefined-types": "off",
        "jsdoc/reject-any-type": "off",
        "jsdoc/reject-function-type": "off",
        "jsdoc/require-returns": "off",
        "jsdoc/require-jsdoc": [
          "error",

          {
            require: {
              "FunctionDeclaration": true,
              "MethodDefinition": true,
              "ClassDeclaration": true,
              "ArrowFunctionExpression": false,
              "FunctionExpression": false
            }
          }
        ],
        "jsdoc/require-param-description": "off",
        "jsdoc/require-property-description": "off",
        "jsdoc/sort-tags": [
          "error",

          {
            reportTagGroupSpacing: false,
            tagSequence: [
              {
                tags: [
                  "private",
                  "protected",
                  "public",
                  "internal",

                  "class",
                  "classdesc",
                  "augments",
                  "template",

                  "generator",

                  "param",
                  "return",
                  "yields"
                ]
              }
            ]
          }
        ],

        // Crisp JSDoc rules
        "crisp/jsdoc-align-params": "error",
        "crisp/jsdoc-check-indentation": "error",
        "crisp/jsdoc-enforce-classdesc": "error",
        "crisp/jsdoc-require-description-uppercase": "error",
        "crisp/jsdoc-description-length": [
          "error",

          {
            "maxLines": 1
          }
        ],
        "crisp/jsdoc-typedef-align": "error",
        "crisp/jsdoc-union-spacing": "error",
        "crisp/jsdoc-promise-chain-variables": "error"
      }
    },

    {
      files: ["**/*.json"],

      languageOptions: {
        parser: parserJSONC,

        parserOptions: {
          jsonSyntax: "JSON"
        }
      },

      plugins: {
        jsonc: pluginJSONC,
        crisp: pluginCrisp
      },

      rules: {
        "jsonc/key-spacing": ["error", {
          "beforeColon": false,
          "afterColon": true,
          "mode": "strict"
        }],

        // Crisp JSON rules
        "crisp/json-block-spacing": "error"
      }
    },

    {
      // Disable stringent JSON rules for auto-generated JSON files at root (eg. \
      //   'package.json'), and in hidden folders at any depth (eg. '.vscode/')
      files: [
        "*.json",
        "**/.*/**/*.json"
      ],

      rules: {
        "crisp/json-block-spacing": "off"
      }
    }
  ];
}
