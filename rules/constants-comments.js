// Section header comments (eg. 'CONSTANTS', 'INSTANCES')
const HEADER_COMMENT_REGEX = /^\*+\n \* [A-Z][A-Z0-9 _:-]*\n \*+$/;
const CONSTANTS_HEADER_REGEX = /^\*+\n \* CONSTANTS\n \*+$/;

// Directive comments (eg. '// eslint-disable-next-line', '// @ts-ignore')
const DIRECTIVE_COMMENT_REGEX = /^\s*(?:eslint-|eslint\s|global\s|@ts-)/;

// Type tags allowed in type-only JSDoc (eg. '/** @type {Record<string, X>} */')
const TYPE_TAGS = new Set(["type", "satisfies", "enum", "readonly", "const"]);

/**
 * Checks whether a comment is a type-only JSDoc (no description, only type \
 *   tags), eg. '/** @type {object} *\/'
 */
function isTypeComment(comment) {
  if (comment.type !== "Block" || !comment.value.startsWith("*")) {
    return false;
  }

  const content = comment.value
    .split("\n")
    .map((line) => {
      return line.replace(/^\s*\*?/, "").trim();
    })
    .join("\n")
    .trim();

  // Type-only comments start with a tag (ie. have no description)
  if (!content.startsWith("@")) {
    return false;
  }

  const tags = content.match(/@\w+/g) || [];

  return tags.every((tag) => {
    return TYPE_TAGS.has(tag.slice(1));
  });
}

function isHeaderComment(comment) {
  return (
    comment.type === "Block" && HEADER_COMMENT_REGEX.test(comment.value)
  );
}

function isConstantsHeaderComment(comment) {
  return (
    comment.type === "Block" && CONSTANTS_HEADER_REGEX.test(comment.value)
  );
}

function isConstDeclaration(statement) {
  const declaration = (statement?.type === "ExportNamedDeclaration") ?
    statement.declaration : statement;

  return (
    declaration?.type === "VariableDeclaration" && declaration.kind === "const"
  );
}

export default {
  meta: {
    type: "suggestion",
    docs: {
      description:
        "Forbid comments above constants in the 'CONSTANTS' block, only allowing single-line trailing comments.",
      category: "Stylistic Issues",
      recommended: false
    },
    schema: [],
    messages: {
      leadingComment:
        "Constants must not be preceded by a comment. Use a short trailing comment on the same line instead (eg. '// 200 characters').",
      multilineComment:
        "Trailing comments on constants must fit on a single line."
    }
  },

  create(context) {
    const sourceCode = context.sourceCode;

    return {
      Program(program) {
        const comments = sourceCode.getAllComments();

        // Locate the 'CONSTANTS' block, ending at the next section header
        const headerIndex = comments.findIndex(isConstantsHeaderComment);

        if (headerIndex === -1) {
          return;
        }

        const blockStart = comments[headerIndex].range[1];
        const nextHeader = comments
          .slice(headerIndex + 1)
          .find(isHeaderComment);
        const blockEnd = nextHeader ? nextHeader.range[0] : Infinity;

        // Top-level statements within the 'CONSTANTS' block
        const statements = program.body.filter((statement) => {
          return (
            statement.range[0] >= blockStart && statement.range[1] <= blockEnd
          );
        });

        const findStatementContaining = (position) => {
          return statements.find((statement) => {
            return (
              position >= statement.range[0] && position <= statement.range[1]
            );
          });
        };

        // Line of the last trailing comment, to detect continuation lines
        let lastTrailingLine = null;

        for (const comment of comments) {
          if (
            comment.range[0] < blockStart ||
            comment.range[1] > blockEnd ||
            DIRECTIVE_COMMENT_REGEX.test(comment.value) ||
            isTypeComment(comment)
          ) {
            continue;
          }

          const tokenBefore = sourceCode.getTokenBefore(comment);
          const isTrailing = (
            tokenBefore !== null &&
            tokenBefore.range[0] >= blockStart &&
            tokenBefore.loc.end.line === comment.loc.start.line
          );

          // Comments within a constant value (eg. object entries) are \
          //   not concerned
          const ownerStatement = findStatementContaining(
            isTrailing ? tokenBefore.range[0] : comment.range[0]
          );

          if (
            ownerStatement &&
            comment.range[1] <= ownerStatement.range[1]
          ) {
            continue;
          }

          if (isTrailing) {
            if (!isConstDeclaration(ownerStatement)) {
              lastTrailingLine = null;

              continue;
            }

            if (comment.loc.start.line !== comment.loc.end.line) {
              context.report({
                loc: comment.loc,
                messageId: "multilineComment"
              });
            }

            lastTrailingLine = comment.loc.end.line;

            continue;
          }

          // Own-line comment continuing a trailing comment
          if (
            lastTrailingLine !== null &&
            comment.loc.start.line === lastTrailingLine + 1
          ) {
            context.report({
              loc: comment.loc,
              messageId: "multilineComment"
            });

            lastTrailingLine = comment.loc.end.line;

            continue;
          }

          lastTrailingLine = null;

          // Own-line comment placed above a constant
          const tokenAfter = sourceCode.getTokenAfter(comment);

          if (
            tokenAfter &&
            tokenAfter.range[1] <= blockEnd &&
            isConstDeclaration(findStatementContaining(tokenAfter.range[0]))
          ) {
            context.report({
              loc: comment.loc,
              messageId: "leadingComment"
            });
          }
        }
      }
    };
  }
};
