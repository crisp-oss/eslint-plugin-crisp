const CHAIN_METHODS = new Set(["then", "catch", "finally"]);

const FUNCTION_TYPES = new Set([
  "ArrowFunctionExpression",
  "FunctionDeclaration",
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
 * Checks whether a node is an empty 'Promise.resolve()', optionally followed \
 *   by a promise chain
 */
function isPromiseChain(node) {
  let start = node;

  while (isChainCall(start) === true) {
    start = start.callee.object;
  }

  return isEmptyPromiseResolve(start);
}

export default {
  meta: {
    type: "suggestion",
    docs: {
      description:
        "Disallow initial values on variables declared before a function returns a 'Promise.resolve()' chain.",
      category: "Stylistic Issues",
      recommended: false
    },
    schema: [],
    messages: {
      noInit:
        "Variables declared before a promise chain must not be initialized; assign '{{name}}' within the chain instead."
    }
  },

  create(context) {
    const sourceCode = context.sourceCode;

    function check(node) {
      if (node.body.type !== "BlockStatement") {
        return;
      }

      const statements = node.body.body;

      // Collect the leading variable declarations
      let index = 0;

      while (statements[index]?.type === "VariableDeclaration") {
        index++;
      }

      const declarations = statements.slice(0, index);
      const following = statements[index];

      // The declarations must be immediately followed by a returned chain
      if (
        declarations.length === 0 ||
        following?.type !== "ReturnStatement" ||
        following.argument === null ||
        isPromiseChain(following.argument) === false
      ) {
        return;
      }

      for (const declaration of declarations) {
        // 'const' declarations always require a value
        if (declaration.kind === "const") {
          continue;
        }

        for (const declarator of declaration.declarations) {
          if (declarator.init !== null) {
            context.report({
              node: declarator,
              messageId: "noInit",

              data: {
                name: sourceCode.getText(declarator.id)
              }
            });
          }
        }
      }
    }

    return Object.fromEntries(
      [...FUNCTION_TYPES].map((type) => {
        return [type, check];
      })
    );
  }
};
