import rule from "../../rules/private-methods-order.js";
import createRuleTester from "../rule-tester.js";

const ruleTester = createRuleTester();

const method = (name, visibility, prefix = "") => {
  return (
    "  /**\n" +
    "   * Description here\n" +
    `   * @${visibility}\n` +
    "   */\n" +
    `  ${prefix}${name}(response) {\n` +
    "    // Code here\n" +
    "  }\n"
  );
};

const classOf = (...methods) => {
  return `class Example {\n${methods.join("\n")}}\n`;
};

ruleTester.run("private-methods-order", rule, {
  valid: [
    // Sorted private methods
    classOf(
      method("__check_include", "private"),
      method("__generate_another_include", "private"),
      method("__generate_include_html", "private")
    ),

    // Unsorted public methods are ignored
    classOf(
      method("method_a", "public"),
      method("another_method", "public"),
      method("__check_include", "private")
    ),

    // Protected and private methods are sorted separately
    classOf(
      method("_zeta", "protected"),
      method("__alpha", "private"),
      method("__beta", "private")
    ),
    classOf(
      method("_beta", "protected"),
      method("_gamma", "protected"),
      method("__alpha", "private")
    ),

    // Public methods in between do not break the ordering
    classOf(
      method("__alpha", "private"),
      method("public_method", "public"),
      method("__beta", "private")
    ),

    // Static and instance methods are sorted separately
    classOf(
      method("__zeta", "private", "static "),
      method("__alpha", "private"),
      method("__beta", "private")
    ),

    // Getters, setters and constructors are ignored
    "class Example {\n" +
      "  constructor() {}\n" +
      "  get __zeta() { return 1; }\n" +
      "  __alpha() {}\n" +
      "  set __beta(value) {}\n" +
      "}\n",

    // Section comments restart the ordering
    "class Example {\n" +
      "  __zeta() {}\n\n" +
      "  // --> HELPERS <--\n\n" +
      "  __alpha() {}\n" +
      "}\n",

    // Each class is checked separately
    "class First { __zeta() {} }\nclass Second { __alpha() {} }\n"
  ],

  invalid: [
    // Unsorted private methods
    {
      code: classOf(
        method("__generate_include_html", "private"),
        method("__check_include", "private"),
        method("__generate_another_include", "private")
      ),
      output: classOf(
        method("__check_include", "private"),
        method("__generate_another_include", "private"),
        method("__generate_include_html", "private")
      ),
      errors: [
        {
          message: "Private method '__check_include' should be placed before '__generate_include_html' (methods must be sorted alphabetically).",
          line: 14
        },
        {
          message: "Private method '__generate_another_include' should be placed before '__generate_include_html' (methods must be sorted alphabetically).",
          line: 22
        }
      ]
    },

    // Unsorted protected methods
    {
      code: classOf(
        method("_beta", "protected"),
        method("_alpha", "protected")
      ),
      output: classOf(
        method("_alpha", "protected"),
        method("_beta", "protected")
      ),
      errors: [
        {
          message: "Protected method '_alpha' should be placed before '_beta' (methods must be sorted alphabetically)."
        }
      ]
    },

    // Reports the first method it should be placed before
    {
      code: "class Example {\n" +
        "  __alpha() {}\n" +
        "  __charlie() {}\n" +
        "  __delta() {}\n" +
        "  __bravo() {}\n" +
        "}\n",
      output: "class Example {\n" +
        "  __alpha() {}\n" +
        "  __bravo() {}\n" +
        "  __charlie() {}\n" +
        "  __delta() {}\n" +
        "}\n",
      errors: [
        {
          message: "Private method '__bravo' should be placed before '__charlie' (methods must be sorted alphabetically)."
        }
      ]
    },

    // Case-insensitive ordering
    {
      code: "class Example {\n" +
        "  __beta() {}\n" +
        "  __Alpha() {}\n" +
        "}\n",
      output: "class Example {\n" +
        "  __Alpha() {}\n" +
        "  __beta() {}\n" +
        "}\n",
      errors: [
        {
          message: "Private method '__Alpha' should be placed before '__beta' (methods must be sorted alphabetically)."
        }
      ]
    },

    // Public methods in between stay in place
    {
      code: classOf(
        method("__charlie", "private"),
        method("public_method", "public"),
        method("__alpha", "private")
      ),
      output: classOf(
        method("__alpha", "private"),
        method("public_method", "public"),
        method("__charlie", "private")
      ),
      errors: [
        {
          message: "Private method '__alpha' should be placed before '__charlie' (methods must be sorted alphabetically)."
        }
      ]
    },

    // Protected and private methods are fixed separately
    {
      code: classOf(
        method("_beta", "protected"),
        method("_alpha", "protected"),
        method("__beta", "private"),
        method("__alpha", "private")
      ),
      output: classOf(
        method("_alpha", "protected"),
        method("_beta", "protected"),
        method("__alpha", "private"),
        method("__beta", "private")
      ),
      errors: [
        {
          message: "Protected method '_alpha' should be placed before '_beta' (methods must be sorted alphabetically)."
        },
        {
          message: "Private method '__alpha' should be placed before '__beta' (methods must be sorted alphabetically)."
        }
      ]
    },

    // Section comments and trailing comments are not moved
    {
      code: "class Example {\n" +
        "  public_method() {} // Trailing\n\n" +
        "  // --> HELPERS <--\n\n" +
        "  // Bravo comment\n" +
        "  __bravo() {}\n\n" +
        "  /** Alpha JSDoc */\n" +
        "  __alpha() {}\n" +
        "}\n",
      output: "class Example {\n" +
        "  public_method() {} // Trailing\n\n" +
        "  // --> HELPERS <--\n\n" +
        "  /** Alpha JSDoc */\n" +
        "  __alpha() {}\n\n" +
        "  // Bravo comment\n" +
        "  __bravo() {}\n" +
        "}\n",
      errors: [
        {
          message: "Private method '__alpha' should be placed before '__bravo' (methods must be sorted alphabetically)."
        }
      ]
    }
  ]
});
