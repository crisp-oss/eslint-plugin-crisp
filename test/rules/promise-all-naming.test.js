import rule from "../../rules/promise-all-naming.js";
import createRuleTester from "../rule-tester.js";

const ruleTester = createRuleTester();

const lines = (...values) => values.join("\n");

const error = (name) => {
  return {
    messageId: "promiseAllNaming",

    data: {
      name: name
    }
  };
};

ruleTester.run("promise-all-naming", rule, {
  valid: [
    lines(
      "function run() {",
      "  let _promise_all = [",
      "    some_existing_task()",
      "  ];",
      "",
      "  if (condition1) {",
      "    _promise_all.push(",
      "      some_optional_task()",
      "    );",
      "  }",
      "",
      "  return Promise.all(_promise_all);",
      "}"
    ),
    // Suffixed names, to define several in the same scope
    lines(
      "function run() {",
      "  let _promise_all_users = [],",
      "    _promise_all_user_tasks = [];",
      "",
      "  return Promise.all(_promise_all_users)",
      "    .then(() => {",
      "      return Promise.all(_promise_all_user_tasks);",
      "    });",
      "}"
    ),
    lines(
      "function run() {",
      "  return Promise.all([",
      "    some_existing_task(),",
      "    another_existing_task()",
      "  ]);",
      "}"
    ),
    lines(
      "function run() {",
      "  return Promise.all(items.map((item) => {",
      "    return handle(item);",
      "  }));",
      "}"
    ),
    lines(
      "function run(tasks) {",
      "  return Promise.all(tasks);",
      "}"
    ),
    lines(
      "import { tasks } from \"./tasks.js\";",
      "",
      "Promise.all(tasks);"
    ),
    "Promise.all(global_tasks);",
    lines(
      "function run() {",
      "  let _tasks = [];",
      "",
      "  return Promise.allSettled(_tasks);",
      "}"
    ),
    lines(
      "function run() {",
      "  return Promise.all(this._tasks);",
      "}"
    )
  ],

  invalid: [
    // Malformed suffixes
    {
      code: lines(
        "function run() {",
        "  let _promise_all_ = [],",
        "    _promise_allUsers = [],",
        "    _promise_all_Users = [];",
        "",
        "  Promise.all(_promise_all_);",
        "  Promise.all(_promise_allUsers);",
        "  Promise.all(_promise_all_Users);",
        "}"
      ),
      errors: [
        error("_promise_all_"),
        error("_promise_allUsers"),
        error("_promise_all_Users")
      ]
    },
    {
      code: lines(
        "function run() {",
        "  let _tasks = [",
        "    some_existing_task()",
        "  ];",
        "",
        "  if (condition1) {",
        "    _tasks.push(",
        "      some_optional_task()",
        "    );",
        "  }",
        "",
        "  return Promise.all(_tasks);",
        "}"
      ),
      errors: [error("_tasks")]
    },
    {
      code: lines(
        "function run() {",
        "  const __ALL = [];",
        "",
        "  return Promise.all(__ALL);",
        "}"
      ),
      errors: [error("__ALL")]
    },
    {
      code: lines(
        "let _all = [];",
        "",
        "function run() {",
        "  return Promise.resolve()",
        "    .then(() => {",
        "      return Promise.all(_all);",
        "    });",
        "}"
      ),
      errors: [error("_all")]
    },
    {
      code: lines(
        "function run() {",
        "  var _promises = items.map(handle);",
        "",
        "  return Promise.all(_promises);",
        "}"
      ),
      errors: [error("_promises")]
    }
  ]
});
