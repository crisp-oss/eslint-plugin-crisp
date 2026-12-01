import rule from "../../rules/promise-chain-style.js";
import createRuleTester from "../rule-tester.js";

const ruleTester = createRuleTester();

const lines = (...values) => values.join("\n");

ruleTester.run("promise-chain-style", rule, {
  valid: [
    lines(
      "function run() {",
      "  return Promise.resolve()",
      "    .then(() => {",
      "      return asyncFn();",
      "    })",
      "    .then(() => {",
      "      return nextAsyncFn();",
      "    });",
      "}"
    ),
    lines(
      "class Runner {",
      "  run() {",
      "    Promise.resolve()",
      "      .then(() => {",
      "        return asyncFn();",
      "      });",
      "  }",
      "}"
    ),
    // Not first-level in the function
    lines(
      "function run() {",
      "  if (condition) {",
      "    return asyncFn().then(handle);",
      "  }",
      "}"
    ),
    // Not a named function
    "const run = () => {\n  return asyncFn().then(handle);\n};",
    "items.forEach(function () {\n  return asyncFn().then(handle);\n});",
    // Not directly the statement
    lines(
      "function run() {",
      "  return wrap(asyncFn().then(handle));",
      "}"
    ),
    // Top-level module code
    "asyncFn().then(handle);"
  ],

  invalid: [
    {
      code: lines(
        "function run() {",
        "  return asyncFn()",
        "    .then(() => {",
        "      return nextAsyncFn();",
        "    });",
        "}"
      ),
      errors: [
        {
          messageId: "startWithPromiseResolve",
          line: 2
        }
      ]
    },
    {
      code: lines(
        "class Runner {",
        "  run() {",
        "    this._promise",
        "      .then(handle)",
        "      .catch(handleError);",
        "  }",
        "}"
      ),
      errors: [
        {
          messageId: "startWithPromiseResolve",
          line: 3
        }
      ]
    },
    {
      code: lines(
        "const methods = {",
        "  run: function () {",
        "    return Promise.resolve(value).then(handle);",
        "  }",
        "};"
      ),
      errors: [
        {
          messageId: "startWithPromiseResolve",
          line: 3
        }
      ]
    },
    {
      code: lines(
        "function run() {",
        "  return Promise.all([first(), second()])",
        "    .then(handle);",
        "}"
      ),
      errors: [
        {
          messageId: "startWithPromiseResolve",
          line: 2
        }
      ]
    }
  ]
});
