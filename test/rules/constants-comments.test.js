import rule from "../../rules/constants-comments.js";
import createRuleTester from "../rule-tester.js";

const ruleTester = createRuleTester();

const header = (section) => {
  return `/**************************************************************************\n * ${section}\n ***************************************************************************/\n\n`;
};

const CONSTANTS = header("CONSTANTS");
const INSTANCES = header("INSTANCES");

const LEADING_ERROR = {
  messageId: "leadingComment"
};

const MULTILINE_ERROR = {
  messageId: "multilineComment"
};

ruleTester.run("constants-comments", rule, {
  valid: [
    // Trailing single-line comments
    CONSTANTS +
      "const SEARCH_QUERY_MAX_LENGTH = 200; // 200 characters\n" +
      "const ANOTHER_CONST = \"value\";\n",

    // Trailing single-line block comment
    CONSTANTS + "const MAX_ITEMS = 10; /* 10 items */\n",

    // Comments within a constant value
    CONSTANTS +
      "const MAPPING = {\n" +
      "  // First entry\n" +
      "  first: 1, // One\n" +
      "  second: 2\n" +
      "};\n",

    // Directive comments
    CONSTANTS +
      "// eslint-disable-next-line no-magic-numbers\n" +
      "const MAX_ITEMS = 1000;\n",

    // Type-only JSDoc comments
    CONSTANTS +
      "/** @type {Record<string, PathName>} */\n" +
      "const SITEMAP_PAGE_PER_TYPE = {\n" +
      "  article_category: \"category\",\n" +
      "  article: \"article\"\n" +
      "};\n",
    CONSTANTS +
      "/**\n * @type {Array<string>}\n */\n" +
      "const LOCALES = [\"en\"];\n",
    CONSTANTS +
      "/** @satisfies {Record<string, number>} */\n" +
      "const LIMITS = { items: 10 };\n",
    CONSTANTS +
      "/** @readonly @enum {string} */\n" +
      "const STATES = { active: \"active\" };\n",

    // Comments outside of the 'CONSTANTS' block
    "// Some comment\nconst MAX_ITEMS = 10;\n",
    CONSTANTS +
      "const MAX_ITEMS = 10;\n\n" +
      INSTANCES +
      "// Some comment\n" +
      "const PATTERN = /a/;\n",

    // Comments above non-constant statements
    CONSTANTS +
      "const MAX_ITEMS = 10;\n\n" +
      "// Some comment\n" +
      "function run() {}\n"
  ],

  invalid: [
    {
      code: CONSTANTS +
        "// Notice: extra description for this constant that agents tend to add a lot.\n" +
        "const SEARCH_QUERY_MAX_LENGTH = 200; // 200 characters\n\n" +
        "// This is also forbidden\n" +
        "const ANOTHER_CONST = \"value\";\n\n" +
        "const A_THIRD_CONST = true; // This is also forbidden \\\n" +
        "  // as this is multi-line.\n",
      errors: [
        LEADING_ERROR,
        LEADING_ERROR,
        MULTILINE_ERROR
      ]
    },
    {
      code: CONSTANTS +
        "/**\n * Maximum items\n */\n" +
        "const MAX_ITEMS = 10;\n",
      errors: [LEADING_ERROR]
    },
    // JSDoc with a description, even with a type
    {
      code: CONSTANTS +
        "/**\n * Pages per type\n * @type {Record<string, PathName>}\n */\n" +
        "const SITEMAP_PAGE_PER_TYPE = {};\n",
      errors: [LEADING_ERROR]
    },

    // JSDoc with non-type tags
    {
      code: CONSTANTS +
        "/** @see https://example.com */\n" +
        "const MAX_ITEMS = 10;\n",
      errors: [LEADING_ERROR]
    },
    {
      code: CONSTANTS +
        "export const MAX_ITEMS = 10;\n" +
        "// Some comment\n" +
        "export const MIN_ITEMS = 1;\n",
      errors: [LEADING_ERROR]
    },
    {
      code: CONSTANTS +
        "const MAX_ITEMS = 10; /* 10 items, \\\n" +
        "  across lines */\n",
      errors: [MULTILINE_ERROR]
    },
    {
      code: CONSTANTS +
        "const MAX_ITEMS = 10; // First line \\\n" +
        "  // second line \\\n" +
        "  // third line\n" +
        "const MIN_ITEMS = 1;\n",
      errors: [
        MULTILINE_ERROR,
        MULTILINE_ERROR
      ]
    }
  ]
});
