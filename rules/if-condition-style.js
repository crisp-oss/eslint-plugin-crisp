// Default maximum line length (configurable via the 'maxLength' option, eg. \
//   to match the 'max-len' rule)
const DEFAULT_MAX_LENGTH = 80;

// Minimum indentation of continuation lines, relative to the 'if' line
const MIN_CONTINUATION_INDENT = 4;

// Indentation applied by the fixer to continuation lines, relative to the \
//   'if' line (lines starting with a closing bracket use the minimum)
const FIX_CONTINUATION_INDENT = 6;

const OPENING_BRACKETS = new Set(["(", "[", "{"]);
const CLOSING_BRACKETS = new Set([")", "]", "}"]);

/**
 * Returns the indentation width of a line
 */
function getLineIndent(line) {
  return line.match(/^\s*/)[0].length;
}

export default {
  meta: {
    type: "layout",
    docs: {
      description:
        "Enforce the layout of 'if' conditions: on a single line when they fit, otherwise starting and ending with their parentheses, with continuation lines indented by at least 4 spaces.",
      category: "Stylistic Issues",
      recommended: false
    },
    fixable: "whitespace",

    schema: [{
      type: "object",
      properties: {
        maxLength: {
          type: "integer",
          minimum: 1
        }
      },
      additionalProperties: false
    }],

    messages: {
      singleLine:
        "This 'if' condition fits within {{ maxLength }} characters and must be written on a single line.",
      openingNewline:
        "The 'if' condition must start on the same line as its opening parenthesis.",
      closingNewline:
        "The closing parenthesis of the 'if' condition must be on the same line as the end of the condition.",
      continuationIndent:
        "Continuation lines of the 'if' condition must be indented by at least {{ minimum }} spaces more than the 'if' statement (expected at least {{ expected }}, found {{ actual }})."
    }
  },

  create(context) {
    const options = context.options[0] || {};
    const maxLength = options.maxLength || DEFAULT_MAX_LENGTH;
    const sourceCode = context.sourceCode;

    /**
     * Returns the condition joined on a single line, or 'null' if it cannot \
     *   be joined (eg. it contains comments or multi-line template literals)
     */
    const getJoinedCondition = (openParen, closeParen) => {
      if (
        sourceCode.getTokensBetween(openParen, closeParen, {
          includeComments: true
        }).some((token) => {
          return (
            token.type === "Line" ||
            token.type === "Block" ||
            token.loc.start.line !== token.loc.end.line
          );
        })
      ) {
        return null;
      }

      const tokens = sourceCode.getTokensBetween(openParen, closeParen);

      let text = "";

      tokens.forEach((token, index) => {
        if (index > 0) {
          const previous = tokens[index - 1];

          if (previous.loc.end.line === token.loc.start.line) {
            // Keep the original spacing within a line
            text += sourceCode.text.slice(previous.range[1], token.range[0]);
          } else if (
            !OPENING_BRACKETS.has(previous.value) &&
            !CLOSING_BRACKETS.has(token.value)
          ) {
            text += " ";
          }
        }

        text += token.value;
      });

      return text;
    };

    return {
      IfStatement(node) {
        const ifToken = sourceCode.getFirstToken(node);
        const openParen = sourceCode.getTokenAfter(ifToken);
        const closeParen = sourceCode.getTokenBefore(node.consequent);

        // Single-line headers are always valid
        if (openParen.loc.start.line === closeParen.loc.end.line) {
          return;
        }

        const ifLine = sourceCode.lines[ifToken.loc.start.line - 1];
        const baseIndent = getLineIndent(ifLine);

        // The condition must be on a single line when it fits
        const joined = getJoinedCondition(openParen, closeParen);

        if (joined !== null) {
          const closeLine = sourceCode.lines[closeParen.loc.end.line - 1];
          const prefix = ifLine.slice(0, openParen.loc.end.column);
          const suffix = closeLine.slice(closeParen.loc.start.column);

          if ((prefix + joined + suffix).length <= maxLength) {
            context.report({
              node: node.test,
              messageId: "singleLine",

              data: {
                maxLength: String(maxLength)
              },

              fix(fixer) {
                return fixer.replaceTextRange(
                  [openParen.range[1], closeParen.range[0]],
                  joined
                );
              }
            });

            return;
          }
        }

        const firstToken = sourceCode.getTokenAfter(openParen, {
          includeComments: true
        });
        const lastToken = sourceCode.getTokenBefore(closeParen, {
          includeComments: true
        });

        // The condition must start right after the opening parenthesis
        const hasOpeningNewline = (
          firstToken.loc.start.line !== openParen.loc.end.line
        );

        if (hasOpeningNewline) {
          context.report({
            loc: openParen.loc,
            messageId: "openingNewline",

            fix(fixer) {
              return fixer.removeRange([openParen.range[1], firstToken.range[0]]);
            }
          });
        }

        // The closing parenthesis must be right after the condition
        const hasClosingNewline = (
          lastToken.loc.end.line !== closeParen.loc.start.line
        );

        if (hasClosingNewline) {
          context.report({
            loc: closeParen.loc,
            messageId: "closingNewline",

            fix(fixer) {
              return fixer.removeRange([lastToken.range[1], closeParen.range[0]]);
            }
          });
        }

        // Continuation lines must be indented by at least 4 more spaces
        const minimumIndent = baseIndent + MIN_CONTINUATION_INDENT;
        const lastLine = hasClosingNewline ?
          lastToken.loc.end.line : closeParen.loc.end.line;

        const tokens = sourceCode.getTokensBetween(ifToken, closeParen, {
          includeComments: true
        });

        if (!hasClosingNewline) {
          tokens.push(closeParen);
        }

        // First token starting on each line (lines within multi-line \
        //   template literals are skipped)
        const lineTokens = new Map();

        for (const token of tokens) {
          const line = token.loc.start.line;

          if (
            line > ifToken.loc.start.line &&
            line <= lastLine &&
            !lineTokens.has(line) &&
            !(hasOpeningNewline && token === firstToken)
          ) {
            lineTokens.set(line, token);
          }
        }

        for (const [line, token] of lineTokens) {
          const actualIndent = token.loc.start.column;

          // Skip tokens that do not start their line (eg. after a template)
          if (
            sourceCode.lines[line - 1].slice(0, actualIndent).trim() !== ""
          ) {
            continue;
          }

          if (actualIndent < minimumIndent) {
            const targetIndent = baseIndent + (
              CLOSING_BRACKETS.has(token.value) ?
                MIN_CONTINUATION_INDENT : FIX_CONTINUATION_INDENT
            );

            context.report({
              loc: token.loc,
              messageId: "continuationIndent",

              data: {
                minimum: String(MIN_CONTINUATION_INDENT),
                expected: String(minimumIndent),
                actual: String(actualIndent)
              },

              fix(fixer) {
                const lineStart = token.range[0] - actualIndent;

                return fixer.replaceTextRange(
                  [lineStart, token.range[0]],
                  " ".repeat(targetIndent)
                );
              }
            });
          }
        }
      }
    };
  }
};
