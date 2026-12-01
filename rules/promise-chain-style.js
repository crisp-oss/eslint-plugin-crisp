const CHAIN_METHODS = new Set(["then", "catch", "finally"]);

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
 * Checks whether a node is an empty 'Promise.resolve()' call
 */
function isEmptyPromiseResolve(node) {
  return (
    node.type === "CallExpression" &&
    node.arguments.length === 0 &&
    node.callee.type === "MemberExpression" &&
    node.callee.computed === false &&
    node.callee.object.type === "Identifier" &&
    node.callee.object.name === "Promise" &&
    node.callee.property.type === "Identifier" &&
    node.callee.property.name === "resolve"
  );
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
 * Checks whether a function is named (declaration, method, or named \
 *   expression)
 */
function isNamedFunction(node) {
  if (node.type === "FunctionDeclaration") {
    return true;
  }

  if (node.type !== "FunctionExpression") {
    return false;
  }

  if (node.id) {
    return true;
  }

  // Class methods (eg. 'run() {}') and object methods (eg. 'run() {}' or \
  //   'run: function () {}')
  return (
    (
      node.parent.type === "MethodDefinition" ||
      node.parent.type === "Property"
    ) &&
    node.parent.value === node
  );
}

/**
 * Checks whether a chain is a first-level statement of a named function
 */
function isFirstLevelInNamedFunction(chainEnd) {
  const statement = chainEnd.parent;

  if (
    (
      statement.type !== "ReturnStatement" &&
      statement.type !== "ExpressionStatement"
    ) ||
    (statement.argument ?? statement.expression) !== chainEnd
  ) {
    return false;
  }

  const body = statement.parent;

  return (
    body.type === "BlockStatement" &&
    (
      body.parent.type === "FunctionDeclaration" ||
      body.parent.type === "FunctionExpression"
    ) &&
    isNamedFunction(body.parent) === true
  );
}

export default {
  meta: {
    type: "suggestion",
    docs: {
      description:
        "Require first-level promise chains in named functions to start with an empty 'Promise.resolve()'.",
      category: "Stylistic Issues",
      recommended: false
    },
    schema: [],
    messages: {
      startWithPromiseResolve:
        "Promise chains must start with an empty 'Promise.resolve()', followed by '.then()' steps."
    }
  },

  create(context) {
    return {
      CallExpression(node) {
        // Only check the first link of each chain
        if (
          isChainCall(node) === false ||
          isChainCall(node.callee.object) === true
        ) {
          return;
        }

        if (isEmptyPromiseResolve(node.callee.object) === true) {
          return;
        }

        if (isFirstLevelInNamedFunction(getChainEnd(node)) === true) {
          context.report({
            node: node.callee.object,
            messageId: "startWithPromiseResolve"
          });
        }
      }
    };
  }
};
