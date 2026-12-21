import rule from "../../rules/jsdoc-align-params.js";
import createRuleTester, { withoutFixes } from "../rule-tester.js";

const ruleTester = createRuleTester();

ruleTester.run("jsdoc-align-params", withoutFixes(rule), {
  valid: [
    "/**\n * Fetch a value.\n * @public\n * @param  {string} value\n * @return {string} Result.\n */\nfunction fetchValue(value) { return value; }",
    "/**\n * Produce values.\n * @protected\n * @internal\n * @generator\n * @param  {number} count\n * @yields {number} Next value.\n */\nfunction* values(count) { yield count; }",
    "/** A compact comment. */\nconst value = 1;",
    "/**\n * Find an entry.\n * @public\n * @param  {{a: string}}         options\n * @return {{name: string}|null} Entry\n */\nfunction findEntry(options) { return null; }",
    "/**\n * Find an entry.\n * @public\n * @return {{ name: string }} Entry\n */\nfunction findEntry() { return null; }",
    "/**\n * Missing scope is ignored.\n * @param {string} value\n */\nfunction ignored(value) { return value; }"
  ],

  invalid: [
    {
      code: "/**\n * Fetch a value.\n * @public\n * @param {string} value\n * @return {string} Result.\n */\nfunction fetchValue(value) { return value; }",
      errors: [
        {
          message: "JSDoc alignment issue"
        }
      ]
    },
    {
      code: "/**\n * Produce values.\n * @private\n * @generator\n * @param {number} count\n * @yields {number} Next value.\n */\nfunction* values(count) { yield count; }",
      errors: [
        {
          message: "JSDoc alignment issue"
        }
      ]
    }
  ]
});

ruleTester.run("jsdoc-align-params (fixes)", rule, {
  valid: [],

  invalid: [
    {
      code: "/**\n * Find an entry.\n * @public\n * @param {{a: string}} options\n * @return {{name: string}|null} Entry\n */\nfunction findEntry(options) { return null; }",
      output: "/**\n * Find an entry.\n * @public\n * @param  {{a: string}}         options\n * @return {{name: string}|null} Entry\n */\nfunction findEntry(options) { return null; }",
      errors: [
        {
          message: "JSDoc alignment issue"
        }
      ]
    }
  ]
});
