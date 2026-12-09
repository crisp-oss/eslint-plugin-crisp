import rule from "../../rules/if-condition-style.js";
import createRuleTester from "../rule-tester.js";

const ruleTester = createRuleTester();

// Conditions too long to fit on a single line (over 80 characters)
const LONG_FIRST = "first_condition_value && second_condition_value && third_condition_value &&";
const LONG_LAST = "very_long_condition_value";

const SINGLE_LINE_ERROR = {
  message: "This 'if' condition fits within 80 characters and must be written on a single line."
};

const OPENING_ERROR = {
  message: "The 'if' condition must start on the same line as its opening parenthesis."
};

const CLOSING_ERROR = {
  message: "The closing parenthesis of the 'if' condition must be on the same line as the end of the condition."
};

const indentError = (actual, expected = 4) => {
  return {
    message: `Continuation lines of the 'if' condition must be indented by at least 4 spaces more than the 'if' statement (expected at least ${expected}, found ${actual}).`
  };
};

ruleTester.run("if-condition-style", rule, {
  valid: [
    // Single-line conditions
    "if (condition1 && condition2 && condition3 && very_long_condition) {}",
    "if (value) {} else if (other) {}",

    // Multi-line condition that does not fit on a single line
    `if (${LONG_FIRST}\n      ${LONG_LAST}) {}`,

    // Multi-line call within a condition
    "if (this.__rates.optout_notification.consumeSync(\n" +
      "      `${request.query.user_id}:${request.query.scope}:${request.query.other_value}`\n" +
      "    )) {}",

    // Continuation lines indented by more than 4 spaces
    `if (${LONG_FIRST}\n        ${LONG_LAST}) {}`,

    // Nested in an indented block
    `function run() {\n  if (${LONG_FIRST}\n        ${LONG_LAST}) {}\n}`,

    // 'else if' conditions
    `if (value) {} else if (${LONG_FIRST}\n      ${LONG_LAST}) {}`,

    // Comments within a condition prevent joining it
    "if (first && // Comment\n      second) {}",

    // Custom maximum length
    {
      code: "if (first_condition_value && second_condition_value && third_condition_value &&\n" +
        "      fourth_value) {}",
      options: [
        {
          maxLength: 90
        }
      ]
    },
    {
      code: "if (first &&\n      second) {}",
      options: [
        {
          maxLength: 10
        }
      ]
    }
  ],

  invalid: [
    // Short condition fitting on a single line
    {
      code: "if (\n  condition\n) {}",
      output: "if (condition) {}",
      errors: [SINGLE_LINE_ERROR]
    },
    {
      code: "function run() {\n  if (\n    condition\n  ) {\n    run();\n  }\n}",
      output: "function run() {\n  if (condition) {\n    run();\n  }\n}",
      errors: [SINGLE_LINE_ERROR]
    },

    // Condition fitting within a custom maximum length
    {
      code: "if (first_condition_value && second_condition_value && third_condition_value &&\n" +
        "      fourth_value) {}",
      output: "if (first_condition_value && second_condition_value && third_condition_value && fourth_value) {}",
      options: [
        {
          maxLength: 100
        }
      ],
      errors: [
        {
          message: "This 'if' condition fits within 100 characters and must be written on a single line."
        }
      ]
    },

    // Condition fitting on a single line
    {
      code: "if (\n" +
        "  condition1 &&\n" +
        "  condition2 &&\n" +
        "  condition3 &&\n" +
        "  very_long_condition\n" +
        ") {}",
      output: "if (condition1 && condition2 && condition3 && very_long_condition) {}",
      errors: [SINGLE_LINE_ERROR]
    },
    {
      code: "if (value &&\n      other) {}",
      output: "if (value && other) {}",
      errors: [SINGLE_LINE_ERROR]
    },
    {
      code: "if (run(\n  value\n)) {}",
      output: "if (run(value)) {}",
      errors: [SINGLE_LINE_ERROR]
    },

    // Condition not fitting on a single line, with newlines around it
    {
      code: `if (\n  ${LONG_FIRST}\n  ${LONG_LAST}\n) {}`,
      output: `if (${LONG_FIRST}\n      ${LONG_LAST}) {}`,
      errors: [
        OPENING_ERROR,
        indentError(2),
        CLOSING_ERROR
      ]
    },

    // Continuation lines not indented enough
    {
      code: `if (${LONG_FIRST}\n  ${LONG_LAST}) {}`,
      output: `if (${LONG_FIRST}\n      ${LONG_LAST}) {}`,
      errors: [indentError(2)]
    },
    {
      code: `function run() {\n  if (${LONG_FIRST}\n    ${LONG_LAST}) {}\n}`,
      output: `function run() {\n  if (${LONG_FIRST}\n        ${LONG_LAST}) {}\n}`,
      errors: [indentError(4, 6)]
    },

    // Multi-line call with its closing parenthesis aligned to the 'if'
    {
      code: "if (this.__rates.optout_notification.consumeSync(\n" +
        "  `${request.query.user_id}:${request.query.scope}:${request.query.other_value}`\n" +
        ")) {}",
      output: "if (this.__rates.optout_notification.consumeSync(\n" +
        "      `${request.query.user_id}:${request.query.scope}:${request.query.other_value}`\n" +
        "    )) {}",
      errors: [
        indentError(2),
        indentError(0)
      ]
    },

    // 'else if' conditions
    {
      code: "if (value) {} else if (\n  other\n) {}",
      output: "if (value) {} else if (other) {}",
      errors: [SINGLE_LINE_ERROR]
    }
  ]
});
