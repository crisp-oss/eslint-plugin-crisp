import rule from "../../rules/ternary-operator-linebreak.js";
import createRuleTester from "../rule-tester.js";

const ruleTester = createRuleTester();
const error = {
  messageId: "leadingOperator"
};

ruleTester.run("ternary-operator-linebreak", rule, {
  valid: [
    "const result = ready ? first : second;",
    "const result = ready\n  ? first\n  : second;",
    "const result = (ready &&\n  enabled) ? first : second;",
    `const result = (
  this.options.primary === null && this.options.secondary === null
) ? value || null : null;`,
    "const result = (\n  ready && enabled\n) ? first : second;",
    "const result = ((\n  ready && enabled\n)) ? first : second;",
    "const result = first +\n  second;",
    "const result = ready\n  ? { value: first }\n  : { value: second };",
    "const result = ready\n  ? (other\n    ? first\n    : second)\n  : third;",
    "const result = ready // condition\n  ? first\n  : second;",
    "const result = ready\n  ? /* choice */ first\n  : second;"
  ],

  invalid: [
    {
      code: "const result = (\n  ready && enabled\n) ?\n  first : second;",
      output: "const result = (\n  ready && enabled\n)\n  ? first\n  : second;",
      errors: [error, error]
    },
    {
      code: "const result = ready ?\n  first :\n  second;",
      output: "const result = ready\n  ? first\n  : second;",
      errors: [error, error]
    },
    {
      code: "const result = ready ?\n  first : second;",
      output: "const result = ready\n  ? first\n  : second;",
      errors: [error, error]
    },
    {
      code: "const result = ready ? first :\n  second;",
      output: "const result = ready\n? first\n  : second;",
      errors: [error, error]
    },
    {
      code: "const result = ready ? first\n  : second;",
      output: "const result = ready\n? first\n  : second;",
      errors: [error]
    },
    {
      code: "const result = ready\n  ? first : second;",
      output: "const result = ready\n  ? first\n  : second;",
      errors: [error]
    },
    {
      code: "const result = ready\n  ?\n    first\n  :\n    second;",
      output: "const result = ready\n  ? first\n  : second;",
      errors: [error, error]
    },
    {
      code: "const result = (ready) ?\r\n  first :\r\n  second;",
      output: "const result = (ready)\r\n  ? first\r\n  : second;",
      errors: [error, error]
    },
    {
      code: "const result = ready ?\n  (other ?\n    first :\n    second) :\n  third;",
      output: "const result = ready\n  ? (other\n    ? first\n    : second)\n  : third;",
      errors: [error, error, error, error]
    },
    {
      code: "const result = ready ? // choice\n  first\n  : second;",
      output: null,
      errors: [error]
    },
    {
      code: "const result = ready /* condition */ ?\n  first\n  : second;",
      output: null,
      errors: [error]
    },
    {
      code: "const result = ready\n  ? first\n  : /* fallback */\n  second;",
      output: null,
      errors: [error]
    }
  ]
});
