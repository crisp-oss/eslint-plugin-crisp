import rule from "../../rules/no-nested-promises.js";
import createRuleTester from "../rule-tester.js";

const ruleTester = createRuleTester();

const lines = (...values) => values.join("\n");

ruleTester.run("no-nested-promises", rule, {
  valid: [
    lines(
      "Promise.resolve()",
      "  .then(() => {",
      "    return doSomeWork();",
      "  })",
      "  .then(() => {",
      "    return doSomeWork();",
      "  })",
      "  .catch(() => {",
      "    return doSomeWork();",
      "  });"
    ),
    lines(
      "Promise.resolve()",
      "  .then(() => {",
      "    return doSomeWork();",
      "  })",
      "  .then(handleResult)",
      "  .finally(cleanup);"
    ),
    lines(
      "Promise.all([",
      "  doSomeWork().then(handle),",
      "  doSomeOtherWork()",
      "])",
      "  .then(() => {",
      "    return new Promise((resolve) => {",
      "      resolve();",
      "    });",
      "  });"
    ),
    lines(
      "doSomeWork()",
      "  .then(() => {",
      "    return doSomeMoreWork()",
      "      .catch((error) => {",
      "        throw new CustomError(error);",
      "      });",
      "  });"
    ),
    lines(
      "function run() {",
      "  return doSomeWork().then(handle);",
      "}"
    )
  ],

  invalid: [
    {
      code: lines(
        "doSomeWork()",
        "  .then(() => {",
        "    return doSomeMoreWork()",
        "      .catch(handleSomeError)",
        "      .then(handle);",
        "  });"
      ),
      errors: [
        {
          messageId: "nestedPromise",
          line: 4
        }
      ]
    },
    {
      code: lines(
        "Promise.resolve()",
        "  .then(() => {",
        "    return doSomeWork();",
        "  })",
        "  .then(() => {",
        "    return doSomeWork()",
        "      .then(() => {",
        "        return doSomeMoreWork();",
        "      })",
        "      .then(() => {",
        "        return doSomeMoreWork();",
        "      })",
        "      .catch(() => {",
        "        return handleSomeError();",
        "      });",
        "  })",
        "  .catch(() => {",
        "    return doSomeWork();",
        "  });"
      ),
      errors: [
        {
          messageId: "nestedPromise",
          line: 7
        }
      ]
    },
    {
      code: lines(
        "doSomeWork()",
        "  .catch(function () {",
        "    return retry().then(handle);",
        "  });"
      ),
      errors: [
        {
          messageId: "nestedPromise",
          line: 3
        }
      ]
    },
    {
      code: lines(
        "doSomeWork()",
        "  .then((items) => {",
        "    return Promise.all(items.map((item) => {",
        "      return process(item).then(save);",
        "    }));",
        "  });"
      ),
      errors: [
        {
          messageId: "nestedPromise",
          line: 4
        }
      ]
    }
  ]
});
