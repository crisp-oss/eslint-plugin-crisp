import rule from "../../rules/contextual-comment-syntax.js";
import createRuleTester from "../rule-tester.js";

const ruleTester = createRuleTester();

// Real-world notice, attached to a regular comment
const LISTING_EXAMPLE = (
  "// Run listing?\n" +
  "// Notice: we apply a limit on the number of returned results, although the intention here \\\n" +
  "//   is to return all articles matching the listing query. However, for obvious reasons we \\\n" +
  "//   need to add some safety limit here, which should not be noticed by users since the \\\n" +
  "//   limit is very high, and thus it makes more sense using the search feature to filter \\\n" +
  "//   through all articles.\n" +
  "if (condition) {\n" +
  "  do_some_work();\n" +
  "}\n"
);

// Regular comments, used to keep contextual comments under the ratio
const filler = (count) => {
  return Array.from({ length: count }, (_, index) => {
    return `// Regular comment ${index}\nrun();\n`;
  }).join("");
};

ruleTester.run("contextual-comment-syntax", rule, {
  valid: [
    // Real-world notice, within a file with enough regular comments
    LISTING_EXAMPLE + filler(2),

    // No contextual comments
    "// Some comment\nrun();\n",

    // Contextual comments under the ratio, with a final dot
    filler(3) + "// Notice: this is important.\nrun();\n",
    filler(3) + "// Important: do not change this.\nrun();\n",

    // Final '!' or '?' are equivalent to a dot
    filler(3) + "// Notice: this is aging!\nrun();\n",
    filler(3) + "// Important: is this really needed?\nrun();\n",
    filler(3) +
      "// Notice: this is a very long \\\n" +
      "//   multi-line comment!\n" +
      "run();\n",

    // Multi-line contextual comment, counting as a single comment
    filler(3) +
      "// Notice: this spans \\\n" +
      "//   multiple lines.\n" +
      "run();\n",

    // Numbered notices following each other
    filler(5) +
      "// Notice #1: first notice.\n" +
      "// Notice #2: second notice.\n" +
      "run();\n",

    // Block comments are not checked
    "/* Notice: no final dot */\nrun();\n",
    "/** Important: no final dot */\nrun();\n",

    // Directive comments are not counted
    filler(3) +
      "// eslint-disable-next-line no-console\n" +
      "// Notice: this is fine.\n" +
      "run();\n",

    // Labels in the middle of a comment are not contextual comments
    "// This is a Notice: without dot\nrun();\n",

    // Up to 3 contextual comments ignore the ratio (cut-off)
    LISTING_EXAMPLE,
    "// Notice: first.\nrun();\n",
    "// Notice: first.\n" +
      "run();\n" +
      "// Important: second.\n" +
      "run();\n" +
      "// Notice #1: third.\n" +
      "// Notice #2: fourth, but cut-off exceeded below 30%.\n" +
      "run();\n" +
      filler(10),
    "// Notice: first.\n" +
      "run();\n" +
      "// Important: second.\n" +
      "run();\n" +
      "// Notice: third.\n" +
      "run();\n",

    // Custom cut-off
    {
      code: "// Notice: first.\n" +
        "run();\n" +
        "// Notice: second.\n" +
        "run();\n" +
        "// Notice: third.\n" +
        "run();\n" +
        "// Notice: fourth.\n" +
        "run();\n",
      options: [
        {
          ratioCutoff: 4
        }
      ]
    },

    // Custom ratio
    {
      code: "// Notice: allowed.\nrun();\n",
      options: [
        {
          maxRatio: 1
        }
      ]
    }
  ],

  invalid: [
    // Missing final dot
    {
      code: filler(3) + "// Notice: this is important\nrun();\n",
      output: filler(3) + "// Notice: this is important.\nrun();\n",
      errors: [
        {
          message: "'Notice' comments must end with a final dot (or '!' / '?')."
        }
      ]
    },
    {
      code: filler(3) + "// Important: do not change this  \nrun();\n",
      output: filler(3) + "// Important: do not change this.\nrun();\n",
      errors: [
        {
          message: "'Important' comments must end with a final dot (or '!' / '?')."
        }
      ]
    },

    // Missing final dot on the last line of a multi-line comment
    {
      code: filler(3) +
        "// Notice: this spans \\\n" +
        "//   multiple lines\n" +
        "run();\n",
      output: filler(3) +
        "// Notice: this spans \\\n" +
        "//   multiple lines.\n" +
        "run();\n",
      errors: [
        {
          message: "'Notice' comments must end with a final dot (or '!' / '?').",
          line: 8
        }
      ]
    },

    // Numbered notices missing final dots
    {
      code: filler(5) +
        "// Notice #1: first notice\n" +
        "// Notice #2: second notice\n" +
        "run();\n",
      output: filler(5) +
        "// Notice #1: first notice.\n" +
        "// Notice #2: second notice.\n" +
        "run();\n",
      errors: [
        {
          message: "'Notice' comments must end with a final dot (or '!' / '?')."
        },
        {
          message: "'Notice' comments must end with a final dot (or '!' / '?')."
        }
      ]
    },

    // Too many contextual comments (4 of 5, above the cut-off and 30%)
    {
      code: "// Notice: first.\n" +
        "run();\n" +
        "// Important: second.\n" +
        "run();\n" +
        "// Notice: third.\n" +
        "run();\n" +
        "// Important: fourth.\n" +
        "run();\n" +
        "// Regular comment\n" +
        "run();\n",
      errors: [
        {
          message: "Too many contextual comments ('Notice:', 'Important:'): 4 of 5 '//' comments (80%), above the 30% limit.",
          line: 1
        }
      ]
    },

    // Custom ratio and cut-off
    {
      code: filler(3) + "// Notice: first.\nrun();\n",
      options: [
        {
          maxRatio: 0.2,
          ratioCutoff: 0
        }
      ],
      errors: [
        {
          message: "Too many contextual comments ('Notice:', 'Important:'): 1 of 4 '//' comments (25%), above the 20% limit."
        }
      ]
    },
    {
      code: "// Notice: first.\nrun();\n// Notice: second.\nrun();\n",
      options: [
        {
          ratioCutoff: 1
        }
      ],
      errors: [
        {
          message: "Too many contextual comments ('Notice:', 'Important:'): 2 of 2 '//' comments (100%), above the 30% limit."
        }
      ]
    }
  ]
});
