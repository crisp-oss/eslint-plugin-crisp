import rule from "../../rules/explicit-promise-return.js";
import createRuleTester from "../rule-tester.js";

const ruleTester = createRuleTester();

const lines = (...values) => values.join("\n");

const missingReturn = {
  messageId: "missingReturn"
};

const syncReturn = (value) => {
  return {
    messageId: "syncReturn",

    data: {
      value: value
    }
  };
};

ruleTester.run("explicit-promise-return", rule, {
  valid: [
    // All callbacks return explicit promises
    lines(
      "function run() {",
      "  return Promise.resolve()",
      "    .then(() => {",
      "      return Promise.resolve();",
      "    })",
      "    .then(() => {",
      "      return Promise.resolve(true);",
      "    })",
      "    .then((is_ok) => {",
      "      if (is_ok) {",
      "        return Promise.resolve();",
      "      }",
      "",
      "      return Promise.reject();",
      "    })",
      "    .catch((error) => {",
      "      return Promise.reject(error);",
      "    });",
      "}"
    ),
    // Calls are assumed to return promises
    lines(
      "Promise.resolve()",
      "  .then(() => {",
      "    return this._fetch_user();",
      "  })",
      "  .then((user) => {",
      "    return Promise.all(user.tasks);",
      "  })",
      "  .then(() => {",
      "    return fetch_more().then(handle);",
      "  });"
    ),
    // New promises
    lines(
      "Promise.resolve()",
      "  .then(() => {",
      "    return new Promise((resolve) => {",
      "      setTimeout(resolve, 1000);",
      "    });",
      "  });"
    ),
    // Variables containing a promise
    lines(
      "Promise.resolve()",
      "  .then(() => {",
      "    let _promise_all = [];",
      "",
      "    let _promise = Promise.all(_promise_all);",
      "",
      "    return _promise;",
      "  });"
    ),
    lines(
      "function run(pending) {",
      "  return Promise.resolve()",
      "    .then(() => {",
      "      return pending;",
      "    });",
      "}"
    ),
    // Conditional between promises
    lines(
      "Promise.resolve()",
      "  .then((is_ok) => {",
      "    return (is_ok === true) ? Promise.resolve() : Promise.reject();",
      "  });"
    ),
    // Expression bodies returning promises
    lines(
      "Promise.resolve()",
      "  .then(() => Promise.resolve())",
      "  .catch((error) => Promise.reject(error));"
    ),
    // Callbacks ending with a throw
    lines(
      "Promise.resolve()",
      "  .catch((error) => {",
      "    throw error;",
      "  });"
    ),
    // Function references are not checked
    lines(
      "Promise.resolve()",
      "  .then(handle_result)",
      "  .catch(handle_error);"
    ),
    // Nested functions are not checked
    lines(
      "Promise.resolve()",
      "  .then(() => {",
      "    let _names = users.map((user) => {",
      "      return user.name;",
      "    });",
      "",
      "    return Promise.resolve(_names);",
      "  });"
    ),
    // Discarded chain ends when configured
    {
      code: lines(
        "function run() {",
        "  Promise.resolve()",
        "    .then(() => {",
        "      return Promise.resolve();",
        "    })",
        "    .catch((error) => {",
        "      logger.error(\"Failed\", error);",
        "    });",
        "}"
      ),
      options: [
        {
          ignoreDiscardedChainEnd: true
        }
      ]
    },
    // Finally callbacks are not checked by default
    lines(
      "Promise.resolve()",
      "  .finally(() => {",
      "    cleanup();",
      "  });"
    )
  ],

  invalid: [
    // Callback never returning
    {
      code: lines(
        "function run() {",
        "  return Promise.resolve()",
        "    .then(() => {",
        "      return Promise.resolve();",
        "    })",
        "    .then(() => {",
        "      do_some_work();",
        "    })",
        "    .then(() => {",
        "      return Promise.resolve();",
        "    });",
        "}"
      ),
      errors: [missingReturn]
    },
    // Callback returning a synchronous value
    {
      code: lines(
        "function run() {",
        "  return Promise.resolve()",
        "    .then(() => {",
        "      return Promise.resolve();",
        "    })",
        "    .then(() => {",
        "      return true;",
        "    })",
        "    .then((is_ok) => {",
        "      if (is_ok) {",
        "        return Promise.resolve();",
        "      }",
        "",
        "      return Promise.reject();",
        "    });",
        "}"
      ),
      errors: [syncReturn("true")]
    },
    // Empty return
    {
      code: lines(
        "Promise.resolve()",
        "  .then(() => {",
        "    return;",
        "  });"
      ),
      errors: [missingReturn]
    },
    // Only some branches return
    {
      code: lines(
        "Promise.resolve()",
        "  .then((is_ok) => {",
        "    if (is_ok) {",
        "      return Promise.resolve();",
        "    }",
        "  });"
      ),
      errors: [missingReturn]
    },
    // Passing a resolved value through
    {
      code: lines(
        "Promise.resolve()",
        "  .then((user) => {",
        "    save(user);",
        "",
        "    return user;",
        "  });"
      ),
      errors: [syncReturn("user")]
    },
    // Variables holding synchronous values
    {
      code: lines(
        "Promise.resolve()",
        "  .then(() => {",
        "    let _count = 0;",
        "",
        "    _count += 1;",
        "",
        "    return _count;",
        "  });"
      ),
      errors: [syncReturn("_count")]
    },
    // Objects, arrays, members and undefined
    {
      code: lines(
        "Promise.resolve()",
        "  .then(() => {",
        "    return {",
        "      ok: true",
        "    };",
        "  })",
        "  .then(() => {",
        "    return [];",
        "  })",
        "  .then((user) => {",
        "    return user.id;",
        "  })",
        "  .then(() => {",
        "    return undefined;",
        "  });"
      ),
      errors: [
        syncReturn("{\n      ok: true\n    }"),
        syncReturn("[]"),
        syncReturn("user.id"),
        syncReturn("undefined")
      ]
    },
    // Conditional with a synchronous branch
    {
      code: lines(
        "Promise.resolve()",
        "  .then((is_ok) => {",
        "    return (is_ok === true) ? Promise.resolve() : false;",
        "  });"
      ),
      errors: [syncReturn("(is_ok === true) ? Promise.resolve() : false")]
    },
    // Expression body returning a synchronous value
    {
      code: lines(
        "Promise.resolve()",
        "  .then(() => true);"
      ),
      errors: [syncReturn("true")]
    },
    // Catch callbacks
    {
      code: lines(
        "Promise.resolve()",
        "  .catch((error) => {",
        "    logger.error(\"Failed\", error);",
        "  });"
      ),
      errors: [missingReturn]
    },
    // Rejection callbacks passed to '.then()'
    {
      code: lines(
        "Promise.resolve()",
        "  .then(",
        "    () => Promise.resolve(),",
        "    (error) => false",
        "  );"
      ),
      errors: [syncReturn("false")]
    },
    // Function expressions
    {
      code: lines(
        "Promise.resolve()",
        "  .then(function() {",
        "    do_some_work();",
        "  });"
      ),
      errors: [missingReturn]
    },
    // Discarded chain ends, except their last link, when configured
    {
      code: lines(
        "function run() {",
        "  Promise.resolve()",
        "    .then(() => {",
        "      do_some_work();",
        "    })",
        "    .catch((error) => {",
        "      logger.error(\"Failed\", error);",
        "    });",
        "}"
      ),
      options: [
        {
          ignoreDiscardedChainEnd: true
        }
      ],
      errors: [missingReturn]
    },
    // Finally callbacks when configured
    {
      code: lines(
        "Promise.resolve()",
        "  .finally(() => {",
        "    cleanup();",
        "  });"
      ),
      options: [
        {
          chainMethods: ["then", "catch", "finally"]
        }
      ],
      errors: [missingReturn]
    }
  ]
});
