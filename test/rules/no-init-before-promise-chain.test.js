import rule from "../../rules/no-init-before-promise-chain.js";
import createRuleTester from "../rule-tester.js";

const ruleTester = createRuleTester();

const lines = (...values) => values.join("\n");

ruleTester.run("no-init-before-promise-chain", rule, {
  valid: [
    lines(
      "class Checker {",
      "  check(website_id, plan, do_count_invites = false) {",
      "    let _plan_name, _operators_count,",
      "      _total_limit;",
      "",
      "    let _another_variable;",
      "",
      "    // Promise chain here",
      "    return Promise.resolve()",
      "      .then(() => {",
      "        _total_limit = 0;",
      "      });",
      "  }",
      "}"
    ),
    // Constants always require a value
    lines(
      "function check() {",
      "  const _limit = 10;",
      "",
      "  return Promise.resolve();",
      "}"
    ),
    // Not immediately followed by a promise chain
    lines(
      "function check() {",
      "  let _count = 0;",
      "",
      "  doSomeWork();",
      "",
      "  return Promise.resolve();",
      "}"
    ),
    lines(
      "function check() {",
      "  let _count = 0;",
      "",
      "  return doSomeWork().then(handle);",
      "}"
    ),
    lines(
      "function check() {",
      "  let _count = 0;",
      "",
      "  return _count;",
      "}"
    )
  ],

  invalid: [
    {
      code: lines(
        "class Checker {",
        "  check(website_id, plan, do_count_invites = false) {",
        "    let _plan_name, _operators_count,",
        "      _total_limit = 0;",
        "",
        "    let _another_variable = true;",
        "",
        "    // Promise chain here",
        "    return Promise.resolve();",
        "  }",
        "}"
      ),
      errors: [
        {
          messageId: "noInit",
          line: 4,
          data: {
            name: "_total_limit"
          }
        },
        {
          messageId: "noInit",
          line: 6,
          data: {
            name: "_another_variable"
          }
        }
      ]
    },
    {
      code: lines(
        "const check = () => {",
        "  const _limit = 10;",
        "  var _count = 0;",
        "",
        "  return Promise.resolve()",
        "    .then(() => {",
        "      return doSomeWork();",
        "    })",
        "    .catch(handleError);",
        "};"
      ),
      errors: [
        {
          messageId: "noInit",
          line: 3
        }
      ]
    }
  ]
});
