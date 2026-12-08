const COMMENT_HEADER_FORMAT = (section) => {
  return `/**************************************************************************\n * ${section.toUpperCase()}\n ***************************************************************************/`;
};

const HEADER_COMMENT_REGEX = /^\*+\n \* [A-Z][A-Z0-9 _:-]*\n \*+$/;

function isHeaderComment(comment) {
  return comment.type === "Block" && HEADER_COMMENT_REGEX.test(comment.value);
}

// JSDoc comments (eg. '/** @type {X} */'), as opposed to header comments
function isJsdocComment(comment) {
  return (
    comment.type === "Block" &&
    comment.value.startsWith("*") &&
    !isHeaderComment(comment)
  );
}

function isTypeComment(comment) {
  if (comment.type !== "Block" || !comment.value.startsWith("*")) {
    return false;
  }

  const content = comment.value;

  return content.includes("@import") || content.includes("@typedef");
}

function isUppercaseConstant(declaration) {
  return (
    declaration &&
    declaration.id &&
    declaration.id.name &&
    declaration.id.name === declaration.id.name.toUpperCase()
  );
}

function isRegexExpression(node) {
  if (!node) {
    return false;
  }

  if (
    (node.type === "Literal" && node.regex != null) ||
    node.type === "RegExpLiteral"
  ) {
    return true;
  }

  if (
    node.type === "NewExpression" &&
    node.callee.type === "Identifier" &&
    node.callee.name === "RegExp"
  ) {
    return true;
  }

  if (node.type === "ArrayExpression") {
    return node.elements.some(isRegexExpression);
  }

  if (node.type === "ObjectExpression") {
    return node.properties.some((property) => {
      if (property.type === "Property") {
        return isRegexExpression(property.value);
      }

      if (property.type === "SpreadElement") {
        return isRegexExpression(property.argument);
      }

      return false;
    });
  }

  if (node.type === "SpreadElement") {
    return isRegexExpression(node.argument);
  }

  if (
    node.type === "TSAsExpression" ||
    node.type === "TSTypeAssertion" ||
    node.type === "TSNonNullExpression"
  ) {
    return isRegexExpression(node.expression);
  }

  return false;
}

function isRegex(node) {
  if (!node || node.type !== "VariableDeclaration") {
    return false;
  }

  for (const declaration of node.declarations) {
    if (isRegexExpression(declaration.init)) {
      return true;
    }
  }

  return false;
}

// Checks if a variable declaration is an import or require
function isImportOrRequire(declaration) {
  return (
    declaration.init &&
    declaration.init.type === "CallExpression" &&
    (
      (declaration.init.callee.name && declaration.init.callee.name === "require") ||
      (declaration.init.callee.type && declaration.init.callee.type === "Import") ||
      (declaration.init.callee.object && (declaration.init.callee.object || {}).type === "MetaProperty" && declaration.init.callee.object.meta.type === "Identifier" && declaration.init.callee.object.meta.name === "import")
    )
  );
}

export default {
  meta: {
    type: "suggestion",
    docs: {
      description: "Enforce file header comments",
      category: "Best Practices",
      recommended: false,
    },
    fixable: "whitespace",
  },

  create(context) {
    const filename = context.filename;

    if (!filename.endsWith(".js") && !filename.endsWith(".ts")) {
      return {};
    }

    let lastNode = null;
    let groupStart = null;

    const sourceCode = context.sourceCode;
    const allBlockComments = sourceCode.getAllComments()
      .filter(c => c.type === "Block")
      .sort((a, b) => a.range[0] - b.range[0]);

    const typeComments = allBlockComments.filter(c => isTypeComment(c));

    function checkTypeCommentsGroup() {
      if (typeComments.length === 0) {
        return;
      }

      const firstTypeComment = typeComments[0];
      const typeCommentStart = firstTypeComment.range[0];

      let comment = null;

      for (let i = allBlockComments.length - 1; i >= 0; i--) {
        if (allBlockComments[i].range[1] < typeCommentStart) {
          comment = allBlockComments[i];

          break;
        }
      }

      if (!comment || `/*${comment.value.trim()}*/` !== COMMENT_HEADER_FORMAT("TYPES")) {
        context.report({
          loc: firstTypeComment.loc,
          message: "Type comments group must be preceded by a 'TYPES' comment block",
        });
      }
    }

    function checkGroup(nodeType, startNode) {
      // If a variable is not declared at the top level, don't enforce the comment
      if (nodeType === "VariableDeclaration" && startNode.parent.type !== "Program") {
        return;
      }

      // Find the nearest Block Comment before the startNode (using cached comments), \
      //   skipping JSDoc comments attached to the node (eg. '/** @type {X} */')
      const nodeStart = startNode.range[0];
      let comment = null;

      for (let i = allBlockComments.length - 1; i >= 0; i--) {
        if (
          allBlockComments[i].range[1] < nodeStart &&
          !isJsdocComment(allBlockComments[i])
        ) {
          comment = allBlockComments[i];

          break;
        }
      }

      // Different types of nodes require different comment blocks
      switch (nodeType) {
        case "ImportDeclaration": {
          if (!comment || `/*${comment.value.trim()}*/` !== COMMENT_HEADER_FORMAT("IMPORTS")) {
            context.report({
              node: startNode,
              message: "Import group must be preceded by a 'IMPORTS' comment block",
            });
          }

          break;
        }

        case "VariableDeclaration": {
          if (startNode.kind === "const") {
            if (isRegex(startNode)) {
              if (!comment || `/*${comment.value.trim()}*/` !== COMMENT_HEADER_FORMAT("INSTANCES")) {
                context.report({
                  node: startNode,
                  message: "Regex group must be preceded by a 'INSTANCES' comment block",
                });
              }
            } else if (
              (!comment || `/*${comment.value.trim()}*/` !== COMMENT_HEADER_FORMAT("CONSTANTS")) &&
              startNode.declarations.some(isUppercaseConstant) &&
              !startNode.declarations.some(isImportOrRequire)
            ) {
              context.report({
                node: startNode,
                message: "Variable group must be preceded by a 'CONSTANTS' comment block",
              });
            }
          }

          break;
        }

        case "NewExpression": {
          if (!comment || `/*${comment.value.trim()}*/` !== COMMENT_HEADER_FORMAT("INSTANCES")) {
            context.report({
              node: startNode,
              message: "Regex group must be preceded by a 'INSTANCES' comment block",
            });
          }

          break;
        }

      }
    }

    // Checks that a header comment block is followed by a blank line
    function checkBlankLineAfterHeaders() {
      for (const comment of allBlockComments) {
        if (!isHeaderComment(comment)) {
          continue;
        }

        const next = sourceCode.getTokenAfter(comment, { includeComments: true });

        if (!next || next.loc.start.line - comment.loc.end.line >= 2) {
          continue;
        }

        const isOnNextLine = next.loc.start.line - comment.loc.end.line === 1;

        context.report({
          loc: comment.loc,
          message: "Header comment block must be followed by a blank line",

          fix: isOnNextLine ? (fixer) => fixer.insertTextAfter(comment, "\n") : null,
        });
      }
    }

    return {
      ":statement": (node) => {
        if (node.parent.type !== "Program") {
          return;
        }

        // If the type of node has changed since last time, or if we have a \
        //   regex declaration and the previous declaration wasn't one
        if (
          !lastNode ||
          node.type !== lastNode.type ||
          isRegex(node) !== isRegex(lastNode)
        ) {
          // Check the group starting with the last node
          if (groupStart) {
            checkGroup(lastNode.type, groupStart);
          }

          groupStart = node;
        }

        lastNode = node;
      },

      "Program:exit": () => {
        // When the program exits, check the group starting with the last node
        if (groupStart) {
          checkGroup(lastNode.type, groupStart);
        }

        // Check type comments group
        checkTypeCommentsGroup();

        // Check blank line after header comments
        checkBlankLineAfterHeaders();
      }
    };
  }
};
