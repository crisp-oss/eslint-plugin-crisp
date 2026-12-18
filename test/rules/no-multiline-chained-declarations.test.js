import rule from "../../rules/no-multiline-chained-declarations.js";
import createRuleTester from "../rule-tester.js";

const ruleTester = createRuleTester();

const lines = (...values) => values.join("\n");

const error = (name) => {
  return {
    messageId: "multilineChainedDeclaration",

    data: {
      name: name
    }
  };
};

ruleTester.run("no-multiline-chained-declarations", rule, {
  valid: [
    // Chained declarations, each on a single line
    lines(
      "let _path = request.params[\"*\"],",
      "  _path_type = App.helper.store.helpdesk.detect_bare_path_type(_path),",
      "  _type = \"type_here\";"
    ),
    // Multi-line declarator moved to its own declaration
    lines(
      "let _path = request.params[\"*\"],",
      "  _path_type = App.helper.store.helpdesk.detect_bare_path_type(_path);",
      "",
      "let _type = App.helper.store.helpdesk.detect_file_path_combined_type(",
      "  request.params.type, _path_type, _path",
      ");"
    ),
    // Single multi-line declarations are not chained
    lines(
      "const _options = {",
      "  enabled: true",
      "};"
    ),
    // Chained declarations without initial values
    lines(
      "let _first,",
      "  _second,",
      "  _third;"
    ),
    "var a = 1, b = 2, c = 3;",
    // Loop heads are ignored
    lines(
      "for (let i = 0, length = compute(",
      "  items",
      "); i < length; i++) {}"
    )
  ],

  invalid: [
    {
      code: lines(
        "let _path = request.params[\"*\"],",
        "  _path_type = App.helper.store.helpdesk.detect_bare_path_type(_path),",
        "  _type = App.helper.store.helpdesk.detect_file_path_combined_type(",
        "    request.params.type, _path_type, _path",
        "  );"
      ),
      errors: [
        {
          ...error("_type"),

          line: 3,
          column: 3
        }
      ]
    },
    // Multi-line declarator first in the chain
    {
      code: lines(
        "const _options = {",
        "    enabled: true",
        "  },",
        "  _count = 0;"
      ),
      errors: [error("_options")]
    },
    // Multi-line declarator in the middle of the chain
    {
      code: lines(
        "var a = 1,",
        "  b = compute(",
        "    a",
        "  ),",
        "  c = 3;"
      ),
      errors: [error("b")]
    },
    // Several multi-line declarators
    {
      code: lines(
        "let a = compute(",
        "    1",
        "  ),",
        "  b = compute(",
        "    2",
        "  );"
      ),
      errors: [error("a"), error("b")]
    },
    // Destructuring patterns
    {
      code: lines(
        "let {",
        "    first,",
        "    second",
        "  } = source,",
        "  other = 1;"
      ),
      errors: [error("{ first, second }")]
    }
  ]
});
