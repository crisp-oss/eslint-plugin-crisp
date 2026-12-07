import rule from "../../rules/no-camel-case.js";
import createRuleTester from "../rule-tester.js";

const ruleTester = createRuleTester();

const error = (name) => {
  return {
    message: `Variable '${name}' should not use camelCase. Use snake_case instead.`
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
