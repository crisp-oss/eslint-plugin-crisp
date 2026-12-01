const CHAIN_METHODS = new Set(["then", "catch", "finally"]);

const FUNCTION_TYPES = new Set([
  "ArrowFunctionExpression",
  "FunctionDeclaration",
  "FunctionExpression"
]);

// A JSDoc block containing a type (eg. '/** @type {string} */')
const JSDOC_TYPE_REGEX = /^\*[\s*]*@type\s+\{[^}]+\}/;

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
    type: "layout",
    fixable: "whitespace",
    docs: {
      description:
        "Require variables declared before a function returns a 'Promise.resolve()' chain to be individual, JSDoc-typed and not separated by blank lines.",
      category: "Stylistic Issues",
      recommended: false
    },
    schema: [],
    messages: {
      singleDeclaration:
        "Variables declared before a promise chain must each have their own '{{kind}}' declaration.",
      missingType:
        "Variable '{{name}}' declared before a promise chain must be preceded by a JSDoc type (eg. '/** @type {string} */').",
      noBlankLine:
        "Variables declared before a promise chain must not be separated by blank lines."
    }
  },

  create(context) {
    const sourceCode = context.sourceCode;

    /**
     * Returns the JSDoc type comment directly above a declaration, if any
     */
    function getTypeComment(declaration) {
      const comments = sourceCode.getCommentsBefore(declaration);
      const comment = comments[comments.length - 1];

      if (
        comment &&
        comment.type === "Block" &&
        comment.loc.end.line === declaration.loc.start.line - 1 &&
        JSDOC_TYPE_REGEX.test(comment.value) === true
      ) {
        return comment;
      }

      return null;
    }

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

      let previous = null;

      for (const declaration of declarations) {
        // 'const' declarations are not pre-declared variables
        if (declaration.kind === "const") {
          previous = null;

          continue;
        }

        if (declaration.declarations.length > 1) {
          context.report({
            node: declaration,
            messageId: "singleDeclaration",

            data: {
              kind: declaration.kind
            }
          });
        } else {
          const typeComment = getTypeComment(declaration);

          if (typeComment === null) {
            context.report({
              node: declaration,
              messageId: "missingType",

              data: {
                name: sourceCode.getText(declaration.declarations[0].id)
              }
            });
          }

          // Check for blank lines with the previous variable
          const start = typeComment ?? declaration;

          if (
            previous !== null &&
            start.loc.start.line > previous.loc.end.line + 1
          ) {
            const startToken = sourceCode.getTokenBefore(start, {
              includeComments: true
            });

            context.report({
              node: declaration,
              messageId: "noBlankLine",

              fix(fixer) {
                // Do not fix if other comments sit in between
                if (startToken !== sourceCode.getLastToken(previous)) {
                  return null;
                }

                const lineStart = sourceCode.lines[start.loc.start.line - 1];
                const indentation = lineStart.match(/^\s*/)[0];

                return fixer.replaceTextRange(
                  [previous.range[1], start.range[0]],
                  `\n${indentation}`
                );
              }
            });
          }
        }

        previous = declaration;
      }
    }

    return Object.fromEntries(
      [...FUNCTION_TYPES].map((type) => {
        return [type, check];
      })
    );
  }
};
