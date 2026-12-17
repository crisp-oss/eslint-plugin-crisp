const DEFAULT_CHAIN_METHODS = ["then", "catch"];

const FUNCTION_TYPES = new Set([
  "ArrowFunctionExpression",
  "FunctionExpression"
]);

/**
 * Checks whether a code path has any reachable segment
 */
function isAnySegmentReachable(segments) {
  for (const segment of segments) {
    if (segment.reachable === true) {
      return true;
    }
  }

  return false;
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
      description:
        "Require promise chain callbacks to explicitly return a promise (eg. 'Promise.resolve()' or 'Promise.reject()'), rather than a synchronous value or nothing.",
      category: "Best Practices",
      recommended: false
    },
    schema: [
      {
        type: "object",

        properties: {
          chainMethods: {
            type: "array",

            items: {
              type: "string",
              enum: ["then", "catch", "finally"]
            },

            uniqueItems: true
          },

          ignoreDiscardedChainEnd: {
            type: "boolean"
          }
        },

        additionalProperties: false
      }
    ],
    messages: {
      missingReturn:
        "Promise chain callbacks must explicitly return a promise (eg. 'return Promise.resolve();').",
      syncReturn:
        "Promise chain callbacks must return a promise, not a synchronous value (eg. 'return Promise.resolve({{ value }});')."
    }
  },

  create(context) {
    const sourceCode = context.sourceCode;

    // Methods whose callbacks are checked ('.finally()' return values are \
    //   ignored by promises, thus not checked by default)
    const chainMethods = new Set(
      context.options[0]?.chainMethods ?? DEFAULT_CHAIN_METHODS
    );

    // Whether the callbacks of the last link of a chain whose result is \
    //   discarded (eg. a fire-and-forget chain, or a chain resolving an \
    //   enclosing 'new Promise()') are ignored, as their return value is unused
    const ignoreDiscardedChainEnd = (
      context.options[0]?.ignoreDiscardedChainEnd ?? false
    );

    let functionInfo = null;

    // Checks whether a chain call is the last link of a chain whose result is \
    //   discarded (eg. 'Promise.resolve().then(...);')
    const isDiscardedChainEnd = (call) => {
      return (
        call.parent.type === "ExpressionStatement" ||
        (
          call.parent.type === "ChainExpression" &&
          call.parent.parent.type === "ExpressionStatement"
        )
      );
    };

    // Checks whether a function is a callback passed to a promise chain
    const isChainCallback = (node) => {
      const parent = node.parent;

      return (
        FUNCTION_TYPES.has(node.type) === true &&
        parent?.type === "CallExpression" &&
        parent.arguments.includes(node) === true &&
        parent.callee.type === "MemberExpression" &&
        parent.callee.computed === false &&
        parent.callee.property.type === "Identifier" &&
        chainMethods.has(parent.callee.property.name) === true &&
        (
          ignoreDiscardedChainEnd === false ||
          isDiscardedChainEnd(parent) === false
        )
      );
    };

    // Checks whether an expression returns a promise, as far as can be told \
    //   statically (calls are assumed to return promises)
    const isPromiseExpression = (node, callback) => {
      switch (node.type) {
        case "CallExpression": {
          return true;
        }

        case "NewExpression": {
          return (
            node.callee.type === "Identifier" &&
            node.callee.name === "Promise"
          );
        }

        case "ConditionalExpression": {
          return (
            isPromiseExpression(node.consequent, callback) === true &&
            isPromiseExpression(node.alternate, callback) === true
          );
        }

        case "SequenceExpression": {
          return isPromiseExpression(
            node.expressions[node.expressions.length - 1], callback
          );
        }

        case "Identifier": {
          return isPromiseVariable(node, callback);
        }

        default: {
          return false;
        }
      }
    };

    // Checks whether a returned variable may contain a promise
    const isPromiseVariable = (node, callback) => {
      if (node.name === "undefined") {
        return false;
      }

      const variable = findVariable(sourceCode.getScope(node), node.name);

      // Unknown variables (eg. globals) are given the benefit of the doubt
      if (variable === null) {
        return true;
      }

      // Parameters of the callback hold resolved values, never promises
      const isCallbackParameter = variable.defs.some((definition) => {
        return (
          definition.type === "Parameter" &&
          definition.node === callback
        );
      });

      if (isCallbackParameter === true) {
        return false;
      }

      // Variables assigned a synchronous value (eg. 'let _value = true') \
      //   cannot be proven to contain a promise
      const values = [];

      variable.defs.forEach((definition) => {
        if (
          definition.type === "Variable" &&
          definition.node.init
        ) {
          values.push(definition.node.init);
        }
      });

      variable.references.forEach((reference) => {
        const parent = reference.identifier.parent;

        if (
          reference.isWrite() === true &&
          parent.type === "AssignmentExpression" &&
          parent.left === reference.identifier
        ) {
          // Compound assignments (eg. '+=') never produce promises
          values.push(
            (parent.operator === "=") ? parent.right : parent
          );
        }
      });

      return values.every((value) => {
        // Variables assigned from other variables are given the benefit of \
        //   the doubt (this also avoids following assignment cycles)
        return (
          value.type === "Identifier" ||
          (
            value.type !== "AssignmentExpression" &&
            isPromiseExpression(value, null) === true
          )
        );
      });
    };

    const reportSyncReturn = (node, callback) => {
      if (isPromiseExpression(node, callback) === false) {
        context.report({
          node: node,
          messageId: "syncReturn",

          data: {
            value: sourceCode.getText(node)
          }
        });
      }
    };

    return {
      onCodePathStart(codePath, node) {
        functionInfo = {
          upper: functionInfo,
          node: node,
          isCallback: isChainCallback(node),
          currentSegments: new Set()
        };
      },

      onCodePathEnd() {
        functionInfo = functionInfo.upper;
      },

      onCodePathSegmentStart(segment) {
        functionInfo.currentSegments.add(segment);
      },

      onCodePathSegmentEnd(segment) {
        functionInfo.currentSegments.delete(segment);
      },

      onUnreachableCodePathSegmentStart(segment) {
        functionInfo.currentSegments.add(segment);
      },

      onUnreachableCodePathSegmentEnd(segment) {
        functionInfo.currentSegments.delete(segment);
      },

      ReturnStatement(node) {
        if (functionInfo?.isCallback !== true) {
          return;
        }

        if (node.argument === null) {
          context.report({
            node: node,
            messageId: "missingReturn"
          });
        } else {
          reportSyncReturn(node.argument, functionInfo.node);
        }
      },

      "ArrowFunctionExpression:exit"(node) {
        // Expression bodies (eg. '() => true')
        if (
          functionInfo.isCallback === true &&
          node.body.type !== "BlockStatement"
        ) {
          reportSyncReturn(node.body, node);
        }
      },

      ":function:exit"(node) {
        // Block bodies whose end can be reached without returning
        if (
          functionInfo.isCallback === true &&
          node.body.type === "BlockStatement" &&
          isAnySegmentReachable(functionInfo.currentSegments) === true
        ) {
          context.report({
            node: sourceCode.getLastToken(node.body),
            messageId: "missingReturn"
          });
        }
      }
    };
  }
};
