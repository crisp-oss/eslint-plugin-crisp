import rule from "../../rules/local-function-prefix.js";
import createRuleTester from "../rule-tester.js";

const ruleTester = createRuleTester();

function error(name, expected) {
  return {
    message: `Local function '${name}' should be prefixed with '_fn_' (eg. '${expected}').`
  };
}

ruleTester.run("local-function-prefix", rule, {
  valid: [
    "function run() { let _fn_handle = () => {}; }",
    "function run() { let _fn_handle = function() {}; }",
    "function run() { let _value = 1; }",
    "function run() { let _result = compute(); }",
    "function run() { let _handle; }",
    "function run() { const __handle = () => {}; }",
    "function run() { let { _handle } = object; }"
  ],

  invalid: [
    {
      code: "function run() { let _handle = () => {}; }",
      errors: [error("_handle", "_fn_handle")]
    },
    {
      code: "function run() { let _handle = function() {}; }",
      errors: [error("_handle", "_fn_handle")]
    },
    {
      code: "const run = () => { let _first = () => {}, _second = 1, _third = function named() {}; };",
      errors: [
        error("_first", "_fn_first"),
        error("_third", "_fn_third")
      ]
    },
    {
      code: "function run() { let _fnHandle = () => {}; }",
      errors: [error("_fnHandle", "_fn_fnHandle")]
    }
  ]
});
