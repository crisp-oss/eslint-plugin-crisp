const DEFAULT_MAX_BODY_LINES = 1;
const DEFAULT_MIN_FOLLOWING_LINES = 3;

/**
 * Lists the lines of code spanned by statements, ignoring blank and comment \
 *   lines, and counting each 'return' statement as a single line
 */
function getCodeLines(sourceCode, statements) {
  const lines = new Set();

  for (const statement of statements) {
    for (const token of sourceCode.getTokens(statement)) {
      for (
        let line = token.loc.start.line;
        line <= token.loc.end.line;
        line++
      ) {
        lines.add(line);
      }
    }
  }

  // Lines spanned by 'return' statements past their first line are not \
  //   counted (eg. 'return Promise.reject(\n  error\n);' is a single line)
  const visit = (node) => {
    if (node.type === "ReturnStatement") {
      for (
        let line = node.loc.start.line + 1;
        line <= node.loc.end.line;
        line++
      ) {
        lines.delete(line);
      }
    }

    for (const key of sourceCode.visitorKeys[node.type] || []) {
      const child = node[key];

      if (Array.isArray(child) === true) {
        child.forEach((item) => {
          if (item) {
            visit(item);
          }
        });
      } else if (child) {
        visit(child);
      }
    }
  };

  statements.forEach(visit);

  return lines.size;
}

/**
 * Lists the statements of an 'if' consequent (eg. '{ return; }' or 'return;')
 */
function getBodyStatements(consequent) {
  return (
    (consequent.type === "BlockStatement") ? consequent.body : [consequent]
  );
}

export default {
  meta: {
    type: "suggestion",
    docs: {
      description:
        "Disallow early returns, ie. a first 'if' of a block whose body only returns, followed by the main code of the block.",
      category: "Stylistic Issues",
      recommended: false
    },
    schema: [
      {
        type: "object",

        properties: {
          maxBodyLines: {
            type: "integer",
            minimum: 1
          },

          minFollowingLines: {
            type: "integer",
            minimum: 1
          },

          checkThrows: {
            type: "boolean"
          },

          firstIfOnly: {
            type: "boolean"
          }
        },

        additionalProperties: false
      }
    ],
    messages: {
      noEarlyReturn:
        "Do not return early; wrap the main code in the 'if' (with a negated condition) and return the fallback value after it."
    }
  },

  create(context) {
    const sourceCode = context.sourceCode;
    const options = context.options[0] || {};

    // The 'if' body must span up to this many lines, ending with a 'return'
    const maxBodyLines = options.maxBodyLines ?? DEFAULT_MAX_BODY_LINES;

    // The 'if' must be followed by at least this many lines in its block
    const minFollowingLines = (
      options.minFollowingLines ?? DEFAULT_MIN_FOLLOWING_LINES
    );

    // Whether 'throw' statements are considered like 'return' statements
    const checkThrows = options.checkThrows ?? false;

    // Whether only the first 'if' of each block is checked
    const firstIfOnly = options.firstIfOnly ?? true;

    const isEarlyExit = (node) => {
      return (
        node?.type === "ReturnStatement" ||
        (checkThrows === true && node?.type === "ThrowStatement")
      );
    };

    // Checks whether a statement is an 'if' whose body only returns (with no \
    //   'else' branch, as 'if' / 'else' branches are not early returns)
    const isGuard = (statement) => {
      if (
        statement.type !== "IfStatement" ||
        statement.alternate !== null
      ) {
        return false;
      }

      const body = getBodyStatements(statement.consequent);

      return (
        body.length > 0 &&
        isEarlyExit(body[body.length - 1]) === true &&
        getCodeLines(sourceCode, body) <= maxBodyLines
      );
    };

    return {
      BlockStatement(block) {
        const statements = block.body;

        for (let index = 0; index < statements.length; index++) {
          const statement = statements[index];

          if (statement.type !== "IfStatement") {
            continue;
          }

          if (isGuard(statement) === true) {
            // Following guards are not counted as code, so that a chain of \
            //   guards with a single fallback return is allowed
            const followingStatements = statements
              .slice(index + 1)
              .filter((following) => {
                return isGuard(following) === false;
              });

            const isEarlyReturn = (
              getCodeLines(
                sourceCode, followingStatements
              ) >= minFollowingLines
            );

            if (isEarlyReturn === true) {
              context.report({
                node: statement,
                messageId: "noEarlyReturn"
              });
            }
          }

          if (firstIfOnly === true) {
            break;
          }
        }
      }
    };
  }
};
