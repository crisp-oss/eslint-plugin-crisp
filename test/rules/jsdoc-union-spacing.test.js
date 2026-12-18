import rule from "../../rules/jsdoc-union-spacing.js";
import createRuleTester from "../rule-tester.js";

const ruleTester = createRuleTester();

ruleTester.run("jsdoc-union-spacing", rule, {
  valid: [
    "/** @param {any[]|null|undefined} permissions */",
    "/** @type {Array.<string|number>} */",
    '/** @type {"left | right"|"none"} */',
    "/** @type {'left | right'|'none'} */",
    "/** @type {`left | right`|null} */",
    "/** @param {string} value A | B. */",
    "/** A description with {string | null}. */",
    "/** @example const value = left | right; */",
    "/* @type {string | null} */",
    "// @type {string | null}",
    "/** @type {string | null */",
    '/** @type {"unterminated | null} */',
    "const value = left | right;"
  ],
  invalid: [
    ...[
      "param", "arg", "argument", "property", "prop", "return", "returns",
      "type", "typedef", "yield", "yields", "throws", "exception"
    ].map(tag => ({
      code: `/**\n * @${tag} {any[] | null | undefined} permissions\n */`,
      output: `/**\n * @${tag} {any[]|null|undefined} permissions\n */`,
      errors: [
        { messageId: "unexpectedSpacing" },
        { messageId: "unexpectedSpacing" }
      ]
    })),
    {
      code: '/**\n * @param {Promise<(string |null)>| undefined} value Keep a | b in prose.\n * @return {"left | right" | "none"}\n */',
      output: '/**\n * @param {Promise<(string|null)>|undefined} value Keep a | b in prose.\n * @return {"left | right"|"none"}\n */',
      errors: [
        { messageId: "unexpectedSpacing" },
        { messageId: "unexpectedSpacing" },
        { messageId: "unexpectedSpacing" }
      ]
    },
    {
      code: "/** @type {any[] | null | undefined} */",
      output: "/** @type {any[]|null|undefined} */",
      errors: [
        { messageId: "unexpectedSpacing" },
        { messageId: "unexpectedSpacing" }
      ]
    },
    {
      code: "/** @return {{value: string | null, other: number | boolean}} */",
      output: "/** @return {{value: string|null, other: number|boolean}} */",
      errors: [
        { messageId: "unexpectedSpacing" },
        { messageId: "unexpectedSpacing" }
      ]
    },
    {
      code: "/** @type {Array.<string\t|number>| null} */",
      output: "/** @type {Array.<string|number>|null} */",
      errors: [
        { messageId: "unexpectedSpacing" },
        { messageId: "unexpectedSpacing" }
      ]
    },
    {
      code: '/** @type {"escaped \\" | literal" | null} */',
      output: '/** @type {"escaped \\" | literal"|null} */',
      errors: [{ messageId: "unexpectedSpacing" }]
    },
    {
      code: '/** @type {{"} | key": "*" | null}} */',
      output: '/** @type {{"} | key": "*"|null}} */',
      errors: [{ messageId: "unexpectedSpacing" }]
    },
    {
      code: "/** @type {* | null} */",
      output: "/** @type {*|null} */",
      errors: [{ messageId: "unexpectedSpacing" }]
    },
    {
      code: "/**\n * @type {string\n *   | null}\n */",
      output: "/**\n * @type {string\n *   |null}\n */",
      errors: [{ messageId: "unexpectedSpacing" }]
    },
    {
      code: "/**\r\n * @type {string | null}\r\n */",
      output: "/**\r\n * @type {string|null}\r\n */",
      errors: [{ messageId: "unexpectedSpacing" }]
    }
  ]
});
