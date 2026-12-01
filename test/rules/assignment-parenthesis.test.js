import rule from "../../rules/assignment-parenthesis.js";
import createRuleTester from "../rule-tester.js";

const ruleTester = createRuleTester();

ruleTester.run("assignment-parenthesis", rule, {
  valid: [
    "let _variable = (context.value || null);",
    "let _variable = (context.value ? context.value : null);",
    "let _variable = ((count > 0) ? first : second);",
    "let _variable = (first === second);",
    "_variable = (context.value ?? null);",
    "let _variable = (\n  context.value ||\n  null\n);",
    // Simple values
    "let _variable = context.value;",
    "let _variable = !context.value;",
    "let _variable = count + 1;",
    "let _variable = getValue(first || second);",
    "let _variable;",
    // Not an assignment to a variable
    "const options = {\n  value: first || second\n};",
    "function run(value = first || second) {}",
    "return_value(first || second);"
  ],

  invalid: [
    {
      code: "let _variable = context.value || null;",
      output: "let _variable = (context.value || null);",
      errors: [
        {
          messageId: "wrapInParenthesis"
        }
      ]
    },
    {
      code: "let _variable = context.value ? context.value : null;",
      output: "let _variable = (context.value ? context.value : null);",
      errors: [
        {
          messageId: "wrapInParenthesis"
        }
      ]
    },
    {
      code: "const _isReady = first === second;",
      output: "const _isReady = (first === second);",
      errors: [
        {
          messageId: "wrapInParenthesis"
        }
      ]
    },
    {
      code: "_variable = first && second;",
      output: "_variable = (first && second);",
      errors: [
        {
          messageId: "wrapInParenthesis"
        }
      ]
    },
    {
      code: "this._value = context.value ?? null;",
      output: "this._value = (context.value ?? null);",
      errors: [
        {
          messageId: "wrapInParenthesis"
        }
      ]
    },
    {
      code: "let _variable = (first) || (second);",
      output: "let _variable = ((first) || (second));",
      errors: [
        {
          messageId: "wrapInParenthesis"
        }
      ]
    },
    {
      code: "let _first = first || null, _second = second ? 1 : 2;",
      output: "let _first = (first || null), _second = (second ? 1 : 2);",
      errors: [
        {
          messageId: "wrapInParenthesis"
        },
        {
          messageId: "wrapInParenthesis"
        }
      ]
    }
  ]
});
