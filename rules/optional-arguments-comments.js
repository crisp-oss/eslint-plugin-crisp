// Matches optional argument comments (eg. '//-[page_number]')
const OPTIONAL_COMMENT_REGEX = /^-\[[^\]]+\]$/;

// Matches anything looking like an optional argument comment (eg. '//-[name')
const OPTIONAL_COMMENT_PREFIX = "-[";

export default {
  meta: {
    type: "layout",
    fixable: "whitespace",
    docs: {
      description:
        "Enforce the style of optional arguments annotated with '//-[name]' comments in function calls: separated from mandatory arguments by an empty line, and annotated up to the last argument.",
      category: "Stylistic Issues",
      recommended: false
    },
    schema: [],
    messages: {
      malformedComment:
        "Optional argument comments must use the '//-[name]' format.",
      missingComment:
        "Arguments following an optional argument must also be annotated with a '//-[name]' comment.",
      missingEmptyLine:
        "Optional arguments must be separated from mandatory arguments by an empty line.",
      extraEmptyLines:
        "Optional arguments must be separated from mandatory arguments by a single empty line."
    }
  },

  create(context) {
    const sourceCode = context.sourceCode;

    // Finds the trailing line comment of an argument, located on the same \
    //   line, after its closing parentheses and comma (if any)
    const getTrailingComment = (argument, boundary) => {
      let previousToken = sourceCode.getLastToken(argument);

      let token = sourceCode.getTokenAfter(previousToken, {
        includeComments: true
      });

      while (token && token.range[0] < boundary) {
        if (token.type === "Line") {
          return (
            (token.loc.start.line === previousToken.loc.end.line) ? token : null
          );
        }

        if (token.type === "Block") {
          return null;
        }

        previousToken = token;

        token = sourceCode.getTokenAfter(token, {
          includeComments: true
        });
      }

      return null;
    };

    const checkCall = (node) => {
      const annotations = node.arguments.map((argument, index) => {
        // Comments are looked up until the next argument, or the closing \
        //   parenthesis of the call
        const boundary = (
          node.arguments[index + 1]?.range[0] ??
            sourceCode.getLastToken(node).range[0]
        );

        const comment = getTrailingComment(argument, boundary);

        if (comment?.value.trim().startsWith(OPTIONAL_COMMENT_PREFIX) === true) {
          return comment;
        }

        return null;
      });

      const firstOptionalIndex = annotations.findIndex((comment) => {
        return comment !== null;
      });

      if (firstOptionalIndex === -1) {
        return;
      }

      // Optional argument comments must be well-formed, and continue up to \
      //   the last argument
      for (
        let index = firstOptionalIndex;
        index < node.arguments.length;
        index++
      ) {
        const comment = annotations[index];

        if (comment === null) {
          context.report({
            node: node.arguments[index],
            messageId: "missingComment"
          });
        } else if (OPTIONAL_COMMENT_REGEX.test(comment.value) === false) {
          context.report({
            loc: comment.loc,
            messageId: "malformedComment"
          });
        }
      }

      // Optional arguments must be separated from mandatory arguments by a \
      //   single empty line
      if (firstOptionalIndex > 0) {
        const firstOptional = node.arguments[firstOptionalIndex];

        // Find the comma following the last mandatory argument (skipping its \
        //   closing parentheses, if any)
        let previousToken = sourceCode.getTokenAfter(
          node.arguments[firstOptionalIndex - 1]
        );

        while (previousToken.value !== ",") {
          previousToken = sourceCode.getTokenAfter(previousToken);
        }

        // Include comments trailing the comma, on the same line
        let nextToken = sourceCode.getTokenAfter(previousToken, {
          includeComments: true
        });

        while (
          nextToken.type === "Line" || nextToken.type === "Block"
        ) {
          if (nextToken.loc.start.line !== previousToken.loc.end.line) {
            break;
          }

          previousToken = nextToken;

          nextToken = sourceCode.getTokenAfter(previousToken, {
            includeComments: true
          });
        }

        const lineGap = nextToken.loc.start.line - previousToken.loc.end.line;

        if (lineGap < 2) {
          context.report({
            node: firstOptional,
            messageId: "missingEmptyLine",

            fix: (lineGap === 1) ? (fixer) => {
              return fixer.insertTextAfter(previousToken, "\n");
            } : null
          });
        } else if (lineGap > 2) {
          context.report({
            node: firstOptional,
            messageId: "extraEmptyLines"
          });
        }
      }
    };

    return {
      CallExpression: checkCall,
      NewExpression: checkCall
    };
  }
};
