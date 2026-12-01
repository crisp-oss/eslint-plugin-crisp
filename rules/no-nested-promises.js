const CHAIN_METHODS = new Set(["then", "catch", "finally"]);

const FUNCTION_TYPES = new Set([
  "ArrowFunctionExpression",
  "FunctionExpression"
]);

/**
 * Checks whether a node is a promise chain call (eg. 'value.then(...)')
 */
function isChainCall(node) {
  return (
    node?.type === "CallExpression" &&
    node.callee.type === "MemberExpression" &&
    node.callee.computed === false &&
    node.callee.property.type === "Identifier" &&
    CHAIN_METHODS.has(node.callee.property.name) === true
  );
}

/**
 * Lists the method names of a chain, starting from its first link
 */
function getChainMethods(firstCall) {
  const methods = [];

  let call = firstCall;

  while (isChainCall(call) === true) {
    methods.push(call.callee.property.name);

    const member = call.parent;

    if (member?.type !== "MemberExpression" || member.object !== call) {
      break;
    }

    call = member.parent;
  }

  return methods;
}

/**
 * Returns the last link of a chain, starting from its first link
 */
function getChainEnd(firstCall) {
  let call = firstCall;

  while (
    call.parent.type === "MemberExpression" &&
    call.parent.object === call &&
    isChainCall(call.parent.parent) === true
  ) {
    call = call.parent.parent;
  }

  return call;
}

/**
 * Checks whether a node is located within a callback passed to a promise chain
 */
function isWithinChainCallback(node) {
  for (let ancestor = node.parent; ancestor; ancestor = ancestor.parent) {
    if (
      FUNCTION_TYPES.has(ancestor.type) === true &&
      isChainCall(ancestor.parent) === true &&
      ancestor.parent.arguments.includes(ancestor) === true
    ) {
      return true;
    }
  }

  return false;
}

export default {
  meta: {
    type: "suggestion",
    docs: {
      description:
        "Disallow promise chains nested within the callbacks of another promise chain, except '.catch()'-only chains and short chains (see 'allowMaxLines').",
      category: "Best Practices",
      recommended: false
    },
    schema: [
      {
        type: "object",

        properties: {
          allowMaxLines: {
            type: "integer",
            minimum: 0
          }
        },

        additionalProperties: false
      }
    ],
    messages: {
      nestedPromise:
        "Do not nest a promise chain within a promise callback; return the promise and continue the outer chain instead."
    }
  },

  create(context) {
    // Nested chains spanning up to this many lines are allowed (eg. a short \
    //   'doWork().then(handle)'), defaults to none
    const allowMaxLines = context.options[0]?.allowMaxLines ?? 0;

    return {
      CallExpression(node) {
        // Only check the first link of each chain, so that a nested chain is \
        //   reported once
        if (
          isChainCall(node) === false ||
          isChainCall(node.callee.object) === true
        ) {
          return;
        }

        // Nested '.catch()'-only chains are allowed, as they are commonly used \
        //   to rewrite errors
        const isCatchOnly = getChainMethods(node).every((method) => {
          return method === "catch";
        });

        if (isCatchOnly === true) {
          return;
        }

        // Short nested chains are allowed, as per configuration
        const chain = getChainEnd(node);
        const lineCount = chain.loc.end.line - chain.loc.start.line + 1;

        if (lineCount <= allowMaxLines) {
          return;
        }

        if (isWithinChainCallback(node) === true) {
          context.report({
            node: node.callee.property,
            messageId: "nestedPromise"
          });
        }
      }
    };
  }
};
