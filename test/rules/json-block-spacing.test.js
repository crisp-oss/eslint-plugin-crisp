import * as parserJSONC from "jsonc-eslint-parser";

import rule from "../../rules/json-block-spacing.js";
import createRuleTester from "../rule-tester.js";

const ruleTester = createRuleTester({
  languageOptions: {
    parser: parserJSONC
  }
});

const lines = (...values) => values.join("\n");

ruleTester.run("json-block-spacing", rule, {
  valid: [
    lines(
      "{",
      "  \"one\": 1,",
      "  \"two\": 2",
      "}"
    ),
    lines(
      "{",
      "  \"one\": 1,",
      "",
      "  \"two\": {",
      "    \"a\": 1",
      "  }",
      "}"
    ),
    lines(
      "{",
      "  \"two\": {",
      "    \"a\": 1",
      "  },",
      "",
      "  \"one\": 1",
      "}"
    ),
    lines(
      "{",
      "  \"one\": [\"a\", \"b\"],",
      "  \"two\": { \"a\": 1 }",
      "}"
    ),
    lines(
      "[",
      "  {",
      "    \"a\": 1",
      "  },",
      "  {",
      "    \"b\": 2",
      "  }",
      "]"
    ),
    "{}"
  ],

  invalid: [
    {
      code: lines(
        "{",
        "  \"one\": 1,",
        "  \"two\": {",
        "    \"a\": 1",
        "  }",
        "}"
      ),
      output: lines(
        "{",
        "  \"one\": 1,",
        "",
        "  \"two\": {",
        "    \"a\": 1",
        "  }",
        "}"
      ),
      errors: [
        {
          messageId: "expectedBlankLine",
          line: 3
        }
      ]
    },
    {
      code: lines(
        "{",
        "  \"two\": {",
        "    \"a\": 1",
        "  },",
        "  \"one\": 1",
        "}"
      ),
      output: lines(
        "{",
        "  \"two\": {",
        "    \"a\": 1",
        "  },",
        "",
        "  \"one\": 1",
        "}"
      ),
      errors: [
        {
          messageId: "expectedBlankLine",
          line: 5
        }
      ]
    },
    {
      code: lines(
        "{",
        "  \"root\": {",
        "    \"one\": [",
        "      1",
        "    ],",
        "    \"two\": 2",
        "  }",
        "}"
      ),
      output: lines(
        "{",
        "  \"root\": {",
        "    \"one\": [",
        "      1",
        "    ],",
        "",
        "    \"two\": 2",
        "  }",
        "}"
      ),
      errors: [
        {
          messageId: "expectedBlankLine",
          line: 6
        }
      ]
    }
  ]
});
