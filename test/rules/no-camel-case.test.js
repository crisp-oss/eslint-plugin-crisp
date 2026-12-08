import rule from "../../rules/no-camel-case.js";
import createRuleTester from "../rule-tester.js";

const ruleTester = createRuleTester();

const error = (name, kind = "Variable") => {
  return {
    message: `${kind} '${name}' should not use camelCase. Use snake_case instead.`
  };
};

ruleTester.run("no-camel-case", rule, {
  valid: [
    "let retry_count = 1;",
    "var _retry_count = 1;",
    "const MAX_RETRIES = 3;",
    "const __MAX_RETRIES = 3;",
    "function calculate() { let _fn_compute = () => {}; let _value = 1; }",
    "for (let _index = 0; _index < 1; _index++) {}",
    "let _value = someObject.someValue;",
    "let _result = someFunction(someArgument);",
    "someObject.someValue = 1;",
    "function doWork(inputValue) {}",
    "import { someHelper } from \"some-package\";",
    "import SomePackage from \"some-package\";",
    "const SomePackage = require(\"some-package\");",
    "const { someHelper, otherHelper } = require(\"some-package\");",
    "const someHelper = require(\"some-package\").someHelper;",
    "let { someHelper } = await import(\"some-package\");",
    "let { someValue: some_value, other: [first_item] } = object;",
    // Class members and 'this' properties
    "class HTTPManager extends Relay.Manager {\n" +
      "  constructor(app) { super(app); this.__locales_map = {}; }\n" +
      "  ready_function() { this.__ready = true; App.logger.info(\"Ready.\"); }\n" +
      "  get __is_ready() { return this.__ready; }\n" +
      "  static __instance_count = 0;\n" +
      "  #private_value = 1;\n" +
      "}",
    "class Example { [someKey]() {} }",
    "this[someKey] = 1;",
    "other.someValue = 1;",
    "this.some_value.someValue = 1;",
    {
      code: "class Example { toJSON() {} }",
      options: [
        {
          exceptions: ["toJSON"]
        }
      ]
    },
    {
      code: "let someValue = 1;",
      options: [
        {
          exceptions: ["someValue"]
        }
      ]
    }
  ],

  invalid: [
    {
      code: "class HTTPManager extends Relay.Manager {\n" +
        "  constructor(app) {\n" +
        "    super(app);\n\n" +
        "    this.__localesMap = {};\n" +
        "  }\n\n" +
        "  readyFunction() {\n" +
        "    this.__ready = true;\n" +
        "  }\n" +
        "}",
      errors: [
        {
          ...error("__localesMap", "Property"),
          line: 5
        },
        {
          ...error("readyFunction", "Method"),
          line: 8
        }
      ]
    },
    {
      code: "class Example {\n" +
        "  get someValue() { return 1; }\n" +
        "  set someValue(value) {}\n" +
        "  static someCount = 0;\n" +
        "  #privateValue = 1;\n" +
        "  run() { this.#privateValue = 2; this._lastRun += 1; }\n" +
        "}",
      errors: [
        error("someValue", "Method"),
        error("someValue", "Method"),
        error("someCount", "Property"),
        error("privateValue", "Property"),
        error("privateValue", "Property"),
        error("_lastRun", "Property")
      ]
    },
    {
      code: "let retryCount = 1;",
      errors: [error("retryCount")]
    },
    {
      code: "var retryCount = 1;",
      errors: [error("retryCount")]
    },
    {
      code: "const retryCount = 1;",
      errors: [error("retryCount")]
    },
    {
      code: "const RetryCount = 1;",
      errors: [error("RetryCount")]
    },
    {
      code: "function calculate() { let _retryCount = 1; }",
      errors: [error("_retryCount")]
    },
    {
      code: "for (const itemValue of values) {}",
      errors: [error("itemValue")]
    },
    {
      code: "let { someValue, other: [firstItem], ...restValues } = object;",
      errors: [
        error("someValue"),
        error("firstItem"),
        error("restValues")
      ]
    },
    {
      code: "let [firstItem = 1] = values;",
      errors: [error("firstItem")]
    },
    {
      code: "let allowedValue = 1, rejectedValue = 2;",
      options: [
        {
          exceptions: ["allowedValue"]
        }
      ],
      errors: [error("rejectedValue")]
    }
  ]
});
