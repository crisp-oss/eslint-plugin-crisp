import rule from "../../rules/no-early-return.js";
import createRuleTester from "../rule-tester.js";

const ruleTester = createRuleTester();

const lines = (...values) => values.join("\n");

const errors = [
  {
    messageId: "noEarlyReturn"
  }
];

ruleTester.run("no-early-return", rule, {
  valid: [
    // Main work wrapped in the 'if', fallback return after it
    lines(
      "function run() {",
      "  if (!condition) {",
      "    do_some_work();",
      "    do_more_work();",
      "",
      "    return Promise.resolve();",
      "  }",
      "",
      "  return Promise.reject();",
      "}"
    ),
    // Followed by less than 3 lines
    lines(
      "function run() {",
      "  if (condition) {",
      "    return false;",
      "  }",
      "",
      "  // Some comment",
      "  do_some_work();",
      "",
      "  return true;",
      "}"
    ),
    // Body does more than returning
    lines(
      "function run() {",
      "  if (condition) {",
      "    log_something();",
      "",
      "    return false;",
      "  }",
      "",
      "  do_some_work();",
      "  do_more_work();",
      "",
      "  return true;",
      "}"
    ),
    // Body does not return
    lines(
      "function run() {",
      "  if (condition) {",
      "    do_some_work();",
      "  }",
      "",
      "  do_some_work();",
      "  do_more_work();",
      "",
      "  return true;",
      "}"
    ),
    // Has an 'else' branch
    lines(
      "function run() {",
      "  if (condition) {",
      "    return false;",
      "  } else {",
      "    do_some_work();",
      "  }",
      "",
      "  do_some_work();",
      "  do_more_work();",
      "",
      "  return true;",
      "}"
    ),
    // Throws are not checked by default
    lines(
      "function run() {",
      "  if (condition) {",
      "    throw new Error();",
      "  }",
      "",
      "  do_some_work();",
      "  do_more_work();",
      "",
      "  return true;",
      "}"
    ),
    // Only the first 'if' of a block is checked by default
    lines(
      "function run() {",
      "  if (condition) {",
      "    do_some_work();",
      "  }",
      "",
      "  if (other_condition) {",
      "    return false;",
      "  }",
      "",
      "  do_some_work();",
      "  do_more_work();",
      "",
      "  return true;",
      "}"
    ),
    // Multi-line return in the following code counts as a single line
    lines(
      "function run() {",
      "  if (condition) {",
      "    return false;",
      "  }",
      "",
      "  do_some_work();",
      "",
      "  return Promise.all([",
      "    first_task(),",
      "    second_task()",
      "  ]);",
      "}"
    ),
    // Chain of guards with a single fallback return
    lines(
      "function run() {",
      "  if (a) {",
      "    return 1;",
      "  }",
      "",
      "  if (b) {",
      "    return 2;",
      "  }",
      "",
      "  return 3;",
      "}"
    ),
    // Chain of guards with a single fallback return, all 'if' checked
    {
      code: lines(
        "function run() {",
        "  if (a) {",
        "    return 1;",
        "  }",
        "",
        "  if (b) {",
        "    return 2;",
        "  }",
        "",
        "  if (c) return 3;",
        "",
        "  return 4;",
        "}"
      ),
      options: [
        {
          firstIfOnly: false
        }
      ]
    },
    // Configured minimum of following lines
    {
      code: lines(
        "function run() {",
        "  if (condition) {",
        "    return false;",
        "  }",
        "",
        "  do_some_work();",
        "  do_more_work();",
        "",
        "  return true;",
        "}"
      ),
      options: [
        {
          minFollowingLines: 4
        }
      ]
    }
  ],

  invalid: [
    {
      code: lines(
        "function run() {",
        "  // Comment or no comment here",
        "  if (condition) {",
        "    // Comment or no comment, does not count as a line",
        "    return false;",
        "  }",
        "",
        "  do_some_work();",
        "  do_more_work();",
        "",
        "  return true;",
        "}"
      ),
      errors
    },
    {
      code: lines(
        "function run() {",
        "  if (condition) {",
        "    return Promise.reject();",
        "  }",
        "",
        "  do_some_work();",
        "  do_more_work();",
        "",
        "  return Promise.resolve();",
        "}"
      ),
      errors
    },
    // Empty return, braceless 'if'
    {
      code: lines(
        "function run() {",
        "  if (condition) return;",
        "",
        "  do_some_work();",
        "  do_more_work();",
        "  do_even_more_work();",
        "}"
      ),
      errors
    },
    // Multi-line return in the body counts as a single line
    {
      code: lines(
        "function run() {",
        "  if (condition) {",
        "    return Promise.reject(",
        "      new Error(\"failed\")",
        "    );",
        "  }",
        "",
        "  do_some_work();",
        "  do_more_work();",
        "",
        "  return true;",
        "}"
      ),
      errors
    },
    // First 'if' after other statements, in a nested block
    {
      code: lines(
        "items.forEach((item) => {",
        "  let _value = item.value;",
        "",
        "  if (!_value) {",
        "    return;",
        "  }",
        "",
        "  do_some_work(_value);",
        "  do_more_work(_value);",
        "  do_even_more_work(_value);",
        "});"
      ),
      errors
    },
    // Chain of guards followed by the main code
    {
      code: lines(
        "function run() {",
        "  if (a) {",
        "    return 1;",
        "  }",
        "",
        "  if (b) {",
        "    return 2;",
        "  }",
        "",
        "  do_some_work();",
        "  do_more_work();",
        "",
        "  return 3;",
        "}"
      ),
      errors
    },
    // Configured to check throws
    {
      code: lines(
        "function run() {",
        "  if (condition) {",
        "    throw new Error();",
        "  }",
        "",
        "  do_some_work();",
        "  do_more_work();",
        "",
        "  return true;",
        "}"
      ),
      options: [
        {
          checkThrows: true
        }
      ],
      errors
    },
    // Configured to check all 'if' statements
    {
      code: lines(
        "function run() {",
        "  if (condition) {",
        "    do_some_work();",
        "  }",
        "",
        "  if (other_condition) {",
        "    return false;",
        "  }",
        "",
        "  do_some_work();",
        "  do_more_work();",
        "",
        "  return true;",
        "}"
      ),
      options: [
        {
          firstIfOnly: false
        }
      ],
      errors
    },
    // Configured maximum body lines
    {
      code: lines(
        "function run() {",
        "  if (condition) {",
        "    log_something();",
        "",
        "    return false;",
        "  }",
        "",
        "  do_some_work();",
        "  do_more_work();",
        "",
        "  return true;",
        "}"
      ),
      options: [
        {
          maxBodyLines: 2
        }
      ],
      errors
    }
  ]
});
