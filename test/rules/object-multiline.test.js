import rule from "../../rules/object-multiline.js";
import createRuleTester from "../rule-tester.js";

const ruleTester = createRuleTester();

const lines = (...values) => values.join("\n");

ruleTester.run("object-multiline", rule, {
  valid: [
    "const value = {};",
    "const value = [];",
    "const value = [\"a\", \"b\"];",
    "const value = [1, 2, true, null];",
    "const value = [[1, 2], [3, 4]];",
    "const { a, b } = value;",
    "const value = { ...object };",
    "call({ ...object });",
    lines("const value = {", "  a: true", "};"),
    lines(
      "const value = [",
      "  {",
      "    a: true,",
      "",
      "    b: {",
      "      ok: 1",
      "    }",
      "  }",
      "];"
    ),
    lines("call({", "  a: true", "});"),
    lines("const value = [", "  \"a\",", "  {", "    a: true", "  }", "];"),
    lines("const value = [", "  f({", "    a: true", "  })", "];"),
    lines("const value = [", "  [", "    \"a\",", "    {", "      a: true", "    }", "  ]", "];"),
    "const value = [f(a), [1, 2]];"
  ],

  invalid: [
    {
      code: "const value = { a: true };",
      output: lines("const value = {", "a: true", "};"),
      errors: [
        {
          messageId: "objectMultiline"
        }
      ]
    },
    {
      code: lines("const value = {", "  a: true, b: false", "};"),
      output: lines("const value = {", "  a: true,", "b: false", "};"),
      errors: [
        {
          messageId: "objectMultiline"
        }
      ]
    },
    {
      code: "const value = { ...object1, ...object2 };",
      output: lines("const value = {", "...object1,", "...object2", "};"),
      errors: [
        {
          messageId: "objectMultiline"
        }
      ]
    },
    {
      code: "const value = { ...object, a: true };",
      output: lines("const value = {", "...object,", "a: true", "};"),
      errors: [
        {
          messageId: "objectMultiline"
        }
      ]
    },
    {
      code: "call({ a: true });",
      output: lines("call({", "a: true", "});"),
      errors: [
        {
          messageId: "objectMultiline"
        }
      ]
    },
    {
      code: "const value = [\"a\", {\n  a: true\n}];",
      output: lines("const value = [", "\"a\",", "{", "  a: true", "}", "];"),
      errors: [
        {
          messageId: "arrayMultiline"
        }
      ]
    },
    {
      code: "const value = [{ a: true, b: { ok: 1 } }];",
      output: lines("const value = [", "{ a: true, b: { ok: 1 } }", "];"),
      errors: [
        {
          messageId: "arrayMultiline"
        },
        {
          messageId: "objectMultiline"
        },
        {
          messageId: "objectMultiline"
        }
      ]
    },
    {
      code: "const value = [f({\n  a: true\n})];",
      output: lines("const value = [", "f({", "  a: true", "})", "];"),
      errors: [
        {
          messageId: "arrayMultiline"
        }
      ]
    },
    {
      code: "const value = [[\"a\", { ...object }]];",
      output: lines("const value = [", "[\"a\", { ...object }]", "];"),
      errors: [
        {
          messageId: "arrayMultiline"
        },
        {
          messageId: "arrayMultiline"
        }
      ]
    },
    {
      code: "const value = { /* comment */ a: true };",
      output: "const value = { /* comment */ a: true\n};",
      errors: [
        {
          messageId: "objectMultiline"
        }
      ]
    }
  ]
});
