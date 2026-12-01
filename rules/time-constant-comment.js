// Name segments denoting a time value (eg. 'SECOND_IN_MILLISECONDS', \
//   'RETRY_DELAY' or 'EXPIRE_AFTER', but not 'SECONDARY_COLOR')
const TIME_NAME_SEGMENTS = new Set([
  "SECOND",
  "SECONDS",
  "MILLISECOND",
  "MILLISECONDS",
  "DELAY",
  "DELAYS",
  "INTERVAL",
  "TIMEOUT",
  "AFTER",
  "EXPIRE",
  "EXPIRES"
]);

// A number followed by a time unit (eg. '1 second', '30 minutes', '1.5 hours')
const TIME_COMMENT_REGEX =
  /(?:^|[^\w.])\d+(?:\.\d+)?\s*(?:millisecond|second|minute|hour|day|week|month|year)s?\b/i;

/**
 * Checks whether a constant name denotes a time value
 */
function isTimeConstantName(name) {
  return (
    name === name.toUpperCase() &&
    name.includes("LENGTH") === false &&
    name.includes("STATUS") === false &&
    name.split("_").some((segment) => {
      return TIME_NAME_SEGMENTS.has(segment);
    })
  );
}

/**
 * Statically evaluates a numeric expression made of number literals (eg. \
 *   '1000' or '60 * 1000'), returning 'null' if it cannot be evaluated
 */
function evaluateNumber(node) {
  switch (node.type) {
    case "Literal": {
      return typeof node.value === "number" ? node.value : null;
    }

    case "UnaryExpression": {
      const argument = evaluateNumber(node.argument);

      if (argument === null) {
        return null;
      }

      switch (node.operator) {
        case "-": {
          return -argument;
        }

        case "+": {
          return argument;
        }

        default: {
          return null;
        }
      }
    }

    case "BinaryExpression": {
      const left = evaluateNumber(node.left);
      const right = evaluateNumber(node.right);

      if (left === null || right === null) {
        return null;
      }

      switch (node.operator) {
        case "+": {
          return left + right;
        }

        case "-": {
          return left - right;
        }

        case "*": {
          return left * right;
        }

        case "/": {
          return left / right;
        }

        case "%": {
          return left % right;
        }

        case "**": {
          return left ** right;
        }

        default: {
          return null;
        }
      }
    }

    default: {
      return null;
    }
  }
}

/**
 * Checks whether a value is an integer (eg. '1000' or '60 * 1000')
 */
function isIntegerValue(node) {
  return Number.isInteger(evaluateNumber(node));
}

export default {
  meta: {
    type: "suggestion",
    docs: {
      description:
        "Require top-level integer time constants (eg. seconds, milliseconds, delays or expirations) to be followed by a comment stating the equivalent time.",
      category: "Stylistic Issues",
      recommended: false
    },
    schema: [],
    messages: {
      missingComment:
        "Time constant '{{name}}' must be followed by a comment stating the equivalent time (eg. '// 1 second')."
    }
  },

  create(context) {
    const sourceCode = context.sourceCode;

    /**
     * Returns the trailing comments on the same line as a declarator
     */
    function getTrailingComments(declarator) {
      // Comments come after the separator (',' or ';'), if any
      const tokenAfter = sourceCode.getTokenAfter(declarator);

      const anchor = (
        tokenAfter &&
        (tokenAfter.value === "," || tokenAfter.value === ";") &&
        tokenAfter.loc.start.line === declarator.loc.end.line
      ) ?
        tokenAfter : declarator;

      return sourceCode.getCommentsAfter(anchor).filter((comment) => {
        return comment.loc.start.line === anchor.loc.end.line;
      });
    }

    function check(declaration) {
      if (declaration.kind !== "const") {
        return;
      }

      for (const declarator of declaration.declarations) {
        if (
          declarator.id.type !== "Identifier" ||
          declarator.init === null ||
          isTimeConstantName(declarator.id.name) === false ||
          isIntegerValue(declarator.init) === false
        ) {
          continue;
        }

        const hasTimeComment = getTrailingComments(declarator).some(
          (comment) => {
            return TIME_COMMENT_REGEX.test(comment.value);
          }
        );

        if (hasTimeComment === false) {
          context.report({
            node: declarator,
            messageId: "missingComment",

            data: {
              name: declarator.id.name
            }
          });
        }
      }
    }

    return {
      Program(node) {
        // Only check top-level constants (ie. the 'CONSTANTS' block)
        for (const statement of node.body) {
          if (statement.type === "VariableDeclaration") {
            check(statement);
          } else if (
            statement.type === "ExportNamedDeclaration" &&
            statement.declaration?.type === "VariableDeclaration"
          ) {
            check(statement.declaration);
          }
        }
      }
    };
  }
};
