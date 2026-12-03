import assert from "node:assert/strict";
import test from "node:test";
import { Linter } from "eslint";

import plugin from "../../index.js";
import rule from "../../rules/ternary-operator-style.js";
import createRuleTester, { createVueRuleTester } from "../rule-tester.js";

const ruleTester = createRuleTester();
const error = {
  messageId: "leadingOperator"
};
const indentError = {
  messageId: "operatorIndentation"
};
const objectInput = `const result = (
  record
  ? {
    name: record.name,
    details: (
      record.details || null
    )
  }
  : null
);`;
const objectOutput = `const result = (
  record
    ? {
      name: record.name,
      details: (
        record.details || null
      )
    }
    : null
);`;
const nestedCases = [
  "const result = primary\n  ? (secondary)\n      ? first\n      : second\n  : third;",
  "const result = primary\n  ? first\n  : (secondary)\n      ? second\n      : third;",
  "const result = primary\n  ? ((secondary)\n      ? first\n      : second)\n  : third;",
  "const result = primary\n  ? (secondary\n      ? first\n      : second)\n  : third;",
  "const result = primary\n  ? !secondary\n      ? first\n      : second\n  : third;",
  "const result = (primary === 1)\n  ? first\n  : (secondary === 2)\n      ? second\n      : third;"
];
const misalignNested = code => code.replaceAll("\n      ?", "\n    ?")
  .replaceAll("\n      :", "\n    :");

ruleTester.run("ternary-operator-style", rule, {
  valid: [
    objectOutput,
    ...nestedCases,
    "const result = primary\n  ? (secondary)\n      ? (third)\n          ? first\n          : second\n      : fourth\n  : fifth;",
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
    "const result = ready\n  ? (other\n      ? first\n      : second)\n  : third;",
    "const result = ready // condition\n  ? first\n  : second;",
    "const result = ready\n  ? /* choice */ first\n  : second;"
  ],

  invalid: [
    ...nestedCases.map(code => ({
      code: misalignNested(code),
      output: code,
      errors: [indentError, indentError]
    })),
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
      output: "const result = ready\n  ? first\n  : second;",
      errors: [error, error]
    },
    {
      code: "const result = ready ? first\n  : second;",
      output: "const result = ready\n  ? first\n  : second;",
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
      output: "const result = ready\n  ? (other\n      ? first\n      : second)\n  : third;",
      errors: [error, error, error, error]
    },
    {
      code: objectInput,
      output: objectOutput,
      errors: [indentError, indentError]
    },
    {
      code: objectInput.replace("  : null", "    : null"),
      output: objectOutput,
      errors: [indentError]
    },
    {
      code: objectOutput.replace("    : null", "  : null"),
      output: objectOutput,
      errors: [indentError]
    },
    {
      code: objectInput.replaceAll("\n", "\r\n"),
      output: objectOutput.replaceAll("\n", "\r\n"),
      errors: [indentError, indentError]
    },
    {
      code: "const result = ready\n? first\n    : second;",
      output: "const result = ready\n  ? first\n  : second;",
      errors: [indentError, indentError]
    },
    {
      code: "const result = ready\n    ? first\n    : second;",
      output: "const result = ready\n  ? first\n  : second;",
      errors: [indentError, indentError]
    },
    {
      code: "const result = ready\n? {\n  value: 1\n}\n: {\n  value: 2\n};",
      output: "const result = ready\n  ? {\n    value: 1\n  }\n  : {\n    value: 2\n  };",
      errors: [indentError, indentError]
    },
    {
      code: "const result = ready ? {\n  value: 1\n} : null;",
      output: "const result = ready\n  ? {\n    value: 1\n  }\n  : null;",
      errors: [error, error]
    },
    {
      code: "const result = ready\n    ? {\n      value: 1\n    }\n    : second;",
      output: "const result = ready\n  ? {\n    value: 1\n  }\n  : second;",
      errors: [indentError, indentError]
    },
    {
      code: "const result = ready\n? [\n  first,\n\n  second\n]\n: third;",
      output: "const result = ready\n  ? [\n    first,\n\n    second\n  ]\n  : third;",
      errors: [indentError, indentError]
    },
    {
      code: "const result = ready\n? first\n: (\n  second || third\n);",
      output: "const result = ready\n  ? first\n  : (\n    second || third\n  );",
      errors: [indentError, indentError]
    },
    {
      code: "const result = ready\n? `first\n  literal text\nlast`\n: second;",
      output: "const result = ready\n  ? `first\n  literal text\nlast`\n  : second;",
      errors: [indentError, indentError]
    },
    {
      code: "const result = ready\n? {\n  /* first\n   * second\n   */\n  value: 1\n}\n: null;",
      output: "const result = ready\n  ? {\n    /* first\n   * second\n   */\n    value: 1\n  }\n  : null;",
      errors: [indentError, indentError]
    },
    {
      code: "const result = ready\n? first\n// fallback\n: second;",
      output: "const result = ready\n  ? first\n// fallback\n  : second;",
      errors: [indentError, indentError]
    },
    {
      code: "const result = ready\n/* choice */ ? first\n  : second;",
      output: null,
      errors: [error]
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

createVueRuleTester().run("ternary-operator-style in Vue scripts", rule, {
  valid: [
    `<script>\n${objectOutput}\n</script>`
  ],
  invalid: [{
    code: `<script>\n${objectInput}\n</script>`,
    output: `<script>\n${objectOutput}\n</script>`,
    errors: [indentError, indentError]
  }]
});

test("ternary alignment autofixes consistently with preset indentation", () => {
  const cases = [
    ...nestedCases.map(code => [misalignNested(code), code]),
    [
      "const result = ready ?\n  (other ?\n    first :\n    second) :\n  third;",
      "const result = ready\n  ? (other\n      ? first\n      : second)\n  : third;"
    ],
    [
      objectInput,
      objectOutput,
      `const result = (
  record
    ? {
        name: record.name,
        details: (
          record.details || null
        )
      }
    : null
);`
    ],
    [
      "const result = (\n  ready\n  ? (\n    other\n    ? first\n    : second\n  )\n  : third\n);",
      "const result = (\n  ready\n    ? (\n      other\n        ? first\n        : second\n    )\n    : third\n);",
      "const result = (\n  ready\n    ? (\n        other\n          ? first\n          : second\n      )\n    : third\n);"
    ],
    [
      "const result = ready\n? first\n: other\n? second\n: third;",
      "const result = ready\n  ? first\n  : other\n    ? second\n    : third;"
    ]
  ];

  for (const name of [
    "recommended", "recommended-vue", "recommended-ts", "recommended-vue-ts"
  ]) {
    const indent = plugin.configs[name].find(config => config.rules?.indent).rules.indent;
    const config = [{
      plugins: { crisp: plugin },
      rules: {
        indent: indent,
        "crisp/ternary-operator-style": "error"
      }
    }];
    const linter = new Linter();
    for (const [input, expected, offsetExpected = expected] of cases) {
      const result = linter.verifyAndFix(input, config);

      assert.equal(result.output, name === "recommended" ? expected : offsetExpected, name);
      assert.deepEqual(result.messages, [], name);
      assert.equal(linter.verifyAndFix(result.output, config).fixed, false, name);
    }
  }
});
