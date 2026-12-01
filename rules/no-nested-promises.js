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
 * Lists the calls of a chain, starting from its first link
 */
function getChainCalls(firstCall) {
  const calls = [firstCall];

  let call = firstCall;

  while (
    call.parent.type === "MemberExpression" &&
    call.parent.object === call &&
    isChainCall(call.parent.parent) === true
  ) {
    call = call.parent.parent;

    calls.push(call);
  }

  return calls;
}

/**
 * Counts the lines of a callback body (eg. 1 for '() => {\n  return x;\n}')
 */
function countBodyLines(callback) {
  const body = callback.body;

  // Expression bodies (eg. '() => value')
  if (body.type !== "BlockStatement") {
    return body.loc.end.line - body.loc.start.line + 1;
  }

  // Single-line blocks (eg. '() => { return value; }')
  if (body.loc.start.line === body.loc.end.line) {
    return (body.body.length > 0) ? 1 : 0;
  }

  // Lines between the opening and closing braces
  return body.loc.end.line - body.loc.start.line - 1;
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
        "Disallow promise chains nested within the callbacks of another promise chain, except '.catch()'-only chains and chains with short callbacks (see 'allowMaxLines').",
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
    // Nested chains whose callbacks each have a body of up to this many lines \
    //   are allowed (eg. '.then(() => {\n  return true;\n})'), defaults to none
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

        // Nested chains with short callbacks are allowed, as per configuration
        const hasShortCallbacks = (
          allowMaxLines > 0 &&
          getChainCalls(node).every((call) => {
            return call.arguments.every((argument) => {
              return (
                FUNCTION_TYPES.has(argument.type) === false ||
                countBodyLines(argument) <= allowMaxLines
              );
            });
          })
        );

        if (hasShortCallbacks === true) {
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
