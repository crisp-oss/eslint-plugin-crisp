import rule from "../../rules/contextual-comment-ratio.js";
import createRuleTester from "../rule-tester.js";

const ruleTester = createRuleTester();

const notices = (count) => {
  return Array.from({ length: count }, (_, index) => {
    return `// Notice #${index + 1}: contextual comment.\nrun();\n`;
  }).join("");
};

const regular = (count) => {
  return Array.from({ length: count }, () => {
    return "// Regular comment\nrun();\n";
  }).join("");
};

ruleTester.run("contextual-comment-ratio", rule, {
  valid: [
    "",
    regular(2),
    notices(3),
    notices(4) + regular(10),
    // Exactly 30% is allowed.
    notices(6) + regular(14),
    // Missing punctuation is not this rule's responsibility.
    "// Important: no punctuation\nrun();\n",
    {
      code: notices(4),
      options: [{ ratioCutoff: 4 }]
    },
    {
      code: notices(4),
      options: [{ maxRatio: 1 }]
    },
    // A multi-line notice is one logical comment, not four notices.
    "// Notice: first \\\n" +
      "//   second \\\n" +
      "//   third \\\n" +
      "//   fourth.\nrun();\n",
    // Other comment styles and labels are not contextual line comments.
    "/* Notice: block */\n/** Important: JSDoc */\n" +
      "// This is a Notice: in the middle\nrun();\n"
  ],
  invalid: [
    {
      code: notices(4) + regular(1),
      errors: [{
        message: "Too many contextual comments ('Notice:', 'Important:'): 4 of 5 '//' comments (80%), above the 30% limit.",
        line: 1
      }]
    },
    {
      code: regular(3) + "// Notice: first.\nrun();\n",
      options: [{ maxRatio: 0.2, ratioCutoff: 0 }],
      errors: [{
        message: "Too many contextual comments ('Notice:', 'Important:'): 1 of 4 '//' comments (25%), above the 20% limit."
      }]
    },
    {
      code: notices(2),
      options: [{ ratioCutoff: 1 }],
      errors: [{
        message: "Too many contextual comments ('Notice:', 'Important:'): 2 of 2 '//' comments (100%), above the 30% limit."
      }]
    },
    {
      code: notices(1),
      options: [{ maxRatio: 0, ratioCutoff: 0 }],
      errors: [{ messageId: "tooManyContextual" }]
    },
    // Directive and block comments must not dilute the ratio.
    {
      code: notices(4) +
        "// eslint-disable-next-line no-console\nrun();\n" +
        "// @ts-ignore\nrun();\n" +
        "/* Regular block comment */\n",
      errors: [{
        message: "Too many contextual comments ('Notice:', 'Important:'): 4 of 4 '//' comments (100%), above the 30% limit."
      }]
    },
    // Continuations count once in the numerator and denominator.
    {
      code: notices(3) +
        "// Important: fourth \\\n//   continued.\nrun();\n" +
        regular(1),
      errors: [{
        message: "Too many contextual comments ('Notice:', 'Important:'): 4 of 5 '//' comments (80%), above the 30% limit."
      }]
    },
    // Adjacent numbered notices without backslashes remain distinct.
    {
      code: "// Notice #1: first\n// Notice #2: second\n" +
        "// Important: third\n// Important #4: fourth\nrun();\n",
      errors: [{
        message: "Too many contextual comments ('Notice:', 'Important:'): 4 of 4 '//' comments (100%), above the 30% limit."
      }]
    }
  ]
});
