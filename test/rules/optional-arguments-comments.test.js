import rule from "../../rules/optional-arguments-comments.js";
import createRuleTester from "../rule-tester.js";

const ruleTester = createRuleTester();

const lines = (...values) => values.join("\n");

ruleTester.run("optional-arguments-comments", rule, {
  valid: [
    // Mandatory arguments on a single line
    lines(
      "function_call(",
      "  mandatory_value1, mandatory_value2,",
      "",
      "  null, //-[optional_value1]",
      "  true, //-[optional_value2]",
      "  false //-[optional_value3]",
      ");"
    ),
    // Mandatory arguments on their own lines
    lines(
      "function_call(",
      "  mandatory_value1,",
      "  mandatory_value2,",
      "",
      "  null, //-[optional_value1]",
      "  true, //-[optional_value2]",
      "  false //-[optional_value3]",
      ");"
    ),
    // Optional arguments only
    lines(
      "function_call(",
      "  null, //-[optional_value1]",
      "  true //-[optional_value2]",
      ");"
    ),
    // Multi-line optional argument
    lines(
      "this.__limit_plan_logs(",
      "  request, logs,",
      "",
      "  _has_filters, //-[filtered]",
      "  (AUDIT_LOGS_PER_PAGE * (_page_number - 1)) //-[offset]",
      ");"
    ),
    // Parenthesized arguments
    lines(
      "App.helper.website.increment_people_count(",
      "  (website_id),",
      "",
      "  (-1 * _people_ids.length) //-[increment]",
      ");"
    ),
    // Constructors
    lines(
      "new Client(",
      "  options,",
      "",
      "  true //-[is_secure]",
      ");"
    ),
    // Calls without optional argument comments
    lines(
      "function_call(",
      "  mandatory_value1, // Some comment",
      "  mandatory_value2",
      ");"
    ),
    "function_call(mandatory_value1, mandatory_value2);",
    // Nested calls are checked independently
    lines(
      "function_call(",
      "  other_call(",
      "    value,",
      "",
      "    true //-[is_nested]",
      "  ),",
      "  mandatory_value2",
      ");"
    )
  ],

  invalid: [
    // Missing empty line between mandatory and optional arguments
    {
      code: lines(
        "function_call(",
        "  mandatory_value1, mandatory_value2,",
        "  null, //-[optional_value1]",
        "  true, //-[optional_value2]",
        "  false //-[optional_value3]",
        ");"
      ),
      output: lines(
        "function_call(",
        "  mandatory_value1, mandatory_value2,",
        "",
        "  null, //-[optional_value1]",
        "  true, //-[optional_value2]",
        "  false //-[optional_value3]",
        ");"
      ),
      errors: [
        {
          messageId: "missingEmptyLine",
          line: 3
        }
      ]
    },
    // Missing empty line, mandatory argument with a comment
    {
      code: lines(
        "function_call(",
        "  mandatory_value1, // Some comment",
        "  true //-[optional_value1]",
        ");"
      ),
      output: lines(
        "function_call(",
        "  mandatory_value1, // Some comment",
        "",
        "  true //-[optional_value1]",
        ");"
      ),
      errors: [
        {
          messageId: "missingEmptyLine"
        }
      ]
    },
    // Optional argument on the same line as mandatory arguments
    {
      code: lines(
        "function_call(",
        "  mandatory_value1, null, //-[optional_value1]",
        "  true //-[optional_value2]",
        ");"
      ),
      output: null,
      errors: [
        {
          messageId: "missingEmptyLine"
        }
      ]
    },
    // Too many empty lines
    {
      code: lines(
        "function_call(",
        "  mandatory_value1,",
        "",
        "",
        "  true //-[optional_value1]",
        ");"
      ),
      errors: [
        {
          messageId: "extraEmptyLines"
        }
      ]
    },
    // Comment chain not continued
    {
      code: lines(
        "function_call(",
        "  mandatory_value1, mandatory_value2,",
        "",
        "  null, //-[optional_value1]",
        "  true, //-[optional_value2]",
        "  false",
        ");"
      ),
      errors: [
        {
          messageId: "missingComment",
          line: 6
        }
      ]
    },
    // Comment chain interrupted
    {
      code: lines(
        "function_call(",
        "  mandatory_value1,",
        "",
        "  null, //-[optional_value1]",
        "  true, // Some comment",
        "  false //-[optional_value3]",
        ");"
      ),
      errors: [
        {
          messageId: "missingComment",
          line: 5
        }
      ]
    },
    // Malformed comments
    {
      code: lines(
        "function_call(",
        "  mandatory_value1,",
        "",
        "  null, //-[optional_value1",
        "  true, //-[]",
        "  false //-[optional_value3] extra",
        ");"
      ),
      errors: [
        {
          messageId: "malformedComment",
          line: 4
        },
        {
          messageId: "malformedComment",
          line: 5
        },
        {
          messageId: "malformedComment",
          line: 6
        }
      ]
    }
  ]
});
