const EXPECTED_NAME = "_promise_all";

/**
 * Checks whether a node is a 'Promise.all()' call
 */
function isPromiseAllCall(node) {
  return (
    node.callee.type === "MemberExpression" &&
    node.callee.computed === false &&
    node.callee.object.type === "Identifier" &&
    node.callee.object.name === "Promise" &&
    node.callee.property.type === "Identifier" &&
    node.callee.property.name === "all"
  );
}

/**
 * Finds the variable an identifier refers to, from its scope upwards
 */
function findVariable(scope, name) {
  for (let current = scope; current; current = current.upper) {
    const variable = current.set.get(name);

    if (variable) {
      return variable;
    }
  }

  return null;
}

export default {
  meta: {
    type: "suggestion",
    docs: {
      description: "Require local variables passed to 'Promise.all()' to be named '_promise_all'.",
      category: "Stylistic Issues",
      recommended: false
    },
    schema: [],
    messages: {
      promiseAllNaming:
        "Variable '{{ name }}' passed to 'Promise.all()' should be named '_promise_all'."
    }
  },

  create(context) {
    return {
      CallExpression(node) {
        if (isPromiseAllCall(node) === false) {
          return;
        }

        const argument = node.arguments[0];

        // Inline arrays (eg. 'Promise.all([...])') involve no variable
        if (argument?.type !== "Identifier" || argument.name === EXPECTED_NAME) {
          return;
        }

        // Only check locally declared variables (ignore parameters, imports \
        //   and globals, whose naming is not up to the local code)
        const variable = findVariable(
          context.sourceCode.getScope(node), argument.name
        );

        const isLocalVariable = (
          variable !== null &&
          variable.defs.some((definition) => {
            return definition.type === "Variable";
          })
        );

        if (isLocalVariable === true) {
          context.report({
            node: argument,
            messageId: "promiseAllNaming",

            data: {
              name: argument.name
            }
          });
        }
      }
    };
  }
};
