import rule from "../../rules/jsdoc-promise-chain-variables.js";
import createRuleTester from "../rule-tester.js";

const ruleTester = createRuleTester();

const lines = (...values) => values.join("\n");

ruleTester.run("jsdoc-promise-chain-variables", rule, {
  valid: [
    lines(
      "function check() {",
      "  /** @type {string} */",
      "  let _variable_one;",
      "  /** @type {boolean} */",
      "  let _variable_two;",
      "",
      "  return Promise.resolve()",
      "    .then(() => {",
      "      return doSomeWork();",
      "    });",
      "}"
    ),
    lines(
      "class Checker {",
      "  check() {",
      "    /**",
      "     * @type {Array<string>}",
      "     */",
      "    let _items;",
      "",
      "    return Promise.resolve();",
      "  }",
      "}"
    ),
    // Constants are not checked
    lines(
      "function check() {",
      "  const _self = this;",
      "",
      "  return Promise.resolve();",
      "}"
    ),
    // Not followed by a promise chain
    lines(
      "function check() {",
      "  let _first, _second;",
      "",
      "  return doSomeWork().then(handle);",
      "}"
    ),
    lines(
      "function check() {",
      "  let _first;",
      "",
      "  doSomeWork();",
      "",
      "  return Promise.resolve();",
      "}"
    )
  ],

  invalid: [
    {
      code: lines(
        "function check() {",
        "  let _variable_one;",
        "  let _variable_two;",
        "",
        "  return Promise.resolve();",
        "}"
      ),
      errors: [
        {
          messageId: "missingType",
          line: 2,
          data: {
            name: "_variable_one"
          }
        },
        {
          messageId: "missingType",
          line: 3,
          data: {
            name: "_variable_two"
          }
        }
      ]
    },
    {
      code: lines(
        "function check() {",
        "  /** @type {string} */",
        "  let _variable_one;",
        "",
        "  /** @type {boolean} */",
        "  let _variable_two;",
        "",
        "  return Promise.resolve();",
        "}"
      ),
      output: lines(
        "function check() {",
        "  /** @type {string} */",
        "  let _variable_one;",
        "  /** @type {boolean} */",
        "  let _variable_two;",
        "",
        "  return Promise.resolve();",
        "}"
      ),
      errors: [
        {
          messageId: "noBlankLine",
          line: 6
        }
      ]
    },
    {
      code: lines(
        "function check() {",
        "  /** @type {boolean} */",
        "  let _variable_one,",
        "    /** @type {boolean} */",
        "    _variable_two;",
        "",
        "  return Promise.resolve();",
        "}"
      ),
      errors: [
        {
          messageId: "singleDeclaration",
          line: 3,
          data: {
            kind: "let"
          }
        }
      ]
    },
    {
      code: lines(
        "const check = () => {",
        "  /* Not a JSDoc */",
        "  let _first;",
        "  /** @type {string} */",
        "",
        "  let _second;",
        "",
        "  return Promise.resolve();",
        "};"
      ),
      errors: [
        {
          messageId: "missingType",
          line: 3
        },
        {
          messageId: "missingType",
          line: 6
        },
        {
          messageId: "noBlankLine",
          line: 6
        }
      ]
    }
  ]
});
