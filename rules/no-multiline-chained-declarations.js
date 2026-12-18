/**
 * Checks whether a declaration is the head of a 'for' loop
 */
function isForLoopHead(node) {
  const parent = node.parent;

  if (parent?.type === "ForStatement") {
    return (parent.init === node);
  }

  if (
    parent?.type === "ForInStatement" ||
    parent?.type === "ForOfStatement"
  ) {
    return (parent.left === node);
  }

  return false;
}

export default {
  meta: {
    type: "suggestion",
    docs: {
      description: "Disallow multi-line declarators within chained variable declarations (eg. 'let a = 1, b = call(\\n...\\n);'), which should be moved to their own declaration instead.",
      category: "Stylistic Issues",
      recommended: false
    },
    schema: [],
    messages: {
      multilineChainedDeclaration:
        "Chained variable declarations must each fit on a single line; move '{{ name }}' to its own declaration."
    }
  },

  create(context) {
    const sourceCode = context.sourceCode;

    return {
      VariableDeclaration(node) {
        // Only chained declarations are concerned (loop heads are ignored)
        if (node.declarations.length < 2 || isForLoopHead(node) === true) {
          return;
        }

        node.declarations.forEach((declarator) => {
          if (declarator.loc.start.line !== declarator.loc.end.line) {
            context.report({
              node: declarator,
              messageId: "multilineChainedDeclaration",

              data: {
                name: (
                  (declarator.id.type === "Identifier") ?
                    declarator.id.name : sourceCode.getText(declarator.id).replace(/\s+/g, " ")
                )
              }
            });
          }
        });
      }
    };
  }
};
